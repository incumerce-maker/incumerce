'use strict';
// Original beginner examples. Fields: topic, Chinese, pinyin, Korean sound aid,
// translation, grammar, token triples, exercise question, choices, correct index, scene.
const courseRows=[
 ['날짜','今天是五月六号。','Jīntiān shì wǔ yuè liù hào.','진톈 스 우 웨 류 하오','오늘은 5월 6일이에요.','날짜를 읽을 때는 큰 단위부터 말해요. 五月(5월) 다음에 六号(6일)가 옵니다.',[['今天','jīntiān','오늘'],['是','shì','~이다'],['五月','wǔ yuè','5월'],['六号','liù hào','6일']], '오늘은 5월 6일이에요: 今天是五月六___。',['月','号','年'],1,'course-date'],
 ['날짜','你明天几点来？','Nǐ míngtiān jǐ diǎn lái?','니 밍톈 지 뎬 라이','내일 몇 시에 와요?','几点은 ‘몇 시’라는 질문이에요. 문장 안에 의문사가 있으므로 끝에 吗를 따로 붙이지 않아요.',[['你','nǐ','당신'],['明天','míngtiān','내일'],['几点','jǐ diǎn','몇 시'],['来','lái','오다']], '‘몇 시에 와요?’에 맞는 것은? 你___来？',['几点','几个人','几岁'],0,''],
 ['가족','我姐姐在家。','Wǒ jiějie zài jiā.','워 졔지에 짜이 지아','우리 언니(누나)는 집에 있어요.','가족 호칭 앞에서 我的 대신 我만 써도 자연스러워요. 在 + 장소는 ‘~에 있다’예요.',[['我','wǒ','나, 우리'],['姐姐','jiějie','언니 또는 누나'],['在','zài','~에 있다'],['家','jiā','집']], '언니 또는 누나는?',['妹妹','姐姐','朋友'],1,'course-family'],
 ['가족','我妹妹今年八岁。','Wǒ mèimei jīnnián bā suì.','워 메이메이 진녠 바 쑤이','우리 여동생은 올해 여덟 살이에요.','나이는 숫자 뒤에 岁를 붙여 말해요. 이 문장에는 是가 없어도 됩니다.',[['我','wǒ','나, 우리'],['妹妹','mèimei','여동생'],['今年','jīnnián','올해'],['八岁','bā suì','여덟 살']], '여덟 살은?',['八号','八月','八岁'],2,''],
 ['자기소개','你好，我是学生。','Nǐ hǎo, wǒ shì xuésheng.','니 하오, 워 스 쉐성','안녕하세요, 저는 학생이에요.','我 + 是 + 신분·직업의 순서예요. 你好는 병음 nǐ hǎo로 적지만 이어 말할 때 ní hǎo에 가까워요.',[['你好','nǐ hǎo','안녕하세요'],['我','wǒ','저'],['是','shì','~이다'],['学生','xuésheng','학생']], '저는 학생이에요: 我___学生。',['是','在','有'],0,'course-study'],
 ['자기소개','我在北京工作。','Wǒ zài Běijīng gōngzuò.','워 짜이 베이징 궁쭤','저는 베이징에서 일해요.','동작이 이루어지는 장소는 보통 在 + 장소를 동사 앞에 둬요.',[['我','wǒ','저'],['在','zài','~에서'],['北京','Běijīng','베이징'],['工作','gōngzuò','일하다']], '베이징에서 일해요: 我___北京工作。',['会','是','在'],2,''],
 ['일상','我下午要上班。','Wǒ xiàwǔ yào shàngbān.','워 샤우 야오 샹반','저는 오후에 출근해야 해요.','동작을 나타내는 上班 앞에 要를 쓰면 여기서는 예정이나 필요를 표현해요.',[['我','wǒ','저'],['下午','xiàwǔ','오후'],['要','yào','~해야 하다, ~할 것이다'],['上班','shàngbān','출근하다, 근무하다']], '오후에 출근해야 해요: 我下午___上班。',['要','号','是'],0,''],
 ['일상','我下班以后去超市。','Wǒ xiàbān yǐhòu qù chāoshì.','워 샤반 이후 취 차오스','저는 퇴근한 뒤에 슈퍼마켓에 가요.','동작 뒤에 以后를 붙이면 ‘~한 뒤에’가 돼요. 뒤에 다음 동작을 말해요.',[['我','wǒ','저'],['下班','xiàbān','퇴근하다'],['以后','yǐhòu','이후, ~한 뒤'],['去','qù','가다'],['超市','chāoshì','슈퍼마켓']], '퇴근한 뒤: 下班___',['以前','以后','今天'],1,''],
 ['음식','我不喝咖啡。','Wǒ bù hē kāfēi.','워 부 허 카페이','저는 커피를 안 마셔요.','不 + 동작은 평소 습관이나 지금의 의사를 부정할 때 흔히 써요.',[['我','wǒ','저'],['不','bù','~하지 않다'],['喝','hē','마시다'],['咖啡','kāfēi','커피']], '평소에 커피를 안 마셔요: 我___喝咖啡。',['会','不','还'],1,'course-cup'],
 ['음식','我今天还没喝咖啡。','Wǒ jīntiān hái méi hē kāfēi.','워 진톈 하이 메이 허 카페이','저는 오늘 아직 커피를 안 마셨어요.','还没 + 동작은 지금까지 아직 그 일이 일어나지 않았다는 뜻이에요.',[['我','wǒ','저'],['今天','jīntiān','오늘'],['还没','hái méi','아직 ~하지 않았다'],['喝','hē','마시다'],['咖啡','kāfēi','커피']], '아직 안 마셨어요: 我今天___喝咖啡。',['会','不要','还没'],2,''],
 ['음식','我会做蛋炒饭。','Wǒ huì zuò dànchǎofàn.','워 후이 쭤 단차오판','저는 달걀볶음밥을 만들 줄 알아요.','배워서 익힌 능력은 会 + 동작으로 나타낼 수 있어요.',[['我','wǒ','저'],['会','huì','~할 줄 알다'],['做','zuò','만들다'],['蛋炒饭','dànchǎofàn','달걀볶음밥']], '만들 줄 알아요: 我___做蛋炒饭。',['会','想','号'],0,'course-food'],
 ['음식','我想吃蛋炒饭。','Wǒ xiǎng chī dànchǎofàn.','워 샹 츠 단차오판','저는 달걀볶음밥을 먹고 싶어요.','想 + 동작은 희망을 표현해요. 식당에서 주문을 결정했다면 我要…도 자연스러워요.',[['我','wǒ','저'],['想','xiǎng','~하고 싶다'],['吃','chī','먹다'],['蛋炒饭','dànchǎofàn','달걀볶음밥']], '먹고 싶어요: 我___吃蛋炒饭。',['号','是','想'],2,''],
 ['음식','我要一碗米饭。','Wǒ yào yì wǎn mǐfàn.','워 야오 이 완 미판','밥 한 그릇 주세요.','식당에서 我要 + 메뉴는 주문에 써요. 一는 3성 碗 앞에서 yì로 소리 납니다.',[['我','wǒ','저'],['要','yào','~을 원하다'],['一碗','yì wǎn','한 그릇'],['米饭','mǐfàn','쌀밥']], '쌀밥 한 그릇: 一___米饭',['点','碗','号'],1,''],
 ['상황 전환','明天我不去公司。','Míngtiān wǒ bú qù gōngsī.','밍톈 워 부 취 궁쓰','저는 내일 회사에 안 가요.','시간은 문장 앞에 둘 수 있어요. 不는 4성 去 앞에서 bú로 읽어요.',[['明天','míngtiān','내일'],['我','wǒ','저'],['不','bù → bú','~하지 않다'],['去','qù','가다'],['公司','gōngsī','회사']], '不의 실제 소리(不去)는?',['bù qù','bú qù','bǔ qù'],1,''],
 ['상황 전환','昨天我没去公司。','Zuótiān wǒ méi qù gōngsī.','쭤톈 워 메이 취 궁쓰','저는 어제 회사에 안 갔어요.','동작이 일어나지 않았다는 사실을 말할 때는 没 + 동작을 써요.',[['昨天','zuótiān','어제'],['我','wǒ','저'],['没','méi','~하지 않았다'],['去','qù','가다'],['公司','gōngsī','회사']], '어제 회사에 안 갔어요: 昨天我___去公司。',['很','会','没'],2,''],
 ['상황 전환','这是我的书。','Zhè shì wǒ de shū.','저 스 워 더 슈','이건 제 책이에요.','我 + 的 + 물건은 ‘나의 ~’라는 뜻을 만들어요.',[['这','zhè','이것'],['是','shì','~이다'],['我','wǒ','나'],['的','de','소유 관계를 이음'],['书','shū','책']], '제 책: 我___书',['是','的','在'],1,'']
];
const courseSounds=[
 ['1·2·3·4성과 경성','妈','mā','높고 평평한 1성','엄마를 뜻해요.'],
 ['1·2·3·4성과 경성','麻','má','올라가는 2성','삼(식물) 또는 얼얼함을 나타낼 수 있어요.'],
 ['1·2·3·4성과 경성','马','mǎ','낮게 시작해 단독으로는 꺾어 올라갈 수 있는 3성','문장 중 3성은 낮게만 실현되는 경우가 많아요.'],
 ['1·2·3·4성과 경성','骂','mà','높은 곳에서 낮아지는 4성','꾸짖다, 욕하다예요.'],
 ['1·2·3·4성과 경성','吗','ma','가볍고 짧은 경성','붙여 말할 때 그 느낌이 잘 나요. 예: 你好吗？'],
 ['이어 말하기','你好','nǐ hǎo → ní hǎo','3성 + 3성','두 음절을 한 덩어리로 말하면 첫 음절이 2성처럼 들려요. 병음은 원래 성조로 적는 자료도 많아요.'],
 ['이어 말하기','一本书','yì běn shū','一 + 3성','一는 단독으로 yī지만, 여기서는 다음이 3성이라 yì예요.'],
 ['이어 말하기','一件衣服','yí jiàn yīfu','一 + 4성','여기서는 다음이 4성이라 yí예요.'],
 ['이어 말하기','不是','bú shì','不 + 4성','아니다. 4성 是 앞의 不는 bú에 가까워요.'],
 ['이어 말하기','不喝','bù hē','不 + 1성','마시지 않다. 1성 喝 앞에서는 bù예요.'],
 ['성모·운모','居','jū','j + ü','입술을 둥글게 한 채 ‘이’의 혀 위치를 유지해 보세요. j/q/x 뒤에서는 ü의 점을 쓰지 않아요.'],
 ['성모·운모','去','qù','q + ü','가다. u라고 쓰여도 운모는 ü의 소리예요.'],
 ['성모·운모','学','xué','x + üe','배우다. 운모의 첫소리는 ü로 이어져요.'],
 ['성모·운모','女','nǚ','n + ü','여성. n 뒤에서는 ü의 점을 적어요.'],
 ['성모·운모','路','lù','l + u','길. 여기의 u는 ü가 아니에요.']
];
const courseAudio=[...new Set([...courseRows.map(x=>x[1]),...courseSounds.map(x=>x[1])])];
const courseMenu=['문장 풀이','발음 지도','표현 비교','그림 말하기'];
const courseIllustrations={
 'course-date':['달력', '<rect x="94" y="33" width="112" height="96" rx="9"/><path d="M94 60h112m-81-37v23m51-23v23m-63 34h10m12 0h10m12 0h10m12 0h10m-76 24h10m12 0h10m12 0h10m12 0h10"/>'],
 'course-family':['집 모양과 두 사람','<path d="m65 72 85-44 85 44m-155-8v66h140V64"/><circle cx="125" cy="82" r="10"/><path d="M105 119v-3a20 14 0 0 1 40 0v3"/><circle cx="177" cy="90" r="8"/><path d="M160 119v-1a17 12 0 0 1 34 0v1"/>'],
 'course-study':['책이 든 가방','<rect x="87" y="56" width="130" height="72" rx="14"/><path d="M126 55V38h50v17m-70 30h90m-84 3v25m77-25v25"/><rect x="142" y="77" width="18" height="17" rx="3"/>'],
 'course-cup':['컵과 받침','<path d="M88 62h117v12a48 48 0 0 1-48 48h-21a48 48 0 0 1-48-48Zm117 6h12a16 16 0 0 1 0 32h-22M66 131h168m-88-79q-18-10 0-21t0-20"/>'],
 'course-food':['밥 그릇과 숟가락','<path d="M75 79h143a44 44 0 0 1-44 44h-55a44 44 0 0 1-44-44Zm22-2q5-28 50-28t52 28m18 30 35-56"/><ellipse cx="253" cy="46" rx="8" ry="16" transform="rotate(30 253 46)"/><path d="m135 64 4 3m24 1 5 2"/>']
};
const coursePictures=[0,2,4,8,10];
const courseCompare=[
 ['안 해요 / 안 했어요','不·没',[8,9,13,14],'보통 不는 습관·의사·예정의 부정에, 没(有)는 동작이 일어나지 않았음을 말할 때 써요. 시간만 보고 나누지 마세요. 没有는 소유의 부정에도 쓰입니다.'],
 ['할 줄 안다 / 하고 싶다 / 하겠다','会·想·要',[10,11,12,6],'会는 배운 능력, 想은 희망, 要는 의사·필요를 나타내는 경우가 많아요. 다만 会에는 예측, 要에는 문맥에 따라 예정이라는 쓰임도 있어요.'],
 ['언니·누나 / 여동생','姐姐·妹妹',[2,3],'姐는 女가 뜻 계열, 且가 소리를 나타내는 성분이에요. 妹는 女가 뜻 계열, 未가 소리 성분이에요. 未를 ‘아직 어리다’로 연결하는 건 역사적 어원이 아니에요. 姐姐·妹妹의 둘째 음절은 이 발음에서는 경성이에요.']
];
let courseMode=0, courseRow=0, courseTerm=-1, courseChoice=-1, courseKor=false, coursePinyin=true, courseFeedback='', coursePic=0, coursePicShow=false;
const courseBtn=(act,label,attrs='')=>'<button type="button" data-course-act="'+act+'" '+attrs+'>'+label+'</button>';
function courseArt(key){
 const [label,paths]=courseIllustrations[key]||[];
 if(!paths)return '';
 return '<figure class="scene course-picture"><svg viewBox="0 0 300 160" aria-hidden="true" focusable="false"><rect class="scene-paper" x="0" y="0" width="300" height="160" rx="16"/><g class="scene-line" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+paths+'</g></svg><figcaption>'+label+'</figcaption></figure>';
}
function courseSentence(a,idx,opts={}){
 return '<div class="example"><p class="cn" lang="zh-CN">'+esc(a[1])+'</p>'+(coursePinyin?'<p class="py">'+esc(a[2])+'</p>':'')+'<p>'+esc(a[4])+'</p>'+
 (courseKor?'<p class="step">한글 근사음 · '+esc(a[3])+' (성조와 정확한 소리는 발음 듣기 참고)</p>':'')+
 courseBtn('hear-row','문장 듣기','data-course-index="'+idx+'"')+
 (opts.toggle?courseBtn('pinyin',coursePinyin?'병음 가리기':'병음 보기','aria-pressed="'+coursePinyin+'"')+courseBtn('kor',courseKor?'한글 도움말 숨기기':'한글 도움말 보기','aria-pressed="'+courseKor+'"'):'')+'</div>';
}
function drawCourse(){
 const nav='<div class="actions course-nav">'+courseMenu.map((name,i)=>courseBtn('station',name,'data-course-index="'+i+'" aria-pressed="'+(i===courseMode)+'"')).join('')+'</div>';
 let body='';
 if(courseMode===0){
  const a=courseRows[courseRow], t=a[6][courseTerm];
  body='<label for="course-selection">예문 선택</label><select id="course-selection">'+courseRows.map((r,i)=>'<option value="'+i+'" '+(i===courseRow?'selected':'')+'>'+esc(r[0]+' · '+r[1])+'</option>').join('')+'</select>'+
  '<div class="course-split">'+courseSentence(a,courseRow,{toggle:true})+
  '<div class="explain"><strong>단어를 눌러 뜻 확인</strong><div class="tokens">'+a[6].map((x,i)=>courseBtn('token',esc(x[0]),'data-course-index="'+i+'" aria-pressed="'+(i===courseTerm)+'" lang="zh-CN"')).join('')+'</div><p id="course-token-result" aria-live="polite">'+
  (t?'<b lang="zh-CN">'+esc(t[0])+'</b> · '+esc(t[1])+' · '+esc(t[2]):'위에 있는 단어를 눌러 보세요.')+'</p>'+(t&&hskLevel1.some(x=>x[0]===t[0])?courseBtn('send-review','신HSK 복습에 추가')+'<p role="status">'+esc(courseFeedback)+'</p>':'')+'<strong>왜 이렇게 말하나요?</strong><p>'+esc(a[5])+'</p></div></div>'+
  '<div class="explain"><strong>빈칸 연습</strong><p>'+esc(a[7])+'</p><div class="actions">'+a[8].map((x,i)=>courseBtn('choice',esc(x),'data-course-index="'+i+'" aria-pressed="'+(i===courseChoice)+'" lang="zh-CN"')).join('')+
  '</div><p id="course-choice-result" aria-live="polite">'+(courseChoice<0?'':courseChoice===a[9]?'맞았어요! 이제 문장을 한 번 더 말해 보세요.':'다시 골라 보세요. 위의 문장 설명이 힌트예요.')+'</p></div>'+
  '<div class="actions">'+courseBtn('next-row','다음 예문')+'</div>';
 }else if(courseMode===1){
  body='<p><strong>한 음절 = 성모(첫 자음) + 운모(모음 중심) + 성조(음 높낮이).</strong> 첫 자음이 없는 음절도 있어요. 예를 들어 mā는 성모 m, 운모 a, 1성이에요.</p>'+
  [...new Set(courseSounds.map(r=>r[0]))].map(g=>'<h3>'+esc(g)+'</h3><div class="course-sounds">'+courseSounds.map((r,i)=>r[0]===g?'<div class="explain"><b lang="zh-CN">'+esc(r[1])+'</b> <span>'+esc(r[2])+'</span><br><strong>'+esc(r[3])+'</strong><p>'+esc(r[4])+'</p>'+courseBtn('hear-sound','소리 듣기','data-course-index="'+i+'" aria-label="'+esc(r[1]+' '+r[2]+' 소리 듣기')+'"')+'</div>':'').join('')+'</div>').join('')+
  '<p class="step">발음 참고: <a href="https://corpus.eduhk.hk/mandarin_pronunciation/?page_id=33" target="_blank" rel="noopener noreferrer">홍콩교육대 표준 중국어 음운</a> · <a href="https://drupal.yalebooks.yale.edu/sites/default/files/files/Media/9780300141177_Wheatley_Learning%20Chinese%20Elementary/9780300141177_excerpt.pdf#page=57" target="_blank" rel="noopener noreferrer">Yale University Press 병음 설명</a></p>';
 }else if(courseMode===2){
  body=courseCompare.map(([label,han,list,why])=>'<section class="course-contrast"><h3>'+label+' · <span lang="zh-CN">'+han+'</span></h3><p>'+why+'</p><div class="course-split">'+list.map(i=>courseSentence(courseRows[i],i)).join('')+'</div></section>').join('')+
  '<p class="step">글자 구성 참고: <a href="https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=%E5%A7%90" target="_blank" rel="noopener noreferrer">홍콩중문대 姐</a> · <a href="https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=%E5%A6%B9" target="_blank" rel="noopener noreferrer">홍콩중문대 妹</a></p>';
 }else{
  const idx=coursePictures[coursePic], a=courseRows[idx];
  body='<p>그림부터 보고 <strong>아는 단어로 한 문장</strong>을 말해 보세요. 꼭 예문과 같은 문장일 필요는 없어요.</p><p class="step">그림 '+(coursePic+1)+' / '+coursePictures.length+'</p>'+
  courseArt(a[10])+'<div class="actions">'+courseBtn('pic-reveal',coursePicShow?'예시 가리기':'예시 보여주기','aria-pressed="'+coursePicShow+'"')+courseBtn('next-pic','다음 그림')+'</div>'+
  (coursePicShow?courseSentence(a,idx,{toggle:true}):'<p>한국어 힌트: '+esc(a[4])+'</p>');
 }
 extra.innerHTML='<article class="card course"><p class="step">입문 · 듣기 → 뜻 → 말하기</p><h2>교재식 연습</h2><p>한 문장을 듣고 단어와 말의 순서를 이해한 뒤, 그림을 보며 소리 내어 말해 보세요.</p>'+nav+'<h3>'+courseMenu[courseMode]+'</h3>'+body+'</article>';
}
extra.addEventListener('change',e=>{if(screen!=='course'||e.target.id!=='course-selection')return;courseRow=Number(e.target.value);courseTerm=-1;courseChoice=-1;drawCourse();$('#course-selection').focus();});
extra.addEventListener('click',e=>{
 if(screen!=='course')return;
 const b=e.target.closest('button[data-course-act]');if(!b)return;
 const i=Number(b.dataset.courseIndex);
 let keep='';
 switch(b.dataset.courseAct){
  case 'station':courseMode=i;keep='[data-course-act="station"][data-course-index="'+i+'"]';break;
  case 'hear-row':say(courseRows[i][1]);return;
  case 'hear-sound':say(courseSounds[i][1]);return;
  case 'kor':courseKor=!courseKor;keep='[data-course-act="kor"]';break;
  case 'pinyin':coursePinyin=!coursePinyin;keep='[data-course-act="pinyin"]';break;
  case 'send-review':{const term=courseRows[courseRow][6][courseTerm]?.[0];if(!term||!hskLevel1.some(x=>x[0]===term))return;hm.words[term]={l:0,due:Date.now()};hSave();courseFeedback='신HSK 오늘 복습에 넣었어요.';keep='[data-course-act="send-review"]';break;}
  case 'token':courseFeedback='';courseTerm=i;keep='[data-course-act="token"][data-course-index="'+i+'"]';break;
  case 'choice':courseChoice=i;keep='[data-course-act="choice"][data-course-index="'+i+'"]';break;
  case 'next-row':courseRow=(courseRow+1)%courseRows.length;courseTerm=-1;courseChoice=-1;keep='#course-selection';break;
  case 'next-pic':coursePic=(coursePic+1)%coursePictures.length;coursePicShow=false;keep='[data-course-act="next-pic"]';break;
  case 'pic-reveal':coursePicShow=!coursePicShow;keep='[data-course-act="pic-reveal"]';break;
  default:return;
 }
 drawCourse(); if(keep)$(keep)?.focus();
});
