'use strict';
(()=>{
const hosted=location.hostname.endsWith('.chatgpt.site'), remote='https://hanja-hanmaree.loyalbeetle64.chatgpt.site/';
if(hosted)document.documentElement.classList.add('han-loading');
const keys={words:'hanmadi-progress-v1',hsk:'hanmadi-hsk3-l1-v1',lesson:'hanmadi-workbook-lesson5-v1'}, params={credentials:'same-origin',cache:'no-store'};
let identity=null, records=new Map(), pending=new Map(), timer=null, active=false, loading=false;
const read=(key,fallback={})=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}};
const write=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val));return true;}catch{return false;}};
const rowkey=(bucket,id)=>bucket+':'+id;
function rowsFor(bucket,val){
 const obj=bucket==='words'?val:bucket==='hsk'?val.words:val.marks;
 const rows=Object.entries(obj||{}).filter(([k,v])=>{
  if(bucket==='lesson')return /^(?:[0-9]|1[0-9]|2[01])$/.test(k)&&(v==='again'||v==='pass');
  const l=bucket==='words'?'level':'l';return /^[\p{Script=Han}]{1,22}$/u.test(k)&&v&&Number.isInteger(v[l])&&Number.isFinite(v.due);
 }).map(([k,v])=>[bucket,k,v]);
 if(bucket==='hsk'&&Number.isInteger(val.i))rows.push([bucket,'@pos',val.i]);
 if(bucket==='lesson'&&Number.isInteger(val.pos))rows.push([bucket,'@pos',val.pos]);
 return rows;
}
function scoped(k){return 'hanmadi-account-v1:'+identity+':'+k;}
function stamp(msg=''){const s=document.querySelector('#account-state');if(s)s.textContent=msg;}
function paint(){
 const el=document.querySelector('#account-panel');if(!el)return;
 if(!hosted){el.innerHTML='<span>이 기기에 학습 기록 저장</span> <a href="'+remote+'" target="_blank" rel="noopener">로그인 가능한 앱 열기</a>';return;}
 if(!identity){el.innerHTML='<a class="account-link" href="/signin-with-chatgpt?return_to=%2F" target="_top">로그인해서 기록 이어 보기</a><span id="account-state" role="status">로그인하지 않아도 공부할 수 있어요.</span>';return;}
 const hasGuest=Object.values(keys).some(k=>Object.keys(read(k)).length>0);
 el.innerHTML='<span id="account-state" role="status">로그인됨 · 학습 기록 동기화</span><div class="actions">'+(hasGuest?'<button id="import-guest" type="button">이 기기의 기존 학습 기록 가져오기</button>':'')+'<a id="sign-out" href="/signout-with-chatgpt?return_to=%2F" target="_top">로그아웃</a></div>';
 document.querySelector('#import-guest')?.addEventListener('click',async e=>{
  if(!window.confirm('이 브라우저에서 로그인 없이 연습했던 기록을 현재 계정으로 가져옵니다. 계정에 이미 있는 단어 기록은 그대로 둡니다.'))return;
  e.currentTarget.disabled=true;
  try{if(await post(Object.entries(keys).flatMap(([b,k])=>rowsFor(b,read(k))),true)){await load();stamp('기존 학습 기록을 가져왔어요.');}else {stamp('가져오지 못했어요. 연결을 확인해 주세요.');e.currentTarget.disabled=false;}}catch{stamp('가져오지 못했어요. 연결을 확인해 주세요.');}
 });
}
function saveQueue(){if(identity)write(scoped('pending'),[...pending.values()]);}
async function post(rows,importGuest=false){
 if(!rows.length)return true;
 try{const r=await fetch('/api/progress',{...params,method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({rows,importGuest})});return r.ok;}catch{return false;}
}
async function flush(){
 clearTimeout(timer);timer=null;
 if(!identity||!pending.size||active)return;
 const snapshot=[...pending];active=true;
 const ok=await post(snapshot.map(x=>x[1])); active=false;
 if(ok){for(const [k,v] of snapshot){if(pending.get(k)===v)pending.delete(k);}saveQueue();stamp('계정에 저장했어요.');if(pending.size)timer=setTimeout(flush,250);}
 else stamp('연결이 끊겼어요. 이 기기에 우선 저장했으며 다시 연결되면 동기화해요.');
}
window.hanmadiStore=(bucket,val)=>{
 if(!identity)return write(keys[bucket],val);
 const ok=write(scoped(bucket),val);
 for(const row of rowsFor(bucket,val)){
  const id=rowkey(row[0],row[1]), value=JSON.stringify(row[2]);if(records.get(id)===value)continue;
  records.set(id,value);pending.set(id,row);
 }
 saveQueue();if(pending.size){clearTimeout(timer);timer=setTimeout(flush,650);}return ok;
};
function restore(rows){
 const vals={words:{},hsk:{i:0,words:{}},lesson:{pos:0,marks:{}}};
 for(const [bucket,id,v] of rows){
  if(bucket==='words'){vals.words[id]=v;}
  else if(bucket==='hsk'){if(id==='@pos')vals.hsk.i=v;else vals.hsk.words[id]=v;}
  else if(bucket==='lesson'){if(id==='@pos')vals.lesson.pos=v;else vals.lesson.marks[id]=v;}
 }
 Object.entries(vals).forEach(([k,v])=>write(scoped(k),v));
 if(typeof progress!=='undefined')progress=vals.words;
 if(typeof hm!=='undefined'){hm=vals.hsk;hi=hm.i;hh=false;hq=null;}
 if(typeof wSaved!=='undefined'){wSaved=vals.lesson;wAt=wSaved.pos;wReveal=false;wDone=false;wFilter=false;}
 if(typeof screen!=='undefined'){
  if(screen==='vocab')drawHskWords();else if(screen==='workbook')drawWorkbook();else if(screen==='learn'||screen==='review')begin(screen);
 }
}
async function load(){
 if(loading)return;
 loading=true;
 try{
  const r=await fetch('/api/progress',{...params,signal:AbortSignal.timeout?AbortSignal.timeout(5500):undefined});
  if(r.status===401){identity=null;paint();return;}
  if(!r.ok)throw Error('service');
  const t=await r.json();if(t.signedIn!==true||typeof t.subject!=='string'||!Array.isArray(t.rows))throw Error('response');
  identity=t.subject;const p=read(scoped('pending'),[]);pending=new Map(Array.isArray(p)?p.map(x=>[rowkey(x[0],x[1]),x]):[]);
  const all=new Map(t.rows.map(x=>[rowkey(x[0],x[1]),x]));for(const [k,x] of pending)all.set(k,x);
  records=new Map([...all].map(([k,x])=>[k,JSON.stringify(x[2])]));restore([...all.values()]);paint();void flush();
 }catch{paint();stamp('계정 연결을 확인할 수 없어요. 이 기기에만 저장합니다.');}
 finally{loading=false;document.documentElement.classList.remove('han-loading');}
}
window.addEventListener('online',()=>identity?flush():hosted&&load());
window.addEventListener('pagehide',()=>{if(identity&&pending.size)fetch('/api/progress',{...params,keepalive:true,method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({rows:[...pending.values()]})}).catch(()=>{});});
document.addEventListener('DOMContentLoaded',()=>{paint();if(hosted)void load();});
})();
if('serviceWorker' in navigator&&!['localhost','127.0.0.1'].includes(location.hostname))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}),{once:true});
