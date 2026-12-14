/* ZivQ — 지브큐 (v2 지휘실 콘솔 프로토타입)
   한 줄 지시 → 작업 카드 → 견적·크레딧 가드 → 큐사인(승인) → 모드1 핸드오프(복사) → 결과 등록 → Vault
   - zq_* 테이블은 프로토타입 동안 localStorage에 같은 필드로 모의한다 (공유 Supabase 무접촉).
   - ISLET 학습·검증은 mv_cards / mv_questions를 publishable 키로 '읽기 전용' 사용한다. */
(function () {
  'use strict';

  const CFG = window.ZIVQ_CONFIG || {};
  const LS = { db: 'zivq.db.v2', cache: 'zivq.cache.v1', consent: 'zivq.consent.v1' };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => Number(v || 0).toLocaleString('ko-KR');
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8); return v.toString(16);
  }));
  const now = () => new Date().toISOString();
  const dayLabel = () => {
    const d = new Date();
    const w = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
    return `${d.getMonth() + 1}월 ${d.getDate()}일 ${w}요일`;
  };
  const timeLabel = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return `${d.getMonth() + 1}.${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  const readJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

  /* ------------------------------------------------------------------ tools */
  const TOOLS = {
    gemini: { name: 'Gemini', kind: '텍스트 분석', retry: 1.0, unit: 0, paid: false, sends: ['지시문 텍스트', '프로젝트 제목'] },
    chatgpt: { name: 'ChatGPT', kind: '텍스트 분석', retry: 1.0, unit: 0, paid: false, sends: ['지시문 텍스트', '프로젝트 제목'] },
    claude: { name: 'Claude', kind: '텍스트 검수', retry: 1.0, unit: 0, paid: false, sends: ['지시문 텍스트', '프로젝트 제목'] },
    kling: { name: 'Kling', kind: '영상 생성', retry: 1.8, unit: 30, paid: true, sends: ['콘티 텍스트', '참조 이미지 링크', '스타일 지시'] },
    flow: { name: 'Flow', kind: '영상 생성', retry: 2.0, unit: 30, paid: true, sends: ['콘티 텍스트', '참조 이미지 링크'] },
    suno: { name: 'Suno', kind: '음원 생성·다운로드', retry: 1.4, unit: null, paid: true, sends: ['가사 텍스트', '분위기 지시'] },
    ffmpeg: { name: 'FFmpeg', kind: '기기 안 편집', retry: 1.0, unit: 0, paid: false, sends: [] }
  };
  const toolOf = (k) => TOOLS[k] || { name: k, kind: '기타', retry: 1, unit: 0, paid: false, sends: [] };

  const GATE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5.5 20V9.5a6.5 6.5 0 0 1 13 0V20"/><path d="M3.5 15.5h17"/></svg>';

  /* ------------------------------------------------------- domains & brains */
  const DOMAINS = {
    app: { code: 'APP', name: '앱', long: '앱 개발' },
    doc: { code: 'DOC', name: '문서', long: '문서·제안서' },
    vid: { code: 'VID', name: '영상', long: '영상' },
    mkt: { code: 'MKT', name: '마케팅', long: '마케팅(SNS)' }
  };
  const DOMAIN_ORDER = ['app', 'doc', 'mkt', 'vid'];
  const domainOf = (t) => { const p = S.db.projects.find(x => x.id === t.project_id); return (p && p.domain) || 'app'; };

  const BRAINS = [
    { key: 'chatgpt', name: 'GPT', role: '기획·구조' },
    { key: 'gemini', name: 'Gemini', role: '조사·멀티모달' },
    { key: 'claude', name: 'Claude', role: '코드·문서' }
  ];
  function trioInfo() {
    const open = S.db.tasks.filter(t => t.status !== 'done');
    return BRAINS.map(b => {
      const mine = S.db.tasks.filter(t => t.tool === b.key);
      const myOpen = open.filter(t => t.tool === b.key);
      const done = mine.filter(t => t.status === 'done').length;
      const est = myOpen.reduce((a, t) => a + (taskQuote(t).est || 0), 0);
      const blocked = myOpen.some(t => stateOf(t).key === 'lock');
      const unknown = myOpen.some(t => taskQuote(t).cost_class === 'unknown');
      let st = 'idle', label = '대기';
      if (blocked) { st = 'blocked'; label = '차단됨'; }
      else if (myOpen.length) { st = 'assigned'; label = '배분 ' + myOpen.length; }
      else if (done) { st = 'done'; label = '완료 ' + done; }
      const cost = blocked || unknown ? '단가 확인 전' : est > 0 ? num(est) + 'cr 예상' : '0cr · 텍스트';
      return { key: b.key, name: b.name, role: b.role, st, label, cost };
    });
  }

  /* ------------------------------------------------------------------ state */
  const S = {
    db: null, cards: [], questions: {}, learnLoading: false, learnError: '',
    route: { page: 'today', id: null, sub: null }
  };

  function seed() {
    const mk = (pid, seq, title, tool, cuts, unit, handoff, note) => ({
      id: uuid(), project_id: pid, seq, title, tool, cut_count: cuts, unit_cost: unit, mode: 1,
      status: 'draft', reuse_checked: false, crosscheck_done: false, handoff, note, created_at: now()
    });
    const P = (domain, title, kind, cap) => ({ id: uuid(), domain, title, kind, mode: 1, cap, demo: true, created_at: now(), updated_at: now() });

    /* 두뇌 3종이 실제로 나눠 맡는 4도메인 예시 — 영상은 한 칸뿐이다. */
    const app = P('app', 'ZivQ v2 콘솔 · 스펙 확정', 'app', 120);
    const doc = P('doc', 'B2G 제안서 목차·초안', 'doc', 120);
    const vid = P('vid', 'Thunder in My Bones · 15초 숏츠', 'vid', 120);
    const mkt = P('mkt', '인스타 릴스 카피 5종 + 카드뉴스', 'mkt', 120);

    const tasks = [
      mk(app.id, 1, '요구사항·IA 확정', 'chatgpt', 0, 0,
        '이번 주 안에 확정할 요구사항만 골라 3줄로 정리해줘.\n1. 첫 화면에서 반드시 보여야 하는 것 3개\n2. 이번에 빼는 것 3개\n3. 결정이 필요한 항목(결정권자·기한)\n코드·수정·결제 없음. 텍스트만.',
        '기획·구조 — 0크레딧'),
      mk(app.id, 2, '화면 구조 초안 작성', 'claude', 0, 0,
        '위 IA를 390px 모바일 한 화면 구조로 옮겨줘.\n- 섹션 순서와 각 섹션에 들어갈 정보 개수\n- 상태 4종(대기·승인 필요·정지·완료) 문구\n- 접근성: 본문 13px 이상, 터치 44px\n코드는 초안 수준이면 충분. 배포·결제 없음.',
        '코드·문서 — 0크레딧'),
      mk(app.id, 3, '배포·캐시 점검', 'ffmpeg', 0, 0,
        '정적 배포 후 캐시 버전만 올리고, 기존 /islet/ 경로가 그대로 열리는지 확인한다. 기기 안 작업이라 0크레딧.',
        '0크레딧 마무리'),

      mk(doc.id, 1, '발주처 요구사항 조사', 'gemini', 0, 0,
        '공고문·과업지시서에서 평가 배점과 필수 제출물만 뽑아 표로 정리해줘. 추정·창작 금지, 원문 인용 위주. 0원 작업.',
        '조사·멀티모달 — 0크레딧'),
      mk(doc.id, 2, '목차·본문 초안', 'claude', 0, 0,
        '평가 배점 순서대로 목차를 세우고, 각 장 3문장 초안을 써줘. 수치·실적은 비워두고 [확인 필요]로 남긴다.',
        '코드·문서 — 0크레딧'),
      mk(doc.id, 3, '3AI 교차 검수', 'chatgpt', 0, 0,
        '초안에서 근거 없는 주장·과장·법적 리스크(의료법·개인정보)만 지적해줘. 문장 다듬기는 하지 않는다.',
        '검수 — 0크레딧'),

      mk(vid.id, 1, '기존 컷 후보 찾기', 'gemini', 0, 0,
        'OHVENNA ‘Thunder in My Bones’ 15초 숏츠용 기존 컷 후보를 찾아줘.\n풀MV: https://youtu.be/vd9DoK-CU5s\n1. 첫 1.5초에 시선을 잡는 구간 3개(타임코드)\n2. 9:16 크롭에서 얼굴·동작이 잘리는지\n3. 1순위와 이유 한 줄\n새 컷 생성·크레딧 사용·업로드 금지. 0원 작업.',
        '재사용으로 크레딧을 피하는 카드'),
      mk(vid.id, 2, '새 컷 2개 생성', 'kling', 2, 30,
        '9:16 세로, 15초 숏츠용 컷 2개.\n컷1(0–3초): 어두운 홀 중앙, 마이크 앞 전신, 등 뒤로 황금빛 먼지.\n컷2(11–15초): 장갑 낀 손이 전력 스위치를 내리며 스파크.\n카메라 느린 달리인 → 고정, 앰버 키라이트. 텍스트·자막·로고 금지.',
        '2컷 × 30 × 재시도 1.8 = 예상 108'),
      mk(vid.id, 3, '추가 컷 2개 생성 (고품질)', 'flow', 2, 60,
        '9:16, 15초 숏츠용 고품질 컷 2개.\n컷A: 빗속 역광, 스탠드 마이크를 쥔 정면 가창.\n컷B: 빈 경기장 터널로 걸어 나가는 뒷모습.\n원곡 오디오에 맞춰 입모양 유지. 텍스트·로고 금지.',
        '상한을 넘는 카드 — 잠금 예시'),
      mk(vid.id, 4, '음원 1곡 다운로드', 'suno', 1, null,
        '완성된 곡 1곡을 WAV로 다운로드한다. (다운로드 크레딧 단가 미확인)',
        '단가 확인 불가 — 0으로 간주하지 않음'),
      mk(vid.id, 5, '편집·자막·9:16 크롭', 'ffmpeg', 0, 0,
        '컷 순서: 폭발 풀샷 → 가창 클로즈업 → 스위치 스파크 → 엔딩 1초.\n원곡 오디오 연속 사용, 자막은 하단 12% 안전영역. 기기 안 편집 — 0크레딧.',
        '0크레딧 마무리'),

      mk(mkt.id, 1, '후킹 카피 5종', 'chatgpt', 0, 0,
        '인스타 릴스 첫 1.5초에 붙일 한국어 후킹 카피 5종. 상표명·과장 표현 금지, 12자 안쪽 위주로.',
        '기획·구조 — 0크레딧'),
      mk(mkt.id, 2, '카드뉴스 이미지 브리프', 'gemini', 0, 0,
        '위 카피 중 5개를 카드뉴스 5장으로 옮길 때의 장면·색·여백 지시. 캡처·로고 넣지 않기.',
        '조사·멀티모달 — 0크레딧'),
      mk(mkt.id, 3, '예약 발행 점검', 'ffmpeg', 0, 0,
        '업로드 시간대를 하루 1~2편으로 나눠 예약하는지 점검. 발행 자체는 사람이 확인 후.',
        '0크레딧 마무리')
    ];

    return {
      version: 1,
      projects: [app, doc, mkt, vid],
      tasks, runs: [], quotes: [], approvals: [], ledger: [],
      memories: [
        { id: uuid(), project_id: vid.id, kind: 'reuse', title: '풀MV 01:56–02:11은 0크레딧 후보', body: '기존 숏츠(02:25–02:50)와 겹치지 않고 9:16 크롭이 안정적. 새 컷을 만들기 전에 이 구간을 먼저 쓴다.', source: '3AI 교차 검수 · 2026-12-14', created_at: now() },
        { id: uuid(), project_id: vid.id, kind: 'decision', title: '음원 다운로드 단가는 확인 전까지 잠금', body: 'Suno 다운로드 크레딧 단가가 확인되지 않으면 0으로 계산하지 않고 카드를 잠근다. 결제 전 확인 원칙.', source: '규칙 · 크레딧 가드', created_at: now() },
        { id: uuid(), project_id: app.id, kind: 'cost_report', title: '텍스트 단계는 0크레딧으로 충분했다', body: '후보 선정·검수·편집안은 GPT·Gemini·Claude 텍스트로만 처리. 영상 생성 전에 결정을 끝내 재시도를 줄인다.', source: '보고값', created_at: now() }
      ],
      assets: [
        { id: uuid(), project_id: vid.id, kind: 'link', url: 'https://youtu.be/vd9DoK-CU5s', label: 'Thunder in My Bones 풀MV', created_at: now() }
      ],
      review_notes: [], vault_links: []
    };
  }

  function emptyDB() {
    return { version: 1, emptied: true, projects: [], tasks: [], runs: [], quotes: [], approvals: [], ledger: [], memories: [], assets: [], review_notes: [], vault_links: [] };
  }

  function loadDB() {
    const d = readJSON(LS.db, null);
    // v2는 새 키(zivq.db.v2)를 쓴다. v1 키는 지우지 않고 그대로 둔다(되돌릴 수 있게 보존).
    if (d && Array.isArray(d.tasks) && d.projects && d.projects.some(p => p.domain)) return d;
    const s = seed(); writeJSON(LS.db, s); return s;
  }
  const save = () => writeJSON(LS.db, S.db);

  /* ------------------------------------------------------- ledger & guard */
  function projectOf(id) { return S.db.projects.find(p => p.id === id) || { cap: 0, title: '—' }; }
  function tasksOf(id) { return S.db.tasks.filter(t => t.project_id === id).sort((a, b) => a.seq - b.seq); }

  function budget(projectId) {
    const cap = Number(projectOf(projectId).cap || 0);
    let used = 0, held = 0;
    S.db.ledger.filter(l => l.project_id === projectId).forEach(l => {
      if (l.kind === 'spend' || l.kind === 'adjust') used += Number(l.amount || 0);
      if (l.kind === 'reserve') held += Number(l.amount || 0);
      if (l.kind === 'release') held -= Number(l.amount || 0);
    });
    held = Math.max(0, held);
    return { cap, used, held, remaining: cap - used - held };
  }

  function taskQuote(t) {
    const tool = toolOf(t.tool);
    const cuts = Number(t.cut_count || 0);
    let cost_class;
    if (cuts === 0) cost_class = 'zero';
    else if (t.unit_cost === null || t.unit_cost === undefined || t.unit_cost === '') cost_class = 'unknown';
    else cost_class = Number(t.unit_cost) === 0 ? 'zero' : 'consumable';
    const unit = cost_class === 'zero' ? 0 : Number(t.unit_cost);
    const retry = Number(t.retry || tool.retry || 1);
    const est = cost_class === 'zero' ? 0 : Math.round(cuts * unit * retry);
    return { cuts, unit, retry, est, cost_class, tool };
  }

  function fpHash(obj) {
    const s = JSON.stringify(obj);
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ('0000000' + (h >>> 0).toString(16)).slice(-8);
  }
  function fingerprintOf(t) {
    const q = taskQuote(t);
    return fpHash({ tool: t.tool, cuts: q.cuts, unit: q.unit, retry: q.retry, mode: t.mode || 1 });
  }

  function lastApproval(t) {
    return S.db.approvals.filter(a => a.task_id === t.id && !a.revoked_at)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0];
  }

  // 견적 TTL 만료 → 동일 조건·같은 지문·한도 이내면 재서명 없이 갱신 (상한 초과·단가 변경·범위 확대만 재승인)
  function renewIfSame(t) {
    if (t.status !== 'approved') return null;
    const ap = lastApproval(t);
    if (!ap) return null;
    const q = taskQuote(t);
    const sameScope = fingerprintOf(t) === ap.scope_hash && q.est <= Number(ap.limit_credits);
    if (!sameScope) return null;
    // BYOK·핸드오프에서는 벤더 단가를 앱이 확인할 수 없다. 단가를 확인한 지 7일이 지나면 자동 갱신하지 않고 재승인을 받는다.
    const checked = t.price_checked_at ? new Date(t.price_checked_at).getTime() : 0;
    if (!checked || Date.now() - checked > 7 * 24 * 3600e3) return null;
    ap.created_at = now();
    ap.expires_at = new Date(Date.now() + 48 * 3600e3).toISOString();
    ap.renewed_at = ap.renewed_at || now();
    save();
    return ap;
  }
  function ensureApprovals() {
    S.db.tasks.filter(t => t.status === 'approved').forEach(t => {
      if (!activeApproval(t)) renewIfSame(t);
    });
  }

  function activeApproval(t) {
    const list = S.db.approvals.filter(a => a.task_id === t.id && !a.revoked_at)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    const ap = list[0];
    if (!ap) return null;
    if (new Date(ap.expires_at).getTime() < Date.now()) return null;
    return ap;
  }

  function stateOf(t) {
    const q = taskQuote(t);
    const b = budget(t.project_id);
    if (t.status === 'done') {
      const ap = lastApproval(t);
      if (ap && Number(t.reported_credits || 0) > Number(ap.limit_credits || 0)) {
        return { key: 'warn', label: '예상치 초과 정산', q, b };
      }
      return { key: 'result', label: '실행 결과 확인', q, b };
    }
    if (t.status === 'running') return { key: 'approved', label: '실행 중 · 결과 대기', q, b };
    if (t.status === 'approved') {
      const ap = activeApproval(t);
      if (!ap) return { key: 'needs', label: '승인 만료 · 재승인', q, b };
      return { key: 'approved', label: '승인 완료', q, b };
    }
    if (q.cost_class === 'unknown') return { key: 'needs', label: '단가 확인 필요', q, b };
    if (q.cost_class === 'zero') return { key: 'zero', label: '큐사인 대기 · 0크레딧', q, b };
    if (q.est > b.remaining) return { key: 'lock', label: '상한 도달 · 잠금', q, b };
    return { key: 'needs', label: '견적 확인 필요', q, b };
  }

  // 경고는 '승인 예상치를 넘는 사용 보고'에서만 쓴다. 상한 도달은 잠금(LOCKED)이며 기준이 다르다.
  const warnOf = (t) => {
    const s = stateOf(t);
    return { on: false, est: s.q.est, cap: s.b.cap };
  };

  /* ------------------------------------------------------------- mutations */
  function addLedger(projectId, taskId, kind, amount, note) {
    S.db.ledger.push({ id: uuid(), project_id: projectId, task_id: taskId || null, kind, amount: Number(amount || 0), unit: 'credit', note: note || '', created_at: now() });
  }

  function approveTask(t) {
    const q = taskQuote(t);
    const b = budget(t.project_id);
    const ap = {
      id: uuid(), task_id: t.id, approver: 'owner', scope_hash: fingerprintOf(t),
      limit_credits: q.est, revoked_at: null, created_at: now(),
      expires_at: new Date(Date.now() + 48 * 3600e3).toISOString()
    };
    S.db.approvals.push(ap);
    if (q.est > 0) addLedger(t.project_id, t.id, 'reserve', q.est, '큐사인 · 승인 ' + num(q.est) + '크레딧');
    t.status = 'approved';
    t.approved_at = now();
    t.price_checked_at = now();
    save(); render();
    toast(`큐사인 완료 · ${num(q.est)}크레딧 예약`);
  }

  function revokeApproval(t) {
    S.db.approvals.filter(a => a.task_id === t.id && !a.revoked_at).forEach(a => {
      a.revoked_at = now();
      const q = taskQuote(t);
      if (q.est > 0) addLedger(t.project_id, t.id, 'release', a.limit_credits, '승인 철회 · 예약 해제');
    });
    t.status = 'draft'; save(); render(); toast('승인을 철회했어요');
  }

  function startRun(t) {
    S.db.runs.push({ id: uuid(), task_id: t.id, tool: t.tool, external_job_id: '', state: 'requested', started_at: now(), result_url: '', reported_credits: null });
    t.status = 'running';
    save(); render();
    toast('복사 카드 발급 · 실행은 본인 툴에서');
  }

  function reportResult(t, credits, url, memo) {
    const q = taskQuote(t);
    const ap = activeApproval(t);
    const limit = ap ? ap.limit_credits : q.est;
    if (Number(credits) > limit) {
      // 승인 한도를 넘는 실행: '정정'과 섞지 않고 초과 집행(overrun)으로 따로 남긴다.
      addLedger(t.project_id, t.id, 'overrun', Number(credits) - limit, '승인 한도 초과 집행 · 보고값');
    }
    if (q.est > 0) addLedger(t.project_id, t.id, 'release', q.est, '집행 후 예약 해제');
    if (Number(credits) > 0) addLedger(t.project_id, t.id, 'spend', Number(credits), '산출 실비(보고값)');
    t.status = 'done'; t.result_url = url || ''; t.result_memo = memo || ''; t.reported_credits = Number(credits) || 0;
    const run = S.db.runs.filter(r => r.task_id === t.id).slice(-1)[0];
    if (run) { run.state = 'reported'; run.reported_credits = Number(credits) || 0; run.result_url = url || ''; }
    S.db.memories.push({
      id: uuid(), project_id: t.project_id, kind: 'cost_report',
      title: `${t.title} · 실제 ${num(credits)}크레딧 (예상 ${num(q.est)})`,
      body: (memo || '결과를 등록했습니다.') + (url ? ` 결과: ${url}` : ''),
      source: '보고값', created_at: now()
    });
    if (url) S.db.assets.push({ id: uuid(), project_id: t.project_id, kind: 'link', url, label: t.title + ' 결과', created_at: now() });
    save(); render();
    toast(Number(credits) > limit ? '결과 등록 · 승인 한도를 넘었어요' : '결과 등록 · Vault에 보고값 저장');
  }

  /* ---------------------------------------------------------------- consent */
  function consents() { return readJSON(LS.consent, {}); }
  const scopeOf = (tool) => ((TOOLS[tool] && TOOLS[tool].sends) || []).join('|');
  function hasConsent(tool) {
    const c = consents()[tool];
    return !!(c && c.agreed && c.scope === scopeOf(tool));
  }
  function setConsent(tool, agreed) {
    const c = consents();
    c[tool] = agreed
      ? { agreed: true, at: now(), scope: scopeOf(tool) }
      : { agreed: false, at: now(), scope: scopeOf(tool) };
    writeJSON(LS.consent, c);
  }
  function needsConsent(t) {
    const tool = toolOf(t.tool);
    return tool.sends.length > 0 && !hasConsent(t.tool);
  }

  /* -------------------------------------------------------------- learning */
  async function loadLearn(force) {
    const cache = readJSON(LS.cache, null);
    if (!force && cache && cache.cards && cache.cards.length && Date.now() - cache.at < 6 * 3600e3) {
      S.cards = cache.cards; S.questions = cache.questions || {}; return;
    }
    S.learnLoading = true;
    try {
      const h = { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + CFG.supabaseKey };
      const [c, q] = await Promise.all([
        fetch(CFG.supabaseUrl + '/rest/v1/mv_cards?select=*,topic:mv_topics(id,slug,title,emoji,accent)&published=eq.true&order=sort', { headers: h }).then(r => r.json()),
        fetch(CFG.supabaseUrl + '/rest/v1/mv_questions?select=id,card_id,kind,concept,prompt,options,weight,sort&order=sort', { headers: h }).then(r => r.json())
      ]);
      const cards = Array.isArray(c) ? c : [];
      const qmap = {};
      (Array.isArray(q) ? q : []).forEach(row => {
        let opts = row.options;
        if (typeof opts === 'string') { try { opts = JSON.parse(opts); } catch (e) { opts = []; } }
        row.options = opts || [];
        (qmap[row.card_id] = qmap[row.card_id] || []).push(row);
      });
      S.cards = cards; S.questions = qmap; S.learnError = cards.length ? '' : '발행된 카드가 없어요.';
      writeJSON(LS.cache, { at: Date.now(), cards, questions: qmap });
    } catch (e) {
      S.learnError = '학습 카드를 불러오지 못했어요. ISLET 원본은 그대로 있습니다.';
    } finally { S.learnLoading = false; }
  }
  const learnTop = (n) => {
    const d = new Date();
    const i = (d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) % Math.max(1, S.cards.length);
    return S.cards.slice(i).concat(S.cards.slice(0, i)).slice(0, n || 1);
  };

  /* ------------------------------------------------------------------- util */
  function toast(msg, ms) {
    const el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), ms || 2200);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta); return ok;
  }
  function download(name, text) {
    const blob = new Blob([text], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ------------------------------------------------------------------ modal */
  function openModal(html) {
    const m = $('#modal');
    $('#modalInner').innerHTML = html;
    m.classList.add('show'); m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    const m = $('#modal');
    m.classList.remove('show'); m.setAttribute('aria-hidden', 'true');
    $('#modalInner').innerHTML = ''; document.body.style.overflow = '';
  }

  /* ------------------------------------------------------------------ views */
  function gateBadge(key, label) {
    const cls = { needs: 'needs', approved: 'approved', result: 'result', warn: 'warn', lock: 'lock', zero: 'zero' }[key] || 'zero';
    return `<span class="gate ${cls}">${GATE}${esc(label)}</span>`;
  }

  /* ------------------------------------------------------------- 지휘실 (v2) */
  const CMD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M4 18V6"/><path d="M12 18V9"/><path d="M20 18v-5"/><circle cx="4" cy="4.5" r="1.6"/><circle cx="12" cy="7" r="1.6"/><circle cx="20" cy="11" r="1.6"/></svg>';
  const LOCK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
  const SAFE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 3.5 19 6v6c0 4.2-2.8 7.2-7 8.5-4.2-1.3-7-4.3-7-8.5V6z"/><path d="M9 12.2l2.2 2.2L15.4 10"/></svg>';

  const SAMPLES = {
    app: 'ZivQ 콘솔에 크레딧 가드 위젯 붙이는 스펙 정리해줘',
    doc: 'B2G 제안서 목차와 각 장 3문장 초안 써줘',
    vid: '썬더 15초 숏츠, 기존 컷 우선으로',
    mkt: '이번 주 릴스 카피 5종 뽑아줘'
  };

  let uiFilter = 'all';
  let uiDomain = 'app';

  function guardSummary() {
    const cap = S.db.projects.reduce((a, p) => a + Number(p.cap || 0), 0);
    const used = S.db.projects.reduce((a, p) => { const b = budget(p.id); return a + b.used; }, 0);
    const held = S.db.projects.reduce((a, p) => { const b = budget(p.id); return a + b.held; }, 0);
    const left = Math.max(0, cap - used - held);
    const open = S.db.tasks.filter(t => t.status !== 'done');
    const locked = open.filter(t => stateOf(t).key === 'lock');
    const needs = open.filter(t => ['needs', 'zero'].includes(stateOf(t).key));
    const pct = cap ? Math.min(100, Math.round((used + held) / cap * 100)) : 0;

    let state = 'safe', label = '대기 · 상한 내 안전', line = `<b>상한 ${num(cap)}cr</b> 안에서 승인한 카드만 실행합니다. 결제 없음 · 모드1 핸드오프.`;
    if (locked.length) {
      state = 'locked'; label = '복사 잠금 ' + locked.length + '건';
      const p0 = S.db.projects.find(p => p.id === locked[0].project_id) || {};
      const d0 = (DOMAINS[p0.domain] || DOMAINS.app).name;
      line = `<b>복사 잠금 ${locked.length}건</b> · ${esc(d0)} 프로젝트 상한 ${num(p0.cap || 0)}cr을 넘는 카드는 복사·실행하지 않습니다. 외부 호출·과금 없음.`;
    } else if (held > 0) {
      state = 'needs'; label = '승인 대기';
      line = `<b>${num(held)}cr</b> 큐사인 대기 · 승인 전에는 아무것도 실행되지 않습니다.`;
    } else if (needs.length) {
      state = 'needs'; label = needs.length + '건 확인';
      line = `<b>${needs.length}건</b>이 견적·단가 확인을 기다립니다. 단가가 확인되지 않은 카드는 0으로 계산하지 않습니다.`;
    }
    return { cap, used, held, left, pct, state, label, line, locked: locked.length, needs: needs.length };
  }

  function pickQueue(filter) {
    const open = S.db.tasks.filter(t => t.status !== 'done');
    if (filter !== 'all') {
      return open.filter(t => domainOf(t) === filter).sort((a, b) => a.seq - b.seq).slice(0, 3);
    }
    const by = {};
    open.forEach(t => { const d = domainOf(t); (by[d] = by[d] || []).push(t); });
    DOMAIN_ORDER.forEach(d => { (by[d] || []).sort((a, b) => a.seq - b.seq); });
    const out = [];
    let guard = 0;
    while (out.length < 3 && guard < 8) {
      guard++;
      let added = false;
      DOMAIN_ORDER.forEach(d => {
        if (out.length >= 3) return;
        const list = by[d] || [];
        if (!list.length) return;
        if (d === 'vid' && out.some(x => domainOf(x) === 'vid')) return;
        out.push(list.shift()); added = true;
      });
      if (!added) break;
    }
    return out;
  }

  function queueCard(t) {
    const s = stateOf(t), d = DOMAINS[domainOf(t)], tool = toolOf(t.tool);
    const pr = S.db.projects.find(p => p.id === t.project_id);
    const costCls = s.q.cost_class === 'zero' ? 'zero' : s.q.cost_class === 'unknown' ? 'unknown' : '';
    const costTxt = s.q.cost_class === 'zero' ? '0cr' : s.q.cost_class === 'unknown' ? '단가 미확인' : num(s.q.est) + 'cr 예상';
    const cta = s.key === 'lock' ? '<span class="cta lock">복사 잠금</span>'
      : (s.key === 'approved' || s.key === 'result') ? '<span class="cta">이어서</span>'
        : '<span class="cta gold">큐사인</span>';
    return `<a class="zv-card" data-state="${s.key}" href="#/tasks/${t.id}">
        <div class="top-row"><span class="zv-dom zv-d-${domainOf(t)}">${d.code}</span><span class="proj">${esc(pr ? pr.title : '')}</span></div>
        <p class="title">${esc(t.title)}</p>
        <p class="who">${esc(tool.name)} · ${esc(tool.kind)} · ${esc(s.label)}</p>
        <div class="foot"><span class="cost ${costCls}">${costTxt}</span>${cta}</div>
      </a>`;
  }

  function renderConsole() {
    const g = guardSummary();
    const trio = trioInfo();
    const openAll = S.db.tasks.filter(t => t.status !== 'done');
    const counts = { all: openAll.length };
    DOMAIN_ORDER.forEach(k => counts[k] = openAll.filter(t => domainOf(t) === k).length);
    const queue = pickQueue(uiFilter);
    const reuse = S.db.memories.find(m => m.kind === 'reuse');

    $('#main').innerHTML = `
      <div class="page-head">
        <div class="eyebrow">${esc(dayLabel())} · 지휘실</div>
        <h1>준비는 AI가, 큐는 당신이.</h1>
        <p class="sub">멀티 AI가 초안을 짜고, 크레딧 상한 안에서 당신의 큐사인으로만 실행합니다.</p>
      </div>

      <section class="zv-prompt" aria-label="한 줄 지시">
        <p class="lbl">${CMD_ICON}한 줄 지시</p>
        <textarea id="cmd" placeholder="앱·문서·영상·마케팅 지시를 한 줄로 입력하세요" aria-label="한 줄 지시"></textarea>
        <div class="acts"><button class="btn gold" id="planBtn">큐에 올리기</button></div>
        <div class="zv-cats">
          ${DOMAIN_ORDER.map(k => `<button class="zv-cat" data-domain="${k}" data-fill="${esc(SAMPLES[k])}"><span class="code">${DOMAINS[k].code}</span>${esc(DOMAINS[k].name)}</button>`).join('')}
        </div>
      </section>

      <section class="zv-gauge" data-state="${g.state}" aria-label="크레딧 가드">
        <div class="head"><h2>크레딧 가드</h2><span class="st">${esc(g.label)}</span></div>
        <div class="zv-nums">
          <div class="zv-num"><div class="k">상한</div><div class="v">${num(g.cap)}<small>cr</small></div></div>
          <div class="zv-num"><div class="k">사용</div><div class="v">${num(g.used)}<small>cr</small></div></div>
          <div class="zv-num ${g.held ? 'warn' : ''}"><div class="k">예약</div><div class="v">${num(g.held)}<small>cr</small></div></div>
          <div class="zv-num ${g.state === 'locked' ? 'lock' : ''}"><div class="k">남은</div><div class="v">${num(g.left)}<small>cr</small></div></div>
        </div>
        <div class="meter ${g.state === 'locked' ? 'lock' : g.state === 'needs' ? 'warn' : ''}"><i style="width:${g.pct}%"></i></div>
        <div class="state-line">${g.state === 'locked' || g.held ? LOCK_ICON : SAFE_ICON}<span>${g.line}</span></div>
      </section>

      <section class="zv-trio-wrap" aria-label="AI 배분">
        <div class="section-head"><h2>AI 배분</h2><span class="count">두뇌 3 · 텍스트 0cr</span></div>
        <div class="zv-trio">
          ${trio.map(b => `<div class="zv-ai" data-st="${b.st}">
              <div class="nm"><span class="dot"></span>${esc(b.name)}</div>
              <div class="role">${esc(b.role)}</div>
              <div class="st"><span class="dot"></span>${esc(b.label)}</div>
              <div class="cost">${esc(b.cost)}</div>
            </div>`).join('')}
        </div>
      </section>

      <section class="zv-queue" aria-label="지휘 대기">
        <div class="section-head"><h2>지휘 대기</h2><span class="count">${counts[uiFilter] || 0}건</span></div>
        <div class="zv-filters">
          <button class="zv-filter ${uiFilter === 'all' ? 'on' : ''}" data-f="all">전체 <span class="n">${counts.all}</span></button>
          ${DOMAIN_ORDER.map(k => `<button class="zv-filter ${uiFilter === k ? 'on' : ''}" data-f="${k}">${esc(DOMAINS[k].name)} <span class="n">${counts[k]}</span></button>`).join('')}
        </div>
        ${queue.length ? queue.map(queueCard).join('') : `<div class="empty">아직 지휘 대기 중인 작업이 없습니다. 위 입력창에 첫 지시를 적어 큐를 세우세요.</div>`}
        <a class="btn ghost block" href="#/tasks">작업 전체 보기</a>
      </section>

      ${reuse ? `<a class="zv-vault-strip" href="#/vault">
          <div><div class="k">VAULT · 재사용 근거</div><div class="t">${esc(reuse.title)}</div></div>
          <span class="go">열기</span>
        </a>` : ''}
    `;

    $$('.zv-cat').forEach(c => c.onclick = () => {
      const ta = $('#cmd'); if (!ta) return;
      ta.value = c.dataset.fill; ta.focus();
      uiDomain = c.dataset.domain;
      toast(DOMAINS[c.dataset.domain].long + ' 지시를 넣었어요');
    });
    $$('.zv-filter').forEach(b => b.onclick = () => { uiFilter = b.dataset.f; renderConsole(); });
    $('#planBtn').onclick = () => {
      const ta = $('#cmd');
      const text = ((ta && ta.value) || '').trim();
      if (!text) { toast('한 줄 지시를 먼저 적어 주세요'); if (ta) ta.focus(); return; }
      planFromCommand(text, guessDomain(text, uiDomain));
    };
  }
  function guessDomain(text, fallback) {
    if (/쇼츠|숏츠|영상|컷|뮤비|립싱크|립싱|모션/.test(text)) return 'vid';
    if (/제안서|문서|보고서|공고|목차|계약|이력서|발표/.test(text)) return 'doc';
    if (/릴스|인스타|카피|마케팅|카드뉴스|광고|해시태그|썸네일/.test(text)) return 'mkt';
    if (/앱|웹|화면|UI|코드|배포|버그|스펙/.test(text)) return 'app';
    return DOMAINS[fallback] ? fallback : 'app';
  }

  function planFromCommand(text, domain) {
    const d = DOMAINS[domain] ? domain : 'app';
    const pid = uuid();
    S.db.projects.push({
      id: pid, domain: d, title: text.length > 34 ? text.slice(0, 34) + '…' : text,
      kind: d, mode: 1, cap: 120, created_at: now(), updated_at: now()
    });
    const mk = (seq, title, tool, cuts, unit, handoff, note) => S.db.tasks.push({
      id: uuid(), project_id: pid, seq, title, tool, cut_count: cuts, unit_cost: unit, mode: 1,
      status: 'draft', reuse_checked: false, crosscheck_done: false, handoff, note, created_at: now()
    });
    const head = `지시: ${text}`;
    const plans = {
      app: [
        ['요구사항·범위 정리', 'chatgpt', 0, 0, `${head}\n이번에 만들 것 / 만들지 않을 것 / 결정이 필요한 항목으로 3줄 정리. 코드·결제 없음.`, '기획 — 0크레딧'],
        ['구조·화면 초안', 'claude', 0, 0, `${head}\n390px 화면 구조와 컴포넌트 목록, 상태 4종(대기·승인 필요·정지·완료) 문구까지 초안. 배포 없음.`, '코드·문서 — 0크레딧'],
        ['배포 전 점검', 'ffmpeg', 0, 0, `${head}\n정적 배포 체크리스트(캐시 버전·기존 경로·콘솔 에러)만 확인.`, '0크레딧 마무리']
      ],
      doc: [
        ['자료 조사·근거 수집', 'gemini', 0, 0, `${head}\n공고·원문에서 평가 배점과 필수 제출물만 표로. 추정·창작 금지, 인용 위주. 0원 작업.`, '조사·멀티모달 — 0크레딧'],
        ['목차·본문 초안', 'claude', 0, 0, `${head}\n배점 순서대로 목차를 세우고 각 장 3문장 초안. 수치·실적은 [확인 필요]로 남긴다.`, '코드·문서 — 0크레딧'],
        ['3AI 교차 검수', 'chatgpt', 0, 0, `${head}\n근거 없는 주장·과장·법적 리스크만 지적. 문장 다듬기는 하지 않는다.`, '검수 — 0크레딧']
      ],
      vid: [
        ['기존 자산으로 가능한지 확인', 'gemini', 0, 0, `${head}\n이미 가진 컷·이미지·음원으로 해결 가능한지 먼저 판정. 가능하면 새 생성 없이 편집 카드로 끝낸다. 0원 작업.`, '재사용 판정 — 0크레딧'],
        ['새 컷 2개 생성', 'kling', 2, 30, `${head}\n9:16 세로, 훅 1.5초 안에 시선을 잡는 컷 2개. 얼굴·손 중심, 크롭 여유 15%. 텍스트·로고 금지.`, '2컷 × 30 × 1.8 = 예상 108'],
        ['편집·자막·연결', 'ffmpeg', 0, 0, `${head}\n컷 순서·원곡 싱크·자막 안전영역, 엔딩 1초 연결 문구까지. 기기 안 편집이라 0크레딧.`, '0크레딧 마무리']
      ],
      mkt: [
        ['후킹 카피·문구 5종', 'chatgpt', 0, 0, `${head}\n첫 1.5초에 붙일 한국어 카피 5종. 상표명·과장 금지, 12자 안쪽 위주.`, '기획 — 0크레딧'],
        ['이미지·구성 브리프', 'gemini', 0, 0, `${head}\n카드뉴스 5장 장면·색·여백 지시. 캡처·로고 넣지 않기.`, '조사·멀티모달 — 0크레딧'],
        ['발행 점검(사람 확인)', 'ffmpeg', 0, 0, `${head}\n업로드 시간대를 하루 1~2편으로 나눠 예약하는지 점검. 발행 자체는 사람이 확인 후.`, '0크레딧 마무리']
      ]
    };
    plans[d].forEach((r, i) => mk(i + 1, r[0], r[1], r[2], r[3], r[4], r[5]));
    save();
    location.hash = '#/tasks';
    toast(DOMAINS[d].long + ' 카드 3장을 만들었어요');
  }

  function paintStatus() {
    const chip = $('#statusChip'), tx = $('#statusText');
    if (!chip || !tx) return;
    const g = guardSummary();
    chip.className = 'top-status' + (g.state === 'locked' ? ' lock' : g.state === 'needs' ? ' warn' : '');
    tx.textContent = g.state === 'locked' ? '복사 잠금 ' + g.locked : (g.held ? '승인 대기' : g.state === 'needs' ? g.needs + '건 확인' : '방어 ON');
  }

  function renderTasks() {
    const projects = S.db.projects;
    $('#main').innerHTML = `
      <div class="page-head">
        <div class="eyebrow">작업</div>
        <h1>작업 카드</h1>
        <p class="sub">카드 단위로 한 번만 승인하고, 상한·단가·범위가 바뀔 때만 다시 묻습니다.</p>
      </div>
      ${projects.length ? projects.map(p => {
      const b = budget(p.id);
      const usedPct = b.cap ? Math.min(100, Math.round((b.used + b.held) / b.cap * 100)) : 0;
      const list = tasksOf(p.id);
      return `<div class="card">
          <div class="card-head">
            <div class="grow">
              <p class="card-title">${esc(p.title)}</p>
              <p class="card-meta">${esc((DOMAINS[p.domain] || DOMAINS.app).long)} · 모드 ${p.mode} · 핸드오프${p.demo ? ' · 예시' : ''}</p>
            </div>
            <span class="pill">상한 ${num(p.cap)}</span>
          </div>
          <div class="meter ${usedPct >= 100 ? 'lock' : ''}"><i style="width:${usedPct}%"></i></div>
          <div class="row tiny muted"><span>사용 ${num(b.used)}</span><span>·</span><span>예약 ${num(b.held)}</span><span style="margin-left:auto">남은 ${num(Math.max(0, b.remaining))}</span></div>
          <div class="divider" style="margin:12px 0"></div>
          ${list.map(t => {
        const s = stateOf(t);
        return `<a class="task" data-state="${s.key}" href="#/tasks/${t.id}">
                <div class="t-head"><span class="t-seq">${t.seq}</span><span class="t-title">${esc(t.title)}</span></div>
                <div class="row wrap" style="margin-top:8px">
                  ${gateBadge(s.key, s.label)}
                  <span class="t-cost">${s.q.cost_class === 'zero' ? '' : s.q.cost_class === 'unknown' ? '단가 <b>미확인 · 0으로 안 봄</b>' : '예상 <b>' + num(s.q.est) + '</b>크레딧'}</span>
                </div>
              </a>`;
      }).join('')}
        </div>`;
    }).join('') : `<div class="empty">프로젝트가 없어요. 오늘 탭에서 한 줄로 시키면 카드가 생깁니다.</div>`}
    `;
  }

  function renderTask(id) {
    const t = S.db.tasks.find(x => x.id === id);
    if (!t) { location.hash = '#/tasks'; return; }
    const s = stateOf(t), q = s.q, b = s.b, tool = toolOf(t.tool);
    const ap = t.status === 'approved' ? activeApproval(t) : lastApproval(t);
    const w = warnOf(t);
    const ledger = S.db.ledger.filter(l => l.task_id === t.id);
    const mem = S.db.memories.filter(m => m.project_id === t.project_id).slice(0, 2);
    const run = S.db.runs.filter(r => r.task_id === t.id).slice(-1)[0];

    $('#main').innerHTML = `
      <a class="back" href="#/tasks"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 5l-7 7 7 7"/></svg>작업 목록</a>
      <div class="page-head" style="margin-bottom:12px">
        <div class="eyebrow">카드 ${t.seq} · ${esc(tool.name)} · ${esc(tool.kind)}</div>
        <h1 style="font-size:20px">${esc(t.title)}</h1>
        <div class="row wrap" style="margin-top:8px">${gateBadge(s.key, s.label)}
          <span class="pill">모드 1 · 핸드오프</span>${tool.paid ? '<span class="pill">유료 툴</span>' : '<span class="pill">0원 툴</span>'}</div>
      </div>

      ${s.key === 'lock' ? `<div class="note guard">${GATE}<div><b>상한 도달 · 잠금.</b> 이 카드는 예상 ${num(q.est)}크레딧으로, 프로젝트 상한 ${num(b.cap)} 중 남은 ${num(Math.max(0, b.remaining))}을 넘습니다. 상한을 올려 <b>재승인</b>하기 전에는 복사 카드가 열리지 않습니다.</div></div>` : ''}
      ${s.key === 'warn' ? `<div class="note">${GATE}<div><b>예상치 초과 정산.</b> 보고된 실사용 ${num(t.reported_credits)}크레딧이 승인 한도 ${num(ap ? ap.limit_credits : q.est)}를 넘었습니다. 원장에는 정정 이벤트로 남았고, 다음 견적의 근거가 됩니다.</div></div>` : ''}
      ${q.cost_class === 'unknown' ? `<div class="note">${GATE}<div><b>단가 확인 불가.</b> 회당 단가가 확인되지 않아 0으로 계산하지 않습니다. 단가를 넣으면 견적이 만들어집니다.</div></div>` : ''}
      ${w.on && s.key === 'needs' ? `<div class="note">${GATE}<div><b>예상치 초과.</b> 예상 ${num(w.est)}크레딧은 상한의 80%(${num(Math.round(w.cap * 0.8))})를 넘습니다. 승인은 가능하지만 재시도를 줄이는 편이 좋아요.</div></div>` : ''}

      <div class="card">
        <div class="spread"><h3>견적</h3><span class="tiny muted">TTL 48시간</span></div>
        <table class="kv">
          <tr><th>컷 수</th><td>${num(q.cuts)}컷</td></tr>
          <tr><th>회당 단가</th><td>${q.cost_class === 'unknown' ? '<span style="color:#FFC0AF">미확인</span>' : num(q.unit) + '크레딧'}</td></tr>
          <tr><th>재시도 계수</th><td>${q.retry}× <span class="tiny muted">(${esc(tool.name)})</span></td></tr>
          <tr><th>예상</th><td>${q.cost_class === 'zero' ? '0크레딧' : '<span style="color:#FFB020">' + num(q.est) + '크레딧</span>'}</td></tr>
          <tr><th>승인 한도</th><td>${ap ? num(ap.limit_credits) + '크레딧' : '—'}</td></tr>
          <tr><th>프로젝트 상한</th><td>${num(b.cap)} · 남은 ${num(Math.max(0, b.remaining))}</td></tr>
        </table>
        <p class="tiny muted" style="margin:10px 0 0">지문 ${fingerprintOf(t)} · 결제에 영향 주는 값(툴·컷수·단가·재시도)만 묶습니다. 범위를 줄이면 승인은 유지됩니다.</p>
      </div>

      ${q.cost_class === 'unknown' ? `
        <div class="card">
          <h3>단가 입력</h3>
          <p class="sub" style="margin:4px 0 10px">제공자 화면에서 확인한 실제 단가를 넣어 주세요. 확인 전에는 잠깁니다.</p>
          <div class="row"><input id="unitInput" class="confirm-word" style="margin:0;flex:1" inputmode="numeric" placeholder="회당 크레딧"><button class="btn sm" id="unitSave">저장</button></div>
        </div>` : ''}

      <div class="btn-group">
        ${s.key === 'approved'
        ? `<button class="btn ghost" id="revokeBtn">승인 철회</button><button class="btn gold" id="copyBtn">복사 카드 열기</button>`
        : s.key === 'result' || s.key === 'warn'
          ? `<a class="btn gold block" href="${esc(t.result_url || '#/vault')}" ${t.result_url ? 'target="_blank" rel="noopener"' : ''}>결과 보기</a>`
          : s.key === 'lock'
            ? `<button class="btn ghost" id="capBtn">상한 올려 재승인</button><button class="btn gold" id="copyBtn" disabled>복사 카드 잠김</button>`
            : `<button class="btn gold block" id="approveBtn" ${q.cost_class === 'unknown' ? 'disabled' : ''}>큐사인 · ${q.cost_class === 'zero' ? '승인 없이 진행' : num(q.est) + '크레딧 승인'}</button>`}
      </div>
      ${s.key === 'approved' ? `<div class="btn-group"><button class="btn ghost" id="reportBtn">결과 등록</button></div>` : ''}

      <div class="card" style="margin-top:14px">
        <div class="spread"><h3>복사 카드 · 모드 1</h3><span class="pill">0원 실행</span></div>
        <p class="sub" style="margin:4px 0 0">ZivQ는 아무것도 실행하지 않습니다. 이 프롬프트를 본인 툴에 붙여넣고, 결과와 실사용 크레딧을 돌려주세요.</p>
        <div class="checkline"><input type="checkbox" id="ck1" ${t.reuse_checked ? 'checked' : ''}><label for="ck1">기존 보유 컷·이미지로 대체 불가함을 확인했어요</label></div>
        <div class="checkline"><input type="checkbox" id="ck2" ${t.crosscheck_done ? 'checked' : ''}><label for="ck2">텍스트 단계 3AI(GPT·Gemini·Claude) 교차 검수를 마쳤어요</label></div>
        <details style="margin-top:10px"><summary class="tiny muted" style="cursor:pointer">프롬프트 미리보기</summary><div class="handoff">${esc(t.handoff)}</div></details>
        <p class="tiny muted" style="margin:10px 0 0">※ 화면 잠금은 ZivQ 안에서만 유효합니다. 외부 툴에서 직접 쓰는 크레딧까지 막지는 못합니다.</p>
      </div>

      ${run ? `<div class="card"><div class="spread"><h3>실행 기록</h3><span class="pill">${esc(run.state)}</span></div>
        <table class="kv"><tr><th>요청</th><td>${esc(timeLabel(run.started_at))}</td></tr>
        <tr><th>보고 크레딧</th><td>${run.reported_credits == null ? '—' : num(run.reported_credits)}</td></tr>
        <tr><th>결과</th><td class="tiny">${run.result_url ? `<a class="link" href="${esc(run.result_url)}" target="_blank" rel="noopener">열기</a>` : '—'}</td></tr></table></div>` : ''}

      <div class="card">
        <div class="spread"><h3>원장 · zq_ledger</h3><span class="tiny muted">덮어쓰기 없음</span></div>
        ${ledger.length ? `<ul class="ledger">${ledger.map(l => `<li><span class="kind ${l.kind}">${l.kind === 'reserve' ? '예약' : l.kind === 'spend' ? '집행' : l.kind === 'release' ? '해제' : l.kind === 'overrun' ? '초과 집행' : '정정'}</span><span class="muted tiny">${esc(l.note)}</span><span class="amt">${l.kind === 'release' ? '−' : ''}${num(l.amount)}</span></li>`).join('')}</ul>`
        : '<p class="sub" style="margin:8px 0 0">아직 기록이 없습니다. 승인하면 예약이 남습니다.</p>'}
      </div>

      ${mem.length ? `<div class="section"><div class="section-head"><h2>이 카드가 쓰는 기억</h2><span class="count">Vault</span></div>
        ${mem.map(m => `<div class="mem ${m.kind === 'reuse' ? 'zero' : ''}"><div class="k">${m.kind === 'reuse' ? '재사용 근거' : m.kind === 'decision' ? '판단' : '보고값'}</div>
        <div class="t">${esc(m.title)}</div><div class="b">${esc(m.body)}</div></div>`).join('')}</div>` : ''}
    `;

    const unitSave = $('#unitSave');
    if (unitSave) unitSave.onclick = () => {
      const v = Number($('#unitInput').value);
      if (!isFinite(v) || v < 0) { toast('숫자를 넣어 주세요'); return; }
      t.unit_cost = v; save(); render(); toast('단가 저장 · 견적을 다시 계산했어요');
    };

    const ck1 = $('#ck1'), ck2 = $('#ck2');
    if (ck1) ck1.onchange = () => { t.reuse_checked = ck1.checked; save(); };
    if (ck2) ck2.onchange = () => { t.crosscheck_done = ck2.checked; save(); };

    const approveBtn = $('#approveBtn');
    if (approveBtn) approveBtn.onclick = () => {
      if (!q.tool.paid || q.est === 0) { approveTask(t); return; }
      if (needsConsent(t)) {
        openConsentModal(t.tool, () => {
          const bb = budget(t.project_id);
          if (q.est > bb.remaining) openCapModal(t); else approveTask(t);
        });
        return;
      }
      if (q.est > b.remaining) { openCapModal(t); return; }
      approveTask(t);
    };

    const capBtn = $('#capBtn');
    if (capBtn) capBtn.onclick = () => openCapModal(t, true);

    const revokeBtn = $('#revokeBtn');
    if (revokeBtn) revokeBtn.onclick = () => revokeApproval(t);

    const copyBtn = $('#copyBtn');
    if (copyBtn) copyBtn.onclick = () => {
      if (tool.paid && !(t.reuse_checked && t.crosscheck_done)) { toast('위 확인 2개를 먼저 체크해 주세요'); return; }
      if (needsConsent(t)) { openConsentModal(t.tool, () => doCopy(t)); return; }
      doCopy(t);
    };

    const reportBtn = $('#reportBtn');
    if (reportBtn) reportBtn.onclick = () => openReportModal(t);
  }

  function doCopy(t) {
    copyText(t.handoff).then(ok => {
      startRun(t);
      if (!ok) toast('복사 권한이 없어 미리보기로 대신했어요');
    });
  }

  function renderVault(sub) {
    const seg = sub || 'mem';
    const mem = S.db.memories;
    const assets = S.db.assets;
    $('#main').innerHTML = `
      <div class="page-head">
        <div class="eyebrow">Vault · Brain</div>
        <h1>기억과 학습</h1>
        <p class="sub">다음 카드가 더 싸고 빠르게 시작되도록, 승인과 실비를 여기에 남깁니다.</p>
      </div>
      <div class="seg">
        <button data-seg="mem" class="${seg === 'mem' ? 'on' : ''}">기억</button>
        <button data-seg="learn" class="${seg === 'learn' ? 'on' : ''}">학습 · ISLET</button>
      </div>
      ${seg === 'mem' ? renderMemTab(mem, assets) : renderLearnTab()}
    `;
    $$('.seg button').forEach(btn => btn.onclick = () => { location.hash = '#/vault/' + btn.dataset.seg; });
    if (seg === 'learn') wireLearnTab(); else wireExport();
  }

  function renderMemTab(mem, assets) {
    const groups = [
      { k: 'reuse', label: '재사용 근거' },
      { k: 'cost_report', label: '보고값 · 실제 크레딧' },
      { k: 'decision', label: '판단 · 규칙' }
    ];
    return `
      <p class="tiny muted" style="margin:0 0 12px">미디어는 저장하지 않습니다. 링크·종류·프리뷰만 남깁니다.</p>
      ${groups.map(g => {
      const list = mem.filter(m => m.kind === g.k).slice(0, 3);
      if (!list.length) return '';
      return `<div class="section" style="margin-top:4px">
          <div class="section-head"><h2>${g.label}</h2><span class="count">${list.length}</span></div>
          ${list.map(m => `<div class="mem ${g.k === 'reuse' ? 'zero' : ''}">
            <div class="k">${esc(m.source || '')}</div>
            <div class="t">${esc(m.title)}</div>
            <div class="b">${esc(m.body)}</div></div>`).join('')}
        </div>`;
    }).join('')}
      <div class="section">
        <div class="section-head"><h2>자산 링크</h2><span class="count">${assets.length}</span></div>
        ${assets.length ? assets.map(a => `<a class="task" href="${esc(a.url)}" target="_blank" rel="noopener">
          <div class="t-head"><span class="t-seq">↗</span><span class="t-title">${esc(a.label)}</span></div>
          <div class="t-cost tiny">${esc(a.url)}</div></a>`).join('') : '<div class="empty">링크가 없습니다.</div>'}
      </div>
      <div class="btn-group" style="margin-top:6px">
        <button class="btn ghost" id="exportBtn">JSON 내보내기</button>
        <button class="btn ghost" id="exportAi">AI로 이어가기</button>
      </div>
      <p class="tiny muted" style="margin:8px 0 0">내보내기에는 승인·실비·판단만 담깁니다. 정답표·인증정보·원본 미디어는 없습니다.</p>
    `;
  }

  function renderLearnTab() {
    if (S.learnLoading) return `<div class="empty"><span class="spin"></span> ISLET 카드를 불러오는 중…</div>`;
    if (!S.cards.length) return `<div class="empty">${esc(S.learnError || '학습 카드가 없습니다.')}<br><br><a class="link" href="${CFG.isletApp}" target="_blank" rel="noopener">ISLET 원본 열기</a></div>`;
    return `
      <p class="tiny muted" style="margin:0 0 12px">ISLET <code>mv_cards</code>·<code>mv_questions</code>를 읽기 전용으로 표시합니다. 학습 기록은 ISLET 계정에 그대로 남습니다.</p>
      ${S.cards.map(c => `<a class="lcard" href="#/learn/${c.id}">
        <div class="row"><span class="pill t${c.tier}">${c.tier === 1 ? '입문' : c.tier === 2 ? '실전' : '고수'}</span>
        <span class="kicker" style="margin-left:auto">${esc(c.edition || '')}</span></div>
        <p class="head">${esc(c.headline)}</p>
        <p class="sum">${esc((c.summary || '').split('\n')[0])}</p>
        <div class="row wrap" style="margin-top:8px">${(S.questions[c.id] || []).length ? `<span class="pill">검증 ${(S.questions[c.id] || []).length}문항</span>` : ''}
        <span class="pill">${esc((c.ai_notes && c.ai_notes.unknown && c.ai_notes.unknown.length) && '미확인 있음' || '3AI 노트')}</span></div>
      </a>`).join('')}
    `;
  }

  function wireExport() {
    const ex = $('#exportBtn'), exAi = $('#exportAi');
    if (ex) ex.onclick = () => download('zivq-export.json', JSON.stringify(exportPayload(), null, 2));
    if (exAi) exAi.onclick = () => {
      const p = exportPayload();
      const text = `ZivQ Vault 요약입니다. 아래 기록만 근거로 다음 작업을 도와주세요. 없는 사실은 추정하지 마세요.\n\n` +
        p.memories.map(m => `- [${m.kind}] ${m.title} — ${m.body}`).join('\n') +
        `\n\n승인·실비: ` + p.ledger.map(l => `${l.kind} ${l.amount}`).join(', ');
      copyText(text).then(() => toast('복사했어요 · 다른 AI에 붙여넣기'));
    };
  }
  function wireLearnTab() { /* 카드별 동작은 화면에서 직접 연결 */ }

  function renderLearn(id) {
    const c = S.cards.find(x => x.id === id);
    if (!c) { location.hash = '#/vault/learn'; return; }
    const qs = S.questions[c.id] || [];
    const notes = c.ai_notes || {};
    const src = Array.isArray(c.sources) ? c.sources : [];
    $('#main').innerHTML = `
      <a class="back" href="#/vault/learn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 5l-7 7 7 7"/></svg>학습 카드</a>
      <div class="page-head" style="margin-bottom:12px">
        <div class="eyebrow">${esc(c.kicker || '')} · ${esc(c.edition || '')}</div>
        <h1 style="font-size:20px">${esc(c.headline)}</h1>
        <div class="row wrap" style="margin-top:8px"><span class="pill t${c.tier}">${c.tier === 1 ? '입문' : c.tier === 2 ? '실전' : '고수'}</span>
        ${c.big_number ? `<span class="pill">${esc(c.big_number)}</span>` : ''}<span class="pill">ISLET 원본</span></div>
      </div>
      ${c.image_path ? `<img src="../islet/${esc(c.image_path)}" alt="" style="width:100%;border-radius:14px;border:1px solid var(--line);margin:0 0 12px" onerror="this.style.display='none'">` : ''}
      <div class="card"><h3>핵심</h3><p class="sub" style="margin:6px 0 0;white-space:pre-wrap">${esc(c.summary || '')}</p></div>
      <div class="card"><h3>본문</h3><p class="sub" style="margin:6px 0 0;white-space:pre-wrap">${esc(c.body || '')}</p></div>
      ${c.action ? `<div class="card"><h3>할 일</h3><p class="sub" style="margin:6px 0 0">${esc(c.action)}</p></div>` : ''}
      ${c.caution ? `<div class="note" style="margin:0 0 10px">${GATE}<div><b>주의.</b> ${esc(c.caution)}</div></div>` : ''}
      ${(notes.agree || notes.disagree || notes.unknown) ? `<div class="notes">
        ${(notes.agree || []).length ? `<div class="n agree"><div class="lbl">일치</div><div>${notes.agree.map(esc).join('<br>')}</div></div>` : ''}
        ${(notes.disagree || []).length ? `<div class="n disagree"><div class="lbl">불일치</div><div>${notes.disagree.map(esc).join('<br>')}</div></div>` : ''}
        ${(notes.unknown || []).length ? `<div class="n unknown"><div class="lbl">미확인</div><div>${notes.unknown.map(esc).join('<br>')}</div></div>` : ''}
      </div>` : ''}
      ${src.length ? `<div class="section"><div class="section-head"><h2>출처</h2><span class="count">${src.length}</span></div>
        ${src.map(s => `<a class="task" href="${esc(s.url)}" target="_blank" rel="noopener"><div class="t-head"><span class="t-seq">↗</span><span class="t-title">${esc(s.label || s.url)}</span></div>
        <div class="t-cost tiny">${esc(s.note || '')}</div></a>`).join('')}</div>` : ''}
      <div class="btn-group" style="margin-top:14px">
        <a class="btn gold block" href="#/learn/${c.id}/verify">검증 ${qs.length}문항</a>
      </div>
      <p class="tiny muted" style="margin:8px 0 0">복습 카드로 오늘 탭에 다시 올라옵니다. 채점은 ISLET 서버(RPC)에서만 이뤄지고 정답표는 브라우저로 오지 않습니다.</p>
    `;
  }

  function renderVerify(id) {
    const c = S.cards.find(x => x.id === id);
    if (!c) { location.hash = '#/vault/learn'; return; }
    const qs = S.questions[c.id] || [];
    $('#main').innerHTML = `
      <a class="back" href="#/learn/${c.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 5l-7 7 7 7"/></svg>카드</a>
      <div class="page-head" style="margin-bottom:12px">
        <div class="eyebrow">검증 · ${qs.length}문항</div>
        <h1 style="font-size:19px">${esc(c.headline)}</h1>
        <p class="sub">선택은 이 화면에서만 쓰입니다. 정답 판정은 ISLET 서버가 합니다.</p>
      </div>
      ${qs.length ? qs.map((q, i) => `<div class="card q-block">
        <p class="tiny muted" style="margin:0 0 4px">${i + 1} · ${esc(q.concept || q.kind || '')}</p>
        <p class="q-prompt">${esc(q.prompt)}</p>
        ${(q.options || []).map((o, j) => `<button class="opt" data-q="${q.id}" data-i="${j}"><span class="box"></span><span>${esc(typeof o === 'string' ? o : (o.text || o.label || JSON.stringify(o)))}</span></button>`).join('')}
      </div>`).join('') : '<div class="empty">이 카드에는 검증 문항이 없습니다.</div>'}
      <div class="note">${GATE}<div><b>프로토타입 고지.</b> 채점 RPC(<code>mv_grade_card</code>)와 정답표는 열지 않았습니다. 실제 채점·이해도(EMA) 반영은 ISLET에서 이어집니다.</div></div>
      <div class="btn-group"><a class="btn ghost block" href="${CFG.isletApp}#/verify?pick=1" target="_blank" rel="noopener">ISLET에서 채점하기</a></div>
    `;
    $$('.opt').forEach(b => b.onclick = () => {
      $$(`.opt[data-q="${b.dataset.q}"]`).forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      toast('선택 저장 안 함 · 채점은 ISLET 서버에서');
    });
  }

  function renderSettings() {
    const cs = consents();
    const paid = Object.keys(TOOLS).filter(k => TOOLS[k].sends.length > 0);
    $('#main').innerHTML = `
      <div class="page-head">
        <div class="eyebrow">설정</div>
        <h1>예산·동의·데이터</h1>
        <p class="sub">결제는 없습니다. 이 앱은 아무 키도 저장하지 않고 아무것도 실행하지 않습니다.</p>
      </div>

      <div class="card">
        <h3>결제 모델 · BYOK</h3>
        <p class="sub" style="margin:6px 0 0">본인 키(또는 본인 구독)로 직접 실행하고, ZivQ는 견적·승인·기록만 합니다. 자체 크레딧 판매는 하지 않습니다.</p>
        <table class="kv"><tr><th>실행 모드</th><td>모드 1 · 핸드오프</td></tr>
        <tr><th>키 저장</th><td>없음</td></tr>
        <tr><th>결제</th><td>없음</td></tr></table>
      </div>

      <div class="section">
        <div class="section-head"><h2>프로젝트 상한</h2><span class="count">크레딧</span></div>
        ${S.db.projects.map(p => `<div class="card tight">
          <div class="spread"><div><p class="card-title">${esc(p.title)}</p><p class="card-meta">사용 ${num(budget(p.id).used)} · 예약 ${num(budget(p.id).held)}</p></div>
          <div class="cap-row"><input class="confirm-word" inputmode="numeric" value="${p.cap}" data-cap="${p.id}" aria-label="${esc(p.title)} 크레딧 상한"><span class="unit">cr</span></div></div>
        </div>`).join('')}
        <p class="tiny muted" style="margin:6px 2px 0">경고 = 보고된 사용액이 승인 예상치를 넘었을 때, 잠금 = 남은 상한을 넘는 새 유료 실행일 때. 두 기준은 다릅니다.</p>
      </div>

      <div class="section">
        <div class="section-head"><h2>제3자 AI 전송 동의</h2><span class="count">툴별 1회</span></div>
        ${paid.map(k => `<div class="card tight">
          <div class="spread">
            <div><p class="card-title">${esc(TOOLS[k].name)}</p><p class="card-meta">${TOOLS[k].sends.join(' · ')}</p></div>
            <button class="switch ${hasConsent(k) ? 'on' : ''}" data-consent="${k}" aria-label="${esc(TOOLS[k].name)} 동의"><i></i></button>
          </div>
          <p class="tiny muted" style="margin:8px 0 0">${hasConsent(k) ? '동의함 · ' + esc(timeLabel(cs[k].at)) : '동의 안 함 · 첫 사용 때 한 번 묻습니다'}</p>
        </div>`).join('')}
        <p class="tiny muted" style="margin:6px 2px 0">Vault의 사진·파일은 이 툴로 나가지 않습니다. 보내는 것은 위에 적힌 텍스트뿐입니다.</p>
      </div>

      <div class="section">
        <div class="section-head"><h2>데이터</h2></div>
        <ul class="set-list">
          <li class="set-item"><div class="grow"><div class="t">내보내기</div><div class="d">승인·실비·기억·판단을 JSON으로</div></div><button class="btn sm" id="expBtn">내보내기</button></li>
          <li class="set-item"><div class="grow"><div class="t">프로토타입 초기화</div><div class="d">예시 작업 5장을 다시 만듭니다</div></div><button class="btn sm" id="resetBtn">초기화</button></li>
          <li class="set-item"><div class="grow"><div class="t">ZivQ 탈퇴</div><div class="d">zq_*만 정리합니다. 계정은 지우지 않습니다</div></div><button class="btn sm danger" id="deleteBtn">탈퇴</button></li>
        </ul>
        <div class="note" style="margin-top:10px">${GATE}<div><b>계정 삭제는 ZivQ가 하지 않습니다.</b> 로그인 계정(auth.users)은 Doogoon·ISLET과 공유되므로, 계정 자체 삭제는 통합 계정 관리에서만 합니다.</div></div>
      </div>

      <div class="section">
        <div class="section-head"><h2>정보</h2></div>
        <ul class="set-list">
          <li class="set-item"><div class="grow"><div class="t">버전</div><div class="d">ZivQ ${esc(CFG.version)} · 프로토타입</div></div></li>
          <li class="set-item"><div class="grow"><div class="t">ISLET</div><div class="d">학습 원본 앱 (그대로 유지)</div></div><a class="btn sm" href="${CFG.isletApp}" target="_blank" rel="noopener">열기</a></li>
          <li class="set-item"><div class="grow"><div class="t">개인정보 처리방침</div><div class="d">제3자 AI 전송·미디어 미저장 포함</div></div><a class="btn sm" href="./privacy.html" target="_blank" rel="noopener">보기</a></li>
        </ul>
        <p class="tiny muted" style="margin:10px 2px 0">이 화면의 크레딧 숫자는 모의 계산입니다. 실제 결제·실행은 본인 툴에서만 이뤄집니다.</p>
      </div>
    `;

    $$('input[data-cap]').forEach(inp => inp.onchange = () => {
      const p = S.db.projects.find(x => x.id === inp.dataset.cap);
      const v = Math.max(0, Number(inp.value) || 0);
      p.cap = v; save(); render(); toast('상한 ' + num(v) + '크레딧으로 저장');
    });
    $$('[data-consent]').forEach(btn => btn.onclick = () => {
      const k = btn.dataset.consent;
      if (hasConsent(k)) { setConsent(k, false); toast(TOOLS[k].name + ' 동의를 철회했어요'); }
      else { openConsentModal(k, () => { render(); }, true); return; }
      render();
    });
    $('#expBtn').onclick = () => download('zivq-export.json', JSON.stringify(exportPayload(), null, 2));
    $('#resetBtn').onclick = () => { writeJSON(LS.db, seed()); S.db = loadDB(); render(); toast('예시 작업으로 초기화했어요'); };
    $('#deleteBtn').onclick = () => openDeleteModal();
  }

  function exportPayload() {
    return {
      app: 'ZivQ', version: CFG.version, exported_at: now(),
      projects: S.db.projects,
      approvals: S.db.approvals,
      ledger: S.db.ledger,
      memories: S.db.memories,
      assets: S.db.assets,
      tasks: S.db.tasks.map(t => ({ id: t.id, seq: t.seq, title: t.title, tool: t.tool, status: t.status, cut_count: t.cut_count, unit_cost: t.unit_cost, reported_credits: t.reported_credits || null }))
    };
  }

  /* ------------------------------------------------------------------ modals */
  function openConsentModal(tool, onAgree, fromSettings) {
    const t = TOOLS[tool] || { name: tool, sends: [] };
    openModal(`
      <div style="position:relative">
        <button class="icon-btn close" id="mClose" aria-label="닫기" style="position:absolute;right:-6px;top:-6px">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <div class="row" style="margin-bottom:8px">${gateBadge('needs', '제3자 AI 전송')}</div>
      <h3>${esc(t.name)}에 붙여넣으면 데이터가 나갑니다</h3>
      <p class="lead">모드 1은 ZivQ가 전송하지 않습니다. 아래 <b>복사 카드</b>를 ${esc(t.name)}에 직접 붙여넣는 순간 그 서비스로 나갑니다. 툴마다 처음 한 번만 묻습니다.</p>
      <table class="kv">
        <tr><th>받는 곳</th><td>${esc(t.name)}</td></tr>
        <tr><th>나가는 것</th><td style="text-align:right">${t.sends.map(esc).join('<br>') || '없음'}</td></tr>
        <tr><th>나가지 않는 것</th><td style="text-align:right">Vault 사진·파일<br>계정 비밀번호·키<br>정답표</td></tr>
        <tr><th>목적</th><td style="text-align:right">작업 카드 실행</td></tr>
      </table>
      <p class="tiny muted" style="margin:10px 0 0">붙여넣기 전에 카드 본문을 확인하세요. 개인정보·계약 정보·얼굴이 담긴 링크는 빼고 복사할 수 있습니다. 카드에 실리는 범위가 바뀌면 다시 묻습니다. 동의는 이 기기에만 저장되고 설정에서 철회할 수 있습니다. (App Store 5.1.2(i))</p>
      <div class="btn-group">
        <button class="btn ghost" id="mNo">동의 안 함</button>
        <button class="btn gold" id="mYes">동의하고 계속</button>
      </div>
    `);
    $('#mClose').onclick = closeModal;
    $('#mNo').onclick = () => { closeModal(); toast('동의하지 않으면 이 카드는 잠깁니다'); };
    $('#mYes').onclick = () => { setConsent(tool, true); closeModal(); toast('동의 저장 · ' + t.name); if (onAgree) onAgree(); };
  }

  function openCapModal(t, fromLock) {
    const q = taskQuote(t), b = budget(t.project_id), p = projectOf(t.project_id);
    const need = q.est + b.used + b.held;
    openModal(`
      <h3>상한을 올려 재승인</h3>
      <p class="lead">예상 ${num(q.est)}크레딧이 남은 상한 ${num(Math.max(0, b.remaining))}을 넘습니다. 상한을 바꾸면 이 카드만 다시 승인합니다.</p>
      <table class="kv">
        <tr><th>현재 상한</th><td>${num(p.cap)}</td></tr>
        <tr><th>필요 상한(누적)</th><td>${num(Math.round(need))}</td></tr>
        <tr><th>이번 승인 한도</th><td>${num(q.est)}</td></tr>
      </table>
      <input class="confirm-word" id="newCap" inputmode="numeric" value="${Math.max(p.cap, Math.ceil(need))}" aria-label="새 상한">
      <div class="btn-group">
        <button class="btn ghost" id="mNo">취소</button>
        <button class="btn gold" id="mYes">상한 저장 · 재승인</button>
      </div>
      <p class="tiny muted" style="margin:10px 0 0">재승인은 상한 초과·단가 변경·범위 확대일 때만 묻습니다. 범위를 줄이면 기존 승인이 유지됩니다.</p>
    `);
    $('#mNo').onclick = closeModal;
    $('#mYes').onclick = () => {
      const v = Math.max(0, Number($('#newCap').value) || 0);
      if (v < need - 0.5) { toast('필요 금액보다 커야 합니다'); return; }
      p.cap = v; save(); closeModal();
      approveTask(t);
    };
  }

  function openReportModal(t) {
    const q = taskQuote(t), ap = activeApproval(t);
    openModal(`
      <h3>결과 등록</h3>
      <p class="lead">외부 툴에서 실제로 쓴 크레딧을 적어 주세요. 이 값이 Vault에 '보고값'으로 남아 다음 견적의 근거가 됩니다.</p>
      <table class="kv">
        <tr><th>예상</th><td>${num(q.est)}크레딧</td></tr>
        <tr><th>승인 한도</th><td>${ap ? num(ap.limit_credits) : '—'}</td></tr>
      </table>
      <input class="confirm-word" id="rCredits" inputmode="numeric" placeholder="실제 사용 크레딧" aria-label="실제 사용 크레딧">
      <input class="confirm-word" id="rUrl" placeholder="결과 링크 (선택)" aria-label="결과 링크">
      <input class="confirm-word" id="rMemo" placeholder="한 줄 메모 (선택)" aria-label="메모">
      <div class="btn-group">
        <button class="btn ghost" id="mNo">취소</button>
        <button class="btn gold" id="mYes">등록</button>
      </div>
      <p class="tiny muted" style="margin:10px 0 0">벤더가 실비를 돌려주지 않는 경우가 있어 '산출 실비'로 기록합니다. 원장은 덮어쓰지 않습니다.</p>
    `);
    $('#mNo').onclick = closeModal;
    $('#mYes').onclick = () => {
      const c = Number($('#rCredits').value);
      if (!isFinite(c) || c < 0 || $('#rCredits').value === '') { toast('크레딧을 숫자로 적어 주세요'); return; }
      reportResult(t, c, ($('#rUrl').value || '').trim(), ($('#rMemo').value || '').trim());
      closeModal();
    };
  }

  function deletePlan() {
    const n = (arr) => (arr || []).length;
    return {
      del: [
        ['zq_projects', n(S.db.projects)],
        ['zq_tasks', n(S.db.tasks)],
        ['zq_runs', n(S.db.runs)],
        ['zq_quotes · zq_approvals', n(S.db.approvals)],
        ['zq_ledger', n(S.db.ledger)],
        ['zq_memories', n(S.db.memories)],
        ['zq_assets', n(S.db.assets)],
        ['zq_vault_links', n(S.db.vault_links)]
      ],
      keep: [
        ['auth.users (로그인 계정)', '그대로 — Doogoon·ISLET 공유'],
        ['mv_cards · mv_questions', '읽기 전용 원본, 손대지 않음'],
        ['mv_runs · mv_weak (ISLET 학습 기록)', 'ZivQ 탈퇴로 지우지 않음'],
        ['Doogoon 데이터', '무접촉']
      ]
    };
  }

  function openDeleteModal() {
    const plan = deletePlan();
    openModal(`
      <h3>ZivQ 탈퇴</h3>
      <p class="lead">v2 콘솔에는 ZivQ 자체 계정이 없습니다. 그래서 이 동작은 <b>이 기기의 ZivQ 기록 초기화</b>이고, 로그인 계정과 다른 앱 데이터는 그대로 둡니다.</p>
      <ul class="dlist">
        ${plan.del.map(([t, c]) => `<li><span class="t">${esc(t)}</span><span class="v"><del>${c}건 삭제</del></span></li>`).join('')}
      </ul>
      <div class="divider"></div>
      <ul class="dlist">
        ${plan.keep.map(([t, c]) => `<li><span class="t"><span>${esc(t)}</span><span class="tiny muted">${esc(c)}</span></span><span class="v keep">유지</span></li>`).join('')}
      </ul>
      <p class="tiny muted" style="margin:12px 0 0">auth.users를 지우는 경로는 이 앱에 없습니다. 계정 삭제는 Doogoon·ISLET 통합 계정 관리에서만 합니다.</p>
      <input class="confirm-word" id="dWord" placeholder="계속하려면 '탈퇴' 입력" aria-label="확인 문구">
      <div class="btn-group">
        <button class="btn ghost" id="mNo">취소</button>
        <button class="btn danger" id="mYes" disabled>ZivQ 탈퇴</button>
      </div>
    `);
    $('#mNo').onclick = closeModal;
    $('#dWord').oninput = (e) => { $('#mYes').disabled = e.target.value.trim() !== '탈퇴'; };
    $('#mYes').onclick = () => {
      localStorage.removeItem(LS.db);
      localStorage.removeItem(LS.cache);
      localStorage.removeItem(LS.consent);
      writeJSON(LS.db, emptyDB());
      S.db = loadDB();
      closeModal();
      location.hash = '#/console';
      toast('ZivQ 탈퇴 완료 · 계정과 ISLET 기록은 그대로');
      setTimeout(() => openModal(`
        <h3>탈퇴했어요</h3>
        <p class="lead">zq_* 기록을 지웠습니다. auth.users와 ISLET 학습 기록, Doogoon 데이터는 손대지 않았습니다.</p>
        <div class="btn-group"><button class="btn gold block" id="ok">확인</button></div>`), 400);
      setTimeout(() => { const b = $('#ok'); if (b) b.onclick = closeModal; }, 420);
    };
  }

  /* ------------------------------------------------------------------ router */
  function parse() {
    const h = (location.hash || '#/console').replace(/^#\/?/, '');
    const parts = h.split('/').filter(Boolean);
    const page = parts[0] === 'today' ? 'console' : (parts[0] || 'console');
    return { page, id: parts[1] || null, sub: parts[2] || null };
  }

  function render() {
    const r = parse();
    S.route = r;
    ensureApprovals();
    const tabs = { console: 'console', tasks: 'tasks', vault: 'vault', learn: 'vault', settings: 'settings' };
    $$('#tabbar a').forEach(a => a.classList.toggle('active', a.dataset.tab === (tabs[r.page] || 'console')));
    paintStatus();

    if (r.page === 'console') renderConsole();
    else if (r.page === 'tasks' && r.id) renderTask(r.id);
    else if (r.page === 'tasks') renderTasks();
    else if (r.page === 'vault') renderVault(r.id);
    else if (r.page === 'learn' && r.id && r.sub === 'verify') renderVerify(r.id);
    else if (r.page === 'learn' && r.id) renderLearn(r.id);
    else if (r.page === 'settings') renderSettings();
    else renderConsole();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  /* -------------------------------------------------------------------- init */
  function init() {
    S.db = loadDB();
    // 프로토타입 고지
    $('#banner').innerHTML = `<div class="note">${GATE}<div><b>v2 콘솔 프로토타입.</b> 기록은 이 기기(localStorage)에만 남고, 크레딧은 모의 계산입니다. 결제·외부 실행 없음. <a class="link" href="#/settings">자세히</a></div></div>`;
    $('#meBtn').onclick = () => { location.hash = '#/settings'; };
    $('#consentBtn').onclick = () => {
      const k = Object.keys(TOOLS).find(x => TOOLS[x].sends.length > 0);
      openConsentModal(k, null, true);
      const close = $('#mNo'); if (close) close.textContent = '닫기';
    };
    window.addEventListener('hashchange', render);
    render();
    loadLearn().then(() => {
      if (['console', 'vault', 'learn'].includes(parse().page)) render();
    });
    // 서비스 워커 (오프라인 셸)
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('./sw.js').catch(() => { });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
