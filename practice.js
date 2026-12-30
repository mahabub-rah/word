'use strict';
/* Practice: one card per word. Listen, say it, spell it, three in a row to master.
   Adds a page to app.js without changing it. Saved in st.prac, so backups include it. */
(() => {
const SR=window.SpeechRecognition||window.webkitSpeechRecognition, NEED=3, PAGE=12;
let filter='', topic='', find='', shown=PAGE, run=0, rec=null, busy=false;
const P=()=>st.prac||(st.prac={});
const get=id=>P()[id]||{s:0,v:0,m:''};
const isDone=id=>!!get(id).m;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const here=()=>location.hash==='#practice';
const cardOf=id=>$$('.pcard').find(c=>c.dataset.id===id);

/* s = spelled right in a row, v = said right in a row, m = day mastered */
function score(id,k,ok){
  const p={...get(id)}, was=p.m; p[k]=ok?Math.min(NEED,p[k]+1):0;
  p.m=p.s>=NEED&&(!SR||p.v>=NEED)?(was||today()):'';
  P()[id]=p; save();
  const c=cardOf(id);
  if(c){ for(const x of ['s','v']) c.querySelectorAll(`[data-d=${x}] i`).forEach((d,i)=>d.classList.toggle('on',i<p[x])); c.classList.toggle('mastered',!!p.m); c.classList.remove('yes','no'); void c.offsetWidth; c.classList.add(ok?'yes':'no'); }
  if(p.m&&!was) toast(`“${BY[id].w}” is mastered.`);
  head(); return p;
}

/* ---------- which words ---------- */
const todays=()=>(st.cur?st.cur.ids:st.lessons.at(-1)?.ids||queue().slice(0,st.set.perDay).map(w=>w.id)).map(i=>BY[i]).filter(Boolean);
const LISTS={
  today:['Today’s words',todays], known:['Learned',learned], miss:['My mistakes',()=>W.filter(w=>st.miss[w.id])],
  I:['IELTS',()=>IE], W:['Word Smart',()=>W.filter(w=>w.src==='W')], done:['Mastered',()=>W.filter(w=>isDone(w.id))]
};
function visible(){
  if(find){ const s=find.toLowerCase(); return W.filter(w=>w.w.toLowerCase().includes(s)||w.m.toLowerCase().includes(s)||w.b.includes(find)).sort((a,b)=>b.w.toLowerCase().startsWith(s)-a.w.toLowerCase().startsWith(s)); }
  let l=LISTS[filter][1](); if(filter==='I'&&topic) l=l.filter(w=>w.cat===topic);
  return filter==='done'?l:[...l.filter(w=>!isDone(w.id)),...l.filter(w=>isDone(w.id))];
}

/* ---------- how to say it: sounds that often go wrong ---------- */
const TIPS=[
  [/^kn/i,'<b>kn</b>: the k is silent. Start with n.'],[/^wr/i,'<b>wr</b>: the w is silent. Start with r.'],[/mb$/i,'<b>mb</b>: the last b is silent.'],[/^ps/i,'<b>ps</b>: the p is silent. Start with s.'],
  [/th/i,'<b>th</b>: put the tip of your tongue lightly between your teeth and blow. It is not a hard “t” or “d”.',/thai|thames|thyme|lighthouse|apartheid/i],
  [/v/i,'<b>v</b>: touch your top teeth to your bottom lip and use your voice. Do not close both lips, or it becomes “b”.'],
  [/^w(?!r|ho)/i,'<b>w</b>: make your lips small and round, like “oo”. Your teeth do not touch your lip.'],
  [/f/i,'<b>f</b>: touch your top teeth to your bottom lip and blow air. Do not close both lips, or it becomes “p”.',/^of$/i],
  [/ph/i,'<b>ph</b> sounds like f: top teeth on your bottom lip, then blow.',/uphill|shepherd|upheav|uphold/i],
  [/z/i,'<b>z</b>: buzz like a bee, with your tongue close to your teeth. It is not “j”.',/pizza|waltz|mozz|switzerland/i],
  [/[^s]tion/i,'<b>tion</b> sounds like “shun”, said quickly and softly.'],[/stion/i,'<b>stion</b> sounds like “s-chun”, said quickly.'],
  [/sh/i,'<b>sh</b>: push your lips forward and blow, as if you are asking for quiet.']
];
const tips=w=>TIPS.filter(([r,,no])=>r.test(w.w)&&!no?.test(w.w)).slice(0,3).map(t=>`<li>${t[1]}</li>`).join('');

/* ---------- drawing ---------- */
const dots=(k,n,name)=>`<span class="pd" data-d="${k}"><small>${name}</small>${Array.from({length:NEED},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
function face(w){
  return `<h3 class="pw">${esc(w.w)}</h3><div class="psyl">${esc(w.syl).replace(/·/g,' · ')} <span class="small">${esc(w.pos)}</span></div><p class="pm">${esc(w.m)}</p>${bn(w)}<p class="ps">${sent(w)}</p>
  <div class="pb"><button data-a="hear">${ICON('vol')}Listen</button><button data-a="slow">${ICON('slow')}Slow</button>${SR?`<button class="hot" data-a="say">${ICON('mic')}<span>Say it</span></button>`:''}<button class="hot" data-a="spell">${ICON('fix')}Spell it</button><button data-a="how">${ICON('help')}How to say it</button></div>`;
}
const pcard=w=>{ const p=get(w.id); return `<li class="pcard ${p.m?'mastered':''}" data-id="${esc(w.id)}">${picQ(w)}<div class="pt"><span class="pds">${SR?dots('v',p.v,'Say'):''}${dots('s',p.s,'Spell')}</span></div><div class="pf">${face(w)}</div><div class="pr" aria-live="polite"></div></li>`; };
function head(){
  if(!$('#psum')) return; const all=filter==='done'||find?W:LISTS[filter][1]().filter(w=>filter!=="I"||!topic||w.cat===topic), d=all.filter(w=>isDone(w.id)).length;
  $('#psum').innerHTML=`<b>${d}</b> of ${all.length} mastered`; $('#pbar').style.width=(all.length?d/all.length*100:0)+'%';
}
function draw(){
  const l=visible(), now=l.slice(0,shown);
  $$('[data-f]').forEach(b=>{ const on=!find&&b.dataset.f===filter; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  $('#ptw').hidden=filter!=='I'||!!find; head();
  $('#pl').innerHTML=now.map(pcard).join('');
  $('#pe').textContent=l.length?'':find?'No word matches. Try fewer letters.':{known:'Finish your first day of words and they will appear here.',miss:'No mistakes right now. Words you miss in a lesson or exam appear here.',done:`No mastered words yet. ${SR?'Say a word and spell it':'Spell a word'} right three times in a row to master it.`}[filter]||'';
  $('#pmore').style.display=l.length>shown?'':'none'; $$('[data-run]').forEach(b=>b.disabled=!l.length);
}
PAGES.practice=function(){
  halt(); find=''; shown=PAGE; if(!filter) filter='today';
  app.innerHTML=`${top_('h-prac','practice','Practice, word by word',`<p>Listen, say it, then spell it from memory. Get ${NEED} in a row right ${SR?'for both Say and Spell':'for Spell'} and the word is mastered. One mistake empties its dots, so take your time.</p>`)}<section class="band fil">
  <div class="pchips" role="group" aria-label="Word list">${Object.entries(LISTS).map(([k,v])=>`<button data-f="${k}">${v[0]}</button>`).join('')}</div>
  <div class="pfind"><input class="search" id="pq" type="search" placeholder="Find any word" aria-label="Find any word"><span id="ptw"><select id="ptopic" aria-label="IELTS topic"><option value="">All IELTS topics</option>${[...new Set(IE.map(w=>w.cat))].map(c=>`<option ${c===topic?'selected':''}>${esc(c)}</option>`).join('')}</select></span></div>
  <div class="top" style="margin:18px 0"><span id="psum"></span><div class="bar"><i id="pbar"></i></div></div>
  <div class="row"><button class="btn" data-run="spell">Spell all the cards below</button>${SR?'<button class="btn alt" data-run="say">Say all the cards below</button>':''}</div>
  ${SR?'<p class="small" style="margin-top:14px">“Say it” needs a microphone and internet: the browser’s speech service turns your voice into text. Allow the microphone when it asks.</p>':'<p class="small" style="margin-top:14px">“Say it” works in Chrome and Edge. You can spell every word here.</p>'}</section>
  <section class="band pcards"><ul class="plist" id="pl"></ul><p id="pe"></p><p style="text-align:center;margin:24px auto"><button class="btn alt" id="pmore">Show more words</button></p></section>`;
  $$('[data-f]').forEach(b=>b.onclick=()=>{ halt(); filter=b.dataset.f; find=''; $('#pq').value=''; shown=PAGE; draw(); });
  $('#pq').oninput=e=>{ halt(); find=e.target.value.trim(); shown=PAGE; draw(); };
  $('#ptopic').onchange=e=>{ halt(); topic=e.target.value; shown=PAGE; draw(); };
  $('#pmore').onclick=()=>{ halt(); shown+=PAGE; draw(); };
  $$('[data-run]').forEach(b=>b.onclick=()=>{ const on=b.classList.contains('going'); halt(); if(!on) round(b.dataset.run,b); });
  $('#pl').onclick=e=>{ const b=e.target.closest('[data-a]'); if(!b) return; const c=b.closest('.pcard'), id=c.dataset.id, w=BY[id], a=b.dataset.a;
    if(a==='hear') say(w.w); else if(a==='slow') say(w.w,true);
    else if(a==='how') how(c,w); else if(a==='spell'){ halt(); spell(id); } else if(a==='say'){ if(rec) return halt(); halt(); speakTest(id); }
    else if(a==='count'){ score(id,'v',true); c.querySelector('.pr').innerHTML='<p>Counted.</p>'; }
    else if(a==='close'){ halt(); close(c,w); } };
  draw();
};
const close=(c,w)=>{ c.classList.remove('test'); c.querySelector('.pf').innerHTML=face(w); c.querySelector('.pr').innerHTML=''; };
function how(c,w){
  const r=c.querySelector('.pr'); if(r.querySelector('.phow')){ r.innerHTML=''; return; }
  const n=w.syl.split(/·/).length, t=tips(w);
  r.innerHTML=`<div class="phow"><p class="big">${esc(w.syl).replace(/·/g,' · ')}</p><p>${n>1?`${n} parts. Say them slowly one by one, then join them.`:'Say it slowly, then at normal speed.'}</p>${t?`<ul>${t}</ul>`:''}<p>${esc(w.t)}</p></div>`; say(w.w,true);
}

/* ---------- spell it ---------- */
function spell(id,onDone){ // the word is hidden until it is typed
  $$('.pcard.test').forEach(x=>close(x,BY[x.dataset.id]));
  const c=cardOf(id), w=BY[id]; if(!c) return; c.classList.add('test'); let tries=0;
  c.querySelector('.pr').innerHTML='';
  c.querySelector('.pf').innerHTML=`<p class="pm">${esc(w.m)}</p>${bn(w)}<p class="ps">${cloze(w)}</p><form><label>Listen and type the word<input class="type" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label><div class="pb"><button class="hot">Check</button><button type="button" data-a="hear">Listen</button><button type="button" data-a="slow">Slow</button><button type="button" data-a="close">Close</button></div></form>`;
  const f=c.querySelector('form'), inp=c.querySelector('input'), out=c.querySelector('.pr');
  say(w.w); inp.focus({preventScroll:true});
  f.onsubmit=e=>{ e.preventDefault(); const v=inp.value.trim(); if(!v) return; const r=check(w,v), first=!tries++;
    if(first) score(id,'s',r.ok);
    if(r.ok){ close(c,w); out.innerHTML=`<p class="good"><b>${first?'Correct.':'Yes, that is the right spelling.'}</b> ${esc(r.note||'')} ${first?`${get(id).s} of ${NEED} in a row.`:'Spell it again later to fill the dots.'}</p>`; onDone?onDone():c.querySelector('[data-a=spell]').focus({preventScroll:true}); }
    else { const [A,B]=diff(w.w,v); out.innerHTML=`<div class="bad"><p>You wrote: <span class="diff">${B}</span></p><p>Correct: <span class="diff">${A}</span></p><p>${esc(w.t)}</p><p><b>Now type it correctly.</b></p></div>`; inp.value=''; inp.focus({preventScroll:true}); } };
}

/* ---------- say it ---------- */
const NUM='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const SAME=[['storey','story'],['cheque','check'],['brakes','breaks'],['brake','break'],['stationery','stationary'],['principal','principle'],['complement','compliment'],['whale','wail'],['prize','pries'],['weather','whether'],['council','counsel'],['site','sight'],['fare','fair'],['meet','meat'],['steel','steal'],['weight','wait'],['board','bored'],['discreet','discrete'],['flour','flower'],['mousse','moose'],['palate','palette'],['leaven','levin']];
const norm=s=>bare(s.replace(/\b(1?\d|20)\b/g,d=>NUM[+d]).replace(/[.,!?;:"“”]/g,' ')).replace(/ise(?=$|d$|s$)/,'ize');
function heard(w,alts){
  const ok=[w.w]; if(ALT[flat(w.w)]) ok.push(ALT[flat(w.w)]); for(const p of SAME) if(p.includes(flat(w.w))) ok.push(...p);
  const want=ok.map(norm); // the word alone, or inside what was said ("the word is ...")
  return alts.some(a=>{ const t=a.trim().split(/\s+/); for(let i=0;i<t.length;i++) for(let j=i+1;j<=t.length;j++) if(want.includes(norm(t.slice(i,j).join(' ')))) return true; return false; });
}
const MIC={'not-allowed':'The microphone is blocked. Click the icon at the left of the address bar, allow the microphone, then try again.','service-not-allowed':'This browser has blocked speech recognition. Try Chrome or Edge.','audio-capture':'No microphone was found. Plug one in and try again.','network':'“Say it” needs internet. Check your connection and try again.','no-speech':'I did not hear anything. Tap Say it and speak a little louder.'};
function listen(){ // resolves {alts} or {err}; stops shortly after you stop talking
  return new Promise(res=>{
    let done=false, err='', fin=[], mid='', quiet, tries=0;
    const end=()=>{ if(done) return; done=true; clearTimeout(quiet); clearTimeout(cap); const r=rec; rec=null; try{r?.r?.abort();}catch{} const all=fin.length===1&&!mid?fin[0]:[[...fin.map(f=>f[0]),mid].join(' ').trim(),...fin.flat()].filter(Boolean); res(all.length?{alts:all}:{err:err||'no-speech'}); };
    const cap=setTimeout(end,12000), me={r:null,cancel(){ err='cancel'; fin=[]; mid=''; end(); }}; rec=me;
    const go=()=>{ if(done) return; const r=me.r=new SR(); r.lang='en-GB'; r.interimResults=true; r.continuous=true; r.maxAlternatives=5;
      r.onresult=e=>{ if(done) return; mid=''; for(let i=e.resultIndex;i<e.results.length;i++){ const x=e.results[i]; if(x.isFinal) fin.push(Array.from(x,a=>a.transcript.trim()).filter(Boolean)); else mid+=x[0].transcript; } fin=fin.filter(f=>f.length); clearTimeout(quiet); quiet=setTimeout(end,1300); };
      r.onerror=e=>{ if(e.error==='no-speech'||e.error==='aborted') return; err=e.error; end(); };
      r.onend=()=>{ if(done) return; if(fin.length||mid||++tries>8) return end(); setTimeout(go,200); };
      try{ r.start(); }catch{ if(++tries<5) setTimeout(go,400); else end(); } };
    go();
  });
}
async function speakTest(id){
  const c=cardOf(id), w=BY[id]; if(!c) return null; if(c.classList.contains('test')) close(c,w); synth?.cancel();
  const out=c.querySelector('.pr'), b=c.querySelector('[data-a=say]'); c.classList.add('live'); b.querySelector('span').textContent='Stop'; out.innerHTML=`<p class="lis"><b>Listening.</b> Say “${esc(w.w)}”.</p>`;
  const r=await listen(); c.classList.remove('live'); if(b.isConnected) b.querySelector('span').textContent='Say it';
  if(r.err){ out.innerHTML=r.err==='cancel'?'':`<p class="bad">${esc(MIC[r.err]||'The microphone stopped. Try again.')}</p>`; return r.err; }
  const ok=heard(w,r.alts); score(id,'v',ok);
  out.innerHTML=ok?`<p class="good"><b>Clear.</b> ${get(id).v} of ${NEED} in a row.</p>`:`<div class="bad"><p>I heard: “${esc(r.alts[0])}”. Play it slowly, then try again.</p><p class="small">The computer can mishear unusual words. If you are sure you said it right, <button class="plink" data-a="count">count it as right</button>.</p></div>`;
  return '';
}

/* ---------- a round through the cards on the page ---------- */
function halt(){ run++; rec?.cancel(); synth?.cancel(); live=false; $$('[data-run]').forEach(b=>{ if(b.classList.contains('going')){ b.classList.remove('going'); b.textContent=b.dataset.t; } }); }
const spoken=async()=>{ await wait(300); for(let i=0;i<50&&synth&&(synth.speaking||synth.pending);i++) await wait(120); };
async function round(kind,b){
  const me=++run, ids=$$('.pcard').map(c=>c.dataset.id); live=true; b.dataset.t=b.textContent; b.classList.add('going');
  for(let i=0;i<ids.length;i++){
    b.textContent=`Stop (${i+1} of ${ids.length})`; const c=cardOf(ids[i]); if(!c) continue; c.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    if(kind==='spell'){ await new Promise(r=>{ spell(ids[i],r); const t=setInterval(()=>{ if(run!==me||!c.isConnected){clearInterval(t);r();} },200); c.addEventListener('done',()=>clearInterval(t),{once:true}); }); c.dispatchEvent(new Event('done')); if(run!==me) return; await wait(900); }
    else { say(BY[ids[i]].w); await spoken(); if(run!==me) return; const e=await speakTest(ids[i]); if(run!==me) return; if(e&&e!=='no-speech'){ halt(); return; } await wait(900); }
    if(run!==me) return;
  }
  halt(); toast('Round finished. Go again to fill the dots.');
}
addEventListener('hashchange',()=>{ if(!here()&&(rec||run)) { run++; rec?.cancel(); } });
if(here()) route();
})();
