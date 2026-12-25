window.ENG90_EXTRAS = {
  "noteStarters": [
    { "id": "s1", "en": "I really need a", "ko": "나 진짜 ~가 필요해" },
    { "id": "s2", "en": "a place to stay", "ko": "머물 곳" },
    { "id": "s3", "en": "I heard that", "ko": "~라고 들었어" },
    { "id": "s4", "en": "I decided to", "ko": "~하기로 했어" },
    { "id": "s5", "en": "It's hard to", "ko": "~하기 어려워" },
    { "id": "s6", "en": "I'm trying to", "ko": "~하려고 노력 중이야" },
    { "id": "s7", "en": "Do you want to", "ko": "~하고 싶어?" },
    { "id": "s8", "en": "I just want to", "ko": "그냥 ~하고 싶어" },
    { "id": "s9", "en": "Can I get", "ko": "~ 주실 수 있어요?" },
    { "id": "s10", "en": "I'm looking for", "ko": "~ 찾고 있어요" }
  ],
  "core6": [
    {
      "id": "c1", "no": 1, "icon": "🔄", "title": "뒤집기",
      "signals": ["but", "however", "in fact"],
      "hint": "선 긋고 — 뒷내용이 진짜 핵심!",
      "lines": ["I like the new design.", "But it is too slow to use."],
      "core": 1,
      "why": "but 뒤에는 진짜 하고 싶은 말이 와요. — '쓰기엔 너무 느리다'가 핵심!"
    },
    {
      "id": "c2", "no": 2, "icon": "⚖️", "title": "비교 · 차이",
      "signals": ["more", "-er", "than"],
      "hint": "둘 다 챙기고 — 차이점이 핵심!",
      "lines": ["The old phone is cheap.", "The new phone is faster and takes better photos."],
      "core": 1,
      "why": "둘 다 챙기고 차이를 봐요. — '새 폰이 더 빠르고 사진이 더 좋다'가 핵심!"
    },
    {
      "id": "c3", "no": 3, "icon": "🔁", "title": "반복",
      "signals": ["this", "that", "it"],
      "hint": "반복되는 말은 묶고 — 나머지 뜻이 핵심!",
      "lines": ["Our team made a short video.", "This video got ten thousand views."],
      "core": 1,
      "why": "this video는 앞의 그 영상을 다시 가리켜요. — 새로 나온 '조회수 1만'이 핵심!"
    },
    {
      "id": "c4", "no": 4, "icon": "📌", "title": "예시",
      "signals": ["for example", "—"],
      "hint": "예시엔 힘 빼고 — 앞 문장과 같은 말 1개만!",
      "lines": ["We make short videos for small shops.", "For example, a bakery or a flower shop."],
      "core": 0,
      "why": "for example 뒤는 예시일 뿐! — 앞 문장 '작은 가게용 짧은 영상을 만든다'가 핵심이에요."
    },
    {
      "id": "c5", "no": 5, "icon": "🔗", "title": "원인 · 결과",
      "signals": ["because", "so"],
      "hint": "앞이 이유, 뒤가 결과 → 핵심 한 줄로 연결!",
      "lines": ["I stayed up late last night.", "So I am really tired today."],
      "core": 1,
      "why": "앞은 이유, so 뒤는 결과! — '오늘 정말 피곤하다'가 핵심 한 줄이에요."
    },
    {
      "id": "c6", "no": 6, "icon": "📢", "title": "강조 · 질문답",
      "signals": ["need to", "important", "why", "how"],
      "hint": "해야 한다 · 결론 · 질문의 답이 핵심!",
      "lines": ["My friend asked me a question.", "Why do we need a script?", "We need to plan the first ten seconds."],
      "core": 2,
      "why": "질문의 답, need to 뒤가 핵심! — '첫 10초를 계획해야 한다'예요."
    }
  ],
  "easySay": [
    { "id": "e1", "ko": "낯을 가려요", "en": "I'm shy.", "tip": "낯가림 = 사람을 낯설어하는 것 → 그냥 '수줍어요'라고 쉬운 말로!" },
    { "id": "e2", "ko": "결정 장애가 있어요", "en": "I'm bad at making decisions.", "tip": "어려운 명사 대신 '~을 잘 못해요' (be bad at -ing)로 풀어요." },
    { "id": "e3", "ko": "기계치예요", "en": "I'm not good with machines.", "tip": "'~치'라는 말 대신 '기계를 잘 못 다뤄요'로 풀어요." },
    { "id": "e4", "ko": "작심삼일이에요", "en": "I start things but give up quickly.", "tip": "네 글자 성어는 '시작은 하는데 금방 포기해요'처럼 두 동사로 풀어요." },
    { "id": "e5", "ko": "고민이 있어요", "en": "I have a problem.", "tip": "무겁게 '고민'이라고 하지 말고 가볍게 '문제가 있어요' 한 마디!" }
  ],
  "rootImg": [
    {
      "id": "have", "icon": "🧲", "root": "I have ~",
      "title": "I have ~ 만능 출발 5연타",
      "sub": "'내게 ~가 있다' 그림 하나로 — 뒤에 주제만 바꿔 끼우면 5문장!",
      "rows": [
        { "en": "I have plans today.", "ko": "오늘 약속(계획)이 있어" },
        { "en": "I have a lot to do today.", "ko": "오늘 할 일이 많아" },
        { "en": "I have something to tell you.", "ko": "너에게 할 말이 있어" },
        { "en": "I have a good idea.", "ko": "좋은 생각이 있어" },
        { "en": "I have a problem.", "ko": "문제(고민)가 있어" }
      ]
    },
    {
      "id": "go", "icon": "🌱", "root": "go",
      "title": "go 뿌리 이미지",
      "sub": "이동하다 ❌ → 지금 상태에서 다른 쪽으로 넘어가다 ✅",
      "rows": [
        { "en": "go home", "ko": "집으로 (넘어가다)" },
        { "en": "go bad", "ko": "상하다 (나쁜 상태로 넘어가다)" },
        { "en": "go well", "ko": "잘 풀리다" },
        { "en": "go crazy", "ko": "미치다" },
        { "en": "How did it go?", "ko": "어떻게 됐어?" }
      ]
    }
  ],
  "weekly": [
    { "days": "월 · 금 · 토", "what": "회화 · 통문장" },
    { "days": "화 · 목", "what": "번역 말하기 · 직진 읽기" },
    { "days": "수", "what": "AI 대화 · 프리토킹" },
    { "days": "일", "what": "휴식 · 복습" }
  ],
  "channels": [
    { "name": "구슬쌤", "url": "https://www.youtube.com/@kuseul_ssam", "show": "youtube.com/@kuseul_ssam" },
    { "name": "라이브아카데미", "url": "https://www.youtube.com/@LVACDMY", "show": "youtube.com/@LVACDMY" },
    { "name": "Learn English with TV Series", "url": "https://www.youtube.com/@LearnEnglishWithTVSeries", "show": "youtube.com/@LearnEnglishWithTVSeries" },
    { "name": "Kurzgesagt", "url": "https://www.youtube.com/@kurzgesagt", "show": "youtube.com/@kurzgesagt" },
    { "name": "에피소든", "url": "https://episoden.com/ko", "show": "episoden.com/ko" }
  ]
};
