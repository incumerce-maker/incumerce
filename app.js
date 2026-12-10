/* ============================================================
   Doogoon (두근) — app
   단일 기기 저장(localStorage) · 서버 전송 없음 · 로그인 없음
   ============================================================ */
(function(){
"use strict";
var D = window.DG;
var P = "dgn.";

/* ---------------- storage ---------------- */
var store = {
  get:function(k,d){ try{ var v=localStorage.getItem(P+k); return v===null?d:JSON.parse(v); }catch(e){ return d; } },
  set:function(k,v){ try{ localStorage.setItem(P+k,JSON.stringify(v)); syncHit(k); return true; }catch(e){ toast("저장 공간이 부족합니다"); return false; } },
  del:function(k){ try{ localStorage.removeItem(P+k); }catch(e){} syncHit(k); },
  keys:function(){ var a=[]; try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k&&k.indexOf(P)===0)a.push(k.slice(P.length)); } }catch(e){} return a; },
  clearAll:function(){ store.keys().forEach(function(k){ store.del(k); }); }
};
/* 저장이 바뀌면 클라우드에 알린다(로그인했을 때만 실제 전송) */
function syncHit(k){ try{ if(window.DGCloud && DGCloud.onLocalWrite) DGCloud.onLocalWrite(k); }catch(e){} }
function $(s,r){ return (r||document).querySelector(s); }
function $$(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }
function esc(s){ return String(s===null||s===undefined?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function num(v){ if(v===null||v===undefined)return null; var s=String(v).replace(/[,\s]/g,""); if(s==="")return null; var n=parseFloat(s); return isFinite(n)?n:null; }
function fmt(n,dec){ if(n===null||n===undefined||!isFinite(n))return ""; var d=(dec===undefined?2:dec); var s=Number(n).toFixed(d); if(d>0)s=s.replace(/0+$/,"").replace(/\.$/,""); return s; }
function money(n){ if(n===null||n===undefined)return "-"; return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,","); }
function pad(n){ return n<10?"0"+n:""+n; }
function todayISO(){ var d=new Date(); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function daysBetween(a,b){ var A=new Date(a+"T00:00:00"),B=new Date(b+"T00:00:00"); return Math.round((B-A)/86400000); }
function dateShort(s){ if(!s)return ""; var p=String(s).split("-"); return p.length<3?s:(Number(p[1])+"/"+Number(p[2])); }

/* ---------------- pet ---------------- */
var PET_DEFAULT = {name:"콩이", species:"dog", age:"15", weight:"9", hospital:"두근동물병원", phone:"", skin:false};
function pet(){ var p = store.get("pet",null); if(!p){ p = JSON.parse(JSON.stringify(PET_DEFAULT)); store.set("pet",p); } return p; }
function setPet(k,v){ var p=pet(); p[k]=v; store.set("pet",p); }
function isCat(){ return pet().species==="cat"; }

/* ---------------- points ---------------- */
function pts(){ return store.get("points",320); }
function addPts(n,why){ var v=pts()+n; store.set("points",v); paintPoints(true); if(why) toast("+"+n+" 두근 포인트 · "+why); return v; }
function usePts(n){ if(pts()<n) return false; store.set("points",pts()-n); paintPoints(true); return true; }

/* ---------------- labs ---------------- */
function labVal(id){ var r=store.get("lab."+id,null); if(r&&typeof r==="object"&&r.v!==undefined){ var n=num(r.v); return n===null?null:{v:n,date:r.date||""}; } return null; }
function labSet(id,v,date){ if(v===null){ store.del("lab."+id); return; } store.set("lab."+id,{v:v,date:date||todayISO()}); }
function rngOf(id){ var c=store.get("rng."+id,null); if(c&&c.length>=2){ var lo=num(c[0]),hi=num(c[1]); if(lo!==null&&hi!==null&&hi>lo) return {lo:lo,hi:hi,custom:true}; } var l=byId(id); if(!l)return null; var b=(isCat()&&l.cat)?l.cat:l.dog; return {lo:b[0],hi:b[1],custom:false}; }
function byId(id){ for(var i=0;i<D.LABS.length;i++) if(D.LABS[i].id===id) return D.LABS[i]; return null; }
function labStatus(l,v){ if(v===null||v===undefined) return null; var lid=(typeof l==="string")?l:l.id; var r=rngOf(lid); if(!r) return null; if(v<r.lo) return "low"; if(v>r.hi) return "high"; return "ok"; }
function enteredLabs(){ var out=[]; D.LABS.forEach(function(l){ var r=labVal(l.id); if(r) out.push({l:l,v:r.v,date:r.date,st:labStatus(l,r.v)}); }); return out; }
function abnormalLabs(){ return enteredLabs().filter(function(x){ return x.st && x.st!=="ok"; }); }

/* ---------------- symptoms ---------------- */
function symGroups(){ var g=D.SYM.slice(); g.push(isCat()?D.SYM_CAT:D.SYM_DOG); return g; }
function symGet(gid){ var v=store.get("sym."+gid,null); return (v===null||v===undefined||v<0)?null:v; }
function symSet(gid,i){ if(i===null) store.del("sym."+gid); else store.set("sym."+gid,i); }
function optSev(o){ if(isCat()&&o.catSev!==undefined) return o.catSev; return o.sev; }
function stageLevel(){ var any=false,mx=0; symGroups().forEach(function(g){ var i=symGet(g.id); if(i!==null){ any=true; var s=optSev(g.opts[i]||{}); if(s>mx)mx=s; } }); return any?mx:null; }
function stageKey(l){ return l>=3?"red":l===2?"orange":l===1?"amber":"green"; }
function selectedSym(){ var out=[]; symGroups().forEach(function(g){ var i=symGet(g.id); if(i!==null && optSev(g.opts[i])>0) out.push({g:g,o:g.opts[i],sev:optSev(g.opts[i])}); }); return out; }

/* ---------------- food conditions ---------------- */
function conds(){
  var c={}; function hi(id){ var r=labVal(id); return r?labStatus(id,r.v)==="high":false; }
  function lo(id){ var r=labVal(id); return r?labStatus(id,r.v)==="low":false; }
  c.kidney = hi("bun")||hi("crea")||hi("phos")||hi("sdma");
  c.anemia = lo("hct")||lo("hgb");
  c.liver  = hi("alt")||hi("nh3");
  c.pancreas = hi("cpl");
  c.kHigh = hi("k"); c.kLow = lo("k");
  c.diabetes = hi("glu");
  c.skin = !!pet().skin;
  c.senior = num(pet().age)!==null && num(pet().age)>=10;
  return c;
}
function condLabels(c){
  var m={kidney:"신장 수치",anemia:"빈혈",liver:"간 수치",pancreas:"췌장 수치",kHigh:"칼륨 높음",kLow:"칼륨 낮음",diabetes:"혈당 높음",skin:"피부 알러지",senior:"노령"};
  var out=[]; Object.keys(c).forEach(function(k){ if(c[k]&&m[k]) out.push(m[k]); }); return out;
}

/* ---------------- products ---------------- */
function scoreProduct(p){
  var c=conds(), s=0, reasons=[], warns=[];
  if(c.kidney){ if(p.phos<=0.5){s+=3; reasons.push("인 낮음");} else if(p.phos<=0.7){s+=1;} else if(p.phos>=1.0){s-=3; warns.push("인 "+p.phos+"% · 신장 수치가 높은 아이에게 부담");} }
  if(c.pancreas){ if(p.fat<=10){s+=3; reasons.push("저지방");} else if(p.fat>15){s-=3; warns.push("조지방 "+p.fat+"% · 췌장염 이력에 부담");} }
  if(c.skin){ if(/가수분해|단일|흰살|연어|오리/.test(p.single+p.name)){ s+=2; reasons.push("단일 단백질"); } }
  if(c.senior && p.tags.indexOf("senior")>=0){ s+=2; reasons.push("시니어"); }
  if(c.anemia){ if(p.prot>=24){s+=1;} }
  if(c.kHigh){ if(p.k>=0.8){ s-=2; warns.push("칼륨 "+p.k+"% · 칼륨이 높을 때 주의"); } }
  if(isCat() && p.tags.indexOf("cat")<0 && p.kind!=="샴푸" && p.kind!=="영양제") warns.push("고양이용 표시가 없는 제품입니다");
  if(c.kidney && p.tags.indexOf("kidney")>=0) s+=1;
  if(c.pancreas && p.tags.indexOf("pancreas")>=0) s+=1;
  if(c.skin && p.tags.indexOf("skin")>=0) s+=1;
  return {score:Math.max(0,s), reasons:reasons, warns:warns.concat(p.warn||[])};
}
function productById(id){ for(var i=0;i<D.PRODUCTS.length;i++) if(D.PRODUCTS[i].id===id) return D.PRODUCTS[i]; return null; }

/* ---------------- group buy ---------------- */
function joinedCount(){ return D.GROUPBUY.base + store.get("gb.join",0); }
function myReserve(){ return store.get("gb.reserve",null); }

/* ---------------- feed ---------------- */
function posts(){
  var mine = store.get("feed.mine",[]);
  var likes = store.get("feed.likes",{});
  return D.FEED_SEED.concat(mine).map(function(p){ var x=JSON.parse(JSON.stringify(p)); x.likes = (p.likes||0) + (likes[p.id]?1:0); x.mine = !!likes[p.id]; return x; });
}
function myLikes(){ return store.get("feed.likes",{}); }

/* ---------------- care ---------------- */
function careReqs(){ return store.get("care.reqs",[]); }

/* ---------------- toast/sheet ---------------- */
var toastT=null;
function toast(msg){ var t=document.getElementById("toast"); t.textContent=msg; t.classList.add("on"); clearTimeout(toastT); toastT=setTimeout(function(){ t.classList.remove("on"); },2400); }
function sheet(title,html){ if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); document.getElementById("sheetTitle").textContent=title; document.getElementById("sheetBody").innerHTML=html; document.getElementById("sheet").classList.add("on"); }
function closeSheet(){ document.getElementById("sheet").classList.remove("on"); state.sheetKind=""; }
/* 화면을 다시 그리기 전에 그 안에서 포커스를 뗀다(입력 중 innerHTML 교체로 생기는 오류 방지) */
function setScreen(id,html){
  var el=document.getElementById(id); if(!el) return;
  var a=document.activeElement;
  if(a&&el.contains(a)&&a.blur){ a.blur(); }
  el.innerHTML=html;
}

/* ---------------- nav ---------------- */
var TABS=[
 {id:"home",  label:"홈",     icon:'<path d="M4 11.2 12 4l8 7.2V20a1 1 0 0 1-1 1h-4.4v-5.2h-3.2V21H5a1 1 0 0 1-1-1Z"/>'},
 {id:"test",  label:"검사",   icon:'<path d="M9 3v6.2L4.6 17a2.4 2.4 0 0 0 2.1 3.6h10.6a2.4 2.4 0 0 0 2.1-3.6L15 9.2V3"/><path d="M8 3h8M7 13h10"/>'},
 {id:"food",  label:"먹거리", icon:'<path d="M5 3v8a3 3 0 0 0 3 3h0V3M5 11h6M18 3c-1.8 1.2-2.6 3-2.6 5.4 0 2 .9 3.4 2.6 4.6V21"/><path d="M8 14v7"/>'},
 {id:"feed",  label:"피드",   icon:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="12" cy="12" r="3.2"/><circle cx="8.4" cy="8.4" r="1"/>'},
 {id:"market",label:"마켓",   icon:'<path d="M4 8h16l-1.2 11.2A2 2 0 0 1 16.8 21H7.2a2 2 0 0 1-2-1.8L4 8Z"/><path d="M8.6 8V6.4a3.4 3.4 0 0 1 6.8 0V8"/>'},
 {id:"more",  label:"더보기", icon:'<circle cx="6" cy="6" r="1.6"/><circle cx="6" cy="12" r="1.6"/><circle cx="6" cy="18" r="1.6"/><circle cx="12" cy="6" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="18" r="1.6"/><circle cx="18" cy="12" r="1.6"/>'}
];
var SCRS=["home","test","food","feed","market","more","pedia","care","settings"];
var state = {
  tab: (function(){ try{ return sessionStorage.getItem("dgn.tab")||"home"; }catch(e){ return "home"; } })(),
  seg:{test:"labs", food:"guide", care:"hosts"},
  pfilter:"전체", q:"", pediaSp:"all", pediaSize:"all", pediaPure:"all",
  sheetKind:"", authMode:"in", authEmail:"", authMsg:""
};

function go(tab){
  if(SCRS.indexOf(tab)<0) tab="home";
  state.tab=tab; try{ sessionStorage.setItem("dgn.tab",tab); }catch(e){}
  SCRS.forEach(function(s){ var el=document.getElementById("scr-"+s); if(el) el.classList.toggle("on", s===tab); });
  render(tab);
  paintTabs();
  window.scrollTo({top:0,behavior:"instant"});
}
function paintTabs(){
  var host=document.getElementById("tabs");
  host.innerHTML = TABS.map(function(t){
    var on = state.tab===t.id || (t.id==="more" && ["pedia","care","settings"].indexOf(state.tab)>=0);
    return '<button class="tab'+(on?" on":"")+'" data-act="go" data-tab="'+t.id+'">'+
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+t.icon+'</svg>'+
      '<span>'+t.label+'</span></button>';
  }).join("");
}
function paintPoints(pop){
  var n=document.getElementById("pointNum"); if(n) n.textContent=money(pts());
  var c=document.getElementById("pointChip");
  if(c&&pop){ c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); }
}
function paintPet(){
  var p=pet();
  document.getElementById("profileEmoji").textContent = p.species==="cat"?"🐱":"🐶";
}

/* ============================================================
   계정 · 클라우드 (Supabase)
   ============================================================ */
function cloud(){ return window.DGCloud || null; }
function cloudInfo(){
  var c=cloud(); if(c) return c.info();
  return {configured:false, available:false, status:"off", email:"", lastSync:0, error:"", offline:false, pending:null, recovery:false};
}
function clock(ts){ var d=new Date(ts); return pad(d.getHours())+":"+pad(d.getMinutes()); }
function cloudStatusText(i){
  if(i.status==="unavailable") return "라이브러리를 불러오지 못했습니다";
  if(i.status==="syncing") return "동기화 중…";
  if(i.status==="ask") return "이 기기 기록을 올릴지 묻는 중";
  if(i.status==="error") return i.error||"동기화하지 못했습니다";
  if(i.offline) return "오프라인 · 기기에 저장됨";
  if(i.email) return i.lastSync ? ("계정에 저장됨 · "+clock(i.lastSync)) : "계정에 저장됨";
  return "체험 모드 · 이 기기에만 저장";
}
function cloudPill(i){
  var cls = i.email ? "g" : (i.status==="error"||i.status==="unavailable") ? "r" : (i.status==="syncing"||i.status==="ask") ? "a" : "n";
  var txt = i.email ? "로그인됨" : (i.status==="error"||i.status==="unavailable") ? "확인 필요" : "체험 모드";
  var ic = i.email ? "✓ " : (i.status==="error"||i.status==="unavailable") ? "! " : "· ";
  return '<span class="pill '+cls+'">'+ic+txt+'</span>';
}
function paintAcct(){
  var b=document.getElementById("acctBtn"), dot=document.getElementById("acctDot");
  if(!b) return;
  var i=cloudInfo();
  b.classList.toggle("on", !!i.email);
  b.classList.toggle("warn", i.status==="error"||i.status==="unavailable");
  b.setAttribute("aria-label", i.email ? ("계정 · "+i.email) : "로그인");
  if(dot) dot.hidden = !i.email;
}
function acctCardHTML(){
  var i=cloudInfo();
  var h='<div class="card"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px">'+
    '<b style="font-family:var(--disp);font-size:15px">두근 계정</b>'+cloudPill(i)+'</div>';
  if(!i.configured){
    h+='<div class="fine mt8">지금은 <b>체험 모드</b>입니다. 기록은 이 기기 브라우저에만 저장됩니다.</div>'+ 
      '<div class="note mt8">계정 저장은 앱에 Supabase 주소와 anon key(config.js)를 넣으면 켜집니다. 그전에도 지금처럼 그대로 쓸 수 있습니다.</div>';
  } else if(i.email){
    h+='<div class="kv mt8"><div class="k">이메일</div><div class="v">'+esc(i.email)+'</div></div>'+
      '<div class="kv"><div class="k">상태</div><div class="v">'+esc(cloudStatusText(i))+'</div></div>'+
      '<div class="btnrow mt12"><button class="btn primary" data-act="authSync">지금 동기화</button><button class="btn" data-act="authOut">로그아웃</button></div>'+
      '<button class="btn ghost wide mt8" style="color:var(--sky)" data-act="authPwChange">비밀번호 변경</button>'+
      '<div class="fine mt8">로그인하면 이 기기와 계정의 기록을 합칩니다. 계정 기록은 두근 서버(Supabase)에 저장되고 다른 사람은 볼 수 없습니다.</div>';
  } else {
    h+='<div class="fine mt8">로그인하면 기록이 계정에 저장되어 기기를 바꾸거나 브라우저를 지워도 이어집니다. 로그인하지 않아도 지금처럼 그대로 쓸 수 있습니다.</div>'+ 
      '<button class="btn primary wide mt12" data-act="acct">로그인 · 회원가입</button>';
    if(i.status==="error"||i.status==="unavailable") h+='<div class="note mt8">'+esc(cloudStatusText(i))+'</div>';
  }
  h+='</div>';
  return h;
}
var AUTH_SEG=[["in","로그인"],["up","회원가입"]];
function authSheetBody(){
  var i=cloudInfo(), mode=state.authMode||"in";
  if(!i.configured){
    return '<div class="fine">지금은 체험 모드입니다. 기록은 이 기기 브라우저에만 저장됩니다.</div>'+
      '<div class="card flat mt12" style="background:var(--paper2)"><div class="fine">계정 저장을 켜려면 앱에 Supabase 설정이 필요합니다. 관리자: config.js 의 <b>SUPABASE_URL</b>·<b>SUPABASE_ANON_KEY</b> 를 채우고, Supabase SQL Editor 에서 <b>supabase/schema.sql</b> 을 실행하세요.</div></div>'+
      '<button class="btn wide mt12" data-act="sheetclose">체험 모드로 계속</button>';
  }
  var h='<div class="seg">'+AUTH_SEG.map(function(x){
    return '<button data-act="authMode" data-v="'+x[0]+'" class="'+(mode===x[0]?"on":"")+'">'+x[1]+'</button>';
  }).join("")+'</div>';
  if(state.authMsg) h+='<div class="authmsg mt12">'+esc(state.authMsg)+'</div>';
  h+='<label class="field mt12"><span>이메일</span><input class="inp" id="authEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" value="'+esc(state.authEmail||"")+'"></label>'+ 
    '<label class="field"><span>비밀번호'+(mode==="up"?" (6자 이상)":"")+'</span><input class="inp" id="authPw" type="password" autocomplete="'+(mode==="up"?"new-password":"current-password")+'"></label>';
  if(mode==="up") h+='<label class="field"><span>비밀번호 확인</span><input class="inp" id="authPw2" type="password" autocomplete="new-password"></label>';
  h+='<button class="btn primary wide mt12" data-act="authDo">'+(mode==="up"?"가입하고 시작":"로그인")+'</button>';
  if(mode==="in") h+='<button class="btn ghost wide mt8" style="color:var(--sky)" data-act="authForgot">비밀번호를 잊었나요?</button>';
  h+='<div class="fine mt12">'+(mode==="up"
    ? "가입하면 메일함으로 인증 메일이 갑니다. 링크를 누른 뒤 로그인하세요. 보호자 이름·연락처·결제정보는 받지 않습니다."
    : "로그인하면 이 기기의 기록과 계정 기록을 합칩니다. 언제든 로그아웃할 수 있고, 이 기기 기록은 그대로 남습니다.")+'</div>';
  return h;
}
function openAuth(mode,msg){
  state.authMode=mode||state.authMode||"in";
  state.authMsg=msg||"";
  state.sheetKind="auth";
  sheet("두근 계정", authSheetBody());
}
function acctSheetBody(){
  var i=cloudInfo();
  return '<div class="kv"><div class="k">이메일</div><div class="v">'+esc(i.email)+'</div></div>'+
    '<div class="kv"><div class="k">상태</div><div class="v">'+esc(cloudStatusText(i))+'</div></div>'+
    '<div class="btnrow mt12"><button class="btn primary" data-act="authSync">지금 동기화</button><button class="btn" data-act="authOut">로그아웃</button></div>'+
    '<button class="btn ghost wide mt8" style="color:var(--sky)" data-act="authPwChange">비밀번호 변경</button>'+
    '<div class="fine mt8">계정 기록은 두근 서버(Supabase)에 저장되고, 로그인한 본인만 볼 수 있습니다.</div>';
}
function openPwChange(msg){
  state.sheetKind="pw";
  sheet("비밀번호 변경", (msg?'<div class="authmsg mt12">'+esc(msg)+'</div>':'')+
    '<label class="field'+(msg?' mt12':'')+'"><span>새 비밀번호 (6자 이상)</span><input class="inp" id="pwNew" type="password" autocomplete="new-password"></label>'+
    '<label class="field"><span>새 비밀번호 확인</span><input class="inp" id="pwNew2" type="password" autocomplete="new-password"></label>'+
    '<button class="btn primary wide mt12" data-act="authPwDo">바꾸기</button>');
}
function migrationSheet(p){
  state.sheetKind="migrate";
  sheet("이 기기 기록을 계정으로 옮길까요?",
    '<p class="fine">이 계정에는 아직 기록이 없습니다. 이 기기에 있는 기록을 올리면 다른 기기에서도 볼 수 있습니다.</p>'+
    '<div class="kv mt12"><div class="k">검사 수치</div><div class="v">'+Number(p.labs||0)+'개 항목</div></div>'+
    '<div class="kv"><div class="k">진료·상태 기록</div><div class="v">'+Number(p.notes||0)+'건</div></div>'+
    '<div class="card flat mt12" style="background:var(--paper2)"><div class="fine">올리지 않아도 이 기기 기록은 그대로 남습니다. 나중에 설정에서 올릴 수 있습니다.</div></div>'+
    '<div class="btnrow mt12"><button class="btn primary" data-act="authMigrate">올리기</button><button class="btn" data-act="authSkip">나중에</button></div>');
}
/* --- 계정 동작 --- */
function authSubmit(){
  var c=cloud(); if(!c) return;
  var mode=state.authMode||"in";
  var em=((document.getElementById("authEmail")||{}).value||"").trim();
  var pw=(document.getElementById("authPw")||{}).value||"";
  state.authEmail=em;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ openAuth(mode,"이메일 주소를 확인해 주세요"); return; }
  if(pw.length<6){ openAuth(mode,"비밀번호는 6자 이상으로 정해 주세요"); return; }
  if(mode==="up"){
    var pw2=(document.getElementById("authPw2")||{}).value||"";
    if(pw!==pw2){ openAuth(mode,"비밀번호 확인이 서로 다릅니다"); return; }
  }
  var btn=document.querySelector("#sheetBody .btn.primary");
  if(btn){ btn.disabled=true; btn.textContent=(mode==="up"?"가입 중…":"로그인 중…"); }
  var run = mode==="up" ? c.signUp(em,pw) : c.signIn(em,pw);
  run.then(function(r){
    if(r && r.signedIn===false){ openAuth("in","가입 확인 메일을 보냈습니다. 메일함에서 링크를 누른 뒤 로그인해 주세요."); return; }
    state.authMsg=""; state.authEmail="";
    closeSheet(); paintAcct();
    if(state.tab==="settings") renderSettings();
    toast(mode==="up"?"가입했습니다":"로그인했습니다");
  }).catch(function(e){ openAuth(mode, (e&&e.message)||"처리하지 못했습니다"); });
}
function authSendReset(){
  var c=cloud(); if(!c) return;
  var em=(state.authEmail||"").trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ openAuth("in","이메일 주소를 확인해 주세요"); return; }
  var btn=document.querySelector("#sheetBody .btn.primary");
  if(btn){ btn.disabled=true; btn.textContent="보내는 중…"; }
  c.resetPassword(em).then(function(){
    state.sheetKind="reset";
    sheet("메일을 보냈습니다", '<p class="fine">'+esc(em)+' 로 재설정 메일을 보냈습니다. 메일함을 확인해 주세요.</p>'+
      '<p class="fine">메일의 링크를 누르면 이 앱으로 돌아와 새 비밀번호를 정할 수 있습니다. 메일이 보이지 않으면 스팸함도 확인해 주세요.</p>'+
      '<button class="btn primary wide mt12" data-act="sheetclose">확인</button>');
  }).catch(function(e){ openAuth("in", (e&&e.message)||"메일을 보내지 못했습니다"); });
}
function authPwFlow(){
  var c=cloud(); if(!c) return;
  var a=(document.getElementById("pwNew")||{}).value||"", b=(document.getElementById("pwNew2")||{}).value||"";
  if(a.length<6){ openPwChange("비밀번호는 6자 이상으로 정해 주세요"); return; }
  if(a!==b){ openPwChange("비밀번호 확인이 서로 다릅니다"); return; }
  var btn=document.querySelector("#sheetBody .btn.primary");
  if(btn){ btn.disabled=true; btn.textContent="바꾸는 중…"; }
  c.updatePassword(a).then(function(){ closeSheet(); toast("비밀번호를 바꿨습니다"); })
    .catch(function(e){ openPwChange((e&&e.message)||"바꾸지 못했습니다"); });
}
function authSyncFlow(){
  var c=cloud(); if(!c) return;
  if(!cloudInfo().email){ openAuth("in",""); return; }
  var btn=document.querySelector("#sheetBody .btn.primary");
  if(btn){ btn.disabled=true; btn.textContent="동기화 중…"; }
  c.sync("manual").then(function(n){
    paintAcct(); if(state.tab==="settings") renderSettings();
    if(n && n.pending){ migrationSheet(n.pending); return; }
    closeSheet();
    toast((n&&n.status==="error") ? (n.error||"동기화하지 못했습니다") : "동기화했습니다");
  }).catch(function(){ closeSheet(); toast("동기화하지 못했습니다"); });
}
function authMigrateFlow(){
  var c=cloud(); if(!c) return;
  var btn=document.querySelector("#sheetBody .btn.primary");
  if(btn){ btn.disabled=true; btn.textContent="올리는 중…"; }
  c.upload().then(function(){
    closeSheet(); paintAcct(); if(state.tab==="settings") renderSettings();
    toast("계정에 올렸습니다");
  }).catch(function(e){ closeSheet(); toast((e&&e.message)||"올리지 못했습니다"); });
}
function afterCloudChange(i){
  paintAcct();
  var a=document.activeElement, typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
  if(!typing) render(state.tab);
  if(i.recovery && state.sheetKind!=="pw"){ openPwChange(""); return; }
  if(i.pending && !state.sheetKind){ migrationSheet(i.pending); }
}

/* ---------------- render dispatch ---------------- */
function render(tab){
  if(tab==="home") renderHome();
  else if(tab==="test") renderTest();
  else if(tab==="food") renderFood();
  else if(tab==="feed") renderFeed();
  else if(tab==="market") renderMarket();
  else if(tab==="more") renderMore();
  else if(tab==="pedia") renderPedia();
  else if(tab==="care") renderCare();
  else if(tab==="settings") renderSettings();
  paintPoints(); paintPet(); paintAcct();
}

/* ============================================================
   HOME
   ============================================================ */
function dayChecks(){ return store.get("daily."+todayISO(),{}); }
function toggleDay(id,pt){
  var c=dayChecks();
  if(c[id]){ delete c[id]; store.set("daily."+todayISO(),c); }
  else { c[id]=1; store.set("daily."+todayISO(),c); addPts(pt,"기록 완료"); }
  renderHome(); paintPoints();
}
var DAY_ITEMS=[
 {id:"meal1", t:"아침 식단 기록", pt:10},
 {id:"meal2", t:"저녁 식단 기록", pt:10},
 {id:"walk",  t:"산책 인증", pt:10},
 {id:"water", t:"물그릇 갈기", pt:5},
 {id:"med",   t:"약·영양제 확인", pt:5}
];
function renderHome(){
  var p=pet(), c=conds(), labs=enteredLabs();
  var hct=labVal("hct"), bun=labVal("bun"), crea=labVal("crea");
  var join=joinedCount(), goal=D.GROUPBUY.goal, pct=Math.min(100,Math.round(join/goal*100));
  var chk=dayChecks();
  var done=DAY_ITEMS.filter(function(i){return chk[i.id];}).length;
  var leftPts=DAY_ITEMS.filter(function(i){return !chk[i.id];}).reduce(function(a,i){return a+i.pt;},0);

  var stat=function(id,label,dec){
    var r=labVal(id); if(!r) return {b:"—",s:label+" 미입력",cls:""};
    var st=labStatus(id,r.v);
    return {b:fmt(r.v,dec), s:label+(st==="high"?" 높음":st==="low"?" 낮음":" 범위 안"), cls:(st==="high"||st==="low")?"warn":""};
  };
  var s1=stat("hct","HCT",0), s2=stat("bun","BUN",0), s3=stat("crea","CREA",1);
  var abnormal=abnormalLabs();
  var stage=stageLevel();

  var html=
  '<div class="wrap">'+
    '<div class="gb" style="padding:20px 18px 18px;margin-bottom:14px;background:linear-gradient(150deg,#173A2E,#21503F 62%,#2A5B45)">'+
      '<div class="gb-k">'+esc(p.name)+'의 기록 · '+todayISO()+'</div>'+
      '<h1 style="font-size:24px;margin:6px 0 4px;color:#FFF8EA">정기 피검사, 그다음은 먹거리</h1>'+
      '<p style="font-size:12.5px;color:rgba(250,241,224,.78);line-height:1.6">수치는 검사지 범위로 읽고,<br>먹거리는 그 수치에 맞춰 고릅니다.</p>'+
      '<div class="hero-stats">'+
        '<div class="hero-stat '+(hct&&labStatus("hct",hct.v)!=="ok"?"warn":"")+'"><b>'+(hct?fmt(hct.v,0):"—")+'</b><span>HCT '+(hct?dateShort(hct.date)||"최근":"미입력")+'</span></div>'+
        '<div class="hero-stat '+(bun&&labStatus("bun",bun.v)!=="ok"?"warn":"")+'"><b>'+(bun?fmt(bun.v,0):"—")+'</b><span>BUN '+(bun?dateShort(bun.date)||"최근":"미입력")+'</span></div>'+
        '<div class="hero-stat '+(crea&&labStatus("crea",crea.v)!=="ok"?"warn":"")+'"><b>'+(crea?fmt(crea.v,1):"—")+'</b><span>CREA '+(crea?dateShort(crea.date)||"최근":"미입력")+'</span></div>'+
        '<div class="hero-stat"><b>'+money(pts())+'</b><span>두근 포인트</span></div>'+
      '</div>'+
      '<div class="hero-row">'+
        '<button class="hero-btn solid" data-act="go" data-tab="test"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3v6.2L4.6 17a2.4 2.4 0 0 0 2.1 3.6h10.6a2.4 2.4 0 0 0 2.1-3.6L15 9.2V3"/></svg>검사지 읽기</button>'+
        '<button class="hero-btn" data-act="go" data-tab="food"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 3v8a3 3 0 0 0 3 3V3M18 3c-1.8 1.2-2.6 3-2.6 5.4 0 2 .9 3.4 2.6 4.6V21"/></svg>오늘 먹거리</button>'+
        '<button class="hero-btn" data-act="go" data-tab="feed"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="12" cy="12" r="3"/></svg>피드</button>'+
      '</div>'+
    '</div>';

  /* 아이 카드 */
  html += '<div class="card"><div class="petcard">'+
    '<div class="petface">'+(isCat()?"🐱":"🐶")+'</div>'+
    '<div class="who"><div class="nm">'+esc(p.name)+'</div>'+
      '<div class="mt">'+esc(p.species==="cat"?"고양이":"강아지")+' · '+esc(p.age||"-")+'살 · '+esc(p.weight||"-")+'kg'+(p.skin?' · 피부 알러지':'')+'</div></div>'+
    '<button class="edit" data-act="go" data-tab="settings">프로필</button></div>';

  if(abnormal.length){
    html += '<div class="divider"></div><div style="font-size:12px;color:var(--ink3);margin-bottom:6px">검사지 기준을 벗어난 항목</div><div class="tagline">'+
      abnormal.map(function(x){ return '<span class="pill '+(x.st==="high"?"r":"b")+'">'+x.l.name+' '+fmt(x.v,byId(x.l.id).dec)+(x.st==="high"?" ▲":" ▼")+'</span>'; }).join("")+
      '</div><div class="tagline">'+condLabels(c).map(function(t){return '<span class="pill a">'+t+'</span>';}).join("")+'</div>';
  } else {
    html += '<div class="note">검사 수치를 넣으면 이 아이에게 맞는 먹거리와 제품을 골라 드립니다.</div>';
  }
  html += '</div>';

  /* 오늘 기록 */
  html += '<div class="sec" style="margin-top:16px"><div class="sec-h"><h2>오늘의 기록</h2><span class="more">'+done+'/'+DAY_ITEMS.length+' · +'+leftPts+'P 남음</span></div>'+
    '<div class="card">'+DAY_ITEMS.map(function(i){
      var on=!!chk[i.id];
      return '<div class="check'+(on?" on":"")+'"><button data-act="day" data-id="'+i.id+'" data-pt="'+i.pt+'" aria-label="'+esc(i.t)+'">'+
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg></button>'+
        '<span class="txt">'+i.t+'</span><span class="pt">+'+i.pt+'P</span></div>';
    }).join("")+'</div>'+
    '<div class="note">식단·산책을 기록하면 포인트가 쌓입니다. 포인트는 공동구매와 제휴 서비스에 쓰입니다.</div></div>';

  /* 공구 */
  html += '<div class="sec"><div class="sec-h"><h2>이번 달 공동구매</h2><button class="more" data-act="go" data-tab="market">전체</button></div>'+
    '<div class="card">'+
      '<div style="display:flex;align-items:baseline;gap:8px"><b style="font-family:var(--disp);font-size:16px">100명 모이면 40%</b><span class="pill d">'+join+'/100</span></div>'+
      '<div class="gauge" style="height:10px;margin-top:10px"><div class="band" style="left:0;width:100%"></div><div class="pin" style="left:'+Math.max(0,Math.min(99.5,pct))+'%"></div></div>'+
      '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--ink3);margin-top:6px"><span>'+pct+'% 참여</span><span>'+(goal-join)+'명 남음</span></div>'+
      '<div class="btnrow mt12"><button class="btn primary sm" data-act="go" data-tab="market">제품 보기</button>'+
      '<button class="btn sm" data-act="reserveOpen" data-id="p1">예약하기</button></div>'+
    '</div></div>';

  /* 피드 미리보기 */
  var ps=posts().slice(0,2);
  html += '<div class="sec"><div class="sec-h"><h2>두근 피드</h2><button class="more" data-act="go" data-tab="feed">더 보기</button></div>'+
    ps.map(function(x){
      return '<div class="post"><div class="post-h"><div class="pf">'+(x.kind==="cat"?"🐱":"🐶")+'</div>'+
        '<div class="who"><div class="nm">'+esc(x.pet)+'</div><div class="mt">'+esc(x.age)+' · '+esc(x.tag)+' · '+x.hours+'시간 전</div></div>'+
        '<span class="pill '+(x.likes>=30?"d":"n")+'">찜 '+x.likes+'</span></div>'+
        '<div class="post-body"><div class="cap">'+esc(x.txt)+'</div></div></div>';
    }).join("")+
    '<button class="btn wide mt8" data-act="go" data-tab="feed">식단·산책 인증하고 포인트 받기</button></div>';

  /* 바로가기 */
  html += '<div class="sec"><div class="sec-h"><h2>더 알아보기</h2></div><div class="tiles">'+
    '<button class="tile" data-act="go" data-tab="pedia"><span class="em">📖</span><b>Pet 백과사전</b><span>'+D.BREEDS.length+'종 견종·묘종</span></button>'+
    '<button class="tile" data-act="go" data-tab="care"><span class="em">🏠</span><b>이웃 돌봄·화식</b><span>3단계 인증 호스트</span></button>'+
    '<button class="tile" data-act="go" data-tab="care"><span class="em">✂️</span><b>투명 미용</b><span>추가금 사전 고지</span></button>'+
    '<button class="tile" data-act="go" data-tab="care"><span class="em">🕯️</span><b>마지막 배웅</b><span>투명 가격 상조</span></button>'+
  '</div></div>';

  /* 안전 고지 */
  html += '<div class="card flat" style="background:var(--paper2)"><div class="fine">'+
    D.SAFETY.notice.map(function(t){return "· "+t;}).join("<br>")+'</div></div>';

  html += '</div>';
  setScreen("scr-home", html);
}

/* ============================================================
   TEST — 수치 / 증상 / 검사비 / 질문
   ============================================================ */
function renderTest(){
  var seg = state.seg.test;
  var head='<div class="wrap"><div class="seg">'+
    [["labs","수치"],["sym","증상"],["cost","검사비"],["q","질문"]].map(function(x){
      return '<button data-act="segTest" data-v="'+x[0]+'" class="'+(seg===x[0]?"on":"")+'">'+x[1]+'</button>';
    }).join("")+'</div>';
  var body = seg==="labs"?testLabs():seg==="sym"?testSym():seg==="cost"?testCost():testQ();
  setScreen("scr-test", head + body + '</div>');
}

function testLabs(){
  var si = store.get("units","mg")==="si";
  var abnormal=abnormalLabs();
  var html='<div class="card" style="background:var(--paper2);border-color:var(--line2)">'+
    '<div style="display:flex;align-items:center;gap:8px"><b style="font-family:var(--disp);font-size:15px">검사지의 참고범위가 기준입니다</b>'+
    '<button class="pill n" data-act="si" style="margin-left:auto">'+ (si?"SI 단위":"mg/dL") +'</button></div>'+
    '<div class="fine" style="margin-top:6px">앱이 정상/비정상을 판정하지 않습니다. 결과지에 인쇄된 범위를 넣으면 그 범위로만 표시합니다.</div></div>';

  html += '<div class="card">';
  D.LABS.forEach(function(l){
    var r=labVal(l.id), st=r?labStatus(l.id,r.v):null;
    var rng=rngOf(l.id);
    var pill = st? '<span class="pill '+(st==="ok"?"g":st==="high"?"r":"b")+'">'+(st==="ok"?"범위 안":st==="high"?"높음":"낮음")+'</span>' : '<span class="pill n">미입력</span>';
    var gauge="";
    if(r&&rng){
      var lo=rng.lo, hi=rng.hi, span=(hi-lo)||1;
      var min=lo-span*0.6, max=hi+span*0.6, w=max-min;
      var bp=Math.max(0,Math.min(100,(lo-min)/w*100)), bw=Math.min(100-bp,(hi-lo)/w*100);
      var pv=Math.max(0,Math.min(100,(r.v-min)/w*100));
      gauge='<div class="gauge '+(st==="high"?"hi":st==="low"?"lo":"")+'"><div class="band" style="left:'+bp+'%;width:'+bw+'%"></div><div class="pin" style="left:'+Math.max(0,Math.min(99,pv))+'%"></div></div>';
    }
    html += '<div class="lab">'+
      '<div class="lab-h"><span class="nm">'+l.name+'</span><span class="ko">'+l.ko+'</span><span class="sp">'+pill+'</span></div>'+
      '<div class="lab-v">'+
        '<input class="inp labinp" data-id="'+l.id+'" inputmode="decimal" placeholder="—" value="'+(r?fmt(r.v,l.dec):"")+'">'+
        '<span class="unit">'+l.unit+'</span>'+
        '<span class="rng">검사지 범위<br><b>'+fmt(rng.lo,l.dec)+" ~ "+fmt(rng.hi,l.dec)+(rng.custom?" (직접)":"")+'</b></span>'+
      '</div>'+ gauge +
      (r? '<div class="lab-ex on" style="font-size:11.5px;color:var(--ink3)">'+(r.date?dateShort(r.date)+" 기록 · ":"")+(st==="high"?esc(l.high):st==="low"?esc(l.low):esc(l.what))+'</div>':'')+
      '<div style="display:flex;gap:6px;margin-top:6px">'+
        '<button class="pill n" data-act="rngtog" data-id="'+l.id+'">범위 직접 입력</button>'+
        '<button class="pill n" data-act="labq" data-id="'+l.id+'">병원에 물을 것</button>'+
      '</div>'+
      '<div class="rngedit" id="rng-'+l.id+'"><input class="inp" id="rlo-'+l.id+'" inputmode="decimal" placeholder="최소" value="'+(rng.custom?fmt(rng.lo,l.dec):"")+'">'+
        '<input class="inp" id="rhi-'+l.id+'" inputmode="decimal" placeholder="최대" value="'+(rng.custom?fmt(rng.hi,l.dec):"")+'">'+
        '<button class="btn sm" data-act="rngsave" data-id="'+l.id+'">저장</button></div>'+
    '</div>';
  });
  html += '</div>';

  if(abnormal.length){
    html += '<div class="card"><b style="font-family:var(--disp);font-size:15px">이 수치로 본 먹거리</b>'+
      '<div class="tagline">'+condLabels(conds()).map(function(t){return '<span class="pill a">'+t+'</span>';}).join("")+'</div>'+
      '<div class="btnrow mt12"><button class="btn primary" data-act="goFood">먹거리 가이드 열기</button></div></div>';
  }
  html += '<div class="card flat"><div class="fine">'+D.SAFETY.lab+'</div></div>';
  return html;
}

function testSym(){
  var lvl=stageLevel(), sel=selectedSym();
  var html="";
  if(lvl!==null){
    var s=D.STAGE[lvl], key=stageKey(lvl);
    html += '<div class="stage '+key+'"><div class="k"><span class="lamp"></span>'+
      (lvl>=2?"지금 단계":"지켜보기 단계")+'</div><h3>'+s.t+'</h3><p>'+s.p+'</p></div>'+
      '<div class="dose"><div class="dose-col"><h5>집에서 할 일</h5><ul>'+D.HOME_TASK[lvl].do.map(function(x){return "<li>"+x+"</li>";}).join("")+'</ul></div>'+
      '<div class="dose-col"><h5>하지 말 것</h5><ul>'+D.HOME_TASK[lvl].no.map(function(x){return "<li>"+x+"</li>";}).join("")+'</ul></div></div>'+
      '<div class="btnrow mt12"><button class="btn primary" data-act="goCost">검사비 보기</button><button class="btn" data-act="clearSym">다시 체크</button></div>';
  } else {
    html += '<div class="card" style="background:var(--paper2);border-color:var(--line2)"><b style="font-family:var(--disp)">지금 걱정되는 항목만 골라 주세요</b>'+
      '<div class="fine" style="margin-top:5px">고르는 즉시 병원에 갈 시점을 4단계로 나눠 보여 드립니다. 진단이 아니라 준비입니다.</div></div>';
  }
  html += '<div class="card">';
  symGroups().forEach(function(g){
    var cur=symGet(g.id);
    html += '<div style="margin-bottom:14px"><div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">'+
      '<b style="font-size:13.5px">'+esc(g.ko)+'</b>'+(g.hint?'<span class="fine">'+esc(g.hint)+'</span>':'')+'</div>'+
      '<div class="tagline">'+g.opts.map(function(o,i){
        var on = cur===i;
        return '<button class="chip'+(on?" on":"")+'" data-act="sym" data-g="'+g.id+'" data-i="'+i+'">'+esc(o.ko)+'</button>';
      }).join("")+'</div></div>';
  });
  html += '</div>';
  html += '<div class="card flat"><div class="fine">'+D.SAFETY.notice[2]+'</div></div>';
  /* 질문 연결 */
  if(sel.length){
    html += '<div class="card"><b style="font-family:var(--disp);font-size:15px">이 증상으로 병원에 물을 것</b><ul class="bullets mt8">'+
      sel.slice(0,4).map(function(x){ return "<li>"+esc(x.g.ko)+" — "+esc(x.o.ko)+" 증상에서 무엇을 먼저 확인해야 하나요?</li>"; }).join("")+'</ul>'+
      '<div class="btnrow mt12"><button class="btn" data-act="goQ">질문 카드로 정리</button></div></div>';
  }
  return html;
}

function weightBucket(){ var w=num(pet().weight); if(w===null)return "w10"; return w<=7?"w5":w<=15?"w10":"w20"; }
function testCost(){
  var w=weightBucket(), cat=isCat();
  var html='<div class="card" style="background:var(--paper2);border-color:var(--line2)">'+
    '<b style="font-family:var(--disp);font-size:15px">같은 검사도 구성에 따라 9만 원과 50만 원이 됩니다</b>'+
    '<div class="fine" style="margin-top:6px">비싼 검사가 나쁜 것이 아니고, 싼 검사가 부실한 것도 아닙니다. 오늘 이 아이에게 무엇이 필요한지가 기준입니다.</div></div>';

  var b=D.PANEL.basic,f=D.PANEL.full;
  var fullExtra=f.items.filter(function(i){ return i[0]!=="핵심 패널 전체"; }).map(function(i){return i[0];});
  html += '<div class="cmp">'+
    '<div class="cmp-col hl"><h4>'+b.name+'</h4><div class="price">'+b.price+'</div><ul>'+
      b.items.map(function(i){return "<li><b>"+i[0]+"</b> "+i[1]+"</li>";}).join("")+'</ul></div>'+
    '<div class="cmp-col"><h4>'+f.name+'</h4><div class="price">'+f.price+'</div><ul>'+
      f.items.map(function(i){return "<li><b>"+i[0]+"</b></li>";}).join("")+'</ul></div>'+
  '</div>';
  html += '<div class="note">'+D.PANEL.note+'</div>';

  /* 증상별 필요 검사 */
  html += '<div class="sec" style="margin-top:16px"><div class="sec-h"><h2>증상별로 필요한 검사</h2></div><div class="card">'+
    D.PANEL_SYMPTOM.map(function(s,i){
      return '<div class="need-row" id="nd-'+i+'"><button class="pill n" data-act="psym" data-id="'+i+'">체크</button>'+
        '<div class="txt"><b>'+s.ko+'</b><small>'+s.need.join(" · ")+'</small></div></div>';
    }).join("")+'<div class="note">체크하면 그 항목이 오늘 검사 목록으로 정리됩니다(아래 표에 반영).</div></div></div>';

  /* 공시 진료비 */
  html += '<div class="sec"><div class="sec-h"><h2>공시 진료비</h2><span class="more">2025 조사</span></div>'+
    '<div class="card"><table class="tbl"><thead><tr><th>항목</th><th class="rt">중간값</th><th class="rt">평균</th></tr></thead><tbody>'+
    D.COST.rows.map(function(r){
      var key = r.byWeight ? w : "w5";
      var mid = (r.id==="inpatient"&&cat&&r.catMid)?r.catMid:r.mid[key];
      var avg = (r.id==="inpatient"&&cat&&r.catAvg)?r.catAvg:r.avg[key];
      return '<tr><td>'+r.ko+'</td><td class="rt mono">'+money(mid)+'</td><td class="rt mono" style="color:var(--ink3)">'+money(avg)+'</td></tr>';
    }).join("")+'</tbody></table>'+
    '<div class="note">체중 '+(w==="w5"?"~5kg":w==="w10"?"~10kg":"~20kg")+' 기준 · 단위 원<br>'+
    '출처: '+D.COST.source+'<br>공시에 없는 항목: '+D.COST.notListed.join(", ")+'</div></div></div>';

  html += '<div class="card"><b style="font-family:var(--disp);font-size:15px">알아 둘 권리</b><ul class="bullets mt8">'+
    '<li>전신마취를 동반한 수술·수혈 등은 예상 비용을 <b>미리 안내</b>받을 수 있습니다(수의사법 제19조, 생명이 위급한 경우 등 예외).</li>'+
    '<li>병원은 <b>게시한 금액보다 많이</b> 받을 수 없습니다(같은 법 제20조).</li>'+
    '<li>평균보다 비싸다고 과잉진료·위법은 아닙니다. 장비·야간·마취·입원 인력의 차이일 수 있습니다.</li></ul></div>';
  html += '<div class="card flat"><div class="fine">'+D.SAFETY.panel+'</div></div>';
  return html;
}

function testQ(){
  var html='<div class="card" style="background:var(--paper2);border-color:var(--line2)">'+
    '<b style="font-family:var(--disp);font-size:15px">다 읽지 말고, 지금 궁금한 3~4개만</b>'+
    '<div class="fine" style="margin-top:5px">질문은 순서가 중요합니다. 이해 → 결정 → 시간 → 위험 → 대안 → 비용 순으로 물으면 공격적으로 들리지 않습니다.</div></div>';

  var saved=store.get("q.checked",{});
  html += '<div class="card">'+D.QUESTIONS.map(function(q,i){
    var on=!!saved[i];
    return '<div class="check'+(on?" on":"")+'"><button data-act="qc" data-i="'+i+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg></button>'+
      '<span class="txt" style="font-size:13px">'+esc(q)+'</span></div>';
  }).join("")+'</div>';

  var picked=D.QUESTIONS.filter(function(q,i){return saved[i];});
  html += '<div class="btnrow mt12"><button class="btn primary" data-act="copyPicked">고른 질문 복사</button>'+
    '<button class="btn" data-act="copyAll">전체 복사</button></div>';

  /* 내 기록 */
  var recs=store.get("records",[]);
  html += '<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>내 기록</h2><button class="more" data-act="recAdd">+ 추가</button></div>'+
    '<div class="card tight">'+(recs.length?recs.map(function(r){
      return '<div class="rec"><div class="rec-h"><span>'+esc(r.date)+'</span><span class="pill n">'+esc(r.kind)+'</span><span class="del" data-act="recDel" data-id="'+esc(r.id)+'">삭제</span></div><div class="rec-b">'+esc(r.memo)+'</div></div>';
    }).join(""):'<div class="empty">아직 기록이 없습니다.<br>진료·전화·상태 변화를 남겨 두면 다음 진료가 빨라집니다.</div>')+'</div></div>';

  if(picked.length){
    html += '<div class="card mt12"><b style="font-family:var(--disp);font-size:14.5px">오늘 물어볼 질문</b><ol class="bullets mt8" style="padding-left:19px">'+
      picked.map(function(q){return "<li>"+esc(q)+"</li>";}).join("")+'</ol></div>';
  }
  return html;
}

/* ============================================================
   FOOD
   ============================================================ */
function renderFood(){
  var seg=state.seg.food;
  var head='<div class="wrap"><div class="seg">'+
    [["guide","오늘의 급여"],["product","성분·제품"],["skin","피부·샴푸"]].map(function(x){
      return '<button data-act="segFood" data-v="'+x[0]+'" class="'+(seg===x[0]?"on":"")+'">'+x[1]+'</button>';
    }).join("")+'</div>';
  var body = seg==="guide"?foodGuide():seg==="product"?foodProducts():foodSkin();
  setScreen("scr-food", head+body+'</div>');
}

function foodGuide(){
  var c=conds(), labels=condLabels(c);
  var hits=[];
  D.FOOD.good.forEach(function(r){
    var bucket=r.bucket||"good";
    if(c[r.cond]) hits.push({r:r,bucket:bucket});
  });
  var order={good:0,care:1,avoid:2};
  hits.sort(function(a,b){ return order[a.bucket]-order[b.bucket]; });

  var html='<div class="card" style="background:var(--paper2);border-color:var(--line2)">'+
    '<b style="font-family:var(--disp);font-size:15px">'+esc(pet().name)+'의 수치로 고른 먹거리</b>'+
    '<div class="tagline" style="margin-top:7px">'+(labels.length?labels.map(function(t){return '<span class="pill a">'+t+'</span>';}).join(""):'<span class="pill n">특이 수치 없음</span>')+'</div>'+
    (isCat()?'<div class="fine" style="margin-top:7px">고양이는 단백질 요구량이 높고, 신장질환에서는 <b>칼륨이 낮은 쪽</b>이 흔합니다. 단백질·칼륨을 일괄로 줄이지 말고 수치와 함께 상의하세요.</div>':'')+
  '</div>';

  if(!hits.length){
    html += '<div class="card"><b style="font-family:var(--disp)">기본 급여 원칙</b><ul class="bullets mt8">'+
      '<li>한 번에 많이 주지 말고 하루 2~3회 나눠 급여</li><li>물은 항상 신선하게, 그릇은 매일 세척</li>'+
      '<li>사료 교체는 7~10일간 10%씩 섞어서</li><li>사람 음식은 나눠 주지 않기(특히 기름진 것)</li></ul>'+
      '<div class="note">검사 수치를 입력하면 이 아이에게 맞는 항목이 자동으로 나옵니다.</div></div>';
  } else {
    hits.forEach(function(x){
      html += '<div class="food-g '+x.bucket+'"><div style="display:flex;align-items:center;gap:6px"><h4 style="flex:1">'+esc(x.r.t)+'</h4><span class="pill n">일반 영양 참고</span></div>'+
        '<div class="why">'+esc(x.r.why)+'</div><ul>'+x.r.items.map(function(i){return "<li>"+esc(i)+"</li>";}).join("")+'</ul></div>';
    });
  }

  /* 절대 금지 */
  html += '<div class="neverbox"><h4>항상 금지 — 종과 상관없이</h4>'+
    D.NEVER.map(function(n){ return '<div class="it"><b>'+esc(n.t)+'</b> · '+esc(n.why)+'</div>'; }).join("")+
    (isCat()?D.CAT_ONLY.map(function(n){ return '<div class="it"><b>'+esc(n.t)+'</b> · '+esc(n.why)+'</div>'; }).join(""):'')+
  '</div>';

  html += '<div class="btnrow mt12"><button class="btn primary" data-act="goProduct">수치에 맞는 제품 보기</button>'+
    '<button class="btn" data-act="copyFood">이 가이드 복사</button></div>';
  html += '<div class="card flat mt12"><div class="fine">'+D.SAFETY.food+'</div></div>';
  return html;
}

function foodProducts(){
  var cats=["전체","신장","췌장","피부","노령","간식","고양이"];
  var map={"신장":"kidney","췌장":"pancreas","피부":"skin","노령":"senior","간식":"간식","고양이":"cat"};
  var list=D.PRODUCTS.slice().map(function(p){ var s=scoreProduct(p); return {p:p,s:s}; });
  list.sort(function(a,b){ return b.s.score-a.s.score; });
  if(state.pfilter!=="전체"){
    var k=map[state.pfilter];
    list=list.filter(function(x){ return k==="간식"? x.p.kind==="간식" : (x.p.tags.indexOf(k)>=0 || (k==="cat"&&x.p.tags.indexOf("cat")>=0)); });
  }
  var html='<div class="chips">'+cats.map(function(c){
    return '<button class="chip'+(state.pfilter===c?" on":"")+'" data-act="pfilter" data-v="'+c+'">'+c+'</button>';
  }).join("")+'</div>';

  html += '<div class="card"><div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">'+
    '<b style="font-family:var(--disp);font-size:15px">성분으로 고르기</b><span class="pill g">수치 맞춤</span></div>'+
    '<div class="fine">원재료·조단백·조지방·인·나트륨·칼륨을 보고, 이 아이의 수치에 맞는 순서로 정렬했습니다.</div>';

  if(!list.length){ html += '<div class="empty">조건에 맞는 제품이 없습니다.</div>'; }
  list.forEach(function(x){
    var p=x.p, s=x.s, off=Math.round(p.price*(1-D.GROUPBUY.discount));
    html += '<div class="prod"><div class="thumb">'+(p.kind==="간식"?"🦴":p.kind==="샴푸"?"🧴":p.kind==="영양제"?"💊":p.kind==="습식"?"🥫":"🥣")+'</div>'+
      '<div class="body"><div class="nm">'+esc(p.name)+'</div>'+
        '<div class="mt">'+esc(p.kind)+' · '+esc(p.brand)+(p.kg?" · "+p.kg+"kg":"")+'</div>'+
        '<div class="nutri"><span>단백 '+p.prot+'%</span><span>지방 '+p.fat+'%</span><span>인 '+p.phos+'%</span><span>나트륨 '+p.na+'%</span><span>칼륨 '+p.k+'%</span></div>'+
        '<div class="price">40% 공구가 '+money(off)+'원 <s>권장 '+money(p.price)+'</s></div>'+
        (s.warns.length?'<div class="warnlist">'+s.warns.slice(0,2).map(function(w){return '<div class="w">'+esc(w)+'</div>';}).join("")+'</div>':'')+
      '</div>'+
      '<div class="right">'+(s.score>0?'<span class="match">적합 '+s.score+'</span>':'')+
        '<button class="btn sm" data-act="pdetail" data-id="'+p.id+'">보기</button></div></div>';
  });
  html += '</div>';
  html += '<div class="card flat"><div class="fine">'+D.SAFETY.food+'<br>제품은 사업 예시(데모) 카탈로그입니다. 실제 성분 표시는 제조사 표시를 따릅니다.</div></div>';
  return html;
}

function foodSkin(){
  var st=store.get("skin.check",{});
  var html='<div class="card"><b style="font-family:var(--disp);font-size:16px">피부병은 두 축입니다</b>'+
    '<div class="fine" style="margin-top:5px">① 씻고 말리는 방법 ② 먹는 단백질. 이 두 가지가 8할입니다.</div>'+
    '<div class="g2 mt12"><div class="dose-col"><h5>① 샴푸·건조</h5><ul>'+
      D.SKIN.shampoo.slice(0,3).map(function(x){return "<li><b>"+esc(x.t)+"</b></li>";}).join("")+'</ul></div>'+
      '<div class="dose-col"><h5>② 먹거리</h5><ul>'+D.SKIN.food.slice(0,3).map(function(x){return "<li>"+esc(x)+"</li>";}).join("")+'</ul></div></div></div>';

  html += '<div class="sec"><div class="sec-h"><h2>샴푸 고르기</h2></div><div class="card">'+
    D.SKIN.shampoo.map(function(x,i){
      return '<div class="food-g" style="border-left:3px solid var(--sky);padding:11px 12px;margin-bottom:8px"><h4 style="font-size:13.5px">'+esc(x.t)+'</h4><div class="why" style="margin:0">'+esc(x.d)+'</div></div>';
    }).join("")+'</div></div>';

  html += '<div class="sec"><div class="sec-h"><h2>오늘의 피부 체크</h2><span class="more">매일 3분</span></div><div class="card">'+
    ["주름(코·입 주변)을 말렸다","발가락 사이를 말렸다","귀 안쪽을 말렸다","사료·간식을 바꾼 날을 적었다","긁는 부위를 사진으로 남겼다"].map(function(t,i){
      var on=!!st[i];
      return '<div class="check'+(on?" on":"")+'"><button data-act="skinc" data-i="'+i+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M4 12.5l5 5L20 6.5"/></svg></button><span class="txt">'+t+'</span></div>';
    }).join("")+'</div>'+
    '<div class="btnrow mt12"><button class="btn primary" data-act="pfilterGo" data-v="피부">피부용 제품 보기</button></div></div>';

  html += '<div class="card flat"><div class="fine">곰팡이·세균 감염이 의심되면 약용 샴푸보다 먼저 원인 검사(스크래핑·배양)가 필요합니다.</div></div>';
  return html;
}

/* ============================================================
   FEED
   ============================================================ */
function renderFeed(){
  var ps=posts();
  var week=ps.slice().sort(function(a,b){return b.likes-a.likes;}).slice(0,3);
  var html='<div class="wrap">';
  html += '<div class="card" style="background:linear-gradient(140deg,var(--deep),var(--deep2));color:var(--deep-ink);border:0">'+
    '<div class="gb-k">DOOGOON FEED</div><h2 style="font-size:19px;color:#FFF8EA;margin:5px 0 4px">반려동물만 올라오는 피드</h2>'+
    '<p style="font-size:12.5px;color:rgba(250,241,224,.78)">식단·산책을 인증하면 두근 포인트가 쌓이고,<br>이주의·이달의 베스트 좋아요가 됩니다.</p>'+
    '<div class="btnrow mt12"><button class="btn" style="background:#F7E7C8;border-color:transparent;color:#173A2E" data-act="postOpen">오늘 인증하기</button>'+
    '<button class="btn" style="background:rgba(255,253,247,.12);border-color:rgba(255,253,247,.3);color:#FFF8EA" data-act="rankOpen">랭킹 보기</button></div></div>';

  html += '<div class="sec" style="margin-top:16px"><div class="sec-h"><h2>이주의 베스트</h2><span class="more">좋아요 순</span></div>'+
    '<div class="card tight">'+week.map(function(p,i){
      return '<div class="rank-row'+(i===0?" top":"")+'"><span class="rank-no">'+(i+1)+'</span><span class="nm">'+esc(p.pet)+' · '+esc(p.tag)+'</span><span class="lk">♥ '+p.likes+'</span></div>';
    }).join("")+'<div class="note">1등 '+esc(week[0].pet)+' — '+(week[0].likes>=30?"인증 이웃 돌봄 1박 이용권 후보":"참여자 부족")+'</div></div></div>';

  /* 같은 상태 아이들 · 동네 산책 */
  var labs=abnormalLabs();
  var myConds=condLabels(conds());
  html += '<div class="sec"><div class="sec-h"><h2>같은 상태의 아이들</h2><span class="more">'+(myConds.length?myConds[0]:"노령")+'</span></div>'+
    '<div class="card">'+
    D.PEERS.map(function(x){
      return '<div class="hero-mini"><div class="ic">'+(x.kind==="cat"?"🐱":"🐶")+'</div>'+
        '<div style="flex:1;min-width:0"><div class="t">'+esc(x.pet)+' <span class="pill n">'+esc(x.cond)+'</span></div>'+
        '<div class="s">'+esc(x.diet)+' · '+esc(x.walk)+'</div></div></div>';
    }).join("")+
    '<div class="divider"></div>'+
    D.WALKS.map(function(w){
      return '<div class="hero-mini"><div class="ic">🗺️</div><div style="flex:1"><div class="t">'+esc(w.name)+'</div>'+
        '<div class="s">'+esc(w.area)+' · '+esc(w.km)+' · '+esc(w.flat)+'</div></div></div>';
    }).join("")+
    '<div class="note">같은 수치·같은 나이의 아이들이 실제로 먹고 걷는 것을 봅니다. 산책 코스는 보호자 제보입니다.</div></div></div>';

  html += '<div class="sec"><div class="sec-h"><h2>피드</h2><button class="more" data-act="postOpen">+ 올리기</button></div>';
  ps.forEach(function(p){
    var likes=myLikes();
    html += '<div class="post"><div class="post-h"><div class="pf">'+(p.kind==="cat"?"🐱":"🐶")+'</div>'+
      '<div class="who"><div class="nm">'+esc(p.pet)+'</div><div class="mt">'+esc(p.age)+' · '+esc(p.tag)+' · '+(p.hours<1?"방금":p.hours+"시간 전")+'</div></div>'+
      (p.stamp?'<span class="stampbadge">오늘 인증</span>':'')+'</div>'+
      (p.photo?'<div class="post-img"><img src="'+p.photo+'" alt=""></div>':'')+
      '<div class="post-body"><div class="cap">'+esc(p.txt)+'</div>'+
        '<div class="post-foot"><button class="like'+(likes[p.id]?" on":"")+'" data-act="like" data-id="'+p.id+'">'+
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-7-9.3A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.7C19 15.6 12 20 12 20Z"/></svg>'+
          p.likes+'</button>'+
          '<span class="fine">'+(p.mine?"내가 좋아요":"")+'</span></div>'+
      '</div></div>';
  });
  html += '</div>';

  html += '<div class="card"><b style="font-family:var(--disp);font-size:15px">보상 안내</b><ul class="bullets mt8">'+
    '<li>'+esc(D.REWARD.weekly)+'</li><li>'+esc(D.REWARD.monthly)+'</li><li>'+esc(D.REWARD.rule)+'</li></ul>'+
    '<div class="note">보상 원가는 공구 마진과 브랜드 협찬으로 충당하는 구조입니다(제안서 참조).</div></div>';
  html += '</div>';
  setScreen("scr-feed", html);
}

/* ============================================================
   MARKET
   ============================================================ */
function renderMarket(){
  var join=joinedCount(), goal=D.GROUPBUY.goal, pct=Math.round(join/goal*100);
  var mine=myReserve();
  var html='<div class="wrap">';
  html += '<div class="gb"><div class="gb-k">공동구매 · '+D.GROUPBUY.title+'</div>'+
    '<div class="off">40%<small> 할인</small></div>'+
    '<h3>'+goal+'명이 모이면 이 가격</h3>'+
    '<div class="gbar"><i style="width:'+Math.min(100,pct)+'%"></i></div>'+
    '<div class="cnt"><span>참여 <b>'+join+'</b>명</span><span>'+(goal-join)+'명 남음</span></div>'+
    '<div class="acts"><button class="btn solid" data-act="reserveOpen" data-id="p1">'+(mine?"예약 변경":"예약하기")+'</button>'+
    '<button class="btn" style="background:rgba(255,253,247,.12);border-color:rgba(255,253,247,.3);color:#FFF8EA" data-act="gbTerms">조건 보기</button></div>'+
    '<div class="fine" style="color:rgba(250,241,224,.6);margin-top:10px">'+esc(D.GROUPBUY.terms)+'</div></div>';

  if(mine){
    html += '<div class="card mt12" style="border-color:color-mix(in srgb,var(--green) 30%,transparent)"><div style="display:flex;gap:8px;align-items:center">'+
      '<span class="pill g">예약 완료</span><b style="font-size:13.5px">'+esc(mine.name)+' · '+mine.qty+'개</b></div>'+
      '<div class="fine mt8">결제 예정가 '+money(mine.total)+'원'+(mine.pts?" (포인트 "+money(mine.pts)+"P 사용)":"")+' · 목표 달성 시 확정 안내를 드립니다.</div></div>';
  }

  html += '<div class="sec" style="margin-top:18px"><div class="sec-h"><h2>이번 공구 제품</h2><span class="more">'+D.PRODUCTS.length+'종</span></div>';
  var top=D.PRODUCTS.slice().map(function(p){return {p:p,s:scoreProduct(p)};}).sort(function(a,b){return b.s.score-a.s.score;}).slice(0,5);
  html += '<div class="card">'+top.map(function(x){
    var p=x.p, off=Math.round(p.price*(1-D.GROUPBUY.discount));
    return '<div class="prod"><div class="thumb">'+(p.kind==="간식"?"🦴":p.kind==="샴푸"?"🧴":p.kind==="영양제"?"💊":p.kind==="습식"?"🥫":"🥣")+'</div>'+
      '<div class="body"><div class="nm">'+esc(p.name)+'</div><div class="mt">'+esc(p.kind)+(p.kg?" · "+p.kg+"kg":"")+' · '+esc(p.brand)+'</div>'+
      '<div class="price">'+money(off)+'원 <s>'+money(p.price)+'</s></div></div>'+
      '<div class="right"><button class="btn sm" data-act="reserveOpen" data-id="'+p.id+'">예약</button></div></div>';
  }).join("")+'</div>'+
  '<button class="btn wide mt8" data-act="goProduct">성분까지 보고 고르기</button></div>';

  /* 포인트 */
  html += '<div class="sec"><div class="sec-h"><h2>두근 포인트</h2></div><div class="card">'+
    '<div style="display:flex;align-items:flex-end;gap:8px"><span class="bignum" style="color:var(--gold)">'+money(pts())+'</span><span class="fine">P</span>'+
    '<button class="btn sm" style="margin-left:auto" data-act="ptHow">모으는 법</button></div>'+
    '<div class="divider"></div><div class="fine">식단·산책 인증 30P · 피드 글 30P · 연속 기록 보너스 10P · 검사 수치 등록 50P<br>사용: 두근 마켓 공동구매 결제에서만 1P = 1원 (현금 환급·제휴 병원 사용 불가)</div></div></div>';

  html += '<div class="card flat"><div class="fine">'+D.SAFETY.shop+'</div></div>';
  html += '</div>';
  setScreen("scr-market", html);
}

/* ============================================================
   MORE
   ============================================================ */
function renderMore(){
  var html='<div class="wrap">'+
  '<div class="sec"><div class="sec-h"><h2>더보기</h2></div><div class="tiles">'+
    '<button class="tile" data-act="go" data-tab="pedia"><span class="em">📖</span><b>Pet 백과사전</b><span>'+D.BREEDS.length+'종 · 검색·필터</span></button>'+
    '<button class="tile" data-act="go" data-tab="care"><span class="em">🏠</span><b>이웃 돌봄</b><span>3단계 인증 호스트</span></button>'+
    '<button class="tile" data-act="careSeg" data-v="chefs"><span class="em">🍲</span><b>맞춤 화식</b><span>동네 셰프 · 일거리</span></button>'+
    '<button class="tile" data-act="careSeg" data-v="groom"><span class="em">✂️</span><b>투명 미용</b><span>추가금 사전 고지</span></button>'+
    '<button class="tile" data-act="careSeg" data-v="funeral"><span class="em">🕯️</span><b>마지막 배웅</b><span>투명 가격 상조</span></button>'+
    '<button class="tile" data-act="go" data-tab="settings"><span class="em">⚙️</span><b>설정·백업</b><span>기록 내보내기</span></button>'+
  '</div></div>';

  html += '<div class="card"><b style="font-family:var(--disp);font-size:15px">두근이 하는 일</b><ul class="bullets mt8">'+
    '<li><b>검사</b> — 검사지 수치를 이해하고, 필요한 검사만 고르도록 돕습니다.</li>'+
    '<li><b>먹거리</b> — 그 수치에 맞는 음식과 피할 것을 정리합니다.</li>'+
    '<li><b>마켓</b> — 성분을 확인한 제품을 100명 공동구매로 합리적으로.</li>'+
    '<li><b>피드</b> — 같은 상태의 아이들과 식단·산책을 나눕니다.</li>'+
    '<li><b>돌봄</b> — 인증된 이웃, 화식 셰프, 미용, 마지막 배웅까지.</li></ul></div>';

  html += '<div class="card"><b style="font-family:var(--disp);font-size:15px">두근이 하지 않는 것</b><ul class="bullets mt8">'+
    '<li>병명·단계 판정, 약물 용량, "이 검사는 불필요" 같은 판단</li>'+
    '<li>병원 평점·가격 순위, 특정 병원으로 유인하는 할인·포인트</li>'+
    '<li>무등록 개인 돌봄·가정 화식 판매의 중개</li>'+
    '<li>진료비 할인·페이백 — 병원의 유인행위로 처벌 대상이 될 수 있습니다</li></ul>'+
    '<div class="fine mt8">대신 진료 전 준비(수치 이해·질문 카드)와, 등록·동의가 확인된 제품·서비스만 연결합니다.</div></div>';

  html += '<div class="card flat"><div class="fine">'+
    '이 앱은 기기에만 저장됩니다(서버 전송 없음, 추적 없음). 보호자 이름·연락처·결제정보를 받지 않습니다.<br>'+
    '기록은 설정에서 JSON으로 내보낼 수 있습니다.</div></div>';

  html += '<div class="sec"><div class="sec-h"><h2>데이터 출처</h2></div><div class="card"><div class="fine">'+
    '· 진료비: '+D.COST.source+'<br>'+
    '· 혈액 참고범위: 검사지 기재 범위 우선, 미입력 시 일반 참고범위(장비·기관별 차이 있음)<br>'+
    '· 견종·묘종 정보: 공개 자료를 정리한 요약(개체 차이 있음)<br>'+
    '· 제품·호스트·공구: 사업 예시(데모) 데이터</div></div></div>';
  html += '</div>';
  setScreen("scr-more", html);
}

/* ============================================================
   PEDIA
   ============================================================ */
function renderPedia(){
  var html='<div class="wrap"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">'+
    '<button class="btn sm" data-act="go" data-tab="more">← 더보기</button>'+
    '<h2 style="font-size:18px;flex:1">Pet 백과사전</h2><span class="pill n">'+D.BREEDS.length+'종</span></div>';
  html += '<div class="searchbox"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'+
    '<input id="pediaQ" type="search" placeholder="견종·묘종 검색 (예: 프렌치불독, 뱅갈)" value="'+esc(state.q)+'"></div>';
  html += '<div class="chips">'+D.BREED_FILTERS.sp.map(function(f){
    return '<button class="chip'+(state.pediaSp===f.v?" on":"")+'" data-act="pediaSp" data-v="'+f.v+'">'+f.t+'</button>';
  }).join("")+'</div>';
  html += '<div class="chips">'+D.BREED_FILTERS.size.map(function(f){
    return '<button class="chip'+(state.pediaSize===f.v?" on":"")+'" data-act="pediaSize" data-v="'+f.v+'">'+f.t+'</button>';
  }).join("")+
  D.BREED_FILTERS.pure.map(function(f){
    return '<button class="chip'+(state.pediaPure===f.v?" on":"")+'" data-act="pediaPure" data-v="'+f.v+'">'+f.t+'</button>';
  }).join("")+'</div>';
  html += '<div id="pediaGrid"></div></div>';
  setScreen("scr-pedia", html);
  paintPedia();
}
function pediaList(){
  return D.BREEDS.filter(function(b){
    if(state.pediaSp!=="all" && b.sp!==state.pediaSp) return false;
    if(state.pediaSize!=="all" && b.size!==state.pediaSize) return false;
    if(state.pediaPure!=="all" && b.pure.indexOf(state.pediaPure)<0) return false;
    if(state.q){ var q=state.q.toLowerCase(); if((b.ko+" "+b.en+" "+b.origin).toLowerCase().indexOf(q)<0) return false; }
    return true;
  });
}
function paintPedia(){
  var g=document.getElementById("pediaGrid"); if(!g) return;
  var list=pediaList();
  if(!list.length){ g.innerHTML='<div class="empty">검색 결과가 없습니다.<br>다른 이름으로 찾아보세요.</div>'; return; }
  g.innerHTML='<div class="pgrid">'+list.map(function(b){
    return '<button class="pcard" data-act="breed" data-id="'+esc(b.ko)+'">'+
      '<span class="em">'+(b.sp==="cat"?"🐱":"🐶")+'</span>'+
      '<div class="nm">'+esc(b.ko)+'</div>'+
      '<div class="mt">'+esc(b.origin)+' · '+(b.iq==="—"||b.iq===null?"지능순위 —":"지능 "+b.iq+"위")+'</div>'+
      '<div class="tags"><span class="pill n">'+esc(b.size)+'</span><span class="pill '+(b.pure==="순종"?"b":"a")+'">'+esc(b.pure)+'</span></div></button>';
  }).join("")+'</div>';
}

/* ============================================================
   CARE
   ============================================================ */
function renderCare(){
  var seg=state.seg.care;
  var head='<div class="wrap"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">'+
    '<button class="btn sm" data-act="go" data-tab="more">← 더보기</button><h2 style="font-size:18px">돌봄·화식·미용·상조</h2></div>'+
    '<div class="seg">'+[["hosts","이웃 돌봄"],["chefs","화식"],["groom","미용"],["funeral","상조"]].map(function(x){
      return '<button data-act="segCare" data-v="'+x[0]+'" class="'+(seg===x[0]?" on":"")+'">'+x[1]+'</button>';
    }).join("")+'</div>';
  var body = seg==="hosts"?careHosts():seg==="chefs"?careChefs():seg==="groom"?careGroom():careFuneral();
  setScreen("scr-care", head+body+'</div>');
}
function careHosts(){
  var html='<div class="card" style="background:var(--paper2);border-color:var(--line2)"><b style="font-family:var(--disp);font-size:15px">아무나가 아니라, 인증된 옆집</b>'+
    '<div class="fine" style="margin-top:5px">신분·거주 확인 → 양육·응급교육 → 집 환경 점검. 3단계를 모두 통과한 파트너만 게시됩니다. 개인 주택의 유상 위탁은 동물위탁관리업 등록 또는 규제샌드박스 실증특례가 필요해, 특례 전에는 등록 업체만 연결합니다.</div>'+
    '<div class="stepline">'+["신분·실거주","양육·응급교육","집 환경 점검"].map(function(t,i){
      return '<div class="step done"><i>'+(i+1)+'</i><span>'+t+'</span></div>';
    }).join("")+'</div></div>';
  html += D.HOSTS.map(function(h){
    return '<div class="host"><div class="host-h"><div class="host-face">🏠</div><div><div class="nm">'+esc(h.name)+'</div><div class="area">'+esc(h.area)+' · '+esc(h.size)+'</div></div>'+
      '<div class="pr"><b>'+money(h.price)+'원</b><span>'+esc(h.nights)+'</span></div></div>'+
      '<div class="vbadges">'+(h.verify>=3?'<span class="vb">3단계 인증 완료</span>':'<span class="vb pending">'+h.verify+'/3 인증 진행</span>')+'<span class="vb pending">실증특례·등록 확인</span>'+
        h.badges.slice(0,3).map(function(b){return '<span class="vb">'+esc(b)+'</span>';}).join("")+'</div>'+
      '<div class="note">'+esc(h.note)+'</div>'+
      '<div class="foot"><span class="stars">★ '+h.rating+'</span><span class="fine">후기 '+h.reviews+'</span>'+
        '<button class="btn sm primary" style="margin-left:auto" data-act="bookCare" data-id="'+h.id+'">예약 문의</button></div></div>';
  }).join("");
  html += '<div class="card flat"><div class="fine">'+D.SAFETY.care+'</div></div>';
  return html;
}
function careChefs(){
  var html='<div class="card" style="background:var(--paper2);border-color:var(--line2)"><b style="font-family:var(--disp);font-size:15px">피검사 맞춤 화식 = 동네 일거리</b>'+
    '<div class="fine" style="margin-top:5px">검사지 수치를 보고 레시피를 조정하되, 처방 범위는 담당 수의사가 정합니다. 셰프는 위생교육·조리시설 점검을 통과해야 합니다.</div></div>';
  html += D.CHEFS.map(function(c){
    return '<div class="host"><div class="host-h"><div class="host-face" style="background:var(--amber-bg)">🍲</div><div><div class="nm">'+esc(c.name)+'</div><div class="area">'+esc(c.area)+'</div></div>'+
      '<div class="pr"><b style="font-size:12.5px">'+esc(c.price)+'</b></div></div>'+
      '<div class="vbadges"><span class="vb">'+esc(c.verify)+'</span></div>'+
      '<div class="note"><b>메뉴</b> '+esc(c.menu)+'<br>'+esc(c.note)+'</div>'+
      '<div class="foot"><button class="btn sm primary" style="margin-left:auto" data-act="bookCare" data-id="'+c.id+'">상담 신청</button></div></div>';
  }).join("");
  html += '<div class="card flat"><div class="fine">'+D.SAFETY.care+'</div></div>';
  return html;
}
function careGroom(){
  var html='<div class="card" style="background:var(--paper2);border-color:var(--line2)"><b style="font-family:var(--disp);font-size:15px">거품 뺀 미용</b>'+
    '<div class="fine" style="margin-top:5px">견종·상태별 견적을 예약 전에 문자로 받습니다. 현장 추가금은 사전 고지 없이는 청구할 수 없게 운영합니다.</div></div>';
  html += D.GROOM.map(function(g){
    return '<div class="host"><div class="host-h"><div class="host-face" style="background:var(--accent-bg)">✂️</div><div><div class="nm">'+esc(g.name)+'</div><div class="area">'+esc(g.area)+'</div></div></div>'+
      '<div class="note"><b>'+esc(g.price)+'</b><br>'+esc(g.note)+'</div>'+
      '<div class="foot"><button class="btn sm primary" style="margin-left:auto" data-act="bookCare" data-id="'+g.id+'">예약 문의</button></div></div>';
  }).join("");
  return html;
}
function careFuneral(){
  var html='<div class="card" style="background:var(--paper2);border-color:var(--line2)"><b style="font-family:var(--disp);font-size:15px">마지막 배웅도 투명하게</b>'+
    '<div class="fine" style="margin-top:5px">픽업부터 화장·유골함까지 항목과 가격을 먼저 보여 드립니다. 급한 마음에 결정하게 되는 일이라, 가격을 미리 아는 것이 가장 중요합니다.</div></div>';
  html += D.FUNERAL.map(function(u){
    return '<div class="host"><div class="host-h"><div class="host-face" style="background:var(--line2)">🕯️</div><div><div class="nm">'+esc(u.name)+'</div><div class="area">'+u.inc.length+'개 항목 포함</div></div>'+
      '<div class="pr"><b>'+esc(u.price)+'</b></div></div>'+
      '<div class="vbadges">'+u.inc.map(function(i){return '<span class="vb">'+esc(i)+'</span>';}).join("")+'</div>'+
      '<div class="foot"><span class="fine">포인트 사용 가능</span><button class="btn sm primary" style="margin-left:auto" data-act="bookCare" data-id="'+u.id+'">문의</button></div></div>';
  }).join("");
  html += '<div class="card"><b style="font-family:var(--disp);font-size:14px">함께하면 좋은 것</b><div class="fine mt8">'+
    '· 추모 영상 1편(두근 포인트 3,000P) · 발도장·모발 보관 · 1주기 알림<br>· 상조 예약 시 같은 지역 이웃 호스트가 아이의 마지막 산책을 돕는 선택지</div></div>';
  return html;
}

/* ============================================================
   SETTINGS
   ============================================================ */
function renderSettings(){
  var p=pet();
  var html='<div class="wrap"><div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">'+
    '<button class="btn sm" data-act="go" data-tab="more">← 더보기</button><h2 style="font-size:18px">설정 · 백업</h2></div>';

  html += acctCardHTML();

  html += '<div class="card"><b style="font-family:var(--disp);font-size:15px">아이 프로필</b>'+
    '<div class="g2 mt12"><label class="field"><span>이름</span><input class="inp" id="fName" value="'+esc(p.name)+'"></label>'+
    '<label class="field"><span>종</span><select class="sel" id="fSpecies"><option value="dog"'+(p.species==="dog"?" selected":"")+'>강아지</option><option value="cat"'+(p.species==="cat"?" selected":"")+'>고양이</option></select></label></div>'+
    '<div class="g2"><label class="field"><span>나이(살)</span><input class="inp" id="fAge" inputmode="decimal" value="'+esc(p.age)+'"></label>'+
    '<label class="field"><span>체중(kg)</span><input class="inp" id="fWeight" inputmode="decimal" value="'+esc(p.weight)+'"></label></div>'+
    '<label class="field"><span>단골 병원</span><input class="inp" id="fHospital" value="'+esc(p.hospital)+'"></label>'+
    '<label class="field"><span>병원 전화(선택)</span><input class="inp" id="fPhone" inputmode="tel" value="'+esc(p.phone)+'"></label>'+
    '<label class="switch"><input type="checkbox" id="fSkin"'+(p.skin?" checked":"")+'><span>피부 알러지 이력이 있어요</span></label>'+
    '<button class="btn primary wide mt12" data-act="savePet">저장</button></div>';

  html += '<div class="card"><b style="font-family:var(--disp);font-size:15px">기록 백업</b>'+
    '<div class="fine mt8">'+(cloudInfo().email
      ? '계정에 저장된 기록은 기기를 바꿔도 이어집니다. 파일로 한 번 더 내보내 두면 더 안전합니다.'
      : '기록은 이 기기의 브라우저에만 저장됩니다. 브라우저 데이터를 지우면 함께 사라지니, 가끔 파일로 내보내 두세요.')+'</div>'+
    '<div class="btnrow mt12"><button class="btn" data-act="backup">JSON 내보내기</button>'+
    '<button class="btn" data-act="restoreOpen">불러오기</button></div>'+
    '<button class="btn ghost wide mt8" style="color:var(--red)" data-act="resetAll">모든 기록 지우기</button></div>';

  html += '<div class="card"><b style="font-family:var(--disp);font-size:15px">홈 화면에 추가</b>'+
    '<div class="fine mt8">홈 화면에 추가하면 앱처럼 열리고, 인터넷이 없어도 기록을 볼 수 있습니다.</div>'+
    '<button class="btn wide mt12" data-act="install">홈 화면에 추가</button></div>';

  html += '<div class="card"><b style="font-family:var(--disp);font-size:15px">안전 고지</b><div class="fine mt8">'+
    D.SAFETY.notice.join("<br>")+'<br><br>'+D.SAFETY.lab+'</div></div>';

  html += '<div class="card flat"><div class="fine">두근 Doogoon · 버전 2.1 (PWA) · 오프라인 동작 · 로그인하면 계정 저장<br>'+
    '사업 제안용 데모입니다. 실제 서비스 전 수의사 검수와 법령 검토가 필요합니다.</div></div>';
  html += '</div>';
  setScreen("scr-settings", html);
}

/* ============================================================
   ACTIONS
   ============================================================ */
document.addEventListener("click", function(e){
  var t=e.target.closest("[data-act]"); if(!t) return;
  var act=t.getAttribute("data-act");
  var id=t.getAttribute("data-id");

  if(act==="stop"){ return; }
  if(act==="sheetbg"){ closeSheet(); return; }
  if(act==="sheetclose"){ closeSheet(); return; }
  if(act==="go"){ go(t.getAttribute("data-tab")); return; }

  /* test */
  if(act==="segTest"){ state.seg.test=t.getAttribute("data-v"); renderTest(); return; }
  if(act==="si"){ store.set("units", store.get("units","mg")==="si"?"mg":"si"); renderTest(); return; }
  if(act==="rngtog"){ var el=document.getElementById("rng-"+id); if(el) el.classList.toggle("on"); return; }
  if(act==="rngsave"){
    var lo=num(document.getElementById("rlo-"+id).value), hi=num(document.getElementById("rhi-"+id).value);
    if(lo===null||hi===null||hi<=lo){ toast("최소값이 최대값보다 작아야 합니다"); return; }
    store.set("rng."+id,[lo,hi]); toast("검사지 범위를 저장했습니다"); renderTest(); return;
  }
  if(act==="labq"){ var L=byId(id); sheet(L.name+" · 병원에 물을 것", '<p>'+esc(L.q)+'</p><button class="btn primary wide mt12" data-act="copyText" data-txt="'+esc(L.q)+'">복사</button>'); return; }
  if(act==="sym"){
    var gid=t.getAttribute("data-g"), i=Number(t.getAttribute("data-i"));
    symSet(gid, symGet(gid)===i?null:i); renderTest();
    var st=document.querySelector("#scr-test .stage"); if(st) st.scrollIntoView({behavior:"smooth",block:"center"});
    return;
  }
  if(act==="clearSym"){ symGroups().forEach(function(g){ symSet(g.id,null); }); renderTest(); return; }
  if(act==="psym"){
    t.classList.toggle("on");
    t.textContent = t.classList.contains("on")?"포함":"체크";
    var row=t.closest(".need-row"); if(row) row.classList.toggle("on");
    return;
  }
  if(act==="qc"){ var saved=store.get("q.checked",{}); var qi=t.getAttribute("data-i"); if(saved[qi]) delete saved[qi]; else saved[qi]=1; store.set("q.checked",saved); renderTest(); return; }
  if(act==="copyPicked"){
    var sv=store.get("q.checked",{}); var txt=D.QUESTIONS.filter(function(q,i){return sv[i];}).map(function(q,i){return (i+1)+". "+q;}).join("\n");
    copy(txt||"질문을 먼저 골라 주세요"); return;
  }
  if(act==="copyAll"){ copy(D.QUESTIONS.map(function(q,i){return (i+1)+". "+q;}).join("\n")); return; }
  if(act==="copyText"){ copy(t.getAttribute("data-txt")); return; }
  if(act==="copyFood"){
    var c=conds(), lines=[];
    D.FOOD.good.forEach(function(r){ if(c[r.cond]){ lines.push("["+(r.bucket==="care"?"주의":"권장")+"] "+r.t); r.items.forEach(function(i){lines.push(" - "+i);}); } });
    copy(pet().name+" 먹거리 정리\n"+lines.join("\n")); return;
  }
  if(act==="recAdd"){ recSheet(); return; }
  if(act==="recDel"){ var rs=store.get("records",[]).filter(function(r){return r.id!==id;}); store.set("records",rs); if(window.DGCloud&&DGCloud.removeNote) DGCloud.removeNote(id); renderTest(); toast("기록을 지웠습니다"); return; }

  /* food */
  if(act==="segFood"){ state.seg.food=t.getAttribute("data-v"); renderFood(); return; }
  if(act==="pfilter"){ state.pfilter=t.getAttribute("data-v"); renderFood(); return; }
  if(act==="pfilterGo"){ state.pfilter=t.getAttribute("data-v"); state.seg.food="product"; renderFood(); return; }
  if(act==="skinc"){ var sc=store.get("skin.check",{}); var si2=t.getAttribute("data-i"); if(sc[si2]) delete sc[si2]; else sc[si2]=1; store.set("skin.check",sc); renderFood(); return; }
  if(act==="pdetail"){ productSheet(id); return; }

  /* feed */
  if(act==="like"){
    var likes=myLikes(); if(likes[id]){ delete likes[id]; } else { likes[id]=1; }
    store.set("feed.likes",likes); renderFeed(); return;
  }
  if(act==="postOpen"){ postSheet(); return; }
  if(act==="rankOpen"){ sheet("베스트 좋아요", rewardHTML()); return; }

  /* market */
  if(act==="reserveOpen"){ reserveSheet(id); return; }
  if(act==="gbTerms"){ sheet("공동구매 조건", '<p>'+esc(D.GROUPBUY.terms)+'</p><p class="note">'+esc(D.GROUPBUY.note)+'</p>'); return; }
  if(act==="ptHow"){ sheet("포인트 적립·사용", '<ul class="bullets"><li>식단·산책 기록: 항목당 5~10P</li><li>피드 인증: 30P (연속 2일 이상 +10P)</li><li>검사 수치 등록: 50P</li><li>사용: 공동구매 결제에서만 (1P = 1원). 현금 환급·병원 진료비에는 쓸 수 없습니다(수의사법상 유인행위 금지).</li></ul><p class="note">포인트는 현금으로 환급되지 않습니다. 적립 부채는 제안서 §6에 정리했습니다.</p>'); return; }
  if(act==="goProduct"){ state.seg.food="product"; go("food"); return; }

  /* care */
  if(act==="segCare"){ state.seg.care=t.getAttribute("data-v"); renderCare(); return; }
  if(act==="careSeg"){ state.seg.care=t.getAttribute("data-v"); go("care"); return; }
  if(act==="bookCare"){ careSheet(id); return; }

  /* pedia */
  if(act==="pediaSp"){ state.pediaSp=t.getAttribute("data-v"); renderPedia(); return; }
  if(act==="pediaSize"){ state.pediaSize=t.getAttribute("data-v"); renderPedia(); return; }
  if(act==="pediaPure"){ state.pediaPure=t.getAttribute("data-v"); renderPedia(); return; }
  if(act==="breed"){ breedSheet(id); return; }

  /* settings */
  if(act==="savePet"){
    setPet("name", document.getElementById("fName").value.trim()||"콩이");
    setPet("species", document.getElementById("fSpecies").value);
    setPet("age", document.getElementById("fAge").value.trim());
    setPet("weight", document.getElementById("fWeight").value.trim());
    setPet("hospital", document.getElementById("fHospital").value.trim());
    setPet("phone", document.getElementById("fPhone").value.trim());
    setPet("skin", document.getElementById("fSkin").checked);
    toast("저장했습니다"); renderSettings(); paintPet(); return;
  }
  if(act==="install"){
    if(window.__dgInstall){ window.__dgInstall.prompt(); window.__dgInstall=null; return; }
    sheet("홈 화면에 추가", '<ol class="bullets" style="padding-left:18px"><li>iPhone: Safari 하단 공유 → <b>홈 화면에 추가</b></li><li>Android: Chrome 우측 상단 ⋮ → <b>앱 설치</b> 또는 <b>홈 화면에 추가</b></li></ol><p class="note">이미 앱으로 열려 있다면 이미 추가된 상태입니다.</p>');
    return;
  }
  if(act==="backup"){ backup(); return; }
  if(act==="restoreOpen"){ restoreSheet(); return; }
  if(act==="resetAll"){ sheet("모든 기록 지우기", '<p>수치·증상·기록·예약·포인트가 모두 지워집니다. 되돌릴 수 없습니다.</p><div class="btnrow mt12"><button class="btn" data-act="sheetclose">취소</button><button class="btn" style="color:var(--red)" data-act="resetDo">지우기</button></div>'); return; }
  if(act==="resetDo"){ store.clearAll(); closeSheet(); toast("지웠습니다"); pet(); go("home"); return; }

  /* account / cloud */
  if(act==="acct"){
    var ci=cloudInfo();
    if(ci.email){ state.sheetKind="acct"; sheet("두근 계정", acctSheetBody()); }
    else openAuth("in","");
    return;
  }
  if(act==="authMode"){ if(t.getAttribute("data-v")==="in") state.authMsg=""; openAuth(t.getAttribute("data-v"),""); return; }
  if(act==="authDo"){ authSubmit(); return; }
  if(act==="authForgot"){
    var em0=(state.authEmail||"").trim();
    state.sheetKind="auth";
    sheet("비밀번호 재설정", '<p class="fine">가입한 이메일로 재설정 메일을 보냅니다. 메일의 링크를 누르면 이 앱으로 돌아옵니다.</p>'+
      '<label class="field mt12"><span>이메일</span><input class="inp" id="authEmail" type="email" inputmode="email" autocomplete="email" value="'+esc(em0)+'"></label>'+
      '<div class="btnrow mt12"><button class="btn" data-act="authMode" data-v="in">돌아가기</button><button class="btn primary" data-act="authSendReset">메일 보내기</button></div>');
    return;
  }
  if(act==="authSendReset"){ state.authEmail=((document.getElementById("authEmail")||{}).value||"").trim(); authSendReset(); return; }
  if(act==="authPwChange"||act==="authPwDo"){ if(act==="authPwChange") openPwChange(""); else authPwFlow(); return; }
  if(act==="authSync"){ authSyncFlow(); return; }
  if(act==="authOut"){
    var cc=cloud(); if(!cc) return;
    cc.signOut().then(function(){ closeSheet(); paintAcct(); if(state.tab==="settings") renderSettings(); toast("로그아웃했습니다 · 기기 기록은 그대로입니다"); })
      .catch(function(e){ toast((e&&e.message)||"로그아웃하지 못했습니다"); });
    return;
  }
  if(act==="authMigrate"){ authMigrateFlow(); return; }
  if(act==="authSkip"){ var cs=cloud(); if(cs) cs.skipMigration(); closeSheet(); toast("이 기기 기록은 그대로 남습니다"); return; }

  /* home / misc */
  if(act==="day"){ toggleDay(id, Number(t.getAttribute("data-pt"))); return; }
  if(act==="goFood"){ state.seg.food="guide"; go("food"); return; }
  if(act==="goCost"){ state.seg.test="cost"; go("test"); return; }
  if(act==="goQ"){ state.seg.test="q"; go("test"); return; }
  if(act==="joinGB"){ store.set("gb.join", store.get("gb.join",0)+1); renderMarket(); toast("공동구매에 참여했습니다"); return; }
});

/* lab input change */
document.addEventListener("change", function(e){
  var el=e.target;
  if(el.classList.contains("labinp")){
    var id=el.getAttribute("data-id"), v=num(el.value);
    labSet(id, v, todayISO());
    if(renderTest) renderTest();
    if(state.tab==="test") paintPoints();
    return;
  }
  if(el.id==="pediaQ"){ state.q=el.value.trim(); paintPedia(); return; }
});
document.addEventListener("input", function(e){
  if(e.target.id==="pediaQ"){ state.q=e.target.value.trim(); paintPedia(); }
});

/* ---------------- sheets ---------------- */
function rewardHTML(){
  return '<div class="kv"><div class="k">이주의 베스트</div><div class="v">'+esc(D.REWARD.weekly)+'</div></div>'+
    '<div class="kv"><div class="k">이달의 베스트</div><div class="v">'+esc(D.REWARD.monthly)+'</div></div>'+
    '<div class="kv"><div class="k">규칙</div><div class="v">'+esc(D.REWARD.rule)+'</div></div>'+
    '<p class="note">보상은 공구 마진·브랜드 협찬으로 충당합니다. 5만 원 초과 경품은 기타소득 원천징수(22%) 대상입니다. 원가 계산은 사업 제안서에 있습니다.</p>';
}
function productSheet(id){
  var p=productById(id); if(!p) return;
  var s=scoreProduct(p), off=Math.round(p.price*(1-D.GROUPBUY.discount));
  var html='<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><div class="thumb" style="width:56px;height:56px;font-size:24px">'+
    (p.kind==="간식"?"🦴":p.kind==="샴푸"?"🧴":p.kind==="영양제"?"💊":p.kind==="습식"?"🥫":"🥣")+'</div>'+
    '<div><b style="font-size:14.5px">'+esc(p.name)+'</b><div class="fine">'+esc(p.kind)+(p.kg?" · "+p.kg+"kg":"")+' · '+esc(p.brand)+'</div></div></div>'+
    '<div class="kv"><div class="k">원재료</div><div class="v">'+esc(p.ing)+'</div></div>'+
    '<div class="kv"><div class="k">조단백·조지방</div><div class="v">'+p.prot+'% · '+p.fat+'%</div></div>'+
    '<div class="kv"><div class="k">인·나트륨·칼륨</div><div class="v">'+p.phos+'% · '+p.na+'% · '+p.k+'%</div></div>'+
    '<div class="kv"><div class="k">열량</div><div class="v">'+p.kcal+' kcal/100g</div></div>'+
    (s.warns.length?'<div class="kv"><div class="k">주의</div><div class="v" style="color:var(--orange)">'+s.warns.map(esc).join("<br>")+'</div></div>':'')+
    '<div class="divider"></div><div style="display:flex;align-items:center;gap:8px"><b class="mono" style="font-size:18px">'+money(off)+'원</b>'+
    '<span class="fine">40% 공구가 · 정가 '+money(p.price)+'원</span></div>'+
    '<button class="btn primary wide mt12" data-act="reserveSheetFromDetail" data-id="'+p.id+'">이 제품 예약하기</button>'+
    '<div class="note">성분은 제조사 표시를 따릅니다. 처방식은 수의사 처방이 필요합니다.</div>';
  sheet(p.name, html);
}
function reserveSheet(id){
  var p=productById(id)||D.PRODUCTS[0];
  var off=Math.round(p.price*(1-D.GROUPBUY.discount));
  var html='<div class="kv"><div class="k">제품</div><div class="v">'+esc(p.name)+'</div></div>'+
    '<div class="kv"><div class="k">공구가</div><div class="v">'+money(off)+'원 (권장소비자가 '+money(p.price)+'원)</div></div>'+
    '<label class="field mt12"><span>수량</span><select class="sel" id="rQty"><option value="1">1개</option><option value="2">2개</option><option value="3">3개</option></select></label>'+
    '<label class="switch"><input type="checkbox" id="rPts" checked><span>포인트 사용 ('+money(pts())+'P 보유 · 최대 1,000P)</span></label>'+
    '<div class="card flat mt8" style="background:var(--paper2)"><div class="fine">100명이 모이면 40%로 확정됩니다. 목표에 못 미치면 25% 할인으로 진행합니다. 예약은 언제든 취소할 수 있고, 지금은 결제가 일어나지 않습니다(데모).</div></div>'+
    '<button class="btn primary wide mt12" data-act="reserveDo" data-id="'+p.id+'">예약 담기</button>';
  sheet("공동구매 예약", html);
}
function postSheet(){
  var html='<label class="field"><span>아이 이름</span><input class="inp" id="pPet" value="'+esc(pet().name)+'"></label>'+
    '<label class="field"><span>오늘의 인증</span><select class="sel" id="pTag">'+D.FEED_TAGS.map(function(t){return '<option>'+t+'</option>';}).join("")+'</select></label>'+
    '<label class="field"><span>한 줄 기록</span><textarea class="inp" id="pTxt" rows="3" placeholder="예: 신장케어 습식 반 캔 + 흰쌀 소량, 다 먹었어요"></textarea></label>'+
    '<label class="field"><span>사진 (선택)</span><input class="inp" type="file" accept="image/*" id="pPhoto"></label>'+
    '<div class="card flat" style="background:var(--paper2)"><div class="fine">올리면 30P, 어제도 올렸다면 +10P. 사진은 이 기기에만 저장됩니다.</div></div>'+
    '<button class="btn primary wide mt12" data-act="postDo">피드에 올리기</button>';
  sheet("식단·산책 인증", html);
}
function careSheet(id){
  var item = D.HOSTS.concat(D.CHEFS,D.GROOM,D.FUNERAL).filter(function(x){return x.id===id;})[0];
  if(!item) return;
  var name=item.name;
  var html='<div class="kv"><div class="k">대상</div><div class="v">'+esc(name)+'</div></div>'+
    '<div class="kv"><div class="k">가격</div><div class="v">'+esc(item.price||"-")+'</div></div>'+
    '<label class="field mt12"><span>희망 날짜</span><input class="inp" type="date" id="cDate" value="'+todayISO()+'"></label>'+
    '<label class="field"><span>요청 사항</span><textarea class="inp" id="cMemo" rows="3" placeholder="예: 15살, 신장 수치 관리 중. 하루 2회 약 급여 필요"></textarea></label>'+
    '<div class="card flat" style="background:var(--paper2)"><div class="fine">지금은 문의 접수만 됩니다(데모). 실제 예약은 사업자 등록·보험 확인 후 열립니다.</div></div>'+
    '<button class="btn primary wide mt12" data-act="careDo" data-id="'+esc(id)+'" data-nm="'+esc(name)+'">문의 접수</button>';
  sheet("예약 문의", html);
}
function breedSheet(ko){
  var b=D.BREEDS.filter(function(x){return x.ko===ko;})[0]; if(!b) return;
  var html='<div style="font-size:36px;line-height:1">'+(b.sp==="cat"?"🐱":"🐶")+'</div>'+
    '<div class="fine" style="margin-top:4px">'+esc(b.en)+' · '+esc(b.origin)+'</div>'+
    '<div class="kv mt12"><div class="k">분류</div><div class="v">'+esc(b.pure)+' · '+esc(b.size)+' · '+esc(b.kg)+'</div></div>'+
    '<div class="kv"><div class="k">수명</div><div class="v">'+esc(b.life)+'</div></div>'+
    '<div class="kv"><div class="k">지능 순위</div><div class="v">'+(b.iq==="—"||b.iq===null?"자료 없음(견종별 편차 큼)":b.iq+"위 (Coren 기준)")+'</div></div>'+
    '<div class="kv"><div class="k">성향</div><div class="v">'+esc(b.temper)+'</div></div>'+
    '<div class="kv"><div class="k">교육·훈련</div><div class="v">'+esc(b.train)+'</div></div>'+
    '<div class="kv"><div class="k">취약 질환</div><div class="v">'+b.sick.map(esc).join(" · ")+'</div></div>'+
    '<div class="kv"><div class="k">절대 금지</div><div class="v">'+b.never.map(esc).join(" · ")+'</div></div>'+
    '<div class="kv"><div class="k">입양 비용</div><div class="v">'+esc(b.adopt)+'</div></div>'+
    '<div class="kv"><div class="k">월 양육비</div><div class="v">'+esc(b.month)+' (사료·간식·미용·병원 평균)</div></div>'+
    '<div class="kv"><div class="k">초보 추천</div><div class="v">'+(b.beginner?"추천 — 다만 시간과 비용은 준비하세요":"신중 — 경험과 시설이 필요합니다")+'</div></div>'+
    '<div class="note">입양 비용은 분양가 기준(보호소 입양은 별도). 개체·지역에 따라 차이가 큽니다.</div>';
  sheet(b.ko, html);
}
function recSheet(){
  var html='<label class="field"><span>날짜</span><input class="inp" type="date" id="rcDate" value="'+todayISO()+'"></label>'+
    '<label class="field"><span>종류</span><select class="sel" id="rcKind"><option>내원</option><option>전화</option><option>상태 변화</option><option>검사</option></select></label>'+
    '<label class="field"><span>메모</span><textarea class="inp" id="rcMemo" rows="3" placeholder="예: 재진, BUN 64→58, 신장식 시작"></textarea></label>'+
    '<button class="btn primary wide" data-act="recDo">기록 추가</button>';
  sheet("기록 추가", html);
}
function restoreSheet(){
  var html='<p>내보낸 JSON 파일을 선택하세요. 현재 기록을 덮어씁니다.</p>'+
    '<input class="inp mt12" type="file" accept="application/json,.json" id="restoreFile">'+
    '<button class="btn primary wide mt12" data-act="restoreDo">불러오기</button>';
  sheet("기록 불러오기", html);
}
function copy(text){
  if(!text){ toast("복사할 내용이 없습니다"); return; }
  var copied=false;
  try{
    var ta0=document.createElement("textarea"); ta0.value=text;
    ta0.style.position="fixed"; ta0.style.opacity="0"; ta0.style.left="-9999px";
    document.body.appendChild(ta0); ta0.focus(); ta0.select();
    copied=document.execCommand("copy"); document.body.removeChild(ta0);
  }catch(e){ copied=false; }
  /* 클립보드가 막힌 화면(미니앱 등)에서도 복사할 수 있게 글자를 그대로 보여 준다 */
  sheet("복사할 내용", '<p class="fine" style="margin-bottom:8px">'+
    (copied?"복사했습니다. 필요하면 아래 글자를 길게 눌러 다시 복사하세요.":"아래 글자를 길게 눌러 복사하세요.")+'</p>'+
    '<textarea class="inp" id="copyArea" rows="9" style="line-height:1.6;user-select:text">'+esc(text)+'</textarea>');
  var ta=document.getElementById("copyArea");
  if(ta){ try{ ta.focus(); ta.setSelectionRange(0, ta.value.length); }catch(e){} }
}

function backup(){
  var data={v:2,at:new Date().toISOString(),items:{}};
  store.keys().forEach(function(k){ data.items[k]=store.get(k,null); });
  var blob=new Blob([JSON.stringify(data,null,1)],{type:"application/json"});
  var url=URL.createObjectURL(blob);
  var a=document.createElement("a"); a.href=url; a.download="doogoon-backup-"+todayISO()+".json";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); },4000);
  toast("백업 파일을 만들었습니다");
}

/* extra delegated actions that need form values */
document.addEventListener("click", function(e){
  var t=e.target.closest("[data-act]"); if(!t) return;
  var act=t.getAttribute("data-act");
  if(act==="reserveDo"){
    var p=productById(t.getAttribute("data-id"))||D.PRODUCTS[0];
    var qty=Number((document.getElementById("rQty")||{}).value||1);
    var off=Math.round(p.price*(1-D.GROUPBUY.discount))*qty;
    var wantPts=!!(document.getElementById("rPts") && document.getElementById("rPts").checked);
    var use=0;
    if(wantPts){ use=Math.min(1000, pts(), off); if(use>0 && usePts(use)){} else use=0; }
    var first = !myReserve();
    store.set("gb.reserve",{name:p.name, qty:qty, total:Math.max(0,off-use), pts:use});
    if(first) store.set("gb.join", store.get("gb.join",0)+1);
    closeSheet(); render(state.tab); toast("예약을 담았습니다 · "+money(off)+"원");
    return;
  }
  if(act==="reserveSheetFromDetail"){ reserveSheet(t.getAttribute("data-id")); return; }
  if(act==="postDo"){
    var name=(document.getElementById("pPet")||{}).value||pet().name;
    var tag=(document.getElementById("pTag")||{}).value||"식단";
    var txt=((document.getElementById("pTxt")||{}).value||"").trim();
    if(!txt){ toast("한 줄 기록을 적어 주세요"); return; }
    var fileInput=document.getElementById("pPhoto");
    var finish=function(photo){
      var mine=store.get("feed.mine",[]);
      mine.unshift({id:"m"+Date.now(), pet:name, kind:isCat()?"cat":"dog", age:(pet().age||"")+"살", tag:tag, txt:txt, likes:0, hours:0, stamp:true, photo:photo||""});
      store.set("feed.mine", mine);
      var last=store.get("feed.last",null);
      var bonus = last && daysBetween(last,todayISO())<=1;
      addPts(30+ (bonus?10:0), "피드 인증");
      store.set("feed.last", todayISO());
      closeSheet(); go("feed"); toast("올렸습니다 · +"+(30+(bonus?10:0))+"P");
    };
    if(fileInput && fileInput.files && fileInput.files[0]){
      shrinkImage(fileInput.files[0], 900, function(dataUrl){ finish(dataUrl); });
    } else finish("");
    return;
  }
  if(act==="careDo"){
    var reqs=careReqs();
    reqs.unshift({id:"r"+Date.now(), item:t.getAttribute("data-nm"), date:(document.getElementById("cDate")||{}).value||todayISO(), memo:((document.getElementById("cMemo")||{}).value||"").trim()});
    store.set("care.reqs",reqs);
    closeSheet(); toast("문의를 접수했습니다"); render(state.tab);
    return;
  }
  if(act==="recDo"){
    var recs=store.get("records",[]);
    recs.unshift({id:"rc"+Date.now(), date:(document.getElementById("rcDate")||{}).value||todayISO(), kind:(document.getElementById("rcKind")||{}).value||"내원", memo:((document.getElementById("rcMemo")||{}).value||"").trim()});
    store.set("records",recs); closeSheet(); renderTest(); toast("기록을 추가했습니다");
    return;
  }
  if(act==="restoreDo"){
    var f=document.getElementById("restoreFile");
    if(!f||!f.files||!f.files[0]){ toast("파일을 선택해 주세요"); return; }
    var rd=new FileReader();
    rd.onload=function(){
      try{ var data=JSON.parse(rd.result); if(!data||!data.items) throw 0;
        Object.keys(data.items).forEach(function(k){ store.set(k,data.items[k]); });
        closeSheet(); toast("불러왔습니다"); pet(); go("home");
      }catch(err){ toast("파일을 읽을 수 없습니다"); }
    };
    rd.readAsText(f.files[0]); return;
  }
});
function usePtsFn(n){ return usePts(n); }
function shrinkImage(file, max, cb){
  var rd=new FileReader();
  rd.onload=function(){
    var img=new Image();
    img.onload=function(){
      try{
        var s=Math.min(1, max/Math.max(img.width,img.height));
        var c=document.createElement("canvas"); c.width=Math.round(img.width*s); c.height=Math.round(img.height*s);
        c.getContext("2d").drawImage(img,0,0,c.width,c.height);
        cb(c.toDataURL("image/jpeg",0.72));
      }catch(e){ cb(""); }
    };
    img.onerror=function(){ cb(""); };
    img.src=rd.result;
  };
  rd.readAsDataURL(file);
}

/* ============================================================
   INIT
   ============================================================ */
function seedLabs(){
  if(store.get("seeded",false)) return;
  labSet("hct",39,"2026-12-07");
  labSet("bun",64,"2026-12-07");
  labSet("crea",2.7,"2026-12-07");
  store.set("seeded",true);
}
function boot(){
  pet(); seedLabs();
  paintPet(); paintPoints(); paintTabs();
  go(state.tab||"home");
  if(window.DGCloud){
    DGCloud.onChange(afterCloudChange);
    DGCloud.init().then(function(){ paintAcct(); if(state.tab==="settings") renderSettings(); });
  }
  if(!store.get("notice",false)){
    sheet("시작하기 전에",
      '<div class="fine" style="font-size:13px;line-height:1.7">'+D.SAFETY.notice.map(function(t){return "· "+t;}).join("<br>")+'</div>'+
      '<div class="card flat mt12" style="background:var(--paper2)"><div class="fine">로그인하지 않으면 기록은 이 기기에만 저장됩니다. 로그인하면 계정에 저장되어 기기를 바꿔도 이어집니다. 보호자 이름·연락처·결제정보는 받지 않습니다.</div></div>'+
      '<button class="btn primary wide mt12" data-act="noticeOk">확인했습니다</button>');
  }
}
document.addEventListener("click", function(e){
  var t=e.target.closest('[data-act="noticeOk"]'); if(!t) return;
  store.set("notice",true); closeSheet();
});
window.addEventListener("error", function(){ /* no-op: 실패해도 화면 유지 */ });
window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); window.__dgInstall=e; });
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
})();
