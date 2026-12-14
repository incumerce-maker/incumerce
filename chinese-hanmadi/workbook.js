'use strict';
const lessonRows=`
今天|jīntiān|진티엔|시간 명사|오늘|今: 지금 / 天: 날|오늘 = 지금 이 날. 天은 여기서 하늘이 아니라 ‘날’을 뜻해요.|今天我休息。|Jīntiān wǒ xiūxi.|오늘은 쉬어요.|시간을 문장 앞에 두면 오늘이 배경이 돼요.
号|hào|하오|날짜·번호 단위|~일, ~번|号 / 번체 號|여기서는 날짜를 세는 말이에요. 글자 유래와 오늘날의 날짜 쓰임은 구분해요.|今天几号？|Jīntiān jǐ hào?|오늘 며칠이에요?|几 + 号로 날짜의 ‘일’을 물어요. 月은 ‘월’이에요.
月|yuè|위에|시간 단위·명사|월, 달|초승달 모양 → 月|달의 모양을 본뜬 상형자예요. 달이라는 뜻과 한 달이라는 단위에 모두 써요.|现在是五月。|Xiànzài shì wǔ yuè.|지금은 5월이에요.|숫자 뒤에 月을 붙여 몇 월인지 말해요.
日|rì|르|시간 단위·명사|해, 날, ~일|태양 모양 → 日|해의 모양을 본뜬 상형자예요. 날짜를 글로 쓸 때도 흔해요.|今天是五月五日。|Jīntiān shì wǔ yuè wǔ rì.|오늘은 5월 5일입니다.|날짜를 말할 때는 五号, 달력·문서에서는 五日도 흔해요.
星期|xīngqī|싱치|시간 명사|일주일; 요일을 만드는 말|星: 별 / 期: 기간|요일 표현에서는 星期를 한 덩어리로 익혀요. 뒤에 숫자를 붙여 월~토요일을 말해요.|今天星期一。|Jīntiān xīngqīyī.|오늘은 월요일이에요.|星期一가 월요일이고 星期六이 토요일이에요.
星期日|xīngqīrì|싱치르|시간 명사|일요일|星期: 요일 / 日: 날|일요일에는 숫자 七 대신 星期日이나 星期天을 써요.|星期日我休息。|Xīngqīrì wǒ xiūxi.|일요일에는 쉬어요.|시간 + 주어 + 동작. 星期日과 星期天은 같은 요일을 가리켜요.
星期天|xīngqītiān|싱치티엔|시간 명사|일요일|星期: 요일 / 天: 날|星期日과 뜻이 같고, 星期天은 일상 대화에서 자연스러워요.|你星期天休息吗？|Nǐ xīngqītiān xiūxi ma?|일요일에 쉬세요?|주어 뒤 또는 문장 앞에 시간 표현을 둘 수 있어요.
休息|xiūxi|시우시|동사|쉬다, 휴식하다|休: 亻사람 + 木나무 / 息: 숨·쉼|休는 사람이 나무에 기대는 모습과 연결해 기억해요. 息은 여기서는 짧게 읽어요.|我想休息。|Wǒ xiǎng xiūxi.|쉬고 싶어요.|想 + 동사는 ‘~하고 싶다’예요.
会|huì|후이|조동사|~할 줄 알다|会 / 번체 會|배워서 익힌 능력을 나타내요. ‘회의’에 들어가는 会와 이 문장의 문법 기능을 구분해요.|我会做饭。|Wǒ huì zuòfàn.|저는 밥을 할 줄 알아요.|会 + 동작은 ‘~할 줄 알다’. 할 줄 모르면 不会를 써요.
做饭|zuòfàn|쭤판|동사구|밥을 하다, 요리하다|做: 만들다 / 饭: 밥·식사|做饭은 밥을 준비하는 행동, 吃饭은 먹는 행동이에요.|你会做饭吗？|Nǐ huì zuòfàn ma?|요리할 줄 아세요?|会做饭 뒤에 吗를 붙이면 할 줄 아는지 묻는 말이에요.
做|zuò|쭤|동사|하다, 만들다|현대 자형: 亻 + 故|왼쪽은 사람과 연결되는 형태 단서예요. 故의 현재 뜻을 끌어와 글자 유래라고 단정하지 않아요.|我做饺子。|Wǒ zuò jiǎozi.|저는 만두를 만들어요.|做 + 만드는 것. 做饭과 做饺子를 비교해 보세요.
面条儿|miàntiáor|미엔티알|명사|국수|面: 밀가루 음식 / 条: 가늘고 긴 것 / 儿: 얼화|여기의 面은 ‘얼굴’이 아니에요. 儿은 뒤에 혀를 말아 내는 소리로 별도 음절이 아니에요.|我喜欢吃面条儿。|Wǒ xǐhuan chī miàntiáor.|국수 먹는 걸 좋아해요.|喜欢 뒤에 ‘吃面条儿’처럼 행동도 넣을 수 있어요. 面条라고 해도 통합니다.
饺子|jiǎozi|지아오쯔|명사|만두|饺: 饣(음식) + 交(소리 계열) / 子: 접미사|饺는 餃의 간체자예요. 交는 만두 모양이 아니라 소리 계열 단서예요.|我想吃饺子。|Wǒ xiǎng chī jiǎozi.|만두를 먹고 싶어요.|吃 + 메뉴 순서. 子는 여기서 가볍게 읽어요.
一些|yìxiē|이셰|수량 표현|조금, 몇몇|一 + 些: 수량을 뭉뚱그려 나타내는 표현|딱 몇 개인지 말하지 않을 때 써요. ‘한 개’라는 뜻은 아니에요.|我买一些菜。|Wǒ mǎi yìxiē cài.|저는 채소를 좀 사요.|一些 + 명사 순서예요. 여기서 一은 이어 말할 때 yì로 읽어요.
菜|cài|차이|명사|채소; 요리, 반찬|艹: 식물 관련 / 采: 소리 단서|채소를 살 때도, 식탁 위 요리를 말할 때도 菜를 써요. 문맥에서 구분해요.|这个菜很好吃。|Zhège cài hěn hǎochī.|이 요리 정말 맛있어요.|이 문장에선 菜는 요리이고, 好吃는 음식 맛이 좋다는 말이에요.
下班|xiàbān|시아반|동사구|퇴근하다|下: 일과에서 내려오다 / 班: 근무|班은 이 표현에서 근무를 가리켜요. 반대는 上班(출근하다, 일하다)이에요.|我下班了。|Wǒ xiàbān le.|저 퇴근했어요.|끝의 了는 퇴근해서 상황이 달라졌다는 점을 알려 줘요.
新|xīn|신|형용사|새롭다, 새로운|현대 글자 오른쪽: 斤(도끼 모양의 부품)|도끼로 갓 다듬은 나무를 떠올리는 건 기억법으로만 써요. 新은 오늘날 ‘새로운’이라는 뜻이에요.|这是新电脑。|Zhè shì xīn diànnǎo.|이건 새 컴퓨터예요.|新 + 명사로 짧게 수식할 수 있어요.
电脑|diànnǎo|디엔나오|명사|컴퓨터|电: 전기 / 脑: 뇌|전기로 일하는 뇌라고 연결해 기억해요. 电은 電, 脑는 腦의 간체자예요.|我用电脑。|Wǒ yòng diànnǎo.|저는 컴퓨터를 써요.|用 + 도구 순서. 电脑에서 脑는 3성이에요.
真|zhēn|쩐|부사|정말, 참|한 글자 강조 부사|진짜라는 뜻으로도 쓰지만, 여기서는 뒤의 느낌이나 성질을 강조해요.|这台电脑真好看。|Zhè tái diànnǎo zhēn hǎokàn.|이 컴퓨터 정말 멋지네요.|真 + 형용사는 감탄에 자주 써요. 台는 컴퓨터 같은 기계를 세는 양사예요.
好看|hǎokàn|하오칸|형용사|예쁘다, 보기 좋다|好: 좋다 / 看: 보다|눈으로 보기에 좋다는 말이에요. 好吃는 음식, 好喝는 음료에 써요.|这件衣服很好看。|Zhè jiàn yīfu hěn hǎokàn.|이 옷이 보기 좋네요.|형용사 好看 앞에 很을 쓸 수 있어요. 是를 넣지 않아도 됩니다.
喜欢|xǐhuan|시환|동사|좋아하다|喜: 기쁘다 / 欢: 기뻐하다|欢은 歡의 간체자예요. 단어 안에서는 두 번째 음절을 가볍게 읽어요.|我喜欢这台电脑。|Wǒ xǐhuan zhè tái diànnǎo.|저는 이 컴퓨터가 마음에 들어요.|喜欢 + 좋아하는 대상. 대상 자리에 행동도 올 수 있어요.
它|tā|타|대명사|그것, 그 동물|사람 아닌 대상의 3인칭 대명사|他·她·它의 표준 중국어 소리는 모두 tā예요. 문장에서는 글자를 구분해요.|我喜欢它。|Wǒ xǐhuan tā.|저는 그것이 좋아요.|앞에서 무엇을 말하는지 이미 알 때 명사를 它로 바꿀 수 있어요.
`.trim().split('\n').map(x=>x.split('|'));
const wKey='hanmadi-workbook-lesson5-v1';
let wSaved={}; try{wSaved=JSON.parse(localStorage.getItem(wKey)||'{}')||{};}catch{}
if(typeof wSaved!=='object'||Array.isArray(wSaved))wSaved={};
let wAt=Number.isInteger(wSaved.pos)&&wSaved.pos>=0&&wSaved.pos<lessonRows.length?wSaved.pos:0,wReveal=false,wFilter=false,wDone=false;
if(!wSaved.marks||typeof wSaved.marks!=='object'||Array.isArray(wSaved.marks))wSaved.marks={};
function keepLesson(){wSaved.pos=wAt;try{if(typeof window.hanmadiStore==='function'){if(!window.hanmadiStore('lesson',wSaved))throw Error('storage');}else localStorage.setItem(wKey,JSON.stringify(wSaved));}catch{notice('이 브라우저에는 워크시트 진행을 저장할 수 없어요.');}}
function wQueue(){return lessonRows.map((_,i)=>i).filter(i=>!wFilter||wSaved.marks[i]==='again');}
function changeW(num){wAt=num;wReveal=false;wDone=false;keepLesson();drawWorkbook();}
function wGlyphs(han){return '<div class="glyphs" aria-label="글자 모양">'+Array.from(han).map(c=>'<div class="glyph" lang="zh-CN">'+esc(c)+'</div>').join('')+'</div>';}
function drawWorkbook(){
 const data=lessonRows[wAt], [han,py,pron,type,mean,split,form,cn,epy,ko,usage]=data, queue=wQueue(), idx=queue.indexOf(wAt);
 const seen=lessonRows.filter((_,i)=>wSaved.marks[i]).length, again=lessonRows.filter((_,i)=>wSaved.marks[i]==='again').length;
 const nav='<article class="card workbook"><p class="step">HSK 1급 교재 5과 · 단어 워크시트</p><h2>今天我休息</h2><p>한 장씩 읽고, 뜻을 떠올리고, 손으로 써 보세요.</p><div class="actions workbook-switch">'+B('w-all','전체 22개',!wFilter?'primary':'')+B('w-filter','다시 볼 단어 '+again,wFilter?'primary':'')+'</div><p class="step">뜻 확인 '+seen+' / 22 · 이 브라우저에 저장</p>';
 if(wDone||!queue.length){extra.innerHTML=nav+'<div class="explain"><h3>'+(wDone?'이 묶음을 끝냈어요':'다시 볼 단어가 없어요')+'</h3><p>다시 볼 단어만 골라서 천천히 반복해 보세요.</p></div><div class="actions">'+B('w-all','전체 다시 보기')+(again?B('w-filter','복습 시작','primary'):'')+'</div></article>';return;}
 const options=queue.map(i=>'<option value="'+i+'"'+(i===wAt?' selected':'')+'>'+(i+1)+'. '+esc(lessonRows[i][0])+'</option>').join('');
 const source=han==='饺子'?'<a href="https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=%E9%A4%83" target="_blank" rel="noopener">餃의 자형 자료</a>':han==='电脑'?'<a href="https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=%E9%9B%BB" target="_blank" rel="noopener">電의 자형 자료</a>':'';
 extra.innerHTML=nav+'<div class="work-pick"><label for="workbook-pick">단어 번호 '+(wAt+1)+'</label><select id="workbook-pick">'+options+'</select></div>'+wGlyphs(han)+'<p class="py">'+esc(py)+'</p><p class="pron">한글 발음 참고 · '+esc(pron)+'</p>'+B('w-say','단어 듣기')+
 (wReveal?'<h3>1. 뜻과 품사</h3><p><strong>'+esc(mean)+'</strong> · '+esc(type)+'</p><h3>2. 글자 모양과 구성</h3>'+memoryVisual(han)+'<div class="explain"><p><strong>'+esc(split)+'</strong></p><p>'+esc(form)+'</p>'+source+'</div><h3>3. 한 문장으로 쓰기</h3><div class="example"><p class="cn" lang="zh-CN">'+esc(cn)+'</p><span>'+esc(epy)+'</span><p>'+esc(ko)+'</p><p>'+esc(usage)+'</p>'+B('w-example','문장 듣기')+'</div><h3>4. 田자 칸에 써 보기</h3><p>손가락이나 마우스로 따라 써 보세요. 자동 채점은 하지 않아요.</p><div id="work-canvas" class="handwriting"></div><div class="actions">'+B('w-clear','쓴 글자 지우기')+'</div><div class="actions">'+B('w-again','다시 볼래요')+B('w-pass','기억했어요 · 다음','primary')+'</div>':'<div class="actions">'+B('w-reveal','뜻을 떠올린 뒤 펼치기','primary')+'</div>')+
 '<div class="actions">'+(idx>0?B('w-prev','이전 단어'):'')+'</div></article>';
 if(wReveal)makeCanvas(han);
}
function makeCanvas(han){
 const area=$('#work-canvas');for(const char of han){
  const one=document.createElement('div');one.className='write-cell';const ghost=document.createElement('span');ghost.className='ghost';ghost.textContent=char;ghost.setAttribute('aria-hidden','true');one.append(ghost);
  const cv=document.createElement('canvas');cv.width=280;cv.height=280;cv.setAttribute('aria-label',char+' 손글씨 연습 칸');one.append(cv);area.append(one);
  const ctx=cv.getContext('2d');if(!ctx)continue;ctx.strokeStyle='#274e3b';ctx.fillStyle='#274e3b';ctx.lineWidth=9;ctx.lineCap='round';ctx.lineJoin='round';let drawing=null;
  const xy=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];};
  cv.addEventListener('pointerdown',e=>{if(drawing!==null||(e.pointerType==='mouse'&&e.button!==0))return;drawing=e.pointerId;cv.setPointerCapture(e.pointerId);const [x,y]=xy(e);ctx.beginPath();ctx.arc(x,y,4.5,0,2*Math.PI);ctx.fill();ctx.beginPath();ctx.moveTo(x,y);});
  cv.addEventListener('pointermove',e=>{if(drawing!==e.pointerId)return;const [x,y]=xy(e);ctx.lineTo(x,y);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);});
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(evt,e=>{if(drawing===e.pointerId)drawing=null;});
 }
}
$('#tab-workbook').addEventListener('click',()=>openStudy('workbook'));
extra.addEventListener('change',e=>{if(e.target.id==='workbook-pick')changeW(Number(e.target.value));});
extra.addEventListener('click',e=>{
 if(screen!=='workbook')return;const a=e.target.closest('button')?.dataset.study;if(!a?.startsWith('w-'))return;
 const queue=wQueue(),idx=queue.indexOf(wAt);
 if(a==='w-all'||a==='w-filter'){wFilter=a==='w-filter';const next=wQueue();if(next.length)changeW(wFilter?next[0]:wAt);else {wDone=false;drawWorkbook();}return;}
 if(a==='w-say'||a==='w-example'){say(lessonRows[wAt][a==='w-say'?0:7]);return;}
 if(a==='w-reveal'){wReveal=true;drawWorkbook();return;}
 if(a==='w-clear'){extra.querySelectorAll('canvas').forEach(c=>c.getContext('2d')?.clearRect(0,0,c.width,c.height));return;}
 if(a==='w-prev'&&idx>0){changeW(queue[idx-1]);return;}
 if((a==='w-again'||a==='w-pass')&&wReveal){wSaved.marks[wAt]=a==='w-pass'?'pass':'again';if(idx+1<queue.length)changeW(queue[idx+1]);else {wDone=true;keepLesson();drawWorkbook();}}
});
