# STUDIO BLACKOUT — 한·영 브랜딩 홈페이지

- 라이브: https://incumerce-maker.github.io/incumerce/brand/
- 위치: `incumerce-maker/incumerce` 저장소 `gh-pages` 브랜치 `/brand/` (정적 1페이지, 빌드 도구 없음)
- 문의 메일: incumerce@gmail.com (`mailto:`)

## 구조

| 파일 | 역할 |
|---|---|
| `index.html` | 전체 마크업. 한국어 원문이 기본값이고, 번역 대상 요소에 `data-i18n`(텍스트) · `data-i18n-alt`(alt) · `data-i18n-aria`(aria-label) 키가 붙어 있음 |
| `assets/css/style.css` | 다크 에디토리얼 스타일 · 반응형(390 / 800 / 1440) · `prefers-reduced-motion` 대응 |
| `assets/js/i18n.js` | 영어 문구(`SB_I18N.en`) · 차트 라벨(`SB_I18N.charts`) · 메타데이터 |
| `assets/js/app.js` | KR/EN 토글(localStorage `sb-brand-lang`, `?lang=en` 지원) · 모바일 메뉴 · 스크롤 리빌 · Chart.js 차트 4종 |
| `assets/js/bg.js` | Three.js(0.188.0, jsDelivr) 별·불티 파티클 배경 (포인터 패럴랙스, 모션 최소화 시 정지) |
| `assets/img/*.webp` | 실제 제작물에서 뽑은 카드/아카이브 이미지 (모두 로컬 최적화) |

## 외부 CDN (버전 고정)

- Three.js `0.188.0` — importmap: `https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js`
- Chart.js `4.6.5` — `chart.umd.min.js` (SRI 포함)
- Google Fonts — Inter · Noto Sans KR · Noto Serif KR · Playfair Display

## 수치 출처 (추정치 없음)

- **16,925 views · Top 25% of Creators** — vidIQ 메일(2027-01-02 수신, 기간 종료 2026-12-31), Cheeky Beats
- **43.1 h 시청 시간 · 기기별**
- **1,034회 · 유입 경로(467/425/82) · 국가별 상위 7개국 · 상위 10개국 합 47.1%** — YouTube Studio 28일 분석(2026-11-28 ~ 12-25)
- **IP 포트폴리오(13/12/10/6/5/3/3)** — 2027-01-02 기준 보유 산출물 목록
