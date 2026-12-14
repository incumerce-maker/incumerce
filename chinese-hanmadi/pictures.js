const icons={
family:'<circle cx="91" cy="54" r="19"/><circle cx="155" cy="49" r="23"/><circle cx="210" cy="60" r="16"/><path d="M59 128V99q32-43 64 0v29m-8 0V96q39-46 78 0v32m-5 0v-30q22-27 48 0v30"/>',
tea:'<path d="M95 86h104v18c0 36-104 36-104 0zM199 91h13c21 0 19 23-8 23h-7M83 132h131M120 72c-25-20 23-23 1-43m29 42c-24-20 24-23 2-43m29 43c-24-20 23-23 2-43"/>',
daily:'<path d="m56 59 49-14 51 19 54-15v69l-54 16-51-19-49 15ZM105 45v70m51-51v70"/><path d="M195 64c-13-12-32-3-32 11 0 13 19 30 19 30s19-17 19-30q0-6-6-11Z"/><circle cx="182" cy="74" r="4"/><path d="m63 111 23-17 16 8 31-12" stroke-dasharray="4 8"/>',
talk:'<path d="M55 44h134a13 13 0 0 1 13 13v23a13 13 0 0 1-13 13H91l-25 16V93H55a13 13 0 0 1-13-13V57a13 13 0 0 1 13-13Z"/><path d="M134 104v10a11 11 0 0 0 11 11h72l24 14v-14h5a11 11 0 0 0 11-11V86a11 11 0 0 0-11-11h-34"/><path d="M68 63h100M68 77h76m86 19h-43m43 12h-30"/>',
work:'<rect x="60" y="53" width="171" height="75" rx="12"/><path d="M119 52v-13a7 7 0 0 1 7-7h37a7 7 0 0 1 7 7v13M60 76l85 20 86-20"/><rect x="131" y="88" width="28" height="20" rx="4"/>',
air:'<path d="M40 121h218M48 119v-27h53v27m91 0V77h52v42m-26-41V56m11-18-35 1-22-21-15 1 12 23-40 4-16-10-10 1 10 20 39 1 28-4 51-9q13-4 0-7z"/><path d="M65 104h7m14 0h7m108-12h9m16 0h9m-34 14h9m16 0h9"/>',
passport:'<rect x="104" y="29" width="88" height="111" rx="9"/><path d="M113 35v96M134 115h38"/><circle cx="153" cy="79" r="21"/><ellipse cx="153" cy="79" rx="10" ry="21"/><path d="M132 79h42"/>',
ticket:'<path d="M40 54h214v18a13 13 0 0 0 0 26v18H40V98a13 13 0 0 0 0-26z"/><path d="M196 54v62" stroke-dasharray="5 6"/><path d="M61 72h58m-58 15h105M61 101h80m72-30h17m-17 14h17m-17 14h17"/>',
bag:'<rect x="87" y="51" width="120" height="75" rx="11"/><path d="M122 50V33h50v17m-58 3v72m66-72v72m-74 3v8m80-8v8"/><rect x="139" y="57" width="34" height="16" rx="4"/>',
quote:'<path d="M100 25h68l24 24v93h-92zM168 25v24h24m-75 23h56m-56 17h56m-56 17h56"/><path d="m143 113 9 8 23-21"/>',
computer:'<rect x="74" y="29" width="144" height="85" rx="8"/><path d="M74 100h144m-87 14-4 17m32-17 5 17m-53 0h70m-32-87-18 22h15l-8 18 26-26h-18l9-14"/>',
meal:'<path d="M66 75h157c-2 30-25 50-52 50h-50c-27 0-52-19-55-50ZM103 132h83M81 74c5-26 27-40 57-41 31 0 62 12 70 41M212 32l-92 33m98-18-90 24"/>'
};
const byWord={'护照':'passport','登机牌':'ticket','行李':'bag','托运':'bag','报价':'quote','合同':'quote','订单':'quote','电脑':'computer','饭':'meal','吃':'meal'};
const groupCaptions={family:'가족에게 건네는 말',tea:'차를 고르고 마시는 자리',daily:'길을 묻고 대화를 잇기',talk:'서로 알아듣는 대화',work:'일 이야기와 거래',air:'공항에서 비행기 타기'};
function picture(key,han,caption,compact=false){
const mapped=byWord[han]||key, paths=icons[mapped];if(!paths)return '';
return '<figure class="scene scene-'+key+(compact?' mini-scene':'')+'"><svg viewBox="0 0 300 160" aria-hidden="true" focusable="false"><rect class="scene-paper" x="0" y="0" width="300" height="160" rx="16"/><circle class="scene-sun" cx="243" cy="43" r="28"/><g class="scene-line" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+paths+'</g></svg><figcaption>'+esc(caption||groupCaptions[key]||'그림으로 뜻 연결')+'</figcaption></figure>';
}
const memoryMap={
'电脑':[['电','전기'],['脑','뇌'],['电脑','컴퓨터']],
'登机牌':[['登机','비행기 타다'],['牌','표·패'],['登机牌','탑승권']],
'登机口':[['登机','비행기 타다'],['口','입구'],['登机口','탑승구']],
'报价':[['报','알리다'],['价','가격'],['报价','견적']],
'行李':null,
'盖碗':[['盖','뚜껑'],['碗','그릇'],['盖碗','개완']],
'喝茶':[['喝','마시다'],['茶','차'],['喝茶','차를 마시다']]
};
function memoryVisual(han){const set=memoryMap[han];return set?'<div class="meaning-map" aria-label="글자와 단어 뜻 연결">'+set.map(([c,m],i)=>(i?'<span class="map-op">'+(i===1?'+':'=')+'</span>':'')+'<div><b lang="zh-CN">'+c+'</b><span>'+m+'</span></div>').join('')+'</div>':'';}
