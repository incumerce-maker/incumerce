'use strict';
const extra=$('#study-extra'), panel0=$('#panel'), dialog=$('#word-info');
const tests=[
{kind:'읽기',s:0,prompt:'이 문장에서 부르는 사람은 누구인가요?',choices:['형·오빠','친구','선생님'],a:0,why:'哥哥(gēge)는 형 또는 오빠를 부르는 말이에요.'},
{kind:'듣기',s:13,prompt:'무엇을 주문했나요?',choices:['백차 한 잔','홍차 한 잔','물 두 잔'],a:1,why:'一杯红茶는 ‘홍차 한 잔’이에요. 杯는 잔을 세는 말이에요.'},
{kind:'읽기',s:3,prompt:'언제 만나자고 하나요?',choices:['오늘','어제','내일'],a:2,why:'明天은 내일이고, 吧는 이 문장에서 제안을 나타내요.'},
{kind:'듣기',s:17,prompt:'무엇의 위치를 묻나요?',choices:['학교','화장실','출입구'],a:1,why:'洗手间은 화장실, 在哪儿는 ‘어디에 있나요?’예요.'},
{kind:'읽기',s:24,prompt:'밥을 먹을 생각이 없다고 말합니다. 빈칸에 알맞은 말은? (我 __ 吃饭。)',mask:true,choices:['没','是','不'],a:2,why:'의사나 습관으로 ‘안 먹는다’는 不吃. 먹은 사실이 없으면 没吃예요.'},
{kind:'듣기',s:23,prompt:'들리는 인사의 뜻으로 맞는 것은?',choices:['내일 봐요','오늘 만나요','다시 말해 주세요'],a:0,why:'明天见은 ‘내일 봐요’라는 짧은 인사예요.'},
{kind:'읽기',s:26,prompt:'이 사람이 전달하는 내용은?',choices:['식사를 마쳤다','아직 식사하지 않았다','매일 식사하지 않는다'],a:1,why:'还没 + 동사는 ‘아직 ~하지 않았다’예요.'},
{kind:'듣기',s:9,prompt:'이 사람이 마시고 싶은 것은?',choices:['물','백차','홍차'],a:2,why:'我想喝는 ‘마시고 싶다’, 红茶는 홍차예요.'},
{kind:'읽기',s:27,prompt:'이 문장에서 电脑의 뜻은?',choices:['컴퓨터','전화기','주전자'],a:0,why:'电은 전기, 脑는 뇌. 두 글자가 모인 电脑는 컴퓨터예요.'},
{kind:'듣기',s:21,prompt:'이 사람은 무엇을 부탁하나요?',choices:['더 크게 말하기','한 번 더 말하기','내일 만나기'],a:1,why:'再说는 다시 말하기, 一遍은 처음부터 끝까지 한 차례를 뜻해요.'},
{kind:'읽기',s:15,prompt:'이 사람이 확인하고 싶은 것은?',choices:['가격','색깔','이름'],a:0,why:'多少钱은 가격을 묻는 말이에요. 의문사가 있어 吗를 붙이지 않아요.'},
{kind:'듣기',s:8,prompt:'어떤 질문이었나요?',choices:['차가 얼마예요?','차가 어디 있어요?','차 마시는 걸 좋아해요?'],a:2,why:'喜欢喝茶는 차 마시는 걸 좋아하다, 吗는 예·아니요 질문을 만들어요.'}
];
let screen='learn', selectedSentence=24, session=null, tick=null;
const navs={'learn':'#tab-learn','review':'#tab-review','sent':'#tab-sent','hsk':'#tab-hsk'};
function showScreen(which){screen=which;const show=which==='sent'||which==='hsk'; extra.hidden=!show;panel0.hidden=show;
for(const [k,sel] of Object.entries(navs))$(sel).setAttribute('aria-pressed',String(k===which));}
function openStudy(which,index){showScreen(which); notice(''); if(which==='sent'){if(Number.isInteger(index))selectedSentence=index;drawSentence();} else if(which==='hsk'){drawExam();}}
for(const k of ['learn','review'])$(navs[k]).addEventListener('click',()=>showScreen(k));
for(const k of ['sent','hsk'])$(navs[k]).addEventListener('click',()=>openStudy(k));
const B=(key,label,cl='')=>'<button type="button" data-study="'+key+'"'+(cl?' class="'+cl+'"':'')+'>'+label+'</button>';
function drawSentence(){const x=examples[selectedSentence];extra.innerHTML='<article class="card"><p class="step">문장 해부 · '+examples.length+'개 예문</p><h2>단어를 눌러 문장을 풀어보세요</h2><div class="actions compare">'+[24,25,26,27].map((i,k)=>'<button type="button" data-sid="'+i+'" aria-pressed="'+(i===selectedSentence)+'">'+['不 · 안 먹어','没 · 안 먹었어','还没 · 아직 안 먹었어','电脑 · 컴퓨터'][k]+'</button>').join('')+'</div><label for="sentence-pick">예문 고르기</label><select id="sentence-pick">'+examples.map((q,i)=>'<option value="'+i+'"'+(i===selectedSentence?' selected':'')+'>'+esc((q.group?(groups.find(g=>g.key===q.group)?.name+' · '):'')+q.cn+' '+q.ko)+'</option>').join('')+'</select><div class="example"><p class="cn" lang="zh-CN">'+esc(x.cn)+'</p><span>'+esc(x.py)+'</span><p>'+esc(x.ko)+'</p>'+B('readSentence','문장 듣기')+'</div><div class="tokens">'+x.tokens.map(t=>'<button type="button" data-word="'+esc(t)+'" lang="zh-CN">'+esc(t)+'</button>').join('')+'</div><div class="explain"><strong>문장 문법</strong><p>'+esc(x.grammar)+'</p></div><form id="word-search"><label for="word-query">이 앱에서 배운 단어 찾기</label><div class="actions"><input id="word-query" placeholder="예: 电脑, 饭, 컴퓨터" required maxlength="32"><button type="submit">찾기</button></div><p id="lookup-result" aria-live="polite"></p></form></article>';}
function showWord(han,index=selectedSentence){
const x=lex[han];if(!x)return;const sent=examples[index];let py=x.py;
if(han==='不'&&sent?.cn.includes('不见'))py='bú (기본 bù)';
if(han==='一'&&sent?.cn.includes('一杯'))py='yì (기본 yī)';
if(han==='一'&&sent?.cn.includes('一遍'))py='yí (기본 yī)';
const artKey=sent?.group||(han==='电脑'?'daily':han==='饭'||han==='吃'?'tea':''); const refs=(han==='电脑'?['电','脑']:[han]).filter(k=>origin[k]);
dialog.querySelector('.word-body').innerHTML='<p class="step">'+esc(x.type)+'</p><h2 id="word-title" lang="zh-CN">'+esc(han)+'</h2><p class="py">'+esc(py)+'</p><p><strong>'+esc(x.mean)+'</strong></p>'+ (byWord[han]&&artKey?picture(artKey,han,x.mean,true):'') +memoryVisual(han)+'<div class="explain"><strong>단어 구성·기억 단서</strong><p>'+esc(x.form)+'</p></div><p><strong>어떻게 쓰나요?</strong><br>'+esc(x.use)+'</p>'+refs.map(k=>'<div class="example"><strong>확인한 자형 · '+k+'</strong><p>'+esc(origin[k][0])+'</p><a target="_blank" rel="noopener noreferrer" href="'+origin[k][1]+'">홍콩중문대 한자 자료</a></div>').join('')+(refs.length?'':'<p class="step">역사적 자형이 확인된 경우에만 별도로 표시해요.</p>')+'<button type="button" id="word-sound">단어 듣기</button><p id="word-audio" aria-live="polite"></p>';
dialog.querySelector('#word-sound').onclick=()=>{say(han);dialog.querySelector('#word-audio').textContent=$('#status').textContent;};if(!dialog.open)dialog.showModal();}
function drawExam(){
let head='<article class="card"><p class="step">HSK 1급 수준 · 자체 제작 연습</p><h2>HSK 입문 미니 모의고사</h2>';
if(!session){extra.innerHTML=head+'<p>12문제 · 8분 · 읽기 6 + 듣기 6. 결과에서 정답과 문장 풀이를 볼 수 있어요.</p><p>듣기는 기기의 중국어 음성을 사용해요. 음성이 안 나오면 문장을 표시해 읽기로 연습할 수 있어요.</p><p class="step">공식 문제나 실제 성적이 아닙니다. 실제 시험 신청은 <a href="https://www.chinesetest.cn/" target="_blank" rel="noopener noreferrer">HSK 공식 사이트</a>에서 가능합니다.</p>'+B('exam-start','연습시험 시작','primary')+'</article>';return;}
if(session.done){const correct=tests.filter((q,i)=>session.answers[i]===q.a).length;const totals=Object.fromEntries(['읽기','듣기'].map(k=>[k,tests.filter((q,i)=>q.kind===k&&session.answers[i]===q.a).length]));
extra.innerHTML=head+'<h3>'+correct+' / 12 정답</h3><p>읽기 '+totals.읽기+'/6 · 듣기 문항 '+totals.듣기+'/6'+(session.transcript.size?' · 문장 표시 사용 '+session.transcript.size+'문항':'')+'</p><div class="results">'+tests.map((q,i)=>'<details '+(session.answers[i]!==q.a?'open':'')+'><summary>'+(i+1)+'. '+q.kind+' · '+(session.answers[i]===q.a?'정답':session.answers[i]===undefined?'미응답':'오답')+'</summary><p lang="zh-CN">'+esc(examples[q.s].cn)+'</p><p>내 답: '+esc(q.choices[session.answers[i]]??'미응답')+' / 정답: '+esc(q.choices[q.a])+'</p><p>'+esc(q.why)+'</p><button type="button" data-sid="'+q.s+'">단어·문법 풀이</button></details>').join('')+'</div><div class="actions">'+B('exam-retry','새로 풀기','primary')+'</div></article>';return;}
const i=session.i,q=tests[i],x=examples[q.s];extra.innerHTML=head+'<div class="row"><strong>'+(i+1)+' / 12 · '+q.kind+'</strong><strong id="exam-clock" aria-label="남은 시간"></strong></div><progress value="'+(i+1)+'" max="12" aria-label="시험 진행"></progress><p><strong>'+esc(q.prompt)+'</strong></p>'+
(q.kind==='듣기'?'<div class="actions">'+B('exam-sound','문장 듣기')+B('exam-text','음성이 안 나와요')+'</div>'+(session.transcript.has(i)?'<p class="cn" lang="zh-CN">'+esc(x.cn)+'</p>':''):q.mask?'':'<p class="exam-cn" lang="zh-CN">'+esc(x.cn)+'</p>')+
'<div class="choices">'+q.choices.map((c,j)=>'<button type="button" data-exam-answer="'+j+'" aria-pressed="'+(session.answers[i]===j)+'">'+esc(c)+'</button>').join('')+'</div><div class="actions">'+(i>0?B('exam-prev','이전'):'')+(i+1<tests.length?B('exam-next','다음','primary'):B('exam-finish','제출하고 채점','primary'))+'</div>'+(i+1===tests.length&&session.answers.filter(a=>a!==undefined).length<tests.length?'<p class="step">답하지 않은 문제도 제출할 수 있어요.</p>':'')+'</article>';updateTimer();
}
function updateTimer(){if(!session||session.done)return;const sec=Math.max(0,Math.ceil((session.end-Date.now())/1000));const e=$('#exam-clock');if(e)e.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');if(sec===0){finish();}}
function finish(){session.done=true;clearInterval(tick);if(screen==='hsk')drawExam();}
function startExam(){session={i:0,answers:[],end:Date.now()+8*60*1000,done:false,transcript:new Set()};clearInterval(tick);tick=setInterval(updateTimer,250);drawExam();}
extra.addEventListener('change',e=>{if(e.target.id==='sentence-pick'){selectedSentence=Number(e.target.value);drawSentence();$('#sentence-pick').focus();}});
extra.addEventListener('submit',e=>{if(e.target.id!=='word-search')return;e.preventDefault();const v=$('#word-query').value.trim();const found=({電腦:'电脑',飯:'饭'})[v]|| (lex[v]?v:Object.keys(lex).find(k=>lex[k].mean===v));if(found){$('#lookup-result').textContent='';showWord(found);}else $('#lookup-result').textContent='아직 이 앱에 등록되지 않은 단어예요. 예문 속 단어를 누르거나 병음 대신 한자·정확한 한국어 뜻으로 찾아보세요.';});
extra.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const {study:a,word,sid,examAnswer}=b.dataset;if(sid!==undefined){openStudy('sent',Number(sid));return;}if(word){showWord(word);return;}if(a==='readSentence'){say(examples[selectedSentence].cn);return;}if(a==='exam-start'||a==='exam-retry'){startExam();return;}if(!session||session.done)return;if(examAnswer!==undefined){session.answers[session.i]=Number(examAnswer);for(const c of extra.querySelectorAll('[data-exam-answer]'))c.setAttribute('aria-pressed',String(c===b));return;}if(a==='exam-sound'){say(examples[tests[session.i].s].cn);return;}if(a==='exam-text'){session.transcript.add(session.i);}else if(a==='exam-next'){session.i=Math.min(session.i+1,tests.length-1);}else if(a==='exam-prev'){session.i=Math.max(0,session.i-1);}else if(a==='exam-finish'){finish();return;}drawExam();});
