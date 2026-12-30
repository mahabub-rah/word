'use strict';
/* Card stack: flip a card, swipe right if you know it, left to see it again. Does not change the daily plan. */
(() => {
const DECKS={ today:['Today’s words',()=>(st.cur?st.cur.ids:st.lessons.at(-1)?.ids||queue().slice(0,st.set.perDay).map(w=>w.id)).map(i=>BY[i]).filter(Boolean)], known:['Learned',learned], miss:['My mistakes',()=>W.filter(w=>st.miss[w.id])], I:['IELTS',()=>IE], W:['Word Smart',()=>W.filter(w=>w.src==='W')] };
const SIZE=20;
let deck='today', pile=[], total=0, again=new Set(), log=[], flying=false, timer=0;
const on=()=>!!$('#pile');
const deal=ids=>{ clearTimeout(timer); flying=false; pile=ids||(deck==='today'?DECKS.today[1]().map(w=>w.id):shuffle(DECKS[deck][1]()).slice(0,SIZE).map(w=>w.id)); total=pile.length; again=new Set(); log=[]; };

const face=(w,top)=>`<div class="fl"><div class="ff">${picQ(w)}<div class="fb1"><h2 class="word">${esc(w.w)}</h2><div class="syl">${esc(w.syl).replace(/·/g,' · ')} <span class="small">${esc(w.pos)}</span></div><p class="hintf">${ICON('flip')}Tap to see the meaning</p></div></div>
  <div class="ff bk" ${top?'aria-hidden="true"':''}><p class="bw">${esc(w.w)}</p><p class="mean">${esc(w.m)}</p>${bn(w)}<p class="cap">${sent(w)}</p><div class="trick"><b>${w.src==='I'?'Spelling trick':'Memory trick'}:</b> ${esc(w.t)}</div></div></div>`;

PAGES.stack=function(){ stop(); if(!pile.length||!pile.every(i=>BY[i])) deal();
  app.innerHTML=`<section class="band stk"><div class="sk"><div class="skl"><h1>Card stack</h1><p>Look at the word and think of its meaning. Tap the card to check, then swipe right if you knew it or left to see it again.</p><div class="pchips" role="group" aria-label="Choose a deck">${Object.entries(DECKS).map(([k,v])=>`<button data-dk="${k}" class="${k===deck?'on':''}" aria-pressed="${k===deck}">${v[0]}</button>`).join('')}</div><p class="small keysn">Keyboard: Space flips, → I know it, ← again, Z undo.</p></div>
  <div class="skr"><div class="top"><b id="kn"></b><div class="bar"><i id="kb"></i></div><button class="btn quiet" id="ku">${ICON('undo')}Undo</button></div><div id="pile"></div>
  <div class="ska" id="ska"><button class="btn again" id="ka">${ICON('again')}Again</button><button class="btn alt round" id="kh" aria-label="Hear the word">${ICON('vol')}</button><button class="btn know" id="kk">${ICON('check')}I know it</button></div></div></div></section>`;
  $$('[data-dk]').forEach(b=>b.onclick=()=>{ deck=b.dataset.dk; deal(); PAGES.stack(); $(`[data-dk=${deck}]`).focus({preventScroll:true}); });
  $('#ka').onclick=()=>throwCard(false); $('#kk').onclick=()=>throwCard(true); $('#kh').onclick=()=>pile[0]&&say(BY[pile[0]].w); $('#ku').onclick=undo; draw(); };

function draw(){
  if(!on()) return; const el=$('#pile'), left=pile.length; $('#kn').textContent=`${total-left} of ${total}`; $('#kb').style.width=(total?(total-left)/total*100:0)+'%'; $('#ku').disabled=!log.length; $('#ska').style.visibility=left?'':'hidden';
  if(!left){ el.innerHTML=total?`<div class="kdone">${Art.confetti()}${Art.spot('win')}<h2>Stack cleared</h2><p>${again.size?`${plural(again.size,'word')} needed a second look.`:'You knew every word first time.'}</p><div class="row">${again.size?'<button class="btn" id="kp">Practise spelling them</button>':''}<button class="btn ${again.size?'alt':''}" id="kn2">Deal ${deck==='today'?'again':'a new stack'}</button></div></div>`
      :`<div class="kdone">${Art.spot('stack')}<h2>No cards in this deck yet</h2><p>${deck==='miss'?'Words you miss in lessons and exams will collect here.':'Finish your first day of words to fill it.'}</p></div>`;
    if($('#kp')) $('#kp').onclick=()=>{ const ids=[...again].slice(0,10); deal(); practise(ids); }; if($('#kn2')) $('#kn2').onclick=()=>{ deal(); draw(); }; return; }
  el.innerHTML=pile.slice(0,3).map((id,i)=>`<div class="kc k${i}" ${i?'aria-hidden="true"':'tabindex="0" role="button" aria-label="Flip the card"'}>${face(BY[id],!i)}${i?'':'<b class="st y">I know it</b><b class="st n">Again</b>'}</div>`).reverse().join('');
  drag($('.k0',el));
}
const flip=()=>{ const c=$('#pile .k0'); if(!c||flying) return; const f=c.classList.toggle('flip'), [a,b]=c.querySelectorAll('.ff'); a.toggleAttribute('aria-hidden',f); f?b.removeAttribute('aria-hidden'):b.setAttribute('aria-hidden','true'); if(f) say(BY[pile[0]].w); };
function throwCard(ok,x=0){
  const c=$('#pile .k0'); if(!c||flying) return; flying=true; const id=pile[0]; log.push([[...pile],new Set(again)]);
  c.classList.add('fly',ok?'yes':'no'); c.style.transform=`translate(${ok?130:-130}%,${x?0:-4}%) rotate(${ok?18:-18}deg)`; c.style.opacity=0;
  timer=setTimeout(()=>{ flying=false; pile.shift(); if(!ok){ again.add(id); pile.splice(Math.min(pile.length,4),0,id); } draw(); if(on()&&pile.length) $('#pile .k0').focus({preventScroll:true}); },matchMedia('(prefers-reduced-motion:reduce)').matches?0:260);
}
function undo(){ if(flying||!log.length) return; [pile,again]=log.pop(); draw(); }
function drag(c){
  let x0=0,y0=0,dx=0,down=false,moved=false;
  c.onpointerdown=e=>{ if(flying||e.button) return; down=true; moved=false; dx=0; x0=e.clientX; y0=e.clientY; c.setPointerCapture(e.pointerId); };
  c.onpointermove=e=>{ if(!down) return; dx=e.clientX-x0; if(Math.abs(dx)>6||Math.abs(e.clientY-y0)>10) moved=true; if(Math.abs(dx)>6){ c.classList.add('drag'); c.style.transform=`translateX(${dx}px) rotate(${dx/22}deg)`; c.style.setProperty('--y',Math.max(0,Math.min(1,dx/90))); c.style.setProperty('--n',Math.max(0,Math.min(1,-dx/90))); } };
  const reset=()=>{ down=false; c.classList.remove('drag'); c.style.transform=''; c.style.setProperty('--y',0); c.style.setProperty('--n',0); };
  c.onpointerup=()=>{ if(!down) return; down=false; c.classList.remove('drag'); if(Math.abs(dx)>90) return throwCard(dx>0,dx); reset(); if(!moved) flip(); };
  c.onpointercancel=reset;
}
document.addEventListener('keydown',e=>{ if(!on()||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; const b=e.target.tagName==='BUTTON'||e.target.tagName==='A';
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ e.preventDefault(); throwCard(e.key==='ArrowRight'); } else if((e.key===' '||e.key==='Enter')&&!b){ e.preventDefault(); flip(); } else if(e.key.toLowerCase()==='z') undo(); });
if(location.hash==='#stack') route();
})();
