// ZivQ 공개 설정 (브라우저에 노출되어도 되는 값만: publishable 키 + RLS 읽기 전용)
window.ZIVQ_CONFIG = {
  supabaseUrl: 'https://ebzqofehigpgmigdzpca.supabase.co',
  supabaseKey: 'sb_publishable_2EocJ5fEQ6PKPFVThvgtsg_fsAJhSSl',
  isletApp: 'https://incumerce-maker.github.io/incumerce/islet/',
  version: '1.0.0-prototype',
  // 프로토타입: zq_* 테이블은 만들지 않고 localStorage에 같은 필드로 모의한다.
  backend: 'local'
};
