/* ============================================================
   두근(Doogoon) — 계정·클라우드 동기화 (Supabase)
   ------------------------------------------------------------
   · config.js 에 SUPABASE_URL / SUPABASE_ANON_KEY 가 비어 있으면
     아무 것도 하지 않습니다(체험 모드). 앱은 localStorage 만 씁니다.
   · 로그인하면 서버(Postgres)와 이 기기(localStorage)를 합칩니다.
     화면은 늘 localStorage 를 읽으므로, 인터넷이 끊겨도 그대로 동작합니다.
   · 서버 표는 supabase/schema.sql 의 RLS 로 잠겨 있어 내 행만 보입니다.
   ============================================================ */
(function () {
"use strict";

var CFG = window.DG_CONFIG || {};
var URL_ = String(CFG.SUPABASE_URL || "").trim();
var KEY_ = String(CFG.SUPABASE_ANON_KEY || "").trim();
var P = "dgn.";        /* 앱 저장 키 접두사 (app.js 와 같음) */
var M = "dgsync.";     /* 동기화 상태 키 (서버로 보내지 않음) */
var LABS = ["hct", "hgb", "bun", "crea", "sdma", "phos", "k", "alt", "nh3", "glu", "plt", "cpl", "bp"];
var PULL_LIMIT = { labs: 400, syms: 200, notes: 500 };

var client = null, session = null, status = "off", lastSync = 0, errMsg = "";
var busy = false, again = false, timer = null, applying = false;
var petId = null, pending = null, hold = false, recovery = false;
var listeners = [];

/* ---------------- localStorage ---------------- */
function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function ldel(k) { try { localStorage.removeItem(k); } catch (e) {} }
function aGet(k, d) { return ls(P + k, d); }
function aSet(k, v) { return lset(P + k, v); }
function aDel(k) { ldel(P + k); }

function today() {
  var d = new Date();
  return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
}
function num(v) {
  if (v === null || v === undefined) return null;
  var s = String(v).replace(/[,\s]/g, "");
  if (!s) return null;
  var n = parseFloat(s);
  return isFinite(n) ? n : null;
}
function petLocal() { return aGet("pet", null) || {}; }

/* ---------------- 상태 알림 ---------------- */
function info() {
  var s = session && session.user ? session.user : null;
  return {
    configured: !!(URL_ && KEY_),
    available: !!client,
    status: status,
    email: s && s.email ? s.email : "",
    userId: s && s.id ? s.id : "",
    lastSync: lastSync,
    error: errMsg,
    pending: pending,
    recovery: recovery,
    offline: typeof navigator !== "undefined" && navigator.onLine === false
  };
}
function emit() {
  var snap = info();
  listeners.forEach(function (f) { try { f(snap); } catch (e) {} });
}
function onChange(fn) { if (typeof fn === "function") { listeners.push(fn); fn(info()); } }

/* ---------------- 초기화 ---------------- */
function init() {
  if (!URL_ || !KEY_) { status = "off"; emit(); return Promise.resolve(info()); }
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    status = "unavailable"; errMsg = "supabase 라이브러리를 불러오지 못했습니다"; emit(); return Promise.resolve(info());
  }
  try {
    client = window.supabase.createClient(URL_, KEY_, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  } catch (e) {
    status = "unavailable"; errMsg = String((e && e.message) || e); emit(); return Promise.resolve(info());
  }
  lastSync = Number(ls(M + "last", 0)) || 0;

  client.auth.onAuthStateChange(function (ev, s) {
    var was = !!session;
    session = s || null;
    if (ev === "PASSWORD_RECOVERY") { recovery = true; status = "recovered"; emit(); return; }
    if (ev === "SIGNED_OUT") { session = null; petId = null; pending = null; lastSync = 0; status = "anon"; emit(); return; }
    if (session) {
      status = "synced"; emit();
      if (!was) syncNow("login");
    }
  });

  return client.auth.getSession().then(function (r) {
    session = (r && r.data && r.data.session) || null;
    if (!session) { status = "anon"; emit(); return info(); }
    status = "synced"; emit();
    return syncNow("boot");
  }).catch(function (e) {
    status = "error"; errMsg = authError(e); emit(); return info();
  });
}

/* ---------------- 오류 문구 ---------------- */
function authError(e) {
  var m = String((e && e.message) || e || "");
  if (/Invalid login credentials/i.test(m)) return "이메일 또는 비밀번호가 맞지 않습니다";
  if (/Email not confirmed/i.test(m)) return "메일함의 인증 링크를 먼저 눌러 주세요";
  if (/already registered/i.test(m)) return "이미 가입된 이메일입니다. 로그인해 주세요";
  if (/Password should be at least|password.*at least/i.test(m)) return "비밀번호는 6자 이상으로 정해 주세요";
  if (/Unable to validate email|invalid format|invalid email|is invalid/i.test(m)) return "이메일 주소 형식을 확인해 주세요";
  if (/rate limit|Too many requests|security purposes/i.test(m)) return "요청이 너무 많습니다. 잠시 뒤 다시 시도해 주세요";
  if (/Failed to fetch|NetworkError|Load failed|fetch failed/i.test(m)) return "인터넷 연결을 확인해 주세요";
  if (/User not found/i.test(m)) return "가입되지 않은 이메일입니다";
  return m ? "처리하지 못했습니다: " + m : "처리하지 못했습니다";
}
function syncError(e) {
  var m = String((e && e.message) || e || "");
  if (/Failed to fetch|NetworkError|Load failed|fetch failed/i.test(m)) return "오프라인 · 기기에 저장됨";
  if (/permission denied|row-level security|JWT/i.test(m)) return "계정 권한을 확인해 주세요";
  return "동기화 실패 · 기기에 저장됨";
}

/* ---------------- 인증 ---------------- */
function signIn(email, pw) {
  if (!client) return Promise.reject(new Error("클라우드 설정이 없습니다"));
  return client.auth.signInWithPassword({ email: String(email || "").trim(), password: String(pw || "") })
    .then(function (r) {
      if (r.error) throw r.error;
      session = r.data.session || null;
      status = session ? (busy ? "syncing" : "synced") : "anon"; emit();
      return { ok: true };
    }).catch(function (e) { throw new Error(authError(e)); });
}

function signUp(email, pw) {
  if (!client) return Promise.reject(new Error("클라우드 설정이 없습니다"));
  return client.auth.signUp({ email: String(email || "").trim(), password: String(pw || "") })
    .then(function (r) {
      if (r.error) throw r.error;
      var u = r.data && r.data.user;
      if (u && u.identities && u.identities.length === 0) throw new Error("이미 가입된 이메일입니다. 로그인해 주세요");
      if (r.data && r.data.session) {
        session = r.data.session; status = busy ? "syncing" : "synced"; emit();
        return { ok: true, signedIn: true };
      }
      return { ok: true, signedIn: false };
    }).catch(function (e) { throw new Error(authError(e)); });
}

function resetPassword(email) {
  if (!client) return Promise.reject(new Error("클라우드 설정이 없습니다"));
  var back = String(CFG.REDIRECT_URL || "").trim() ||
    (location.origin + location.pathname);
  return client.auth.resetPasswordForEmail(String(email || "").trim(), { redirectTo: back })
    .then(function (r) {
      if (r.error) throw r.error;
      return { ok: true };
    }).catch(function (e) { throw new Error(authError(e)); });
}

function updatePassword(pw) {
  if (!client) return Promise.reject(new Error("클라우드 설정이 없습니다"));
  return client.auth.updateUser({ password: String(pw || "") })
    .then(function (r) {
      if (r.error) throw r.error;
      recovery = false; emit();
      return { ok: true };
    }).catch(function (e) { throw new Error(authError(e)); });
}

function signOut() {
  if (!client) return Promise.resolve({ ok: true });
  return client.auth.signOut().then(function (r) {
    if (r.error) throw new Error(authError(r.error));
    session = null; petId = null; pending = null; hold = false; lastSync = 0;
    ldel(M + "last");
    status = "anon"; emit();
    return { ok: true };
  });
}

/* ---------------- 읽기(서버 → 앱) ---------------- */
function pull(uid) {
  var q = function (table, order, limit) {
    return client.from(table).select("*").eq("user_id", uid).order(order, { ascending: false }).limit(limit)
      .then(function (r) { if (r.error) throw r.error; return r.data || []; });
  };
  return Promise.all([
    q("pets", "is_primary", 5),
    q("lab_results", "tested_at", PULL_LIMIT.labs),
    q("symptom_logs", "logged_on", PULL_LIMIT.syms),
    q("notes", "noted_at", PULL_LIMIT.notes)
  ]).then(function (a) {
    var pets = a[0].filter(function (p) { return p.is_primary; });
    return { pet: pets[0] || null, labs: a[1], syms: a[2], notes: a[3] };
  });
}

/* 서버 값을 localStorage 에 합칩니다. 로컬에만 있는 기록은 지우지 않습니다. */
function applyCloud(c, uid) {
  var changed = 0;

  if (c.pet) {
    var p = petLocal();
    var merged = {
      name: c.pet.name || p.name || "콩이",
      species: c.pet.species === "cat" ? "cat" : (c.pet.species || p.species || "dog"),
      age: c.pet.age_years !== null && c.pet.age_years !== undefined ? String(Number(c.pet.age_years)) : (p.age || ""),
      weight: c.pet.weight_kg !== null && c.pet.weight_kg !== undefined ? String(Number(c.pet.weight_kg)) : (p.weight || ""),
      hospital: c.pet.hospital || p.hospital || "",
      phone: p.phone || "",            /* 병원 전화는 서버에 올리지 않습니다 */
      skin: !!c.pet.skin_allergy
    };
    aSet("pet", merged); changed++;
    var rng = c.pet.lab_ranges;
    if (rng && typeof rng === "object" && !Array.isArray(rng)) {
      Object.keys(rng).forEach(function (code) {
        var r = rng[code];
        if (r && r.length >= 2 && num(r[0]) !== null && num(r[1]) !== null) aSet("rng." + code, [num(r[0]), num(r[1])]);
      });
    }
  }

  (c.labs || []).forEach(function (row) {
    if (!row.tested_at) return;
    LABS.forEach(function (code) {
      var v = num(row[code]);
      if (v === null) return;
      var cur = aGet("lab." + code, null);
      if (!cur || !cur.date || String(cur.date) <= String(row.tested_at)) {
        if (!cur || Number(cur.v) !== v || cur.date !== row.tested_at) {
          aSet("lab." + code, { v: v, date: row.tested_at }); changed++;
        }
      }
    });
  });

  /* 증상은 '오늘' 기록만 현재 화면에 되살립니다(과거 기록은 서버에 보관). */
  var t = today();
  (c.syms || []).forEach(function (row) {
    if (String(row.logged_on) !== t || !Array.isArray(row.checked_items)) return;
    row.checked_items.forEach(function (it) {
      if (it && it.g && typeof it.i === "number") aSet("sym." + it.g, it.i);
    });
  });

  var recs = aGet("records", []);
  if (!Array.isArray(recs)) recs = [];
  var byId = {};
  recs.forEach(function (r) { byId[String(r.id)] = r; });
  (c.notes || []).forEach(function (n) {
    var ref = String(n.client_ref || n.id);
    var cur = byId[ref];
    if (!cur) {
      recs.push({ id: ref, date: n.noted_at, kind: n.kind, memo: n.body }); changed++;
    } else if (cur.date !== n.noted_at || cur.kind !== n.kind || cur.memo !== n.body) {
      cur.date = n.noted_at; cur.kind = n.kind; cur.memo = n.body; changed++;
    }
  });
  recs.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
  aSet("records", recs);

  return changed;
}

function cloudEmpty(c) { return !c.pet && !(c.labs || []).length && !(c.syms || []).length && !(c.notes || []).length; }

function localCounts() {
  var labs = 0, recs = aGet("records", []);
  LABS.forEach(function (code) { if (aGet("lab." + code, null)) labs++; });
  return { labs: labs, notes: Array.isArray(recs) ? recs.length : 0, pet: !!aGet("pet", null) };
}

/* ---------------- 쓰기(앱 → 서버) ---------------- */
function petRow(uid) {
  var p = petLocal();
  var rng = {};
  LABS.forEach(function (code) {
    var r = aGet("rng." + code, null);
    if (r && r.length >= 2 && num(r[0]) !== null && num(r[1]) !== null) rng[code] = [num(r[0]), num(r[1])];
  });
  return {
    user_id: uid,
    name: String(p.name || "콩이").slice(0, 40),
    species: p.species === "cat" ? "cat" : "dog",
    age_years: num(p.age),
    weight_kg: num(p.weight),
    hospital: p.hospital ? String(p.hospital).slice(0, 80) : null,
    skin_allergy: !!p.skin,
    lab_ranges: rng,
    is_primary: true
  };
}

function ensurePet(uid) {
  if (petId) return Promise.resolve(petId);
  var cached = ls(M + "pet." + uid, null);
  return client.from("pets").select("id").eq("user_id", uid).eq("is_primary", true).limit(1)
    .then(function (r) {
      if (r.error) throw r.error;
      if (r.data && r.data.length) { petId = r.data[0].id; lset(M + "pet." + uid, petId); return petId; }
      if (cached) { petId = cached; return petId; }
      var row = petRow(uid);
      return client.from("pets").insert(row).select("id").single().then(function (r2) {
        if (r2.error) throw r2.error;
        petId = r2.data.id; lset(M + "pet." + uid, petId); return petId;
      });
    });
}

function labRows(uid, pid) {
  var byDate = {};
  LABS.forEach(function (code) {
    var r = aGet("lab." + code, null);
    if (!r || r.v === null || r.v === undefined) return;
    var v = num(r.v);
    if (v === null) return;
    var d = r.date || today();
    if (!byDate[d]) byDate[d] = { user_id: uid, pet_id: pid, tested_at: d };
    byDate[d][code] = v;
    lset(M + "last." + code, { v: v, date: d });
  });
  return Object.keys(byDate).map(function (d) { return byDate[d]; });
}

/* 지운 수치는 그 검사일 행의 해당 열만 null 로 바꿉니다(다른 날짜 값은 건드리지 않음) */
function clearJobs(uid, pid) {
  var clears = ls(M + "clears", {});
  var keys = Object.keys(clears || {});
  if (!keys.length) return [];
  return keys.map(function (key) {
    var p = key.split("|"), code = p[0], date = p[1];
    if (LABS.indexOf(code) < 0 || !date) return Promise.resolve();
    var cur = aGet("lab." + code, null);
    if (cur && cur.date === date) return Promise.resolve();   /* 같은 날 다시 입력했으면 지우지 않음 */
    var patch = {}; patch[code] = null;
    return client.from("lab_results").update(patch)
      .eq("user_id", uid).eq("pet_id", pid).eq("tested_at", date)
      .then(function (r) { if (r.error) throw r.error; });
  });
}

function symGroups() {
  var D = window.DG || {};
  var g = (D.SYM || []).slice();
  var pet = petLocal();
  if (pet.species === "cat" && D.SYM_CAT) g.push(D.SYM_CAT);
  if (pet.species !== "cat" && D.SYM_DOG) g.push(D.SYM_DOG);
  return g;
}
function symItems() {
  var out = [], top = null;
  symGroups().forEach(function (g) {
    var i = aGet("sym." + g.id, null);
    if (i === null || i === undefined || i < 0 || !g.opts || !g.opts[i]) return;
    var o = g.opts[i];
    var sev = (petLocal().species === "cat" && o.catSev !== undefined) ? o.catSev : o.sev;
    out.push({ g: g.id, i: i, sev: sev ? sev : 0, ko: (g.ko || g.id) + " · " + o.ko });
    if (sev > (top === null ? -1 : top)) top = sev;
  });
  return { items: out, level: top };
}

function pushAll(uid) {
  return ensurePet(uid).then(function (pid) {
    var jobs = [];

    var lrows = labRows(uid, pid);
    if (lrows.length) {
      jobs.push(client.from("lab_results")
        .upsert(lrows, { onConflict: "user_id,pet_id,tested_at", defaultToNull: false })
        .then(function (r) { if (r.error) throw r.error; }));
    }
    jobs = jobs.concat(clearJobs(uid, pid));

    var s = symItems();
    if (s.items.length) {
      jobs.push(client.from("symptom_logs").upsert([{
        user_id: uid, pet_id: pid, logged_on: today(),
        checked_items: s.items, triage_level: s.level === null ? null : s.level
      }], { onConflict: "user_id,pet_id,logged_on" })
        .then(function (r) { if (r.error) throw r.error; }));
    } else {
      jobs.push(client.from("symptom_logs").delete()
        .eq("user_id", uid).eq("logged_on", today())
        .then(function (r) { if (r.error) throw r.error; }));
    }

    var recs = aGet("records", []);
    if (Array.isArray(recs) && recs.length) {
      var nrows = recs.map(function (r) {
        return {
          user_id: uid, pet_id: pid, client_ref: String(r.id || ("rc" + Date.now())),
          noted_at: r.date || today(), kind: String(r.kind || "기타").slice(0, 20),
          body: String(r.memo || "").slice(0, 2000)
        };
      }).filter(function (r) { return r.body.length > 0; });
      if (nrows.length) {
        jobs.push(client.from("notes").upsert(nrows, { onConflict: "user_id,client_ref" })
          .then(function (r) { if (r.error) throw r.error; }));
      }
    }

    return Promise.all(jobs);
  }).then(function () {
    lset(M + "clears", {});
    lastSync = Date.now(); lset(M + "last", lastSync);
    status = (typeof navigator !== "undefined" && navigator.onLine === false) ? "offline" : "synced";
    errMsg = "";
    emit();
  }).catch(function (e) {
    status = "error"; errMsg = syncError(e); emit();
    throw e;
  });
}

/* ---------------- 동기화 한 번 ---------------- */
function syncNow(mode) {
  if (!client || !session || !session.user) return Promise.resolve(info());
  if (busy) { again = true; return Promise.resolve(info()); }
  busy = true; again = false;
  var uid = session.user.id;
  status = "syncing"; emit();

  return pull(uid).then(function (cloud) {
    applying = true;
    applyCloud(cloud, uid);
    applying = false;

    var first = !ls(M + "seen." + uid, false);
    lset(M + "seen." + uid, true);

    /* 처음 로그인했고 서버가 비었는데 이 기기에 기록이 있으면, 올릴지 물어봅니다. */
    if (first && cloudEmpty(cloud) && !ls(M + "migrated." + uid, false)) {
      var c = localCounts();
      if (c.labs || c.notes) {
        lset(M + "premerge." + uid, { at: new Date().toISOString(), items: snapshot() });
        pending = { labs: c.labs, notes: c.notes, pet: c.pet };
        hold = true;
        status = "ask"; emit();
        return info();
      }
    }
    if (hold) { status = "ask"; emit(); return info(); }
    return pushAll(uid).then(function () { return info(); });
  }).catch(function (e) {
    applying = false;
    status = "error"; errMsg = syncError(e); emit();
    return info();
  }).then(function (r) {
    busy = false;
    if (again) { again = false; return syncNow("again"); }
    return r;
  });
}

/* 이 기기 기록을 계정으로 올리기(마이그레이션) */
function upload() {
  if (!session || !session.user) return Promise.reject(new Error("로그인이 필요합니다"));
  var uid = session.user.id;
  pending = null; hold = false;
  lset(M + "migrated." + uid, true);
  busy = true; status = "syncing"; emit();
  return pushAll(uid).then(function () { busy = false; return info(); })
    .catch(function (e) { busy = false; throw e; });
}

/* 이번에는 올리지 않기 */
function skipMigration() {
  if (session && session.user) lset(M + "migrated." + session.user.id, true);
  pending = null; hold = false; status = "synced"; emit();
  return info();
}

/* 기록 삭제를 서버에도 반영 */
function removeNote(id) {
  if (!client || !session || !session.user || !id) return Promise.resolve();
  return client.from("notes").delete().eq("user_id", session.user.id).eq("client_ref", String(id))
    .then(function (r) { if (r.error) throw r.error; })
    .catch(function () { /* 다음 동기화 때 다시 시도 */ });
}

function snapshot() {
  var items = {};
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(P) === 0) items[k.slice(P.length)] = ls(k, null);
    }
  } catch (e) {}
  return items;
}

/* 앱이 저장할 때마다 호출 — 1.5초 모아서 한 번 올립니다 */
var SYNC_KEYS = /^(pet|records|lab\.|rng\.|sym\.)/;
function onLocalWrite(k) {
  if (!client || !session || applying) return;
  k = String(k || "");
  if (!SYNC_KEYS.test(k) || hold) return;
  if (k.indexOf("lab.") === 0) {
    var code = k.slice(4), cur = aGet(k, null), prev = ls(M + "last." + code, null);
    if (!cur && prev && prev.date) {
      var clears = ls(M + "clears", {}) || {};
      clears[code + "|" + prev.date] = 1;
      lset(M + "clears", clears);
    }
  }
  clearTimeout(timer);
  timer = setTimeout(function () {
    if (!client || !session || hold) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    var uid = session.user.id;
    pushAll(uid).catch(function () {});
  }, 1500);
}

/* ---------------- 내보내기 ---------------- */
window.DGCloud = {
  init: init,
  info: info,
  onChange: onChange,
  signIn: signIn,
  signUp: signUp,
  resetPassword: resetPassword,
  updatePassword: updatePassword,
  signOut: signOut,
  sync: syncNow,
  upload: upload,
  skipMigration: skipMigration,
  removeNote: removeNote,
  onLocalWrite: onLocalWrite,
  today: today
};
})();
