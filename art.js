'use strict';
/* Icons, page illustrations and the journey picture. */
const ICON=(()=>{ const D={
  home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z', stack:'M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5', mic:'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3', game:'M7 8h10a5 5 0 0 1 4.6 7l-.8 2a2.6 2.6 0 0 1-4.4.6L14.500 15h-5l-1.900 2.600A2.600 2.600 0 0 1 3.200 17l-.8-2A5 5 0 0 1 7 8zM8 10.200v3M6.500 11.700h3M16 11.700h.1',
  cal:'M4 6h16v14H4zM4 10h16M8 3.500v4M16 3.500v4M8 14h3', fix:'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM13.500 7l3.500 3.500', book:'M12 6.500C10 5 7 4.500 3.500 5v13c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500v13', chart:'M4 20h16M7 16v-4M12 16V6M17 16V9.500', more:'M4 7h16M4 12h16M4 17h16',
  vol:'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', slow:'M12 20a8 8 0 1 0-8-8M12 8v4l3 2M3 16.500l1-4.500 4 2', quote:'M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5', check:'M5 12.500l4.500 4.500L19 7.500', lock:'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', save:'M4 7h6l2 2.500h8V19H4zM12 11.500v5M9.800 14.500l2.200 2.200 2.200-2.200', undo:'M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3', x:'M6 6l12 12M18 6L6 18', play:'M8 5l11 7-11 7z', next:'M5 12h14M13 6l6 6-6 6', again:'M19 8a8 8 0 1 0 1 6M20 4v4.500h-4.500', flip:'M4 8h12l-3-3M20 16H8l3 3', set:'M4 7h9M17 7h3M4 17h3M11 17h9M13 5h4v4h-4zM7 15h4v4H7z', help:'M9 9a3 3 0 1 1 4.200 2.800c-.8.4-1.200 1-1.200 2M12 17.500h.1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'};
  return n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${D[n]||''}"/></svg>`; })();

const Art=(()=>{
  let defs='', uid=0;
  const lin=(x2,y2,c)=>{ const id='a'+(++uid); defs+=`<linearGradient id="${id}" x2="${x2}" y2="${y2}">${c.map((x,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${x}"/>`).join('')}</linearGradient>`; return `url(#${id})`; };
  const g=(...c)=>lin(0,1,c), h=(...c)=>lin(1,0,c);
  const glow=(x,y,q,f,o)=>{ const id='a'+(++uid); defs+=`<radialGradient id="${id}"><stop stop-color="${f}" stop-opacity="${o}"/><stop offset="1" stop-color="${f}" stop-opacity="0"/></radialGradient>`; return c(x,y,q,`url(#${id})`); };
  const o_=o=>o<1?` opacity="${o}"`:'';
  const r=(x,y,w,t,f,q=0,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${t}" rx="${q}" fill="${f}"${o_(o)}/>`, c=(x,y,q,f,o=1)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"${o_(o)}/>`, e=(x,y,a,b,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${o_(o)}/>`, p=(d,f,o=1)=>`<path d="${d}" fill="${f}"${o_(o)}/>`, l=(d,s,w=4,o=1)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o_(o)}/>`;
  const at=(x,y,k,s,a=0)=>`<g transform="translate(${x} ${y})${a?` rotate(${a})`:''} scale(${k})">${s}</g>`;
  const T=(x,y,t,s,f,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-family="'Baloo Da 2','Segoe UI',sans-serif" font-weight="800" font-size="${s}" fill="${f}">${t}</text>`;
  const svg=(vb,f,cls='art',par='xMidYMid meet')=>{ defs=''; const s=f(); return `<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="${par}" aria-hidden="true"><defs>${defs}</defs>${s}</svg>`; };
  const cloud=(x,y,k=1,f=['#fff','#d6ecf8'],o=1)=>at(x,y,k,`<g opacity="${o}">${p('M-58 10a19 19 0 0 1 8-37 28 28 0 0 1 50-14 24 24 0 0 1 40 14 19 19 0 0 1 14 37z',g(...f))}</g>`);
  const tree=(x,y,k=1)=>at(x,y,k,e(12,2,46,8,'#0b3b2c',.22)+p('M-6 2q4-30 0-52h13q-4 24 2 52z',h('#a8713f','#6d4426'))+p('M0-122c26-2 40 18 36 36 18 8 14 42-12 42h-50c-26 0-30-34-10-42-4-20 12-36 36-36z',g('#7ad986','#1f8a55'))+p('M36-86c18 8 14 42-12 42h-34c30-2 42-20 46-42z','#0d5a3c',.35)+e(-14,-98,13,9,'#fff',.25));
  const pine=(x,y,k=1)=>at(x,y,k,e(8,2,30,6,'#0b3b2c',.2)+r(-4,-14,8,16,'#6d4426')+p('M0-108l20 36h-9l17 30H15l18 32h-66l18-32h-13l17-30h-9z',g('#3fa67c','#176350'))+p('M0-108l20 36h-9l17 30H15l18 32H0z','#083f36',.28));
  const peak=(x,y,w,b,a,z)=>p(`M${x-w} ${b}L${x-w*.35} ${y+(b-y)*.42}L${x} ${y}L${x+w*.42} ${y+(b-y)*.4}L${x+w} ${b}z`,g(a,z))+p(`M${x} ${y}L${x+w*.42} ${y+(b-y)*.4}L${x+w} ${b}H${x+w*.12}l-${w*.1}-${(b-y)*.4} ${w*.06}-${(b-y)*.24}z`,'#123a63',.2)+p(`M${x} ${y}l-${w*.24} ${(b-y)*.29} ${w*.12}-${(b-y)*.04} ${w*.09} ${(b-y)*.1} ${w*.1}-${(b-y)*.09} ${w*.1} ${(b-y)*.07} ${w*.11}-${(b-y)*.03}z`,'#fff');
  const card=(x,y,w,t,a,top,s='')=>at(x,y,1,r(5,8,w,t,'#0a2c36',14,.22)+r(0,0,w,t,g('#fff','#f0f5f6'),14)+(top?`<path d="M0 14a14 14 0 0 1 14-14h${w-28}a14 14 0 0 1 14 14v${t*.5}h-${w}z" fill="${top}"/>`:'')+s,a);
  const pencil=(x,y,a,k=1,f=['#ff8a66','#e8431f'])=>at(x,y,k,r(-11,-120,22,108,h(...f),2)+r(-3,-120,7,108,'#fff',0,.3)+p('M-11-12h22L0 16z','#f6d3a6')+p('M-4 6h8L0 16z','#12313a')+r(-11,-132,22,14,'#cfd9dc')+r(-11,-148,22,18,'#ff9bb5',6),a);

  /* the time of day decides the light on the whole page */
  const now=()=>{ const n=new Date().getHours(); return n<5||n>=19?'night':n<11?'dawn':n<16?'noon':'dusk'; };
  const SKY={dawn:['#8fd6f2','#cdeef2','#ffe3b8','#ffc79a'],noon:['#4fb9ee','#a5e0f8','#e6f8fb'],dusk:['#40347f','#8a4a90','#f0766c','#ffc98a'],night:['#0c1748','#22357f','#5b55a6']};
  const stars=(w,t,n)=>Array.from({length:n},(_,i)=>c((i*197+31)%w,(i*83+17)%t,i%4?1.8:3,'#fff',i%3?.6:1)).join('');
  const orb=(t,x,y,q)=>t==='night'?glow(x,y,q*3,'#fff3c0',.5)+c(x,y,q,g('#fffbe0','#ffe08a'))+c(x-q*.3,y-q*.2,q*.17,'#f0cb6c',.6)+c(x+q*.3,y+q*.34,q*.13,'#f0cb6c',.6):glow(x,y,q*3.4,t==='dusk'?'#ffe0a0':'#fff6cf',.8)+c(x,y,q,g('#fff3b0',t==='dusk'?'#ffa04a':'#ffd95a'));
  const TINT={dawn:['#ffb36b',.08],noon:['#fff',0],dusk:['#7a2468',.24],night:['#101d5e',.52]};

  const mix=(a,o)=>{ const n=parseInt(a.slice(1),16); return `rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.round(255-(255-v)*o)).join(',')})`; };
  const walker=(x,y,fl)=>`<g transform="translate(${x} ${y})">${e(4,2,34,8,'#0b2c36',.3)}<g class="walk">`
    +l('M-6-34L-14-4M6-34L14-6','#173f63',13)+l('M-16-3h-6M12-5h9','#5a2f1a',9)
    +r(-34,-84,22,44,h('#ffb13d','#e07f1a'),9)+r(-31,-64,14,16,'#c96a10',4)+p('M-16-86q16-9 32 0l4 54q-20 9-40 0z',h('#ff6d9d','#c21f67'))+l('M-12-84l2 46','#ffb13d',5)
    +l('M12-76L34-92','#a8693f',10)+l('M-6-76l12 22','#c21f67',11)+l('M34-88V-150','#6d4426',4)+p('M36-150q18 8 34 0v26q-16 8-34 0z',h('#ffe27a','#ffb52e'))+`<g transform="translate(53 -131)">${T(0,0,fl,17,'#5a3112')}</g>`
    +c(2,-104,19,g('#c07f51','#a8693f'))+p('M-20-106a21 21 0 0 1 42-6q-4 4-10 3-8 0-14-5-4 9-10 8l-2 8q-6-2-6-8z','#1d1410')+p('M-22-114a23 19 0 0 1 47-2z',h('#1aa0a5','#0b7f86'))+p('M22-117q14 0 16 5-10 2-18-1z','#0b7f86')+c(12,-102,2.4,'#1d1410')+l('M7-94q5 4 10 0','#5a2a14',2.500)+'</g></g>';

  /* this week's journey */
  function road(done,total,from){
    const t=now(), n=total+1, small=innerWidth<700, X=i=>80+i*(1030/(n-1)), Y=i=>446+Math.sin(i*1.35)*26, k=Math.min(done,total), hx=X(k), hy=Y(k), dark=t==='night'||t==='dusk';
    let d=`M-40 ${Y(0)+16}L${X(0)} ${Y(0)}`; for(let i=1;i<n;i++){ const a=(X(i-1)+X(i))/2; d+=`C${a} ${Y(i-1)} ${a} ${Y(i)} ${X(i)} ${Y(i)}`; }
    const vx=small?Math.max(0,Math.min(790,hx-175)):0;
    return svg(small?`${vx} 60 410 500`:'0 0 1200 560',()=>{
      let s=r(0,-600,1200,601,SKY[t][0])+r(0,0,1200,430,g(...SKY[t]));
      if(dark) s+=stars(1200,220,t==='night'?64:26);
      s+=orb(t,small?vx+330:940,small?250:120,small?32:46)
        +(t==='night'?'':cloud(190,110,1.15,dark?['#ffb7a0','#c9699a']:undefined,.95)+cloud(1090,190,.9,dark?['#ffb7a0','#c9699a']:undefined,.85)+cloud(300,250,.8,dark?['#ffb7a0','#c9699a']:undefined,.7));
      s+='<g transform="translate(0 117.6) scale(1 .72)">'+peak(1010,186,250,420,'#b9d7e6','#8db9c9')+peak(560,214,240,420,'#b9d7e6','#8db9c9')+peak(210,222,260,420,'#a6cbdf','#77a9ba')+peak(790,176,250,420,'#96bfd8','#5f98ab')+'</g>';
      s+=p('M0 380q170-54 380-18t420-22 400 8v220H0z',g('#b4e389','#6cc06c'))+[402,430,452,690,716,1010].map((x,i)=>pine(x,372+i%3*4,.42+i%2*.1)).join('');
      s+=at(660,378,.8,r(-30,-34,56,36,g('#fff4dc','#ecd3a4'))+p('M-38-32l36-30 36 30z',h('#f2705a','#b83426'))+r(-8,-18,14,20,'#8a5a34'))+at(905,372,.7,r(-30,-34,56,36,g('#fff4dc','#ecd3a4'))+p('M-38-32l36-30 36 30z',h('#1fa3a8','#0b6f76'))+r(-8,-18,14,20,'#8a5a34'));
      s+=p('M0 412q240-50 560-12t640-24v190H0z',g('#86d277','#2f9d5e'));
      s+=l(d,'#1d5b3a',50,.25).replace('<path','<path transform="translate(0 7)"')+l(d,'#cfa262',44)+l(d,'#f3d9a2',36)+`<path d="${d}" fill="none" stroke="#fff8e2" stroke-width="4" stroke-dasharray="16 18" stroke-linecap="round"/>`;
      const cx=X(n-1), cy=Y(n-1)-4;
      s+=at(cx,cy,1,e(6,6,82,12,'#0b3b2c',.28)+r(-58,-78,116,82,g('#c4b9db','#857aa8'))+[-58,-32,-6,20,44].map(x=>r(x,-90,14,14,'#c4b9db',2)).join('')+r(-78,-116,38,120,h('#d5cbe8','#8a7fae'))+r(40,-116,38,120,h('#d5cbe8','#8a7fae'))+p('M-86-114l27-44 27 44zM32-114l27-44 27 44z',h('#ff8166','#c23a27'))+l('M-59-158v-22M59-158v-22','#5a3f52',3)+p('M-59-180l26 7-26 8zM59-180l26 7-26 8z','#ffd23f')+p('M-19 4v-38a19 19 0 0 1 38 0V4z','#4a2f38'));
      s+=tree(340,558,.6)+tree(856,558,.62)+tree(684,562,.78);
      s+=[[160,520],[330,536],[520,520],[860,532],[980,526],[430,548]].map((a,i)=>c(a[0],a[1],5,['#fff','#ffd84d','#ff9bb5'][i%3])+c(a[0],a[1],2,'#e8871f')).join('');
      if(TINT[t][1]) s+=r(0,190,1200,371,g('#fff',mix(...TINT[t]),mix(...TINT[t]),mix(...TINT[t]))).replace('<rect','<rect style="mix-blend-mode:multiply"');
      if(dark) s+=[[660,360],[905,357]].map(a=>glow(a[0]+4,a[1]-6,34,'#ffd45f',.7)+r(a[0]-15,a[1]-6,9,9,'#ffe38a',2)).join('')+[cx-59,cx+59].map(x=>glow(x,cy-90,30,'#ffd45f',.7)+r(x-5,cy-98,10,15,'#ffe38a',5)).join('')+glow(cx,cy-14,46,'#ffd45f',.5);
      const tag=(x,y,w,b)=>r(x-w/2,y,w,26,b?'#ffd23f':'#fff',13,b?1:.94)+T(x,y+19,b||'',16,'#12313a');
      for(let i=0;i<n-1;i++){ const x=X(i), y=Y(i), ok=i<done, me=i===k;
        s+=e(x,y+7,29,13,'#5a3a12',.35)+e(x,y+3,28,13,ok?'#d99a12':me?'#b9311a':'#c2ccce')+e(x,y-2,28,13,ok?g('#ffe27a','#ffc02e'):me?g('#ff8a66','#e8431f'):g('#fff','#e6ecec'))+(ok?l(`M${x-9} ${y-2}l7 5 12-10`,'#5a3a06',4.500):'')
          +r(x-32,y+20,64,25,me?'#ffd23f':'#fff',12.500,.95)+T(x,y+38,'Day '+(from+i+1),16,'#12313a'); }
      s+=r(cx-30,cy+26,60,25,k===total?'#ffd23f':'#fff',12.500,.95)+T(cx,cy+44,'Exam',16,'#12313a');
      return s+walker(hx-(k===total?96:0),hy-5,k===total?'✓':from+k+1);
    },'roadart','xMidYMax slice').replace('aria-hidden="true"',`role="img" aria-label="This week: ${done} of ${total} learning days done, then the exam"`);
  }
  /* the four parts of a day */
  const day=n=>svg('0 0 320 130',()=>{ const t=['dawn','noon','dusk','night'][n]; return r(0,0,320,130,g(...SKY[t]))+(n>1?stars(320,70,n===3?22:8):'')+orb(t,[70,160,250,236][n],[84,38,82,42][n],[20,19,21,18][n])+(n<3?cloud([210,70,110][n],[40,52,36][n],.55,n===2?['#ffb7a0','#c9699a']:undefined):'')+p('M0 96q80-34 170-8t150-14v60H0z',['#a8d99a','#8fd98a','#8a5a8c','#2c3b84'][n])+p('M0 112q120-26 320 0v20H0z',['#63b979','#45b06a','#5a3a72','#172560'][n])
    +(n===3?r(56,82,26,22,'#0f1a4a')+p('M50 84l19-16 19 16z','#0a1238')+r(65,90,9,9,'#ffd968',2):at(268,112,.36,p('M0-122c26-2 40 18 36 36 18 8 14 42-12 42h-50c-26 0-30-34-10-42-4-20 12-36 36-36z',['#4aa869','#2f9a5c','#432b5e'][n])+r(-5,-46,10,50,'#5a3a2a'))); },'daysky','xMidYMid slice');

  const flame=on=>svg('0 0 64 76',()=>on?p('M34 2c4 14 24 22 24 44a26 26 0 0 1-52 2c0-12 8-16 10-27 6 3 8 7 9 12 7-7 11-18 9-31z',g('#ff9a3c','#e8331f'))+p('M34 36c3 8 12 12 12 22a14 14 0 0 1-28 0c0-8 5-10 7-16 3 2 4 4 5 6 3-3 4-7 4-12z',g('#ffe27a','#ffb52e')):p('M34 2c4 14 24 22 24 44a26 26 0 0 1-52 2c0-12 8-16 10-27 6 3 8 7 9 12 7-7 11-18 9-31z','#c9d8db'),'flame');

  const SPOT={
    plan:()=>e(170,222,140,14,'#0a2c36',.18)+at(66,30,1,r(8,12,196,176,'#0a2c36',18,.2)+r(0,0,196,176,g('#fff','#f1f6f6'),18)+p('M0 18a18 18 0 0 1 18-18h160a18 18 0 0 1 18 18v28H0z',h('#ff7656','#e03a18'))+[44,152].map(x=>r(x-5,-12,10,30,g('#e9f0f1','#9fb3b8'),5)).join('')+Array.from({length:20},(_,i)=>{const x=22+(i%5)*33,y=62+(i/5|0)*28;return r(x,y,22,20,i<8?'#5cc27a':i%5===4?'#ffd23f':'#dfeaec',5)+(i<8?l(`M${x+6} ${y+10}l4 4 7-8`,'#fff',3):'')}).join(''),-5)+c(268,168,44,'#0a2c36',.2)+c(262,160,44,g('#22a5aa','#0b6f76'))+c(262,160,34,'#fff')+l('M262 160v-22M262 160l16 10','#12313a',5)+c(262,160,4,'#e8431f'),
    practice:()=>e(170,222,130,14,'#0a2c36',.2)+[52,70,88].map((q,i)=>l(`M${118-q*.7} ${110-q*.8}a${q} ${q} 0 0 0 0 ${q*1.5}`,'#fff',6,.75-i*.2)).join('')+at(150,34,1,r(8,8,76,120,'#0a2c36',38,.18)+r(0,0,76,120,h('#ff9472','#d8391a'),38)+[24,42,60,78].map(y=>r(14,y,48,6,'#7a1d0c',3,.35)).join('')+r(12,14,10,60,'#fff',5,.4)+l('M-16 62v14a54 54 0 0 0 108 0V62','#12313a',9)+l('M38 132v40M4 174h68','#12313a',10),-4)+pencil(262,204,22,.98,['#ffe27a','#f0a51e']),
    games:()=>e(170,224,130,14,'#0a1c36',.3)+at(50,44,1,r(6,12,120,150,'#0a1c36',16,.3)+r(0,0,120,150,g('#fff','#eef3f4'),16)+T(60,98,'Aa',66,'#d3247a')+T(20,28,'W',18,'#0b7f86'),-13)+at(140,36,1,r(6,12,120,150,'#0a1c36',16,.3)+r(0,0,120,150,g('#ffe27a','#ffb930'),16)+p('M60 30l13 28 31 4-23 21 6 31-27-15-27 15 6-31-23-21 31-4z','#fff')+T(60,136,'Win',20,'#7a4a06'),8)+at(236,138,1,r(4,8,62,62,'#0a1c36',14,.3)+r(0,0,62,62,g('#29b3b7','#0b7f86'),14)+[[17,17],[45,17],[31,31],[17,45],[45,45]].map(a=>c(a[0],a[1],5.500,'#fff')).join(''),14),
    mistakes:()=>e(168,222,130,14,'#0a2c36',.18)+at(64,28,1,r(8,12,170,180,'#0a2c36',12,.2)+r(0,0,170,180,g('#fff','#f3f6f6'),12)+r(0,0,28,180,h('#0b6f76','#1fa3a8'),10)+[22,56,90,124,158].map(y=>c(14,y,5,'#fff')).join('')+[40,72,104,136].map(y=>r(44,y+14,108,2,'#c5d8dc')).join('')+T(44,50,'recieve',27,'#12313a','start')+l('M80 42l26-14M80 28l26 14','#e8431f',4)+T(44,84,'receive',27,'#14794a','start')+l('M44 112h70M44 144h48','#a9bcc1',5),-6)+pencil(214,212,52,.95),
    words:()=>e(170,226,140,12,'#0a1c26',.35)+r(40,206,262,16,h('#c98a52','#8a5428'),4)+[[54,26,120,'#ff8f6b','#dd5130'],[82,30,150,'#ffe07a','#efa92a'],[114,22,132,'#8fe0a5','#36a564'],[138,34,164,'#ffb0c4','#dd4d80'],[174,24,124,'#a8ccff','#4a74cf']].map(a=>r(a[0],206-a[2],a[1],a[2],h(a[3],a[4]),4)+r(a[0]+4,206-a[2]+16,a[1]-8,5,'#fff',2,.75)+r(a[0]+4,206-a[2]+26,a[1]-8,3,'#fff',2,.6)).join('')+at(206,206,1,r(0,-104,26,104,h('#fff2c8','#e8c987'),4)+r(4,-88,18,5,'#b9853a',2),0)+at(246,118,1,c(30,30,36,'#dff7fb',.55)+c(30,30,36,'none').replace('fill="none"','fill="none" stroke="#fff" stroke-width="10"')+l('M56 58l24 28','#ffd23f',14)+l('M12 22a22 22 0 0 1 14-14','#fff',5,.8)),
    progress:()=>e(170,226,140,12,'#0a1238',.35)+peak(120,66,110,224,'#8fb6e6','#5a7fc4')+peak(210,24,130,224,'#a9ccf2','#6a8fd2')+l('M210 26v-24','#fff',4)+p('M212 0q18 9 36 0v20q-18 9-36 0z',h('#ffe27a','#ffb52e'))+l('M66 220q40-26 88-34t44-46-10-60 18-46','#fff',5,.9).replace('<path','<path stroke-dasharray="2 14"')+p('M34 226q130-26 280 0z','#3fae6c')+pine(66,226,.5)+pine(288,226,.6)+pine(262,226,.4),
    stack:()=>e(170,224,130,14,'#0a2c36',.2)+[[96,44,-16,'#ff9bb5'],[110,36,-6,'#ffd23f']].map(a=>card(a[0],a[1],134,170,a[2],a[3])).join('')+at(124,32,1,r(6,10,136,174,'#0a2c36',16,.22)+r(0,0,136,174,g('#fff','#eff5f6'),16)+p('M0 16a16 16 0 0 1 16-16h104a16 16 0 0 1 16 16v78H0z',g('#6cc6ee','#d8f3fb'))+c(104,26,12,'#ffd95a')+p('M0 94q34-46 66-10t70-16v26z','#4bb271')+T(68,130,'word',32,'#12313a')+r(34,144,68,7,'#cfe0e2',4),7),
    win:()=>glow(170,110,150,'#fff',.7)+e(170,222,90,12,'#7a4a06',.25)+l('M104 62a34 34 0 0 0 26 52M236 62a34 34 0 0 1-26 52','#e39a16',12)+p('M112 40h116q4 88-58 104-62-16-58-104z',h('#fff0a8','#ffc53a','#e8940f'))+p('M128 50h18q-2 48 14 76-34-22-32-76z','#fff',.55)+r(158,140,24,40,h('#ffc53a','#d5850c'))+r(126,176,88,20,h('#ffd968','#d5850c'),6)+r(114,194,112,26,h('#8a4a2a','#5a2c16'),6)+p('M170 62l8 17 18 2-13 13 3 18-16-9-16 9 3-18-13-13 18-2z','#fff'),
    tryagain:()=>e(170,224,110,12,'#0a2c36',.2)+at(110,30,1,r(6,10,126,176,'#0a2c36',14,.18)+r(0,0,126,176,g('#fff','#f1f6f6'),14)+[40,72,104].map((y,i)=>r(22,y-10,18,18,['#5cc27a','#5cc27a','#ffb3a0'][i],5)+r(50,y-4,56,7,'#cfe0e2',4)).join('')+l('M27 38l4 4 8-9M27 70l4 4 8-9','#fff',3)+T(63,154,'Keep going',20,'#0b7f86'),-5)+pencil(262,186,22,1)
  };
  const spot=n=>svg('0 0 340 240',SPOT[n],'spot');
  const confetti=()=>`<div class="confetti" aria-hidden="true">${Array.from({length:36},(_,i)=>`<i style="left:${(i*29+7)%100}%;background:${['#e8431f','#0b7f86','#d3247a','#fff','#4a74cf'][i%5]};animation-delay:${(i%9)*.13}s;animation-duration:${2.200+(i%5)*.3}s;${i%3?'':'border-radius:50%;height:10px'}"></i>`).join('')}</div>`;
  const ring=(v,ok)=>`<svg class="ring" viewBox="0 0 160 160" role="img" aria-label="${v} percent"><circle cx="80" cy="80" r="66" fill="#fff"/><circle cx="80" cy="80" r="66" fill="none" stroke="#12313a22" stroke-width="16"/><circle cx="80" cy="80" r="66" fill="none" stroke="${ok?'#14794a':'#d63c1a'}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${v/100*414.7} 415" transform="rotate(-90 80 80)"/>${T(80,95,v+'%',42,'#12313a')}</svg>`;
  return {now,road,day,flame,spot,confetti,ring};
})();
