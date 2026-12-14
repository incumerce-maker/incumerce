'use strict';
/* Static, synthetic Mandarin clips. No phrase or account is sent to a third-party service. */
(() => {
 const base=new URL('.',document.currentScript.src);
 let ctx, source, sequence=0; const buffers=new Map();
 function report(message){
  if(typeof notice==='function')notice(message);
  const d=document.querySelector('#word-info[open] #word-audio');if(d)d.textContent=message;
 }
 function key(s){return s.trim().replace(/\s+/gu,'').replace(/[，。？！、；：!?.,:;]/gu,'');}
 function get(part){
  if(!buffers.has(part)){const task=fetch(new URL('pron-'+part+'.mp3',base)).then(r=>{if(!r.ok)throw Error('MP3 '+r.status);return r.arrayBuffer();}).then(data=>ctx.decodeAudioData(data)).catch(err=>{buffers.delete(part);throw err;});buffers.set(part,task);}
  return buffers.get(part);
 }
 window.hanmadiPlay=function(content){
  const item=typeof MANDARIN_CLIPS==='undefined'?null:MANDARIN_CLIPS[key(content)];
  if(!item)return false;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){report('기기의 웹 오디오가 지원되지 않아 기기 음성을 사용합니다.');return false;}
  try{ctx=ctx||new AC();}catch{report('기기의 웹 오디오를 열 수 없어 기기 음성을 사용합니다.');return false;}
  const mark=++sequence;
  if(source){try{source.stop();}catch{}source=null;}
  if('speechSynthesis' in window)window.speechSynthesis.cancel();
  report('중국어 발음을 불러오는 중이에요.');
  const wake=ctx.resume();
  const [part,t,d]=item;
  Promise.all([wake,get(part)]).then(([,buffer])=>{
   if(mark!==sequence)return;
   const start=t/1000, duration=d/1000;
   if(ctx.state!=='running'||start+duration>buffer.duration+.02)throw Error('Playback blocked');
   const s=ctx.createBufferSource();source=s;s.buffer=buffer;s.connect(ctx.destination);s.onended=()=>{if(mark===sequence){source=null;report('');}};s.start(0,start,duration);report('중국어 발음을 재생하고 있어요.');
  }).catch(()=>{if(mark===sequence)report('발음을 재생하지 못했어요. 연결 상태나 미디어 음량을 확인한 뒤 버튼을 다시 눌러 주세요.');});
  return true;
 };
})();
