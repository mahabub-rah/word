'use strict';
/* Word journey. All progress stays in this browser (localStorage). */
const W = WORDS.map(a => ({id:a[0]+':'+a[1], src:a[0], w:a[1], cat:a[2], pos:a[3], syl:a[4], m:a[5], s:a[6], sc:a[7], e:a[8].split(' '), t:a[9], b:a[10], syn:a[11]}));
const BY = Object.fromEntries(W.map(w => [w.id, w]));
const $ = (q, el=document) => el.querySelector(q), $$ = (q, el=document) => [...el.querySelectorAll(q)];
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a=[...a]; for (let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];} return a; };
const plural = (n, s, p=s+'s') => `${n} ${n===1?s:p}`;
const DN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

/* ---------- dates (local, never UTC) ---------- */
const ds = (d=new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pd = s => { const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); };
const addD = (s,n) => { const d=pd(s); d.setDate(d.getDate()+n); return ds(d); };
const nice = s => pd(s).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
const gap = (a,b) => Math.round((pd(b)-pd(a))/864e5);

/* ---------- saved state ---------- */
const KEY='word-journey-v1';
const fresh = () => ({v:1, set:{perDay:30, order:'mix', exam:[5], bangla:true, date:'', slow:false}, w:{}, lessons:[], exams:[], cur:null, miss:{}, days:{}, best:{}});
let st = fresh(), canSave = true;
try { const o=JSON.parse(localStorage.getItem(KEY)); if (o && o.v===1) st={...fresh(),...o,set:{...fresh().set,...o.set}}; } catch { canSave=false; }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { if (canSave) toast('This browser is blocking saving. Your progress will be lost when you close the page.'); canSave=false; } }
let tt; function toast(m){ const t=$('#toast'); t.textContent=m; t.classList.add('on'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('on'),3200); }

/* ---------- plan ---------- */
const seeded = a => { let s=20261; const r=()=>(s=(s*16807)%2147483647)/2147483647; a=[...a]; for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];} return a; };
const IE = W.filter(w=>w.src==='I'), WS = seeded(W.filter(w=>w.src==='W')); // shuffled so look-alikes (abash, abate) are not neighbours
function queue(){
  const done = id => st.w[id] || (st.cur && st.cur.ids.includes(id));
  const a=IE.filter(w=>!done(w.id)), b=WS.filter(w=>!done(w.id));
  if (st.set.order==='ielts') return [...a,...b];
  if (st.set.order==='smart') return [...b,...a];
  const out=[], h=Math.ceil(st.set.perDay/2), o=st.set.perDay-h;
  while(a.length||b.length) out.push(...a.splice(0, b.length?h:st.set.perDay), ...b.splice(0, a.length?o:st.set.perDay));
  return out;
}
/* when words leave the list, saved progress keeps its place: today's set gets new words in the same slots */
function clean(o){
  for(const k of ['w','miss','prac']) for(const id in o[k]||{}) if(!BY[id]) delete o[k][id];
  for(const l of o.lessons) if(!l.ids.every(i=>BY[i])) l.ids=l.ids.filter(i=>BY[i]);
  const c=o.cur; if(c&&!c.ids.every(i=>BY[i])){ const has=new Set(c.ids), more=IE.filter(w=>!o.w[w.id]&&!has.has(w.id)).map(w=>w.id), n=Math.ceil(c.ids.length/3), extra=[...(c.extra||[])];
    c.ids=c.ids.map((id,i)=>{ if(BY[id]) return id; const x=more.shift(); if(x&&i<c.part*n) extra.push(x); return x; }).filter(Boolean); if(extra.length) c.extra=extra.filter(i=>BY[i]); if(!c.ids.length) o.cur=null; }
  return o;
}
const isExamDay = s => st.set.exam.includes(pd(s).getDay());
const today = () => ds();
const doneToday = () => st.lessons.some(l=>l.date===today());
const lastExamN = () => st.exams.filter(x=>x.weekly).at(-1)?.upto || 0;
const weekLessons = () => st.lessons.slice(lastExamN());
function current(force){
  if (!st.cur && (force || !doneToday())) {
    const q=queue().slice(0,st.set.perDay), a=q.filter(w=>w.src==='I'), b=q.filter(w=>w.src==='W'), ids=[]; // every set gets a share of both lists
    while(a.length||b.length) ids.push(...[(a.length>=b.length?a:b).shift(),(a.length>=b.length?b:a).shift()].filter(Boolean).map(w=>w.id));
    if (!ids.length) return null;
    st.cur={ids, part:0}; save();
  }
  return st.cur;
}
function parts(c){ const n=Math.ceil(c.ids.length/3); return [0,1,2].map(i=>c.ids.slice(i*n,(i+1)*n)).filter(a=>a.length); }
function forecast(){
  const q=queue(), size=st.set.perDay, out=[]; let day=today(), left=[];
  if (st.cur) left.push(st.cur.ids.map(i=>BY[i]));
  for (let i=0;i<q.length;i+=size) left.push(q.slice(i,i+size));
  if (doneToday()) day=addD(day,1);
  let wk={lessons:[],start:day}, guard=0;
  while(left.length && guard++<4000){
    if (isExamDay(day)) { if (wk.lessons.length||(!out.length&&weekLessons().length)) { wk.exam=wk.exam||day; } }
    else { if (wk.exam) { out.push(wk); wk={lessons:[],start:day}; } wk.lessons.push({day,words:left.shift()}); }
    day=addD(day,1);
  }
  if (wk.lessons.length){ while(!wk.exam){ if(isExamDay(day)||!st.set.exam.length) wk.exam=day; day=addD(day,1);} out.push(wk); }
  return out;
}

/* ---------- memory: each word climbs a ladder of longer gaps ---------- */
const STEPS=[1,3,8,21,60];
function mark(id, ok){
  const w=st.w[id]; if(!w) return;
  if (ok) { if (gap(today(),w.due)<=0) { w.b=Math.min(w.b+1,STEPS.length-1); w.due=addD(today(),STEPS[w.b]); } }
  else { w.b=0; w.due=addD(today(),1); }
}
function missed(id, typed){
  const m=st.miss[id]||(st.miss[id]={n:0,got:'',fix:0}); m.n++; m.fix=0; if(typed) m.got=typed.slice(0,60);
}
function fixed(id){ const m=st.miss[id]; if(m && ++m.fix>=3) delete st.miss[id]; }
const learned = () => W.filter(w=>st.w[w.id]);
const due = () => learned().filter(w=>gap(today(),st.w[w.id].due)<=0).sort((a,b)=>st.w[a.id].b-st.w[b.id].b||(st.w[a.id].due<st.w[b.id].due?-1:1)).slice(0,40);
function touch(n=1){ st.days[today()]=(st.days[today()]||0)+n; }
function streak(){ let n=0,d=today(); if(!st.days[d]) d=addD(d,-1); while(st.days[d]||(isExamDay(d)&&st.days[addD(d,-1)])){ if(st.days[d])n++; d=addD(d,-1);} return n; }

/* ---------- voice ---------- */
let voices=[]; const synth=window.speechSynthesis;
if (synth){ const g=()=>voices=synth.getVoices(); g(); synth.addEventListener?.('voiceschanged',g); }
function say(text, slow){
  if(!synth) return toast('This browser cannot speak. Try Chrome or Edge.');
  synth.cancel(); const u=new SpeechSynthesisUtterance(text);
  u.lang='en-GB'; const v=voices.find(v=>/en[-_]GB/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang)); if(v)u.voice=v;
  u.rate=slow?.55:(st.set.slow?.75:.92); synth.speak(u);
}

/* ---------- spelling check ---------- */
const ALT={neighborhood:'neighbourhood',aluminum:'aluminium',fiberglass:'fibreglass',fertilizer:'fertiliser',colored:'coloured',snorkeling:'snorkelling','driving license':'driving licence','personal fulfillment':'personal fulfilment','technical cooperation':'technical co-operation',yoghurt:'yogurt','tv programme':'tv program',encyclopedia:'encyclopaedia',theatre:'theater',catalogue:'catalog','computer centre':'computer center','city centre':'city center','sports centre':'sports center',storey:'story',grey:'gray',cafe:'café',cheque:'check',dialogue:'dialog','student advisor':'student adviser','tai-chi':'t\'ai chi'};
const OUR=['candor','fervor','rancor'];
const flat=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/\s+/g,' ').trim(), bare=s=>flat(s).replace(/^the /,'').replace(/[\s\-'.]/g,'');
function check(w, got){
  const t=got.replace(/[’`]/g,"'").replace(/\s+/g,' ').trim(), a=[w.w]; if(ALT[flat(w.w)])a.push(ALT[flat(w.w)]);
  if(w.src==='W'){ if(/[iy]ze$/.test(w.w)) a.push(w.w.replace(/ze$/,'se')); if(OUR.includes(w.w)) a.push(w.w.replace(/or$/,'our')); if(w.w==='aesthetic')a.push('esthetic'); }
  if(t===w.w) return {ok:true};
  if(a.some(x=>flat(x)===flat(t))) return {ok:true,note:flat(t)!==flat(w.w)?`That is another correct spelling. Your list uses “${w.w}”.`:w.w!==w.w.toLowerCase()&&t===t.toLowerCase()?`Correct letters. Remember the capital: ${w.w}.`:''};
  if(a.some(x=>bare(x)===bare(t))) return {ok:true,note:`Right letters. The standard form is “${w.w}”.`};
  return {ok:false};
}
function diff(want, got){ // longest common subsequence, underline what was missed, strike what was extra
  const a=[...want],b=[...got],n=a.length,m=b.length,L=Array.from({length:n+1},()=>Array(m+1).fill(0));
  const q=(x,y)=>x.toLowerCase()===y.toLowerCase();
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=q(a[i],b[j])?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  let i=0,j=0,A='',B='';
  while(i<n||j<m){ if(i<n&&j<m&&q(a[i],b[j])){A+=esc(a[i]);B+=esc(b[j]);i++;j++;} else if(j>=m||(i<n&&L[i+1][j]>=L[i][j+1])){A+=`<u>${esc(a[i++])}</u>`;} else B+=`<s>${esc(b[j++])}</s>`; }
  return [A,B];
}

/* ---------- shared pieces ---------- */
const pic = w => `<div class="pic" data-n="${w.e.length}" role="img" aria-label="Picture for ${esc(w.w)}">${SC(w.sc)}<div class="act" aria-hidden="true">${w.e.map(x=>`<span>${esc(x)}</span>`).join('')}</div></div>`;
const picQ = w => pic(w).replace(/aria-label="[^"]*"/,'aria-label="Picture clue"');
const sent = w => esc(w.s).replace(/\*([^*]+)\*/,'<mark>$1</mark>');
const cloze = w => esc(w.s).replace(/\*([^*]+)\*/,'<mark>&nbsp;_____&nbsp;</mark>');
const plain = w => w.s.replace(/\*/g,'');
const big = w => `<h2 class="word" style="--n:${Math.max(...w.w.split(/[\s-]/).map(x=>x.length))}">${esc(w.w)}</h2>`; // long words shrink to fit, never break
const srcName = w => w.src==='I'?`IELTS listening: ${w.cat}`:'Word Smart';
const bn = w => st.set.bangla&&w.b?`<div class="bn" lang="bn">${esc(w.b)}</div>`:'';
function card(w){
  return `<article class="wc"><div class="wl"><div class="pile">${pic(w)}</div><p class="cap">${sent(w)}</p></div><div class="wr">
  ${big(w)}<div class="syl">${esc(w.syl).replace(/·/g,' · ')} <span class="small">${esc(w.pos)}</span></div>
  <div class="row" style="margin-top:12px"><button class="btn alt" data-say="${esc(w.w)}">${ICON('vol')}Hear it</button><button class="btn alt" data-say="${esc(w.w)}" data-slow="1">${ICON('slow')}Slowly</button><button class="btn alt" data-say="${esc(plain(w))}">${ICON('quote')}Sentence</button></div>
  <p class="mean">${esc(w.m)}</p>${bn(w)}
  <div class="trick"><b>${w.src==='I'?'Spelling trick':'Memory trick'}:</b> ${esc(w.t)}</div>
  ${w.syn?`<p class="tags">${w.src==='I'?'Also':'Same meaning'}: ${esc(w.syn).replace(' / ','. <b>Opposite:</b> ')}</p>`:''}<p class="tags">${esc(srcName(w))}</p></div></article>`;
}
document.addEventListener('click',e=>{ const b=e.target.closest('[data-say]'); if(b) say(b.dataset.say,!!b.dataset.slow); });

/* ---------- the activity player ---------- */
let keys=null, clock=null, live=false;
document.addEventListener('keydown',e=>{ if(keys && !e.ctrlKey&&!e.metaKey&&!e.altKey) keys(e); });
function stop(){ keys=null; clearInterval(clock); live=false; synth?.cancel(); }
const syns=w=>w.syn.toLowerCase().split(' / ')[0].split(/,\s*/).filter(Boolean);
const choices=(w,f,near=true)=>{ // believable wrong answers: same list, same part of speech, not a synonym
  const syn=w.syn.toLowerCase(), mine=syns(w), pool=shuffle(W.filter(x=>x.id!==w.id&&x.src===w.src&&f(x)!==f(w)&&!syn.includes(x.w.toLowerCase())&&!x.syn.toLowerCase().includes(w.w.toLowerCase())&&!syns(x).some(y=>mine.includes(y))));
  const same=pool.filter(x=>x.pos===w.pos), kin=w.cat&&near?same.filter(x=>x.cat===w.cat):[], out=[w];
  for(const x of [...kin,...(near?same:same.filter(x=>!w.cat||x.cat!==w.cat)),...pool]){ if(out.length===4)break; if(!out.some(o=>f(o)===f(x))) out.push(x); }
  return shuffle(out);
};
const Q={
  card:id=>({k:'card',id}), mean:id=>({k:'mean',id}), gap:id=>({k:'gap',id}), hear:id=>({k:'hear',id}), spell:id=>({k:'spell',id}), hole:id=>({k:'hole',id})
};
function holes(w){ // hide the letters people usually get wrong
  const s=w.w, hit=new Set(), re=/(.)\1|ie|ei|ough|ph|sc|ck|gh|ae|ou|ia|io|ua|ea|[aeiou](?=n[ct])|[aeiou](?=bl[ey])|[aeiou](?=r)|kn|wh|mn|rh/gi; let m;
  while((m=re.exec(s))&&hit.size<4) for(let i=0;i<m[0].length;i++) if(/[a-z]/i.test(s[m.index+i])) hit.add(m.index+i);
  if(hit.size<2) [...s].forEach((c,i)=>{ if(i&&/[aeiou]/i.test(c)&&hit.size<3) hit.add(i); });
  if(!hit.size) hit.add(s.length-1);
  return [...s].map((c,i)=>hit.has(i)?'_':c).join(' ');
}
const skipB='<button type="button" class="btn quiet" id="skip">I don’t know, skip</button>';
/* opts: title, exam (no feedback, one try), minutes, done(result), onAnswer(id,ok,kind), exit */
function play(list, opts){
  stop(); live=true;
  let born=0, i=0, right=0, asked=0; const total=list.filter(q=>q.k!=='card').length, wrong=[], seen=new Set(), end=opts.minutes?Date.now()+opts.minutes*6e4:0; list=[...list];
  const finish=()=>{ stop(); opts.done({right,total,wrong}); };
  const next=()=>{ i++; i<list.length?show():finish(); };
  if(end) clock=setInterval(()=>{ const s=Math.max(0,Math.round((end-Date.now())/1000)), c=$('#clock'); if(c)c.textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`; if(!s){ for(const q of list.slice(i)) if(q.k!=='card'){wrong.push({id:q.id,k:q.k,got:'(no time)'});opts.onAnswer?.(q.id,false,q.k);} finish(); } },500);
  function settle(q,ok,got){
    const first=!q.again; if(first){ asked++; if(ok) right++; else wrong.push({id:q.id,k:q.k,got}); opts.onAnswer?.(q.id,ok,q.k); touch(); }
    if(!ok){ if(first||q.k==='spell') missed(q.id, q.k==='spell'||q.k==='hole'?got:''); if(!opts.exam) list.splice(Math.min(list.length,i+4),0,{...q,again:true}); }
    else if((q.k==='spell')&&first) fixed(q.id);
    save();
  }
  function show(){
    const q=list[i], w=BY[q.id];
    if(!$('#q')) app.innerHTML=`<section class="band"><div class="stage"><div class="top"><button class="btn quiet" id="quit">${ICON('x')}Leave</button><div class="bar" role="progressbar" aria-label="Progress" ><i></i></div><b id="cnt"></b><b id="clock"></b></div><div id="q"></div></div></section>`;
    const bar=$('.stage .bar'), quit=$('#quit'), el=$('#q'); born=performance.now(); // the frame stays; only the question changes
    bar.setAttribute('aria-valuenow',i); bar.setAttribute('aria-valuemax',list.length); bar.firstElementChild.style.width=i/list.length*100+'%'; $('#cnt').textContent=`${i+1} of ${list.length}`; if(!end) $('#clock').textContent='';
    let sure=!end; quit.innerHTML=ICON('x')+(end?'Leave exam':'Leave');
    quit.onclick=()=>{ if(!sure){ sure=true; quit.textContent='Press again to leave'; toast('If you leave now, this exam is not saved.'); return; } stop(); (opts.exit||(()=>route()))(); };
    if(scrollY) scrollTo(0,0);
    if(i&&!matchMedia('(prefers-reduced-motion:reduce)').matches) el.animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:170,easing:'ease-out'});
    if(q.k==='card'){
      el.innerHTML=card(w)+`<div class="foot"><button class="btn alt" id="back" ${i&&list[i-1].k==='card'?'':'disabled'}>Back</button><button class="btn" id="go">I have it, next${ICON('next')}</button></div>`;
      $('#go').onclick=next; $('#back').onclick=()=>{i--;show();}; keys=e=>{ if(e.key==='Enter'&&e.target.tagName!=='BUTTON') next(); };
      say(w.w); return;
    }
    if(q.k==='spell'||q.k==='hole') return typed(q,w,el);
    const T={mean:['What does this word mean?',`${big(w)}<button class="btn alt" data-say="${esc(w.w)}">${ICON('vol')}Hear it</button>`,x=>x.m],
      gap:['Which word completes the sentence?',picQ(w)+`<p class="cap">${cloze(w)}</p>`,x=>x.w],
      hear:['Listen. What does the word mean?',`<button class="btn bigplay" data-say="${esc(w.w)}">${ICON('vol')}Play the word</button>`,x=>x.m]}[q.k];
    const f=T[2], o=choices(w,f,q.k!=='gap');
    el.innerHTML=`<div class="qg"><div class="qa ${q.k==='mean'||q.k==='hear'?'plainq':''}">${T[1]}</div><div class="qb"><p class="ask">${T[0]}</p><div class="opts">${o.map((x,n)=>`<button class="opt" data-i="${n}"><i>${n+1}</i><span>${esc(f(x))}</span></button>`).join('')}</div>${opts.exam?skipB:''}<div id="fb" aria-live="polite"></div></div></div>`;
    if($('#skip')) $('#skip').onclick=()=>{ if(over) return; over=true; settle(q,false,''); next(); };
    if(q.k==='hear') say(w.w);
    let over=false;
    const pick=n=>{ if(over||!o[n]||performance.now()-born<250)return; over=true; const ok=o[n].id===w.id; settle(q,ok,f(o[n])); // a double click must not answer the next question
      if(opts.exam){ $$('.opt',el)[n].classList.add('pickd'); const at=i; setTimeout(()=>{ if(live&&i===at&&el.isConnected) next(); },200); return; }
      $$('.opt',el).forEach((b,k)=>{b.disabled=true; if(o[k].id===w.id)b.classList.add('good'); else if(k===n)b.classList.add('bad');});
      $('#fb').innerHTML=`<div class="fb ${ok?'':'no'}"><p><b>${ok?'Correct.':`It is “${esc(w.w)}”.`}</b> ${ok?'':esc(w.m)}</p>${ok?'':`<p>${esc(w.t)}</p>`}</div><div class="foot"><span></span><button class="btn" id="go">Next</button></div>`;
      $('#go').onclick=next; $('#go').focus(); $('#fb').scrollIntoView({block:'nearest'}); if(q.k!=='hear'&&q.k!=='mean') say(w.w); };
    $$('.opt',el).forEach(b=>b.onclick=()=>pick(+b.dataset.i));
    keys=e=>{ if(!over&&/^[1-4]$/.test(e.key)) pick(+e.key-1); };
  }
  function typed(q,w,el){
    const hole=q.k==='hole';
    el.innerHTML=`<div class="qg"><div class="qa">${opts.exam?'':picQ(w)}<p class="mean">${esc(w.m)}</p>${opts.exam?'':bn(w)}<p class="cap">${cloze(w)}</p></div><div class="qb"><div class="row"><button class="btn alt" data-say="${esc(w.w)}" id="p1">${ICON('vol')}Play</button><button class="btn alt" data-say="${esc(w.w)}" data-slow="1">${ICON('slow')}Slowly</button><button class="btn alt" data-say="${esc(plain(w))}">${ICON('quote')}Sentence</button></div>
      ${hole?`<p class="diff" aria-label="Word with missing letters">${esc(holes(w))}</p>`:''}
      <form id="f"><label class="ask" for="ans" style="display:block">${hole?'Type the whole word':'Listen and spell the word'}</label><input class="type" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><div class="foot">${opts.exam?skipB:'<button type="button" class="btn quiet" id="hint">Show first letters</button>'}<button class="btn">${opts.exam?'Next'+ICON('next'):'Check'}</button></div></form><div id="fb" aria-live="polite"></div></div></div>`;
    const inp=$('#ans'); inp.focus({preventScroll:true}); say(w.w);
    let stage=0, hinted=false;
    if($('#skip')) $('#skip').onclick=()=>{ settle(q,false,''); next(); };
    if($('#hint')) $('#hint').onclick=()=>{ hinted=true; inp.value=w.w.slice(0,Math.min(3,Math.ceil(w.w.length/2))); inp.focus(); };
    $('#f').onsubmit=e=>{ e.preventDefault(); const v=inp.value.trim(); if(!v){toast('Type the word first.');return;}
      const r=check(w,v);
      if(stage===1){ if(r.ok) next(); else { toast('Not yet. Copy it letter by letter.'); inp.select(); } return; }
      settle(q,r.ok&&!(hinted&&q.again),v);
      if(opts.exam) return next();
      if(r.ok){ inp.disabled=true; $('#f .foot').hidden=true; $('#f .foot').style.display='none'; $('#fb').innerHTML=`<div class="fb"><p><b>Correct: ${esc(w.w)}</b></p>${r.note?`<p>${esc(r.note)}</p>`:''}</div><div class="foot"><span></span><button class="btn" id="go">Next</button></div>`; $('#go').onclick=next; $('#go').focus(); }
      else { stage=1; const [A,B]=diff(w.w,v); $('#hint')?.remove(); inp.value=''; $('#fb').innerHTML=`<div class="fb no"><p>You wrote: <span class="diff">${B}</span></p><p>Correct: <span class="diff">${A}</span></p><p class="syl">${esc(w.syl).replace(/·/g,' · ')}</p><p>${esc(w.t)}</p><p><b>Now type it correctly to continue.</b></p></div>`; inp.focus({preventScroll:true}); $('#fb').scrollIntoView({block:'nearest'}); }
    };
  }
  show();
}

/* ---------- today's lesson ---------- */
/* IELTS words are always typed; only Word Smart words get meaning questions with choices */
const pick3=(id,i)=>[Q.mean,Q.gap,Q.hear][i%3](id), test=(id,i)=>BY[id].src==='I'||i%2?Q.spell(id):pick3(id,i>>1);
function startPart(n){
  const c=current(true); if(!c) return; const ids=parts(c)[n], list=[];
  for(let i=0;i<ids.length;i+=5){ const five=ids.slice(i,i+5); list.push(...five.map(Q.card),...shuffle(five).map((x,k)=>BY[x].src==='I'?Q.hole(x):pick3(x,k))); }
  list.push(...shuffle(ids).map(Q.spell));
  play(list,{done:r=>{ c.part=Math.max(c.part,n+1); save(); result(['Morning','Afternoon','Evening'][n]+' words finished',r,c.part<parts(c).length?['Rest, then come back for the next set of words.','Back to today','#home']:['All of today’s words are in. The night test locks them into memory.','Back to today','#home']); }});
}
function nightTest(){
  const c=st.cur; if(!c) return;
  play([...(c.extra||[]).map(Q.card),...shuffle(c.ids).map(test)],{done:r=>{
    const bad=new Set(r.wrong.map(x=>x.id)); for(const id of c.ids) st.w[id]={b:bad.has(id)?0:1,due:addD(today(),bad.has(id)?1:3)};
    st.lessons.push({date:today(),ids:c.ids,right:r.right,total:r.total}); st.cur=null; save();
    result('Day '+st.lessons.length+' complete',r,['These words will come back for review just before you would forget them.','Back to today','#home']); }});
}
function review(){ const d=due(); play(shuffle(d).map((w,i)=>st.miss[w.id]?Q.spell(w.id):test(w.id,i)),{onAnswer:mark,done:r=>result('Review finished',r,['Words you missed return tomorrow. The rest wait longer.','Back to today','#home'])}); }
function weekExam(all){
  const ids=all?learned().map(w=>w.id):weekLessons().flatMap(l=>l.ids); if(!ids.length) return;
  const weak=shuffle(ids.filter(i=>st.miss[i])), rest=shuffle(ids.filter(i=>!st.miss[i])), pick=shuffle([...weak.slice(0,25),...rest].slice(0,50));
  const ie=pick.filter(i=>BY[i].src==='I'), ws=pick.filter(i=>BY[i].src==='W');
  const list=[...ie.map(Q.spell),...ws.map((id,i)=>[Q.mean,Q.gap,Q.spell][i%3](id))];
  play(list,{exam:true,minutes:Math.max(5,Math.ceil(list.length*.6)),onAnswer:mark,done:r=>{
    st.exams.push({date:today(),right:r.right,total:r.total,weekly:!all,upto:all?undefined:st.lessons.length}); save();
    const p=Math.round(r.right/r.total*100); result(all?'Full exam finished':'Weekly exam finished',r,[p>=80?'You passed. Start the next week with confidence.':'The pass mark is 80%. Practise the words below, then take the full exam to try again.','Back to today','#home']); }});
}
function result(title,r,[msg,btn,href]){
  const p=r.total?Math.round(r.right/r.total*100):100, u=[...new Map(r.wrong.map(x=>[x.id,x])).values()];
  app.innerHTML=`<section class="band ph res ${p>=80?'h-win':'h-try'}">${p>=80?Art.confetti():''}<div class="phi"><h1>${esc(title)}</h1><div class="pht"><div class="score">${Art.ring(p,p>=80)}<p>${r.right} of ${r.total} right first time. ${esc(msg)}</p></div><div class="row"><a class="btn" href="${href}" id="ok">${esc(btn)}</a>${u.length?'<button class="btn alt" id="redo">Practise the missed words</button>':''}</div></div>${Art.spot(p>=80?'win':'tryagain')}</div></section>
  ${u.length?`<section class="band"><h2>Words to look at again</h2><div class="list">${u.map(x=>item(BY[x.id],!x.got?`You skipped this one. ${BY[x.id].m}`:x.k==='spell'||x.k==='hole'?`You wrote: ${x.got}`:BY[x.id].m)).join('')}</div></section>`:''}`;
  $('#ok').onclick=e=>{ if(location.hash===href||(!location.hash&&href==='#home')){e.preventDefault();route();} };
  if($('#redo')) $('#redo').onclick=()=>practise(u.map(x=>x.id)); wire(); scrollTo(0,0);
}
const practise=ids=>play(ids.flatMap(id=>[Q.card(id)]).concat(shuffle(ids).map(Q.hole),shuffle(ids).map(Q.spell)),{done:r=>result('Practice finished',r,['A word leaves your mistakes list after you spell it right three times.','See my mistakes','#mistakes'])});
const item=(w,sub)=>`<button class="item" data-w="${esc(w.id)}"><span class="em ${w.src}" aria-hidden="true">${esc(w.e[0])}</span><span><b>${esc(w.w)}</b><small>${esc(sub??w.m)}</small></span></button>`;
function wire(){ $$('[data-w]').forEach(b=>b.onclick=()=>one(b.dataset.w)); }
function one(id){ const back=[...app.childNodes], y=scrollY; app.replaceChildren(); const s=document.createElement('section'); s.className='band'; s.innerHTML=`<div class="stage"><button class="btn quiet" id="bk">Back to the list</button>${card(BY[id])}<div class="foot"><span></span><button class="btn" id="sp">Practise spelling it</button></div></div>`; app.append(s); scrollTo(0,0); say(BY[id].w);
  $('#bk').onclick=()=>{app.replaceChildren(...back);scrollTo(0,y);}; $('#sp').onclick=()=>play([Q.hole(id),Q.spell(id)],{done:()=>one2(id)}); }
const one2=id=>{ route(); toast(`Good work on “${BY[id].w}”.`); };

/* ---------- pages ---------- */
const road=(done,total)=>Art.road(done,total,lastExamN());
/* coloured page top with its own illustration */
const top_=(k,art,h,body='')=>`<section class="band ph ${k}"><div class="phi"><h1>${h}</h1><div class="pht">${body}</div>${Art.spot(art)}</div></section>`;
const PAGES={
  home(){
    const total=Math.max(1,7-st.set.exam.length), wk=weekLessons().length, ex=isExamDay(today())&&wk, dn=doneToday(), going=st.cur&&(st.cur.part||st.cur.early), rest=isExamDay(today())&&!going&&st.exams.some(x=>x.weekly&&x.date===today()), c=(ex||rest)&&!going?null:current(), d=due(), L=learned().length;
    const examReady=wk>=total||ex; let h,t;
    if(examReady&&!(c&&c.part)) { h='Exam day'; t=`${plural(weekLessons().flatMap(l=>l.ids).length,'word')} from this week. The pass mark is 80%.`; }
    else if(c){ h=`Day ${st.lessons.length+1}: ${c.ids.length} new words`; t=c.part?'You have started. Carry on from where you stopped.':'Three small sets, then one night test. That is the whole job.'; }
    else if(rest){ h='Exam done, enjoy your rest'; t='New words start on your next learning day.'; }
    else if(dn){ h='Today is done'; t='Rest helps memory. Come back tomorrow for the next words.'; }
    else { h='You have learned every word'; t='Keep reviewing and take full exams until your test day.'; }
    const P=c?parts(c):[], nm=['Morning','Afternoon','Evening'];
    app.innerHTML=`<section class="hero t-${Art.now()}">${road(Math.min(wk,total),total)}<div class="say"><h1>${h}</h1><p>${t}</p><div class="row">${examReady&&!(c&&c.part)?'<button class="btn" id="exam">Start the weekly exam</button>':c?`<button class="btn" id="main">${c.part>=P.length?'Take the night test':c.part?'Continue':'Start the first set'}</button>`:(dn||rest)&&queue().length?'<button class="btn alt" id="extra">Learn tomorrow’s words now</button>':''}${d.length?`<button class="btn alt" id="rev">Review ${plural(d.length,'old word')}</button>`:''}</div></div></section>
    ${c?`<section class="band mist"><h2>Your day in four steps</h2><ol class="parts">${P.map((ids,i)=>`<li class="${i<c.part?'done':i===c.part?'now':''}">${Art.day(i)}<span class="pst">${i<c.part?ICON('check')+'Done':i===c.part?'Now':ICON('lock')+'Next'}</span><b>${nm[i]}</b><p>${plural(ids.length,'word')}: ${esc(ids.slice(0,3).map(x=>BY[x].w).join(', '))}…</p><button class="btn ${i===c.part?'':'alt'}" data-p="${i}" ${i>c.part?'disabled':''}>${i<c.part?'Do it again':'Learn'}</button></li>`).join('')}<li class="${c.part>=P.length?'now':''}">${Art.day(3)}<span class="pst">${c.part>=P.length?'Now':ICON('lock')+'Last'}</span><b>Night test</b><p>All ${c.ids.length} words, mixed. IELTS: spelling. Word Smart: meaning and spelling.</p><button class="btn ${c.part>=P.length?'':'alt'}" id="night" ${c.part>=P.length?'':'disabled'}>Test me</button></li></ol></section>`:''}
    <section class="band"><div class="two"><div class="strk">${Art.flame(streak()>0)}<div><h2>${streak()?`${plural(streak(),'study day')} in a row`:'Start your streak today'}</h2><p>${st.days[today()]?'Today counts. Come back tomorrow to keep the flame.':`Answer one question today to ${streak()?'keep':'light'} the flame.`}</p><ol class="wk">${Array.from({length:7},(_,i)=>addD(today(),i-6)).map(x=>`<li class="${st.days[x]?'on':isExamDay(x)?'rest':''} ${x===today()?'td':''}"><i>${st.days[x]?ICON('check'):''}</i>${DN[pd(x).getDay()].slice(0,3)}</li>`).join('')}</ol></div></div>
    <div><h2>${L} of ${W.length} words learned</h2><div class="bar big"><i style="width:${L/W.length*100}%"></i></div><div class="links"><a href="#stack">${ICON('stack')}<span><b>Card stack</b>Flip and swipe today’s words</span></a><a href="#mistakes">${ICON('fix')}<span><b>${plural(Object.keys(st.miss).length,'word')} to fix</b>Spellings that need care</span></a></div></div></div></section>
    <section class="band tipb"><div><h2>Say it, see it, spell it</h2><p>For each word, look at the picture, say the word aloud twice, then cover it and write it once on paper. Writing by hand trains your spelling for the exam.</p></div></section>`;
    const on=(s,f)=>{const b=$(s); if(b) b.onclick=f;}; on('#main',()=>c.part>=P.length?nightTest():startPart(c.part)); on('#exam',()=>weekExam()); on('#rev',review); on('#night',nightTest); on('#extra',()=>{const k=current(true); if(k){k.early=true;save();} PAGES.home();}); $$('[data-p]').forEach(b=>b.onclick=()=>startPart(+b.dataset.p));
  },
  plan(){
    const f=forecast(), last=f.at(-1), s=st.set, left=W.length-learned().length, fin=last?.exam;
    let warn=''; if(s.date&&left){ const n=gap(today(),s.date); let days=0; for(let i=0;i<n;i++) if(!isExamDay(addD(today(),i)))days++; warn=n<=0?'Your exam date has passed. Change it below.':fin<=s.date?`You will finish ${plural(gap(fin,s.date),'day')} before your exam. Use them for full exams.`:`At this speed you will not finish before ${nice(s.date)}. You would need about ${Math.ceil(left/Math.max(1,days))} words a day, or put the more urgent list first.`; }
    app.innerHTML=`${top_('h-plan','plan',`${left?`All ${W.length} words by ${pd(fin).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`:'Every word is learned'}`,`<p>${s.perDay} words on each learning day, an exam on ${s.exam.map(x=>DN[x]).join(' and ')||'no fixed day'}. Miss a day and the plan simply moves; nothing is lost.</p>${warn?`<p><b>${esc(warn)}</b></p>`:''}`)}
    <section class="band setb"><details id="chg"><summary>${ICON('set')}<span><b>Change the plan</b>Words a day, exam day, Bangla, voice speed</span></summary><form class="set" id="set"><label for="pd">New words a day<input id="pd" type="number" min="6" max="90" value="${s.perDay}"></label><label for="od">Which list first<select id="od"><option value="mix">Both lists, half and half</option><option value="ielts">IELTS list first</option><option value="smart">Word Smart first</option></select></label><label for="dt">My real exam date (optional)<input id="dt" type="date" value="${esc(s.date)}"></label>
    <fieldset><legend class="lab" style="margin-bottom:8px">Exam and rest days</legend><div class="days">${DN.map((n,i)=>`<label for="d${i}"><input type="checkbox" id="d${i}" ${s.exam.includes(i)?'checked':''}>${n}</label>`).join('')}</div></fieldset>
    <fieldset><div class="days"><label for="bg"><input type="checkbox" id="bg" ${s.bangla?'checked':''}>Show Bangla meaning</label><label for="sl"><input type="checkbox" id="sl" ${s.slow?'checked':''}>Speak more slowly</label></div></fieldset><button class="btn">Save the plan</button></form></details></section>
    <section class="band"><h2>Every study day</h2><ol class="parts"><li>${Art.day(0)}<b>Morning</b><p>First third of the words. Pictures, quick quiz, then spelling.</p></li><li>${Art.day(1)}<b>Afternoon</b><p>Second third, the same way. Say each word aloud.</p></li><li>${Art.day(2)}<b>Evening</b><p>Last third, then review old words that are due.</p></li><li>${Art.day(3)}<b>Night test</b><p>All of the day’s words mixed. Missed words return tomorrow.</p></li></ol><p style="margin-top:20px">Learned words come back after about 3, 8, 21 and 60 days, up to 40 a day, so old words stay with you while new ones arrive.</p></section>
    <section class="band mist"><h2>Week by week</h2><ol class="weeks">${st.exams.filter(x=>x.weekly).map((x,i)=>`<li class="past"><b>Week ${i+1}</b><span>Exam taken ${nice(x.date)}</span><b>${Math.round(x.right/x.total*100)}%</b></li>`).join('')}${f.map((k,i)=>{ const n=st.exams.filter(x=>x.weekly).length+i+1, ws=k.lessons.flatMap(l=>l.words), cs=[...new Set(ws.filter(w=>w.src==='I').map(w=>w.cat))], sm=ws.filter(w=>w.src==='W'); return `<li class="${i?'':'now'}"><b>Week ${n}</b><span>${k.lessons.length?`${nice(k.lessons[0].day)} to ${nice(k.lessons.at(-1).day)}. `:''}${cs.length?`IELTS: ${esc(cs.join(', '))}. `:''}${sm.length?`Word Smart: ${esc(sm.slice(0,3).map(w=>w.w).join(', '))} and ${sm.length-Math.min(3,sm.length)} more.`:''}</span><span>${ws.length} words<br><b>Exam ${nice(k.exam)}</b></span></li>`; }).join('')}</ol></section>`;
    $('#od').value=s.order;
    $('#set').onsubmit=e=>{ e.preventDefault(); const n=Math.round(+$('#pd').value), ex=DN.map((_,i)=>i).filter(i=>$('#d'+i).checked); if(!(n>=6&&n<=90))return toast('Choose between 6 and 90 words a day.'); if(ex.length>5)return toast('Leave at least two days for learning.');
      const ch=n!==s.perDay||$('#od').value!==s.order; Object.assign(s,{perDay:n,order:$('#od').value,exam:ex,date:$('#dt').value,bangla:$('#bg').checked,slow:$('#sl').checked}); if(ch&&st.cur&&!st.cur.part) st.cur=null; save(); toast(ch&&st.cur?'Saved. Today’s words stay the same; the change starts next lesson.':'Plan saved.'); PAGES.plan(); };
  },
  games(){
    const L=learned(), cur=st.cur?st.cur.ids.slice(0,st.cur.part*Math.ceil(st.cur.ids.length/3)).map(i=>BY[i]):[], known=[...L,...cur], pool=known.length>=12?known:W.filter(w=>w.src==='I'&&w.w.length>5);
    const G=[['bee','Spelling bee','Hear a word and spell it. One mistake ends the run.',BY['I:competition']],['match','Beat the clock','Join six words to their meanings as fast as you can.',BY['W:kinetic']],['hole','Missing letters','The tricky letters have vanished. Put them back.',BY['I:archaeology']],['mean','Meaning check','Read a Word Smart word and choose its meaning.',BY['W:ephemeral']],['gap','Sentence builder','Choose the Word Smart word that completes the story.',BY['I:literature']],['full','Full exam','Fifty questions from everything you have learned.',BY['I:certificate']]];
    app.innerHTML=`${top_('h-games','games','Games',`<p>${known.length>=12?`Played with the ${known.length} words you have met so far.`:'Played with sample IELTS words until you have learned 12 of your own.'}</p>`)}<section class="band"><div class="games">${G.map(g=>`<button class="game" data-g="${g[0]}" ${g[0]==='full'&&!L.length?'disabled':''}>${pic(g[3]||W[0])}<div class="t"><b>${g[1]}</b>${g[0]==='full'&&!L.length?'Opens after your first full day.':g[2]}${st.best[g[0]]?`<div class="small">Best: ${st.best[g[0]]}${g[0]==='match'?' seconds':' in a row'}</div>`:''}</div></button>`).join('')}</div></section>`;
    $$('[data-g]').forEach(b=>b.onclick=()=>{ const g=b.dataset.g, smart=()=>{ const k=known.filter(w=>w.src==='W'); return shuffle(k.length>=10?k:WS).map(w=>w.id); }, ids=shuffle(pool).map(w=>w.id), home=()=>PAGES.games(); if(g==='bee')bee(ids); else if(g==='match')match(ids); else if(g==='full')weekExam(true); else play((g==='hole'?ids:smart()).slice(0,10).map(Q[g]),{exit:home,done:r=>result('Round finished',r,['Play again whenever you have five minutes.','More games','#games'])}); });
  },
  mistakes(){
    const M=Object.entries(st.miss).filter(([id])=>BY[id]).sort((a,b)=>b[1].n-a[1].n);
    app.innerHTML=M.length?`${top_('h-mist','mistakes',`${plural(M.length,'word')} to fix`,`<p>Most missed first. Spell a word right three times and it leaves this page.</p><button class="btn" id="fix">Practise ${Math.min(10,M.length)===1?'it':`the top ${Math.min(10,M.length)}`}</button>`)}<section class="band"><div class="list">${M.map(([id,m])=>item(BY[id],`${m.got?`You wrote: ${m.got}. `:''}Missed ${plural(m.n,'time')}.`)).join('')}</div></section>`
      :`<section class="band"><div class="empty">${pic(BY['I:proofreading']||W[0])}<h1>No mistakes yet</h1><p>When you miss a word, it comes here with the exact spelling you typed, so you can see which letters went wrong.</p><a class="btn" href="#home">Go to today’s words</a></div></section>`;
    if($('#fix')) $('#fix').onclick=()=>practise(M.slice(0,10).map(x=>x[0])); wire();
  },
  words(){
    let n=60; const cats=[...new Set(IE.map(w=>w.cat))];
    app.innerHTML=`${top_('h-words','words',`All ${W.length} words`,'<p>Look up any word, hear it, and practise its spelling.</p>')}<section class="band fil"><div class="filters"><input class="search" id="s" type="search" placeholder="Search a word, meaning or Bangla" aria-label="Search words"><select id="c" aria-label="List"><option value="">Both lists</option><option value="W">Word Smart (${WS.length})</option><option value="I">IELTS (${IE.length})</option>${cats.map(c=>`<option value="c:${esc(c)}">IELTS: ${esc(c)}</option>`).join('')}</select><select id="k" aria-label="Progress"><option value="">Any progress</option><option value="new">Not learned yet</option><option value="known">Learned</option><option value="miss">Missed</option></select></div><p class="small" id="n" style="margin-top:14px"></p></section><section class="band"><div class="list" id="l"></div><p style="text-align:center;margin:24px auto"><button class="btn alt" id="more">Show more</button></p></section>`;
    const draw=()=>{ const s=$('#s').value.trim().toLowerCase(), c=$('#c').value, k=$('#k').value;
      let r=W.filter(w=>(!c||(c[1]===':'?w.src==='I'&&w.cat===c.slice(2):w.src===c))&&(!k||(k==='new'?!st.w[w.id]:k==='known'?st.w[w.id]:st.miss[w.id]))&&(!s||w.w.toLowerCase().includes(s)||w.m.toLowerCase().includes(s)||w.b.includes(s)));
      if(s) r.sort((a,b)=>b.w.toLowerCase().startsWith(s)-a.w.toLowerCase().startsWith(s));
      $('#n').textContent=r.length?plural(r.length,'word'):'No word matches. Try fewer letters.'; $('#l').innerHTML=r.slice(0,n).map(w=>item(w)).join(''); $('#more').hidden=r.length<=n; $('#more').style.display=r.length<=n?'none':''; wire(); };
    $('#s').oninput=$('#c').onchange=$('#k').onchange=()=>{n=60;draw();}; $('#more').onclick=()=>{n+=60;draw();}; draw();
  },
  progress(){
    const L=learned(), box=[0,0,0]; L.forEach(w=>{const b=st.w[w.id].b; box[b<2?0:b<3?1:2]++;}); const E=st.exams.slice(-8), days=Array.from({length:14},(_,i)=>addD(today(),i-13)), mx=Math.max(1,...days.map(d=>st.days[d]||0));
    app.innerHTML=`${top_('h-prog','progress',L.length?`${L.length} words learned, ${W.length-L.length} to go`:'Your progress starts today',`<div class="nums"><div><b>${box[0]}</b>new in memory</div><div><b>${box[1]}</b>getting strong</div><div><b>${box[2]}</b>long-term</div><div><b>${L.filter(w=>w.src==='I').length}</b>of ${IE.length} IELTS</div><div><b>${L.filter(w=>w.src==='W').length}</b>of ${WS.length} Word Smart</div></div>`)}
    <section class="band"><div class="two"><div><h2>Questions answered, last 14 days</h2><div class="hist">${days.map(d=>`<div>${st.days[d]||''}<i style="height:${(st.days[d]||0)/mx*82}%"></i></div>`).join('')}</div><div class="lbl">${days.map(d=>`<span>${pd(d).getDate()}</span>`).join('')}</div></div><div><h2>Exam scores</h2>${E.length?`<div class="hist">${E.map(x=>{const p=Math.round(x.right/x.total*100);return `<div>${p}%<i style="height:${p*.82}%;${p>=80?'':'background:var(--coral)'}"></i></div>`}).join('')}</div><div class="lbl">${E.map(x=>`<span>${pd(x.date).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</span>`).join('')}</div><p class="small" style="margin-top:12px">Scores of 80% or more are a pass.</p>`:'<p>Your first weekly exam score will appear here.</p>'}</div></div></section>
    <section class="band mist"><h2>Keep your progress safe</h2><p>Progress is saved only in this browser, and clearing the browser deletes it. Download a backup each week. You can also use it to move to a phone or another computer.</p><div class="row"><button class="btn" id="ex">Download backup</button><label class="btn alt" for="im">Restore a backup<input type="file" id="im" accept=".json" style="position:absolute;opacity:0;width:1px"></label><button class="btn quiet" id="rs">Start over</button></div></section>`;
    $('#ex').onclick=()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(st)],{type:'application/json'})); a.download=`word-journey-${today()}.json`; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000); };
    $('#im').onchange=async e=>{ try{ const o=JSON.parse(await e.target.files[0].text()); if(o.v!==1||!o.w||!Array.isArray(o.lessons)||!o.set) throw 0; st={...fresh(),...o,set:{...fresh().set,...o.set}}; clean(st); save(); toast('Backup restored.'); PAGES.progress(); }catch{ toast('That file is not a Word journey backup.'); } };
    let sure=false; $('#rs').onclick=e=>{ if(!sure){sure=true;e.target.textContent='Press again to erase all progress';setTimeout(()=>{sure=false;if(e.target.isConnected)e.target.textContent='Start over';},4000);return;} st=fresh(); save(); location.hash='#home'; };
  }
};

/* ---------- two special games ---------- */
function bee(ids){ let n=0; const go=()=>{ const id=ids[n%ids.length]; play([Q.spell(id)],{exam:true,exit:()=>PAGES.games(),done:r=>{ if(r.right){ n++; toast(`${n} in a row`); go(); } else { const best=n>(st.best.bee||0); if(best){st.best.bee=n;save();} result(best&&n?`New best: ${n} in a row`:`You spelled ${n} in a row`,{right:n,total:n+1,wrong:r.wrong},['The word that stopped you is below.','More games','#games']); } }}); }; go(); }
function match(ids){
  stop(); live=true; const six=ids.slice(0,6).map(i=>BY[i]), t0=Date.now(); let sel=null, left=6, slips=0;
  app.innerHTML=`<section class="band mist"><div class="stage"><div class="top"><button class="btn quiet" id="quit">Leave</button><h2 style="margin:0;flex:1">Beat the clock</h2><b id="clock">0 s</b></div><div class="board">${['w','m'].map(k=>`<div class="col">${shuffle(six).map(w=>`<button class="tile" data-k="${k}" data-id="${esc(w.id)}">${esc(k==='w'?w.w:w.m)}</button>`).join('')}</div>`).join('')}</div></div></section>`;
  $('#quit').onclick=()=>{stop();PAGES.games();}; clock=setInterval(()=>{const c=$('#clock'); if(c)c.textContent=((Date.now()-t0)/1000|0)+' s';},250);
  $$('.tile').forEach(b=>b.onclick=()=>{ if(!sel||sel.dataset.k===b.dataset.k){ sel?.classList.remove('sel'); sel=b; b.classList.add('sel'); if(b.dataset.k==='w')say(BY[b.dataset.id].w); return; }
    const a=sel; sel=null; a.classList.remove('sel');
    if(a.dataset.id===b.dataset.id){ a.classList.add('gone'); b.classList.add('gone'); touch(); if(!--left){ const s=Math.round((Date.now()-t0)/1000), best=!st.best.match||s<st.best.match; if(best)st.best.match=s; save(); stop(); app.innerHTML=`<section class="band sun"><h1>${best?'New best time':'All matched'}</h1><p style="font:800 clamp(56px,11vw,110px)/1 var(--head);margin:0">${s} s</p><p>${slips?plural(slips,'wrong pair'):'No wrong pairs'}.</p><div class="row"><button class="btn" id="ag">Play again</button><button class="btn alt" id="mg">More games</button></div></section>`; $('#ag').onclick=()=>match(shuffle(ids)); $('#mg').onclick=()=>PAGES.games(); } }
    else { slips++; [a,b].forEach(x=>{x.classList.add('no');setTimeout(()=>x.classList.remove('no'),500);}); } });
}

/* ---------- router ---------- */
function route(){ stop(); const p=location.hash.slice(1), k=Object.hasOwn(PAGES,p)?p:'home'; $$('nav a').forEach(a=>{const on=a.hash==='#'+k; a.classList.toggle('on',on); on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');}); $('nav').classList.remove('open'); PAGES[k](); scrollTo(0,0); }
addEventListener('hashchange',route);
addEventListener('storage',e=>{ if(e.key===KEY&&e.newValue&&!live){ try{st=clean(JSON.parse(e.newValue));route();}catch{} } });
try{ ['word-journey-github','word-journey-github-mark'].forEach(k=>localStorage.removeItem(k)); }catch{} // GitHub saving was removed: forget any stored key
{ const a=JSON.stringify(st); if(JSON.stringify(clean(st))!==a) save(); }
route();
