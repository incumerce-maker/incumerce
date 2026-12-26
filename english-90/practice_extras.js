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
  ],
  "speakExamples": [
    {
      "id": "sp1",
      "cat": "일상",
      "ko": "오늘 마트에서 1+1 하더라",
      "en": "They have a BOGO at the market.",
      "tip": "1+1은 영어로 BOGO(보고) — buy one get one free예요."
    },
    {
      "id": "sp2",
      "cat": "일상",
      "ko": "요즘 커피에 꽂혔어",
      "en": "I'm so into coffee these days.",
      "tip": "'꽂혔다'는 be into + 좋아하는 것."
    },
    {
      "id": "sp3",
      "cat": "일상",
      "ko": "편의점에서 '수고하세요' 하고 나왔어",
      "en": "I said \"Thank you\" and left the convenience store.",
      "tip": "한국식 '수고하세요'는 그냥 Thank you."
    },
    {
      "id": "sp4",
      "cat": "일상",
      "ko": "퇴근길에 동료한테 '수고했어요' 했어",
      "en": "I said \"See you tomorrow\" to my coworker on the way out.",
      "tip": "퇴근 인사는 See you tomorrow가 자연스러워요."
    },
    {
      "id": "sp5",
      "cat": "일상",
      "ko": "회의가 길어져서 늦었어",
      "en": "The meeting ran long, so I was late.",
      "tip": "'길어지다'는 run long."
    },
    {
      "id": "sp6",
      "cat": "업무",
      "ko": "견적서 내일 보내준다고 했어",
      "en": "They said they'll send the quote tomorrow.",
      "tip": "'견적서'는 quote."
    }
  ],
  "ofOff": {
    "title": "of / off 한 장 정리",
    "off": {
      "head": "off = 분리 (떨어져 있음)",
      "rows": [
        {
          "en": "I'm off coffee.",
          "ko": "커피 끊었어."
        },
        {
          "en": "I'm off work today.",
          "ko": "오늘 일 쉬어."
        },
        {
          "en": "I'm off to bed now.",
          "ko": "이제 자러 가! (+ to = 지금 막 출발)"
        }
      ]
    },
    "of": {
      "head": "of = ① ~라는 ② ~에서 온 ③ ~가 없는/부족한 (off 쌍둥이)",
      "rows": [
        {
          "en": "the city of New York",
          "ko": "뉴욕이라는 도시"
        },
        {
          "en": "a wine of France",
          "ko": "프랑스에서 온 와인"
        },
        {
          "en": "free of charge",
          "ko": "무료 (돈이 없는)"
        },
        {
          "en": "short of time",
          "ko": "시간이 부족한"
        },
        {
          "en": "clear of traffic",
          "ko": "차가 없는"
        }
      ]
    }
  },
  "modals": {
    "title": "would / should / could 딱 3단어",
    "rows": [
      {
        "k": "would",
        "tag": "의향 — 상대 마음·뜻 묻기",
        "en": [
          "Would you like some coffee?",
          "Would you help me?"
        ],
        "ko": [
          "커피 좀 드실래요?",
          "좀 도와줄래요?"
        ]
      },
      {
        "k": "should",
        "tag": "판단 — 그게 좋을지 의견·권유",
        "en": [
          "Should I go now?",
          "You should rest."
        ],
        "ko": [
          "지금 갈까요?",
          "쉬어야 해요."
        ]
      },
      {
        "k": "could",
        "tag": "가능성 — 부드럽게 가능 여부 부탁",
        "en": [
          "Could you open the window?",
          "Could you help me?"
        ],
        "ko": [
          "창문 좀 열어 주실래요?",
          "좀 도와주실 수 있어요?"
        ]
      }
    ],
    "quiz": [
      {
        "q": "내가 지금 갈지 판단해서 물어볼 때",
        "a": "Should I go now?"
      },
      {
        "q": "커피를 부드럽게 권할 때 (의향)",
        "a": "Would you like some coffee?"
      },
      {
        "q": "부드럽게 도움을 부탁할 때 (가능성)",
        "a": "Could you help me?"
      }
    ]
  }
};
