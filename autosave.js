'use strict';
/* Saves all progress to the learner's own PRIVATE GitHub repository.
   Clearing the browser cannot touch it; connecting again brings everything back, on any device.
   The access key stays in this browser only. It is never put in the progress file, a backup, or these website files. */
(() => {
const API='https://api.github.com', FILE='progress.json', KEYS='word-journey-github', MARK='word-journey-github-mark', WAIT=15000;
let link=null, state='off', note='', when=0, sha=null, ready=false, timer=0, busy=null, ask=null, later_=0;
const store=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); v===null?localStorage.removeItem(k):localStorage.setItem(k,v); }catch{} return null; };
try{ link=JSON.parse(store(KEYS)); }catch{} if(!link?.repo||!link.key) link=null;

const full=o=>{ const f=fresh(); return clean({...f,...o,set:{...f.set,...o.set}}); };
const used=o=>!!(o.lessons.length||o.exams.length||Object.keys(o.days).length||Object.keys(o.prac||{}).length||o.cur?.part);
const sig=o=>{ const s=JSON.stringify([o.w,o.lessons,o.exams,o.miss,o.days,o.best,o.prac||{},o.set,o.cur?.part?o.cur:0]); let h=5381; for(let i=0;i<s.length;i++) h=(h*33^s.charCodeAt(i))>>>0; return h+'.'+s.length; };
const about=o=>`${plural(Object.keys(o.w).length,'word')} learned and ${plural(o.lessons.length,'day')} finished`;
const enc=t=>{ const b=new TextEncoder().encode(t); let s=''; for(let i=0;i<b.length;i+=8192) s+=String.fromCharCode(...b.subarray(i,i+8192)); return btoa(s); };
const dec=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0)));

class Stop extends Error{ constructor(kind,msg){ super(msg); this.kind=kind; } }
async function call(path,opt={}){
  const c=new AbortController(), t=setTimeout(()=>c.abort(),20000); let r;
  try{ r=await fetch(`${API}/repos/${link.repo}${path}`,{cache:'no-store',signal:c.signal,...opt,headers:{Accept:'application/vnd.github+json',Authorization:`Bearer ${link.key}`,'X-GitHub-Api-Version':'2022-11-28'}}); }
  catch{ throw new Stop('wait','GitHub cannot be reached. Your progress is safe in this browser and will be sent when the internet is back.'); }
  finally{ clearTimeout(t); }
  if(r.status===401) throw new Stop('key','GitHub did not accept the access key. It may be mistyped or expired. Make a new key and connect again.');
  if(r.status===429||(r.status===403&&(r.headers.get('retry-after')||r.headers.get('x-ratelimit-remaining')==='0'))||r.status>=500) throw new Stop('wait','GitHub is busy. Your progress is safe in this browser and will be sent soon.');
  if(r.status===403&&/rate limit|abuse/i.test(await r.clone().text())) throw new Stop('wait','GitHub is busy. Your progress is safe in this browser and will be sent soon.');
  if(r.status===403) throw new Stop('key','This access key cannot save files. Under Permissions, set Contents to “Read and write”.');
  return r;
}
async function checkRepo(){
  const r=await call(''); if(r.status===404) throw new Stop('key',`GitHub cannot find ${link.repo} with this key. Check the spelling, and that the key was given access to that repository.`);
  if(!r.ok) throw new Stop('wait','GitHub gave an unexpected answer. Try again in a minute.');
  if(!(await r.json()).private) throw new Stop('key','That repository is public, so anyone could read your progress. Make a private one and use that.');
}
async function read(){ // null = nothing saved yet
  const r=await call(`/contents/${FILE}`); if(r.status===404){ sha=null; return null; }
  if(!r.ok) throw new Stop('wait','GitHub gave an unexpected answer. Try again in a minute.');
  const j=await r.json(); let o; try{ o=JSON.parse(dec(j.content)); }catch{}
  if(!o||o.v!==1||!o.w||!Array.isArray(o.lessons)||!o.set) throw new Stop('key',`The file ${FILE} on GitHub is damaged, so nothing was changed. Open it on GitHub, choose History and restore an older version.`);
  sha=j.sha; return full(o);
}
async function send(){
  const s=sig(st), r=await call(`/contents/${FILE}`,{method:'PUT',body:JSON.stringify({message:`Progress: ${about(st)}`,content:enc(JSON.stringify(st)),...(sha?{sha}:{})})});
  if(r.status===409||r.status===422){ ready=false; return 'changed'; } // another device saved first
  if(r.status===404) throw new Stop('key','This access key cannot save files. Under Permissions, set Contents to “Read and write”.');
  if(!r.ok) throw new Stop('wait','GitHub gave an unexpected answer. It will be tried again.');
  sha=(await r.json()).content.sha; store(MARK,s); when=Date.now();
}
/* one job at a time */
const job=f=>{ const p=(busy||Promise.resolve()).then(async()=>{ if(!link) return; try{ await f(); }catch(e){ if(!(e instanceof Stop)) console.error(e); note=e instanceof Stop?e.message:'Something went wrong while saving. It will be tried again.'; const k=e.kind||'wait'; if(k==='key') ready=false; set(k); if(k==='wait') retry(); } }); busy=p; return p; };
const retry=()=>{ clearTimeout(later_); later_=setTimeout(()=>ready?flush():sync(),60000); };
const dirty=()=>sig(st)!==store(MARK);
const flush=()=>{ clearTimeout(timer); timer=0; return job(async()=>{ if(!ready||!dirty()) return; if(await send()==='changed') return meet(); set('on'); }); };
/* compare GitHub with this browser; never replace real progress without asking */
async function meet(){
  const f=await read(), a=f&&sig(f), b=sig(st), m=store(MARK);
  if(!f||!used(f)||a===b||(used(st)&&a===m)){ ready=true; if(a===b){ store(MARK,b); when=when||Date.now(); } else if(await send()==='changed') throw new Stop('wait','Another device is saving right now. It will be tried again.'); return set('on'); }
  ready=false; if(live){ clearTimeout(later_); later_=setTimeout(sync,4000); return; } // not in the middle of a lesson
  if(!used(st)||b===m) return adopt(f);
  ask=f; set('ask');
}
const sync=()=>job(meet);
function adopt(o){ st=full(o); plainSave(); store(MARK,sig(o)); ready=true; when=Date.now(); ask=null; state='on'; route(); toast('Your progress is loaded from GitHub.'); }

const plainSave=save;
save=function(){ plainSave(); if(ready&&!timer) timer=setTimeout(flush,used(st)?WAIT:0); }; // every save in the site also reaches GitHub
document.addEventListener('visibilitychange',()=>{ if(!link||state==='ask'||state==='key') return; if(document.hidden){ if(ready&&dirty()) flush(); } else if(!live) sync(); });
addEventListener('online',()=>{ if(link&&state==='wait') sync(); });
addEventListener('hashchange',()=>{ if(ready&&timer) flush(); });

async function connect(repo,key){
  repo=repo.trim().replace(/^https?:\/\/github\.com\//i,'').replace(/(\.git)?\/*$/,''); key=key.trim();
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo)) return oops('Write it as your-username/word-journey-data.'); if(!key) return oops('Paste the access key too.');
  link={repo,key}; sha=null; ready=false; store(MARK,''); set('busy');
  await job(async()=>{ await checkRepo(); await meet(); });
  if(state==='on'||state==='ask'){ store(KEYS,JSON.stringify(link)); if(state==='on') toast('Connected to GitHub.'); } else if(state!=='busy'){ const r=link.repo; link=null; ready=false; clearTimeout(later_); state='off'; show(); $('#ghr')&&($('#ghr').value=r); oops(note); }
}
const oops=m=>{ const e=$('#gherr'); if(e) e.textContent=m; };
function off(){ link=null; ready=false; sha=null; clearTimeout(timer); clearTimeout(later_); timer=0; store(KEYS,null); store(MARK,null); set('off'); toast('Disconnected. The copy on GitHub is still there.'); }

/* ---------- what the learner sees ---------- */
const NEW='https://github.com/new?name=word-journey-data&visibility=private&description=My+Word+journey+progress', TOK='https://github.com/settings/personal-access-tokens/new?name=Word+journey&description=Saves+my+vocabulary+progress&expires_in=366&contents=write';
const head=(ic,h,t,b='')=>`<div class="asi">${ICON(ic)}<h2>${h}</h2><p>${t}</p>${b}</div>`;
function panel(){
  const again='<button class="btn alt" data-as="off">Disconnect</button>', repo=link?`<b>${esc(link.repo)}</b>`:'';
  const s={
    on:()=>head('check','Saving to GitHub',`Your progress is in your private repository ${repo}${when?`, checked at ${new Date(when).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}`:''}. If you clear the browser or change device, connect again and everything comes back.`,`<div class="row"><button class="btn" data-as="now">Save now</button>${again}</div>`),
    busy:()=>head('again','Connecting to GitHub','This takes a few seconds.'),
    wait:()=>head('again','Waiting for GitHub',esc(note),`<div class="row"><button class="btn" data-as="retry">Try again</button>${again}</div>`),
    key:()=>head('lock','GitHub needs your attention',esc(note),'<div class="row"><button class="btn" data-as="off">Connect again</button></div>'),
    ask:()=>head('again','Which progress do you want to keep?',ask?`GitHub has ${about(ask)}. This browser has ${about(st)}. The other one will be replaced.`:'','<div class="row"><button class="btn" data-as="theirs">Use GitHub’s</button><button class="btn alt" data-as="mine">Keep this browser’s</button></div>'),
    off:()=>head('save','Save your progress on GitHub','Your progress then stays safe even if you clear the browser, and it is the same on your phone and computer.',
      `<ol class="ghs"><li><b>Make a private place for it</b><p>Open GitHub, keep <b>Private</b> selected and press Create repository.</p><a class="btn alt" href="${NEW}" target="_blank" rel="noopener">Create repository</a></li><li><b>Make an access key</b><p>Choose <b>Only select repositories</b>, pick word-journey-data, check that Contents is <b>Read and write</b>, then generate and copy the key.</p><a class="btn alt" href="${TOK}" target="_blank" rel="noopener">Create access key</a></li><li><b>Connect</b><form id="ghf"><label for="ghr">Repository<input id="ghr" name="username" autocomplete="username" placeholder="your-username/word-journey-data" autocapitalize="off" spellcheck="false"></label><label for="ghk">Access key<input id="ghk" name="password" type="password" autocomplete="current-password" placeholder="github_pat_…"></label><p id="gherr" role="alert"></p><button class="btn">Connect</button></form></li></ol><p class="small">Treat the key like a password: never share it or upload it. It is kept only in this browser. Let your password manager save it, so you can connect again easily.</p>`)
  }[state];
  return `<section class="band asv s-${state}" id="asv">${s()}</section>`;
}
function set(s){ state=s; if(s!=='ask') ask=null; show(); }
function show(){
  const old=$('#asv'), k=location.hash.slice(1)||'home'; if(live){ old?.remove(); return; }
  if(old&&state==='off'&&old.classList.contains('s-off')&&old.contains(document.activeElement)) return;
  old?.remove();
  if(k==='progress') $('#app>.ph')?.insertAdjacentHTML('afterend',panel());
  else if(k==='home'&&['wait','key','ask'].includes(state)) $('#app>.hero')?.insertAdjacentHTML('afterend',panel());
  else if(k==='home'&&state==='off'&&!used(st)) $('#app>.hero')?.insertAdjacentHTML('afterend',`<section class="band asv s-hint" id="asv"><p>${ICON('save')}<span>Used this website before? <a href="#progress">Bring your progress back from GitHub</a></span></p></section>`);
  if($('#ghf')) $('#ghf').onsubmit=e=>{ e.preventDefault(); connect($('#ghr').value,$('#ghk').value); };
}
for(const k of ['home','progress']){ const f=PAGES[k]; PAGES[k]=function(){ f.call(PAGES); show(); }; }
document.addEventListener('click',e=>{ const a=e.target.closest('[data-as]')?.dataset.as; if(!a) return;
  if(a==='off') off(); else if(a==='retry') sync(); else if(a==='now') job(async()=>{ await meet(); if(state==='on') toast('Saved to GitHub.'); });
  else if(a==='theirs'&&ask) adopt(ask); else if(a==='mine') job(async()=>{ if(await send()==='changed') return meet(); ready=true; set('on'); });
});
if(link) sync(); show();
window.autosave={state:()=>state,flush};
})();
