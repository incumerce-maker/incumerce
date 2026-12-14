'use strict';
const tripPhrases=[["인사·기본","안녕하세요.","您好。","Nín hǎo.","안녕 인사"],["인사·기본","감사합니다.","谢谢。","Xièxie.","고마워"],["인사·기본","실례합니다.","打扰一下。","Dǎrǎo yíxià.","잠시 물어보기"],["인사·기본","죄송합니다.","对不起。","Duìbuqǐ.","사과 미안"],["인사·기본","중국어를 잘 못해요.","我的中文不太好。","Wǒ de Zhōngwén bú tài hǎo.","중국어 못해"],["인사·기본","천천히 말해 주세요.","请说慢一点儿。","Qǐng shuō màn yìdiǎnr.","천천히 다시 말"],["인사·기본","한 번만 더 말해 주세요.","请再说一遍。","Qǐng zài shuō yí biàn.","다시 반복"],["인사·기본","글로 써 주실 수 있나요?","能写下来吗？","Néng xiě xiàlai ma?","적어줘 종이 메모"],["공항·기차","탑승구가 어디예요?","登机口在哪儿？","Dēngjīkǒu zài nǎr?","게이트 공항"],["공항·기차","짐은 어디서 찾나요?","在哪儿取行李？","Zài nǎr qǔ xíngli?","수하물 공항 가방"],["공항·기차","이 기차는 어디에서 타나요?","这趟火车在哪儿上车？","Zhè tàng huǒchē zài nǎr shàngchē?","기차 열차 승강장"],["공항·기차","이 표를 바꾸고 싶어요.","我想改签这张票。","Wǒ xiǎng gǎiqiān zhè zhāng piào.","표 변경 기차 항공권"],["공항·기차","제 짐이 아직 안 나왔어요.","我的行李还没出来。","Wǒ de xíngli hái méi chūlái.","분실 수하물 가방"],["교통·길찾기","화장실이 어디예요?","洗手间在哪儿？","Xǐshǒujiān zài nǎr?","화장실 변소 厕所 cèsuǒ"],["교통·길찾기","지하철역이 어디예요?","地铁站在哪儿？","Dìtiězhàn zài nǎr?","지하철 역"],["교통·길찾기","이 주소로 가 주세요.","请送我到这个地址。","Qǐng sòng wǒ dào zhège dìzhǐ.","택시 목적지 주소"],["교통·길찾기","여기서 세워 주세요.","请在这儿停车。","Qǐng zài zhèr tíngchē.","택시 하차 내려"],["교통·길찾기","걸어서 얼마나 걸리나요?","走路要多久？","Zǒulù yào duō jiǔ?","걷기 시간 거리"],["교통·길찾기","어디에서 갈아타나요?","在哪儿换乘？","Zài nǎr huànchéng?","환승 지하철 버스"],["식당·카페","메뉴 좀 보여 주세요.","请给我看一下菜单。","Qǐng gěi wǒ kàn yíxià càidān.","메뉴판 식당"],["식당·카페","이걸로 하나 주세요.","请给我来一份这个。","Qǐng gěi wǒ lái yí fèn zhège.","주문 하나"],["식당·카페","맵지 않게 해 주세요.","请不要放辣椒。","Qǐng bú yào fàng làjiāo.","안맵게 고추 불닭"],["식당·카페","땅콩 알레르기가 있어요.","我对花生过敏。","Wǒ duì huāshēng guòmǐn.","알러지 음식 땅콩"],["식당·카페","따뜻한 물 좀 주세요.","请给我一杯温水。","Qǐng gěi wǒ yì bēi wēnshuǐ.","물 물한잔 음료"],["식당·카페","포장해 주세요.","请打包。","Qǐng dǎbāo.","테이크아웃 남은 음식"],["식당·카페","계산해 주세요.","请买单。","Qǐng mǎidān.","계산서 식당 지불"],["식당·카페","차를 마셔 보고 싶어요.","我想尝一尝这款茶。","Wǒ xiǎng cháng yi cháng zhè kuǎn chá.","시음 다도 보이차"],["쇼핑·결제","얼마예요?","多少钱？","Duōshao qián?","값 가격 금액"],["쇼핑·결제","카드로 결제할 수 있나요?","可以刷卡吗？","Kěyǐ shuākǎ ma?","신용 카드 결제 지불"],["쇼핑·결제","현금으로 낼 수 있나요?","可以用现金吗？","Kěyǐ yòng xiànjīn ma?","현금 결제 지불"],["쇼핑·결제","이 QR 코드를 스캔하면 되나요?","扫这个二维码就可以了吗？","Sǎo zhège èrwéimǎ jiù kěyǐ le ma?","qr 위챗 알리페이 결제"],["쇼핑·결제","입어 봐도 되나요?","我可以试穿吗？","Wǒ kěyǐ shìchuān ma?","옷 쇼핑 사이즈"],["쇼핑·결제","조금 더 싸게 해 주실 수 있나요?","可以便宜一点儿吗？","Kěyǐ piányi yìdiǎnr ma?","가격 흥정 할인"],["쇼핑·결제","영수증을 주세요.","请给我收据。","Qǐng gěi wǒ shōujù.","영수증 계산 증빙"],["숙소","예약했어요.","我预订了房间。","Wǒ yùdìng le fángjiān.","호텔 숙박 예약"],["숙소","지금 체크인할 수 있나요?","现在可以办理入住吗？","Xiànzài kěyǐ bànlǐ rùzhù ma?","호텔 체크인 입실"],["숙소","와이파이 비밀번호가 뭐예요?","无线网密码是多少？","Wúxiànwǎng mìmǎ shì duōshao?","wifi 와이파이 인터넷"],["숙소","체크아웃은 몇 시까지예요?","最晚几点退房？","Zuìwǎn jǐ diǎn tuìfáng?","호텔 퇴실"],["숙소","짐을 맡길 수 있나요?","可以寄存行李吗？","Kěyǐ jìcún xíngli ma?","짐보관 호텔 가방"],["도움·응급","도와주세요.","请帮帮我。","Qǐng bāngbang wǒ.","응급 도움"],["도움·응급","몸이 안 좋아요.","我不舒服。","Wǒ bù shūfu.","몸 상태 아픔"],["도움·응급","가까운 약국이 어디예요?","最近的药店在哪儿？","Zuìjìn de yàodiàn zài nǎr?","약국 약"],["도움·응급","가까운 병원이 어디예요?","最近的医院在哪儿？","Zuìjìn de yīyuàn zài nǎr?","병원 진료"],["도움·응급","구급차를 불러 주세요.","请叫救护车。","Qǐng jiào jiùhùchē.","응급 구급차 앰뷸런스"],["도움·응급","경찰에 신고해 주세요.","请帮我报警。","Qǐng bāng wǒ bàojǐng.","경찰 신고 분실 도난"],["도움·응급","여권을 잃어버렸어요.","我的护照丢了。","Wǒ de hùzhào diū le.","여권 분실"]];
const tripGroups=['전체',...new Set(tripPhrases.map(r=>r[0]))];
let tripGroup='전체',tripDir='ko',tripQuery='',tripInput='',tripResult='',tripRun=0;
const tripFold=x=>String(x).normalize('NFKD').replace(/[\p{M}\p{P}\p{Z}\p{S}]/gu,'').toLowerCase();
function tripMatches(){
 const needle=tripFold(tripQuery);
 return tripPhrases.map((r,i)=>[r,i]).filter(([r])=>(tripGroup==='전체'||r[0]===tripGroup)&&(!needle||r.slice(1).some(s=>tripFold(s).includes(needle))));
}
function tripButtons(i){return '<div class="actions"><button type="button" data-trip="show" data-trip-i="'+i+'">크게 보여주기</button><button type="button" data-trip="speak" data-trip-i="'+i+'">중국어 듣기</button><button type="button" data-trip="copy" data-trip-i="'+i+'">결과 복사</button></div>';}
function tripList(){
 const hits=tripMatches(), res=$('#trip-results');
 if(!res)return;
 $('#trip-count').textContent=hits.length+'개 문장';
 res.innerHTML=hits.length?hits.map(([r,i])=>'<li class="example"><p class="step">'+esc(r[0])+'</p>'+(tripDir==='ko'?'<strong>'+esc(r[1])+'</strong><p class="cn" lang="zh-CN">'+esc(r[2])+'</p>':'<strong class="cn" lang="zh-CN">'+esc(r[2])+'</strong><p>'+esc(r[1])+'</p>')+'<p class="py" style="font-size:1rem">'+esc(r[3])+'</p>'+tripButtons(i)+'</li>').join(''):'<li>검색 결과가 없어요. 짧은 단어로 다시 찾아보세요. 예: 공항, 택시, 洗手间</li>';
}
function drawTranslate(){
 const g=tripDir==='ko', src=g?'ko':'zh-CN', dst=g?'zh-CN':'ko';
 const browserApi=typeof window.Translator?.create==='function';
 extra.innerHTML='<article class="card"><p class="step">중국에서 바로 쓰기 · 로그인 필요 없음</p><h2>여행 중국어 번역</h2><div class="actions"><button type="button" data-trip="ko" aria-pressed="'+g+'">한국어 → 중국어</button><button type="button" data-trip="zh" aria-pressed="'+!g+'">중국어 → 한국어</button></div>'+
 '<details id="trip-free"><summary>직접 입력해서 번역</summary><p>지원되는 Chrome에서는 기기 안에서 번역해요. 처음에는 언어팩을 받기 위해 인터넷이 필요할 수 있어요.</p><label for="trip-input">'+(g?'한국어 입력':'중국어 입력')+'</label><textarea id="trip-input" lang="'+src+'" rows="3" maxlength="1000" style="display:block;width:100%;box-sizing:border-box">'+esc(tripInput)+'</textarea><div class="actions"><button type="button" data-trip="translate"'+(!browserApi?' disabled':'')+'>기기에서 번역</button></div><p id="trip-note" aria-live="polite">'+(browserApi?'':'이 브라우저는 기기 번역을 지원하지 않아요. 아래 여행 문장에는 번역기나 연결이 필요하지 않아요.')+'</p><div id="trip-output"></div><details><summary>온라인 번역 사이트</summary><p>클릭해서 사이트를 열 때만 해당 서비스로 연결됩니다. 입력한 내용은 보내지 않으니, 여권·결제 정보 같은 민감한 내용은 빼고 필요한 문장만 직접 붙여넣으세요. 중국 본토에서는 Google 접속이 어려울 수 있어요.</p><a href="https://fanyi.baidu.com/" target="_blank" rel="noopener noreferrer">Baidu 번역 열기</a> · <a href="https://translate.google.com/?sl='+src+'&amp;tl='+dst+'" target="_blank" rel="noopener noreferrer">Google 번역 열기</a></details></details>'+
 '<h3>여행 필수 문장</h3><p>앱이 열려 있으면 인터넷 없이도 찾고 보여줄 수 있어요.</p><label for="trip-search">한글 · 한자 · 병음으로 찾기</label><input type="search" maxlength="50" id="trip-search" style="display:block;width:100%;box-sizing:border-box" value="'+esc(tripQuery)+'" placeholder="예: 화장실, 厕所, xishoujian"><label for="trip-category">상황 선택</label><select id="trip-category">'+tripGroups.map(x=>'<option'+(x===tripGroup?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select><p id="trip-count" class="step" aria-live="polite"></p><p id="trip-feedback" role="status"></p><ul id="trip-results" style="list-style:none;padding:0;display:grid;gap:.9rem"></ul></article>';
 tripList();if(tripResult){$('#trip-free').open=true;tripShowResult();}
}
function tripShowResult(){
 const el=$('#trip-output');if(!el)return;
 el.innerHTML=tripResult?'<div class="example"><p class="step">기기 번역 · 중요한 내용은 뜻을 다시 확인하세요</p><p class="cn" lang="'+(tripDir==='ko'?'zh-CN':'ko')+'">'+esc(tripResult)+'</p>'+tripButtons(-1)+'</div>':'';
 if(tripDir==='zh')el.querySelector('[data-trip="speak"]')?.remove();
}
function tripLarge(result,lang){
 const box=document.createElement('dialog');
 box.setAttribute('aria-label','여행 문장 크게 보기');
 box.style.cssText='width:min(90vw,700px);max-height:87dvh;overflow:auto;text-align:center;border:0;border-radius:18px;padding:1.25rem;';
 box.innerHTML='<p class="step">'+(lang==='ko'?'한국어':'简体中文')+'</p><p style="font-size:clamp(2rem,8vw,5rem);line-height:1.3;overflow-wrap:anywhere;color:#172f26" lang="'+lang+'">'+esc(result)+'</p><form method="dialog"><button type="submit">닫기</button></form>';
 document.body.appendChild(box);
 if(typeof box.showModal==='function'){box.addEventListener('close',()=>box.remove(),{once:true});box.showModal();}
 else{box.setAttribute('open','');box.querySelector('button').onclick=()=>box.remove();}
}
async function tripCopy(value){
 const status=$('#trip-feedback');
 try{
  if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);}
  else{const a=document.createElement('textarea');a.value=value;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:-9999px';document.body.appendChild(a);a.select();try{if(!document.execCommand('copy'))throw new Error('copy unavailable');}finally{a.remove();}}
  if(status)status.textContent='문장을 복사했어요.';
 }catch{if(status)status.textContent='자동 복사가 안 돼요. 큰 글씨 화면에서 문장을 길게 눌러 복사해 주세요.';}
}
async function tripTranslate(){
 const t=window.Translator, txt=tripInput.trim(), note=$('#trip-note');
 if(!txt){note.textContent='번역할 문장을 입력해 주세요.';return;}
 if(!t?.create){note.textContent='기기 번역을 지원하지 않아요. 여행 문장 검색을 이용해 주세요.';return;}
 const num=++tripRun, dir=tripDir;
 const live=()=>screen==='translate'&&num===tripRun&&dir===tripDir;
 const sayNote=s=>{if(live()&&$('#trip-note'))$('#trip-note').textContent=s;};
 let model=null;
 tripResult='';tripShowResult();sayNote('기기에서 번역을 준비하고 있어요.');
 try{
   const cfg={sourceLanguage:dir==='ko'?'ko':'zh',targetLanguage:dir==='ko'?'zh':'ko'};
   const available=await t.availability(cfg);
   if(!live())return;
   if(available==='unavailable'){sayNote('이 기기에서 이 언어쌍을 번역할 수 없어요. 여행 문장 검색을 이용해 주세요.');return;}
   model=await t.create({...cfg,monitor(m){m.addEventListener('downloadprogress',e=>sayNote('번역 언어팩 받는 중 · '+Math.min(100,Math.round(e.loaded*100))+'%'));}});
   if(!live())return;
   const answer=await model.translate(txt);
   if(live()){tripResult=answer;tripShowResult();sayNote('기기 번역을 완료했어요.');}
 }catch(e){sayNote(e?.name==='NotAllowedError'?'언어팩을 시작하지 못했어요. 인터넷에 연결한 후 번역 버튼을 다시 눌러 보세요.':'기기 번역을 완료하지 못했어요. 짧은 문장으로 다시 시도하거나 여행 문장을 찾아보세요.');}
 finally{model?.destroy?.();}
}
extra.addEventListener('input',e=>{
 if(screen!=='translate')return;
 if(e.target.id==='trip-search'){tripQuery=e.target.value;tripList();}
 if(e.target.id==='trip-input'){tripInput=e.target.value;tripRun++;tripResult='';tripShowResult();$('#trip-note').textContent='';}
});
extra.addEventListener('change',e=>{if(screen==='translate'&&e.target.id==='trip-category'){tripGroup=e.target.value;tripList();}});
extra.addEventListener('click',e=>{
 if(screen!=='translate')return;
 const b=e.target.closest('button[data-trip]'), act=b?.dataset.trip;
 if(!act)return;
 if(act==='ko'||act==='zh'){if(tripDir!==act){tripDir=act;tripInput='';tripResult='';tripRun++;drawTranslate();}return;}
 if(act==='translate'){tripTranslate();return;}
 const i=Number(b.dataset.tripI), p=tripPhrases[i], txt=i===-1?tripResult:tripDir==='ko'?p?.[2]:p?.[1];
 if(!txt)return;
 if(act==='copy')tripCopy(txt);
 if(act==='show')tripLarge(txt,tripDir==='ko'?'zh-CN':'ko');
 if(act==='speak')say(p?.[2]??txt);
});

