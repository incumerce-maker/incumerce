'use strict';
const hskMemoryArt = Object.freeze(Object.fromEntries([
 ['爱','두 손으로 하트를 건네는 모습 → 사랑하다','<path d="M100 100c-100-51-30-99 0-56 30-43 100 5 0 56Z" fill="#ffb8a6"/><path d="m30 115 26-12 26 14h34m54-2-26-12-26 14"/>'],
 ['八','동그라미 8개를 위아래 네 개씩 세어 보세요.','<g fill="#f4ba69"><circle cx="45" cy="52" r="12"/><circle cx="81" cy="52" r="12"/><circle cx="117" cy="52" r="12"/><circle cx="153" cy="52" r="12"/><circle cx="45" cy="97" r="12"/><circle cx="81" cy="97" r="12"/><circle cx="117" cy="97" r="12"/><circle cx="153" cy="97" r="12"/></g>'],
 ['爸爸','아이와 손을 잡고 걷는 아빠를 떠올려요.','<circle cx="71" cy="43" r="16" fill="#ffc4a3"/><circle cx="139" cy="73" r="12" fill="#ffc4a3"/><path d="M71 61v46m0-34 47 23m-47-23-25 24m25 8-12 26m12-26 17 26m51-46v27m0-20-21 4m21 16-7 17m7-17 11 17"/>'],
 ['白天','해가 높이 떠 있는 시간 → 낮.','<circle cx="102" cy="55" r="26" fill="#ffd067"/><path d="M102 14v9m0 64v9m-41-41h9m64 0h9M26 126l30-28 28 24 34-20 55 21"/><path d="m72 25 8 8m44 44 8 8m0-60-8 8M79 77l-8 8"/>'],
 ['包子','속을 반죽으로 감싼 뒤 쪄 낸 둥근 빵.','<ellipse cx="100" cy="107" rx="72" ry="19" fill="#d1dfdd"/><path d="M48 101Q41 66 73 55q17-18 27-18 14 2 28 18 29 11 24 46-35 23-104 0Z" fill="#ffdcb5"/><path d="m100 40-14 19m14-19 13 19m-13-19v21"/>'],
 ['杯子','손잡이 달린 컵. 컵 자체를 가리켜요.','<path d="M125 57h19a13 13 0 0 1 0 26h-19M65 47h61v50q0 15-16 15H80q-15 0-15-15Z" fill="#acd9ce"/><ellipse cx="95.5" cy="47" rx="30.5" ry="8" fill="#f9e8d1"/>'],
 ['本','책을 셀 때 一 本 书는 책 한 권이에요.','<path d="M100 47q-19-18-52-10v61q28-7 52 15 24-22 52-15V37q-33-8-52 10Zm0 0v66M58 51q15 0 30 9m-30 5q15 0 30 9m25-14q15-9 29-9m-29 23q15-9 29-9" fill="#ffdfaa"/>'],
 ['茶','찻잔에 차가 담기는 장면과 ‘차’를 연결해요.','<path d="M25 43h53l15 22h27l-8 40H43q-17-22-18-62Zm27 1v-9h25m9 24 39 8m-2 15q10 5 15 16m-7 4h44l-8 18h-24Z" fill="#a7d7bd"/>'],
 ['吃','젓가락으로 한입 집어 입에 넣다 → 먹다.','<path d="M37 87h126q-11 38-61 38-54 0-65-38Z" fill="#fcc398"/><path d="m78 76 76-54M93 79l63-42m-82 30q-13-12 0-22m23 16q-13-12 0-22"/>'],
 ['出租车','지붕에 작은 택시 표지가 있는 차.','<path d="M31 84l14-8 18-27h75l16 26 15 10v18H31Z" fill="#ffcb63"/><path d="M89 49v-9h28v9M64 56h69l11 20H51Z" fill="#f3f4e9"/><circle cx="60" cy="104" r="12" fill="#415b56"/><circle cx="142" cy="104" r="12" fill="#415b56"/>'],
 ['电脑','전기 신호를 처리하는 ‘뇌’라는 기억 단서 → 컴퓨터.','<rect x="41" y="32" width="118" height="73" rx="8" fill="#aed8e8"/><path d="M38 115h124l15 15H23Zm68-74-26 30h18l-2 21 25-32h-18Z" fill="#f8c56f"/>'],
 ['饺子','반달 모양 만두의 주름을 떠올려요.','<path d="M42 95q14-58 51-60 44 0 66 60-55 36-117 0Z" fill="#ffe1a9"/><path d="m60 70 8 8m4-21 8 10m6-18 5 11m12-10 2 10m16-6-3 12m16-2-4 9m15 1-6 8"/>'],
 ['牛奶','하얀 우유가 담긴 병과 컵.','<path d="M54 35h30v22l12 17v48H42V74l12-17Z" fill="#fff"/><path d="M41 89h55m18-9h47l-7 38h-34Z" fill="#aadbc8"/><path d="M54 35h30v-7H54Z" fill="#8cbbdb"/>'],
 ['苹果','한입 베어 물고 싶은 빨간 사과.','<path d="M100 61q-40-31-53 12-6 42 38 48l15-5 15 5q44-6 38-48-13-43-53-12Z" fill="#f49487"/><path d="M101 60q-2-22 10-30m-8 15q13-18 31-12-6 17-31 12Z" fill="#8cd5a3"/>'],
 ['狗','꼬리를 흔드는 강아지.','<path d="M60 79v32m47-16 7 16m30-32v32m4-54 15-17 14 3m-117 36q30-19 82 0l-2 14H66Z" fill="#dfb095"/><circle cx="59" cy="59" r="24" fill="#ffc8a1"/><path d="M39 43 25 48l7 28 13-8m47-18 3 21-15-7"/><circle cx="51" cy="57" r="2"/><circle cx="66" cy="57" r="2"/>'],
 ['猫','뾰족한 귀와 수염이 보이는 고양이.','<path d="m52 71 6-35 32 20h18l32-20 8 35q14 43-48 50-62-7-48-50Z" fill="#ffd79c"/><path d="M42 85h26m-25 11 25-6m64-5h26m-26 5 25 6m-81-16h2m39 0h2m-22 12h5"/>'],
 ['飞机','날개를 펼치고 하늘을 나는 비행기.','<path d="M91 30q9-15 18 0l5 32 53 33v12l-54-17v23l16 14v7l-29-9-29 9v-7l16-14V90l-54 17V95l53-33Z" fill="#b4d9eb"/>'],
 ['火车','기찻길 위를 달리는 기차.','<path d="M31 101V56h88l20 9 27 31v12H31Zm89-37v24h35M42 67h51v21H42Z" fill="#b1dacf"/><path d="M27 121h145m-139 9h128"/><circle cx="56" cy="109" r="8" fill="#526d64"/><circle cx="139" cy="109" r="8" fill="#526d64"/>'],
 ['手机','손에 드는 작은 전화기 → 휴대전화.','<rect x="70" y="25" width="61" height="106" rx="10" fill="#abd5e3"/><path d="M76 45h49v63H76Z" fill="#e8f3ed"/><path d="M96 119h9m-9-83h13"/>'],
 ['书','책장을 펼쳐 읽는 모습.','<path d="M100 50q-19-17-57-12v69q35-8 57 12 22-20 57-12V38q-38-5-57 12Zm0 0v69" fill="#ffd89d"/><path d="M56 56q20 0 31 9m-31 5q20 0 31 9m26-14q13-9 31-9m-31 23q13-9 31-9"/>'],
 ['水','컵에 떨어지는 물방울.','<path d="M100 30q44 48 0 51-44-3 0-51Z" fill="#81cbe5"/><path d="M63 90h74l-11 38H74Z" fill="#b8dfee"/><path d="M71 104q16-7 29 0t29 0"/>'],
 ['椅子','등받이가 있어 앉을 수 있는 의자.','<path d="M69 32h15v55h49v13H69Zm6 66-8 30m57-29 9 28M84 42h50v15H84" fill="#f2b57f"/>'],
 ['桌子','컵을 올려놓은 네모난 탁자.','<path d="M38 79h124v18H38Zm14 19-4 29m101-28 4 28" fill="#edb487"/><path d="M87 51h35l-5 27H92Zm35 4h7a6 6 0 0 1 0 12h-10" fill="#a9dccc"/>'],
 ['下雨','구름에서 빗방울이 떨어져요.','<path d="M42 69a20 20 0 0 1 22-24q10-32 40-20 15 6 18 23 29-13 41 12t-15 23H58Q36 82 42 69Z" fill="#b4d8e7"/><path d="m68 94-7 17m35-17-7 17m35-17-7 17m35-17-7 17"/>'],
 ['睡觉','베개에 머리를 누이고 잠을 자요.','<path d="M38 71h124v45H38Zm0-14v71m124-12v12" fill="#acdcd0"/><rect x="47" y="72" width="36" height="17" rx="6" fill="#f0c99e"/><path d="M109 30q-13 25 19 23-26 22-34 1-7-17 15-24Z" fill="#f5ce6e"/>'],
 ['鸡蛋','껍질을 깨면 노른자가 나오는 달걀.','<path d="M76 31q-31 0-36 51-1 26 36 26 37 0 36-26-5-51-36-51Z" fill="#ffdda9"/><path d="M105 98q-13 9 1 25 32 17 57-2 10-17-7-24-19-18-51 1Z" fill="#fff8d9"/><circle cx="135" cy="108" r="13" fill="#f5bd57"/>'],
 ['米饭','그릇에 담긴 흰 쌀밥.','<path d="M44 73q5-25 23-25 12-22 33-12 19-11 33 12 19 0 23 25Z" fill="#fff7dc"/><path d="M38 74h124q-9 44-62 44T38 74Z" fill="#a7d7c7"/><path d="m73 58 6-2m19-9 7 3m18 9 8-1"/>'],
 ['面包','겉은 노릇하고 속은 부드러운 빵.','<path d="M45 117V72q-15-21 10-32 28-18 69-3 32 8 23 33l-5 10v37Z" fill="#e5a467"/><path d="M57 105V68q-13-13 8-20 25-11 54-1 18 4 18 14l-7 18v26Z" fill="#ffdfac"/>']
].map(([han,caption,art])=>[han,{caption,art}])));
function hskMnemonic(han) {
 const item = Object.hasOwn(hskMemoryArt,han) ? hskMemoryArt[han] : null;
 if(!item) return '';
 return '<figure class="scene hsk-memory-art"><svg viewBox="0 0 200 148" width="100%" style="display:block;max-height:172px" aria-hidden="true" focusable="false"><rect x="0" y="0" width="200" height="148" rx="16" fill="#f4eee1"/><circle cx="167" cy="31" r="16" fill="#f9d78d" opacity=".4"/><g fill="none" stroke="#30504a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+item.art+'</g></svg><figcaption>'+item.caption+'</figcaption></figure>';
}

