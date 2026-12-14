'use strict';
const KEY='hanmadi-progress-v1', DAY=86400000, intervals=[1,3,7,14,30];
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let progress={}, storageOK=true;
try {progress=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; if(typeof progress!=='object'||Array.isArray(progress)) progress={};} catch {storageOK=false;}
const make=(w,i)=>({i,group:w[0],han:w[1],py:w[2],pron:w[3],meaning:w[4],parts:w[5],example:w[6],epy:w[7],translation:w[8],tip:w[9]});
const deck=words.map(make);
let mode='learn', group='family', pos=0, reviewIds=null, phase='lesson', solved=null, spokenStatus='';
const due=()=>deck.filter(w=>progress[w.han]&&progress[w.han].due<=Date.now());
function save(){try{localStorage.setItem(KEY,JSON.stringify(progress));}catch{storageOK=false;}}
function grade(w,correct){const prev=progress[w.han]?.level||0;const level=correct?Math.min(prev+1,intervals.length):0;const wait=correct?intervals[level-1]*DAY:0;progress[w.han]={level,due:Date.now()+wait};save();return correct?intervals[level-1]:0;}
function list(){return mode==='learn'?deck.filter(w=>w.group===group):(reviewIds||[]).map(i=>deck[i]);}
function quizOptions(w){const same=deck.filter(x=>x.group===w.group&&x.i!==w.i);const a=[w,same[(w.i+2)%same.length],same[(w.i+5)%same.length]];const n=w.i%3;return a.slice(n).concat(a.slice(0,n));}
function say(content){if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){notice('이 브라우저에서는 음성 재생이 지원되지 않아요. 병음의 성조를 참고해 주세요.');return;}
const synth=window.speechSynthesis, voices=synth.getVoices(), voice=voices.find(v=>/^zh[-_]CN/i.test(v.lang))||voices.find(v=>/^cmn/i.test(v.lang));if(voices.length&&!voice){notice('기기에서 중국어(중국) 음성을 찾지 못했어요. 기기 음성 설정에서 추가할 수 있어요.');return;}
synth.cancel();const u=new SpeechSynthesisUtterance(content);u.lang='zh-CN';u.rate=.78;if(voice)u.voice=voice;u.onstart=()=>notice('중국어 음성을 재생하고 있어요.');u.onend=()=>notice('');u.onerror=e=>{if(e.error!=='canceled'&&e.error!=='interrupted')notice('중국어 음성을 재생하지 못했어요. 음성 설정을 확인하거나 병음을 참고해 주세요.');};synth.speak(u);}
function notice(t){spokenStatus=t;$('#status').textContent=t;}
function begin(m){mode=m;pos=0;phase=m==='review'?'quiz':'lesson';solved=null;reviewIds=m==='review'?due().map(w=>w.i):null;render();}
function render(focus=false){const todo=due().length,seen=deck.filter(w=>progress[w.han]).length;$('#summary').textContent='전체 '+deck.length+'개 · 연습 '+seen+'개 · 복습 '+todo+'개'+(storageOK?' · 이 브라우저에 기록 저장':' · 기록을 저장할 수 없는 브라우저');
$('#badge').textContent=todo?todo:'';$('#tab-learn').setAttribute('aria-pressed',String(mode==='learn'));$('#tab-review').setAttribute('aria-pressed',String(mode==='review'));notice('');
const topics=mode==='learn'?'<div class="topics">'+groups.map(g=>'<button type="button" class="topic" data-group="'+g.key+'" aria-pressed="'+(group===g.key)+'"><b lang="zh-CN">'+g.icon+'</b><span>'+g.name+'</span><small>'+g.desc+'</small></button>').join('')+'</div>':'';
const items=list(),w=items[pos];if(!w){$('#panel').innerHTML=topics+'<div class="card"><h2 tabindex="-1" id="card-title">'+(reviewIds?.length?'이번 복습을 끝냈어요':'지금 복습할 단어가 없어요')+'</h2><p>'+(todo?'다시 볼 단어만 골라서 한 번 더 연습할 수 있어요.':'단어를 배우고 문제를 풀면 다음 복습 날짜가 정해져요.')+'</p><div class="actions">'+(todo?'<button data-act="review" class="primary">남은 단어 복습하기</button>':'')+'<button data-act="learn">단어 배우러 가기</button></div></div>';if(focus)$('#card-title').focus();return;}
const sound='<button type="button" data-act="speak">단어 듣기</button>';
const label=(mode==='learn'?'배우기':'복습')+' '+(pos+1)+' / '+items.length;
let sub='';
if(phase==='lesson')sub=picture(w.group,w.han,sceneForWord[w.han])+memoryVisual(w.han)+'<h3 class="meaning">'+esc(w.meaning)+'</h3><div class="explain"><strong>뜻을 풀어 보면</strong><p>'+esc(w.parts)+'</p></div><div class="example"><strong>이럴 때 써요</strong><p class="cn" lang="zh-CN">'+esc(w.example)+'</p><span>'+esc(w.epy)+'</span><p>'+esc(w.translation)+'</p><p>'+esc(w.tip)+'</p><button data-act="sentence">문장 듣기</button> <button data-act="breakdown">문장 속 단어 풀이</button></div><div class="actions"><button class="primary" data-act="quiz">뜻을 떠올려 보기</button><button data-act="next">'+(pos+1===items.length?'처음 단어':'다음 단어')+'</button></div>';
else if(!solved)sub='<p><strong>이 말은 어떤 뜻일까요?</strong> 먼저 소리 내어 읽어 보세요.</p><div class="choices">'+quizOptions(w).map(x=>'<button type="button" data-answer="'+x.i+'">'+esc(x.meaning)+'</button>').join('')+'</div><div class="actions"><button data-act="reveal">아직 잘 모르겠어요</button></div>';
else sub='<div class="feedback '+(solved.ok?'ok':'wrong')+'"><p><strong>'+(solved.ok?'맞았어요!':'다시 떠올려 봐요')+' '+esc(w.han)+' = '+esc(w.meaning)+'</strong></p><p>'+esc(w.parts)+'</p><p>'+(solved.ok?solved.days+'일 뒤 다시 만나요.':'복습함에 넣었어요.')+'</p></div><div class="example"><p class="cn" lang="zh-CN">'+esc(w.example)+'</p><span>'+esc(w.epy)+'</span><p>'+esc(w.translation)+'</p><button data-act="sentence">문장 듣기</button> <button data-act="breakdown">문장 속 단어 풀이</button></div><div class="actions"><button class="primary" data-act="next">'+(mode==='review'&&pos+1===items.length?'복습 마치기':'다음 단어')+'</button></div>';
$('#panel').innerHTML=topics+'<article class="card"><div class="row"><p class="step">'+label+'</p>'+sound+'</div><h2 id="card-title" tabindex="-1" class="han" lang="zh-CN">'+esc(w.han)+'</h2><p class="py">'+esc(w.py)+'</p><p class="pron">한글 발음 참고 · '+esc(w.pron)+'</p>'+sub+'</article>';if(focus)$('#card-title').focus({preventScroll:true});}
$('#tab-learn').onclick=()=>begin('learn');$('#tab-review').onclick=()=>begin('review');
$('#panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const {group:g,act,answer}=b.dataset;const all=list(),w=all[pos];if(g){group=g;pos=0;phase='lesson';solved=null;render();return;}if(act==='learn'||act==='review'){begin(act);return;}if(!w)return;if(act==='breakdown'){openStudy('sent',exampleForWord[w.i]);return;}if(act==='speak'||act==='sentence'){say(act==='speak'?w.han:w.example);return;}if(act==='quiz'){phase='quiz';solved=null;}else if(act==='next'){pos=mode==='learn'?(pos+1)%all.length:pos+1;solved=null;phase=mode==='learn'?'lesson':'quiz';}else if(answer!==undefined||act==='reveal'){const ok=Number(answer)===w.i;solved={ok,days:grade(w,ok)};}else return;render(true);});
render();
