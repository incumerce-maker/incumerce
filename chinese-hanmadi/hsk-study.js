'use strict';
const hk='hanmadi-hsk3-l1-v1';
let hm={};try{hm=JSON.parse(localStorage.getItem(hk)||'{}')||{};}catch{}
if(typeof hm!=='object'||Array.isArray(hm))hm={};
if(!hm.words||typeof hm.words!=='object'||Array.isArray(hm.words))hm.words={};
let hi=Math.max(0,Math.min(299,Number.isInteger(hm.i)?hm.i:0)), hh=false,hway='zh', hq=null, hp=0, hl='';
const hTips={
 '爱':['我爱我的家人。','Wǒ ài wǒ de jiārén.','저는 가족을 사랑해요.','爱 + 사람 또는 좋아하는 것. 喜欢과 같이 문장을 만들어 봐요.'],
 '八':['我八点上班。','Wǒ bā diǎn shàngbān.','저는 8시에 출근해요.','숫자 + 点은 몇 시인지 나타내요.'],
 '爸爸':['我爸爸在家。','Wǒ bàba zài jiā.','아빠는 집에 계세요.','두 번째 爸는 가볍게 읽어요. 가까운 가족 앞에서는 我的 대신 我만 쓰기도 해요.'],
 '吧':['我们回家吧。','Wǒmen huí jiā ba.','우리 집에 가요.','문장 끝의 吧로 부드럽게 제안해요.'],
 '白天':['我白天工作。','Wǒ báitiān gōngzuò.','저는 낮에 일해요.','白(밝다) + 天(날). 晚上(저녁·밤)과 대비해 기억해요.'],
 '吃':['我不吃饭。 / 我没吃饭。','Wǒ bù chīfàn. / Wǒ méi chīfàn.','저는 밥을 안 먹어요. / 저는 밥을 안 먹었어요.','不는 의사·습관의 부정, 没는 먹은 일이 없다는 뜻이에요.'],
 '二':['今天二月二日。','Jīntiān èr yuè èr rì.','오늘은 2월 2일이에요.','숫자 읽기와 날짜에서 二를 써요. 물건 두 개는 两个가 자연스러워요.'],
 '两':['我有两个朋友。','Wǒ yǒu liǎng ge péngyou.','친구가 두 명 있어요.','양사 个 앞에는 보통 两을 써요.'],
 '本':['我有一本书。','Wǒ yǒu yì běn shū.','책 한 권이 있어요.','숫자 + 本 + 책. 여기서는 책을 세는 말이에요.'],
 '百':['我有一百元。','Wǒ yǒu yì bǎi yuán.','100위안이 있어요.','百 앞에 숫자를 붙여 一百, 两百처럼 말해요.'],
 '半':['现在八点半。','Xiànzài bā diǎn bàn.','지금은 8시 반이에요.','숫자 + 点 + 半으로 30분 지난 시각을 말해요.'],
 '包子':['我想吃包子。','Wǒ xiǎng chī bāozi.','바오쯔를 먹고 싶어요.','包는 ‘싸다’. 속을 반죽에 싸서 찐 음식이에요.'],
 '杯子':['这是我的杯子。','Zhè shì wǒ de bēizi.','이건 제 컵이에요.','杯子는 컵 자체, 一杯茶의 杯는 잔을 세는 말이에요.'],
 '边':['我在这边。','Wǒ zài zhèbiān.','저는 이쪽에 있어요.','这边은 이쪽, 那边은 저쪽이에요.'],
 '病':['我生病了。','Wǒ shēngbìng le.','저는 병이 났어요.','生病은 병이 나다, 看病은 진료받다 또는 진료하다예요.'],
 '不':['我不喝茶。','Wǒ bù hē chá.','저는 차를 마시지 않아요.','동사 앞 부정. 뒤가 4성이면 不가 bú로 바뀌어요: 不要(bú yào).'],
 '了':['我下班了。','Wǒ xiàbān le.','퇴근했어요.','상황이 달라졌음을 알려줘요. 了를 항상 과거 표시로만 외우지 않아요.'],
 '吗':['你喝茶吗？','Nǐ hē chá ma?','차 드세요?','예·아니요로 답하는 질문. 의문사 哪儿 질문에는 일반적으로 吗를 안 붙여요.'],
 '再':['请再说一遍。','Qǐng zài shuō yí biàn.','한 번 더 말해 주세요.','再는 앞으로 할 일의 반복. 이미 다시 한 일이면 보통 又를 써요.'],
 '在':['我在家。','Wǒ zài jiā.','저는 집에 있어요.','在 + 장소. 正在 + 동작은 하고 있는 중이라는 말이에요.'],
 '买':['我买菜。','Wǒ mǎi cài.','채소를 사요.','买(mǎi, 3성)는 사다, 卖(mài, 4성)는 팔다예요.'],
 '卖':['这家店卖茶。','Zhè jiā diàn mài chá.','이 가게는 차를 팔아요.','卖(mài)는 팔다. 买(mǎi)는 사다예요.'],
 '您':['您好。','Nín hǎo.','안녕하세요(공손하게).','你에 마음 心이 더해진 모습을 공손함을 떠올리는 단서로 써 봐요.'],
 '喝':['我想喝茶。','Wǒ xiǎng hē chá.','차를 마시고 싶어요.','喝는 마시다, 吃는 먹다. 둘 다 입 口가 글자 모양에 들어가요.'],
 '钱':['这个多少钱？','Zhège duōshao qián?','이거 얼마예요?','多少钱은 가격을 묻는 덩어리로 기억하세요.'],
 '水':['我想喝水。','Wǒ xiǎng hē shuǐ.','물을 마시고 싶어요.','물줄기 모양에서 온 상형자예요.'],
 '上':['书在桌子上。','Shū zài zhuōzi shàng.','책이 탁자 위에 있어요.','위치는 명사 뒤에 上을 붙여 나타낼 수 있어요.'],
 '下':['书在桌子下。','Shū zài zhuōzi xià.','책이 탁자 아래에 있어요.','上과 반대예요. 下车에서는 차에서 내린다는 동작이에요.']
};
function hSave(){hm.i=hi;try{if(typeof window.hanmadiStore==='function')window.hanmadiStore('hsk',hm);else localStorage.setItem(hk,JSON.stringify(hm));}catch{}}
function hSearch(){const q=hl.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');return hskLevel1.map((r,i)=>[r,i]).filter(([d])=>!q||d.slice(0,3).some(x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').includes(q)));}
function hKnow(ok,now=Date.now()){const han=hskLevel1[hi][0], b=hm.words[han]||{}, l=ok?Math.min((b.l||0)+1,5):0;hm.words[han]={l,due:now+(ok?intervals[l-1]*DAY:0)};return l;}
function setH(i){hi=i;hh=false;hSave();drawHskWords();}
function hMove(d){if(hq){const next=hp+d;if(next<0||next>=hq.length){if(next>=hq.length){hq=null;hp=0;hh=false;drawHskWords('이번 복습 묶음을 마쳤어요.');}return;}hp=next;setH(hq[hp]);}else if(hl){const hits=hSearch(),at=hits.findIndex(x=>x[1]===hi);if(!hits.length){hl='';setH((hi+d+hskLevel1.length)%hskLevel1.length);}else setH(hits[(at+d+hits.length)%hits.length][1]);}else setH((hi+d+hskLevel1.length)%hskLevel1.length);}
function hDetails(han){
 const w=lessonRows.find(r=>r[0]===han), u=deck.find(r=>r.han===han), t=hTips[han];let z='',ex=null;
 if(w){z='<strong>'+esc(w[5])+'</strong><p>'+esc(w[6])+'</p>';ex=[w[7],w[8],w[9],w[10]];}
 else if(t){ex=t;}
 else if(u){z='<strong>'+esc(u.parts)+'</strong>';ex=[u.example,u.epy,u.translation,u.tip];}
 else if(lex[han]){z='<strong>'+esc(lex[han].form)+'</strong><p>'+esc(lex[han].use)+'</p>';}
 return (typeof hskMnemonic==='function'?hskMnemonic(han):'')+memoryVisual(han)+(z?'<div class="explain">'+z+'</div>':'')+(ex&&ex[0]?'<div class="example"><p class="cn" lang="zh-CN">'+esc(ex[0])+'</p><span>'+esc(ex[1])+'</span><p>'+esc(ex[2])+'</p><p>'+esc(ex[3])+'</p>'+B('hz-example','예문 듣기')+'</div>':'');
}
function hSoundExample(){const han=hskLevel1[hi][0], w=lessonRows.find(r=>r[0]===han), u=deck.find(r=>r.han===han);const e=w?.[7]||hTips[han]?.[0]||u?.example;if(e)say(e);}
function drawHskWords(note=''){
 const [han,py,ko,type]=hskLevel1[hi], dueNow=Object.values(hm.words).filter(x=>x.due<=Date.now()).length, options=hSearch();
 extra.innerHTML='<article class="card workbook"><p class="step">HSK 3.0 · 1급 어휘 전체</p><h2>신HSK 단어</h2><p>하루 새 단어 5개를 목표로, 복습부터 시작해 보세요.</p><div class="actions">'+B('hz-due','오늘 복습 '+dueNow,dueNow?'primary':'')+B('hz-new','다음 새 단어')+B('hz-how','기억 학습법')+'</div><p class="step">한 번 이상 채점 '+Object.keys(hm.words).length+' / 300 · 로그인하면 기기 간 동기화</p>'+(note?'<p role="status">'+esc(note)+'</p>':'')+
 '<form id="hsk-search-form"><label for="hsk-query">단어 찾기</label><div class="actions"><input id="hsk-query" maxlength="35" value="'+esc(hl)+'" placeholder="한자 · 병음 · 한국어"><button type="submit">찾기</button></div></form><div class="work-pick"><label for="hsk-pick">'+(hq?'복습 '+(hp+1)+' / '+hq.length:'목록 '+options.length+'개')+'</label><select id="hsk-pick" '+(!options.length?'disabled':'')+'>'+options.map(([r,i])=>'<option value="'+i+'"'+(i===hi?' selected':'')+'>'+(i+1)+'. '+esc(r[0])+'</option>').join('')+'</select></div>'+
 '<p class="step">'+(hi+1)+' / 300</p><div class="actions">'+B('hz-zh','한자 → 뜻',hway==='zh'?'primary':'')+B('hz-ko','뜻 → 중국어',hway==='ko'?'primary':'')+'</div>'+
 (hway==='zh'||hh?wGlyphs(han)+'<p class="py">'+esc(py)+'</p>'+B('hz-say','단어 듣기'):'')+
 (hway==='ko'||hh?'<h3>'+esc(ko)+'</h3><p class="step">'+esc(type)+'</p>':'')+
 (hh?hDetails(han)+'<div class="actions">'+B('hz-again','헷갈려요 · 오늘 다시')+B('hz-pass','기억했어요 · 다음','primary')+'</div>':'<p>'+(hway==='zh'?'뜻을':'중국어를')+' 소리 내어 말한 뒤 정답을 확인하세요.</p>'+B('hz-reveal','정답 확인','primary'))+
 '<div class="actions">'+B('hz-prev','이전 단어')+B('hz-next','건너뛰기')+'</div><details><summary>범위와 출처</summary><p>2025년 11월 공개 HSK 3.0 시험 대강의 1급 목록(300항목)입니다. 한국어 풀이는 학습용이며, 상세 자형과 예문은 일부 카드부터 제공해요. 교재 5과와 모의고사는 별도 메뉴입니다.</p><a href="https://www.chinesetest.cn/hsk?lang=cn" target="_blank" rel="noopener">HSK 공식 시험 안내·대강</a></details></article>';
}
function drawHow(){
 extra.innerHTML='<article class="card"><p class="step">하루 10분 · 첫 목표는 신HSK 1급</p><h2>중국어 기억 학습법</h2><ol><li><strong>복습부터.</strong> 뜻을 보지 않고 소리 내어 말해요. 틀리면 설명과 예문 하나만 확인해요.</li><li><strong>새 단어 5개.</strong> 한자 모양과 뜻을 연결해요. 电脑는 电(전기) + 脑(뇌). 이런 글자 조합은 기억 단서이지 반드시 글자의 역사적 유래는 아니에요.</li><li><strong>병음보다 원음을 먼저.</strong> 단어 듣기 → 듣고 한 번 따라 말하기 → 성조를 보며 한 번 더 말하기. 한글 독음은 보조용이에요.</li><li><strong>입으로 한 문장.</strong> 我喜欢喝茶의 茶를 水로 바꿔 말해요. 그다음 단어를 가리고 한국어 뜻만 보고 중국어를 떠올려요.</li><li><strong>시간을 두고 다시.</strong> 맞히면 1·3·7·14·30일 뒤, 헷갈리면 오늘 다시 나와요. 이 날짜는 이 앱의 기본값이며 모든 사람에게 유일한 정답은 아니에요.</li></ol><p><a href="https://profiles.wustl.edu/en/publications/the-critical-importance-of-retrieval-for-learning/" target="_blank" rel="noopener">외국어 어휘를 떠올리는 연습 연구</a> · <a href="https://digitalcommons.usf.edu/psy_facpub/1771/" target="_blank" rel="noopener">시간을 나눈 복습 연구</a></p>'+B('hz-home','신HSK 단어로 돌아가기','primary')+'</article>';
}
extra.addEventListener('change',e=>{if(screen==='vocab'&&e.target.id==='hsk-pick'){hq=null;setH(Number(e.target.value));}});
extra.addEventListener('submit',e=>{if(screen!=='vocab'||e.target.id!=='hsk-search-form')return;e.preventDefault();hl=$('#hsk-query').value;const hits=hSearch();hq=null;if(hits.length)setH(hits[0][1]);else drawHskWords('검색 결과가 없어요. 지금 보고 있는 카드는 그대로 두었어요.');});
extra.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.study;if(!a?.startsWith('hz-'))return;
if(a==='hz-home'){openStudy('vocab');return;}if(a==='hz-how'){openStudy('how');return;}if(screen!=='vocab')return;
if(a==='hz-say'){say(hskLevel1[hi][0]);return;}if(a==='hz-example'){hSoundExample();return;}
if(a==='hz-prev'||a==='hz-next'){hMove(a==='hz-next'?1:-1);return;}
if(a==='hz-ko'||a==='hz-zh'){hway=a.slice(3);hh=false;drawHskWords();return;}
if(a==='hz-reveal'){hh=true;drawHskWords();return;}
if(a==='hz-due'){const q=hskLevel1.map((r,i)=>[r,i]).filter(([r])=>hm.words[r[0]]?.due<=Date.now()).map(x=>x[1]);if(!q.length){drawHskWords('오늘 예정된 복습이 없어요.');return;}hq=q;hp=0;hl='';setH(q[0]);return;}
if(a==='hz-new'){hq=null;hl='';const n=hskLevel1.findIndex(r=>!hm.words[r[0]]);if(n>=0)setH(n);else drawHskWords('300개를 모두 한 번 이상 채점했어요. 이제 복습에서 다시 만나세요.');return;}
if(hh&&(a==='hz-again'||a==='hz-pass')){hKnow(a==='hz-pass');hSave();hMove(1);}
});
openStudy('vocab');
