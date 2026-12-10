/* ============================================================
   두근(Doogoon) — 앱 설정
   아래 두 값을 채우면 로그인·클라우드 저장이 켜집니다.
   비워 두면 지금처럼 체험 모드(이 기기에만 저장)로 동작합니다.

   값은 Supabase 대시보드 → Project Settings → API 에서 복사합니다.
   · SUPABASE_URL      : Project URL      (https://<ref>.supabase.co)
   · SUPABASE_ANON_KEY : publishable key (sb_publishable_…) 또는 anon JWT key (eyJ…)

   이 두 값은 공개되어도 되는 키입니다(브라우저에 실려 나갑니다).
   데이터 보호는 supabase/schema.sql 의 RLS 정책이 담당합니다.
   절대 service_role key 를 여기에 넣지 마세요. 그 키는 RLS를 우회합니다.

   프로젝트: incumerce 조직 / doogoon / 서울(ap-northeast-2)
   설정 방법: supabase/README.md
   ============================================================ */
window.DG_CONFIG = {
  SUPABASE_URL: "https://ebzqofehigpgmigdzpca.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_2EocJ5fEQ6PKPFVThvgtsg_fsAJhSSl",

  /* 비밀번호 재설정 메일의 돌아올 주소. 비우면 현재 페이지 주소를 씁니다.
     Supabase → Authentication → URL Configuration 의 Redirect URLs 에
     같은 주소가 등록되어 있어야 합니다. */
  REDIRECT_URL: ""
};
