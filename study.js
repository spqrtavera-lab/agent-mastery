/* Study Session, progress, leeches. Generic study-science helpers; no personal data. */
let ss=null;
const SS_COST={card:20,q:40}; // seconds per card / question
function interleave(list){const out=[],rest=list.slice();let last=null;while(rest.length){let k=rest.findIndex(x=>x.m.id!==last);if(k<0)k=0;const x=rest.splice(k,1)[0];out.push(x);last=x.m.id;}return out;}
function mixedQs(n){
  const all=allQs(),weak=weakTopics().slice(0,3).map(x=>x.t),readMods=MODS.filter(m=>m.lessons.some(l=>S.read[l.id])).map(m=>m.id);
  let pool=[].concat(shuffle(missedDue()),shuffle(all.filter(x=>weak.includes(topicOf(x.m)))),shuffle(all.filter(x=>readMods.includes(x.m.id))),shuffle(all));
  const seen={};pool=pool.filter(x=>seen[x.id]?false:(seen[x.id]=1));
  return interleave(pool.slice(0,n));
}
function planSession(min){
  const sec=min*60,capC=Math.round(sec*0.4/SS_COST.card),due=shuffle(dueIds()).slice(0,capC);
  let ids=due.slice();
  if(ids.length<capC){const fresh=ALL_CARDS.filter(c=>!S.srs[c.id]).map(c=>c.id).slice(0,Math.min(8,capC-ids.length));ids=ids.concat(fresh);}
  const qn=Math.max(4,Math.round(sec*0.3/SS_COST.q)),qs=mixedQs(qn);
  const next=ALL_LESSONS.find(l=>!S.read[l.id]),stages=[];
  if(ids.length)stages.push({k:"cards",ids,label:"Flashcards: due first",min:Math.round(ids.length*SS_COST.card/60)});
  if(qs.length)stages.push({k:"quiz",qs,label:"Mixed quiz: weak topics first",min:Math.round(qs.length*SS_COST.q/60)});
  if(min>=25&&next){stages.push({k:"read",lid:next.id,label:"New: "+next.title,min:Math.max(5,next.minutes||6)});stages.push({k:"recall",label:"Close it and write what you remember",min:3});}
  return{min,stages,si:-1,start:Date.now(),cards:0,good:0,qn:0,qok:0};
}
function ssCard(){
  const dueN=dueIds().length;
  return `<div class="card"><div style="font-weight:700">Study session</div><div class="small muted" style="margin:4px 0 10px">Pick your time. The app builds the queue: ${dueN} card${dueN===1?"":"s"} due, a mixed quiz on your weak topics, then one new chapter.</div><div class="rowx">${[15,25,45,60].map(m=>`<button class="btn ${m===25?"primary":""}" onclick="ss=null;go('study/${m}')">${m} min</button>`).join("")}</div></div>`;
}
function ssAdvance(){ // finish current stage, route to next
  const st=ss.stages[ss.si];
  if(st&&st.k==="cards"&&sess){ss.cards+=sess.good+sess.again;ss.good+=sess.good;sess=null;}
  if(st&&st.k==="quiz"&&qz){ss.qn+=qz.qs.length;ss.qok+=qz.score;qz=null;}
  ss.si++;const n=ss.stages[ss.si];
  if(!n){return go("study/done");}
  if(n.k==="cards"){sess={mode:"ss",ids:n.ids,i:0,good:0,again:0};return go("cs/ss");}
  if(n.k==="quiz"){qz={mid:"ss",qs:n.qs,i:0,score:0,kn:0,pr:0,stage:"pick",elim:[],cur:null,picked:null};return go("quiz/ss");}
  if(n.k==="read")return go("l/"+n.lid);
  return go("study/recall");
}
function ssDecorate(v,r){
  if(!ss||r!=="l")return;const st=ss.stages[ss.si];if(!st||st.k!=="read")return;
  const b=document.createElement("button");b.className="btn primary";b.style.cssText="margin:14px 0 24px;width:100%";b.textContent="Done reading → close it and recall ›";b.onclick=()=>{S.read[st.lid]=S.read[st.lid]||today();save();ssAdvance();};v.appendChild(b);
}
function vStudy(v,arg){
  setTitle("Study session",ss?ss.min+" min plan":"Pick your time");
  if(arg==="done"){
    if(!ss)return go("today");
    const mins=Math.max(1,Math.round((Date.now()-ss.start)/60000));
    if(!ss.saved){ss.saved=true;S.sessions=S.sessions||[];S.sessions.push({d:today(),min:mins,cards:ss.cards,qn:ss.qn,qok:ss.qok});save();}
    const w=weakTopics()[0];
    v.innerHTML=`<div class="card score-big"><div class="pct">✓</div><div class="muted" style="margin-top:8px">${mins} min · ${ss.cards} cards (${ss.good} good) · quiz ${ss.qok}/${ss.qn}</div></div>
    <div class="card"><b>Tomorrow</b><div class="small muted" style="margin-top:4px">${w?`Weakest topic: ${esc(w.t)} (${Math.round(w.pct*100)}%). It will lead your next quiz.`:"Keep the streak. Due cards come first."}</div></div>
    <button class="btn primary" onclick="ss=null;go('today')">Done</button>`;return;}
  if(arg==="recall"){
    const k="recall|"+today();
    v.innerHTML=`<div class="card"><h3>Close the chapter. From memory:</h3><div class="small muted" style="margin:6px 0 10px">Write the three most important things you just read, in your own words. Checking yourself beats re-reading.</div><textarea class="notes" id="rc" placeholder="1. …&#10;2. …&#10;3. …">${esc((S.notes||{})[k]||"")}</textarea></div><button class="btn primary" id="rcGo">Finish session ›</button>`;
    $("#rc").oninput=e=>{S.notes[k]=e.target.value;save();};$("#rcGo").onclick=()=>ssAdvance();return;}
  if(!ss||(arg&&+arg&&ss.min!==+arg&&ss.si<0))ss=planSession(+arg||25);
  if(ss.si>=0&&!arg)return ssAdvance();
  v.innerHTML=`<div class="card"><h3>${ss.min}-minute session</h3><div class="small muted" style="margin:6px 0 10px">Order matters: retrieval first, mixed topics, then something new.</div>${ss.stages.map((s,i)=>`<div class="rr"><span class="l">${i+1}. ${esc(s.label)}</span><span class="v">~${s.min} min</span></div>`).join("")||'<div class="small muted">Nothing due yet. Read a chapter first.</div>'}</div>
  ${ss.stages.length?'<button class="btn primary" id="ssGo">Start ›</button>':'<button class="btn primary" onclick="ss=null;go(\'learn\')">Go to chapters</button>'}`;
  const g=$("#ssGo");if(g)g.onclick=()=>ssAdvance();
}
function leechHtml(id){
  const k="leech|"+id,n=(S.notes||{})[k]||"";
  return `<div class="card" style="border-color:var(--orange,#e6a23c)"><b>⚠ Leech card</b><div class="small muted" style="margin:4px 0 8px">You have missed this 4+ times. Repeating it won't fix it. Rewrite it in your own words or make a mnemonic, then keep it.</div><textarea class="notes" data-leech="${esc(id)}" placeholder="My version / mnemonic…">${esc(n)}</textarea></div>`;
}
function bindLeech(v){v.querySelectorAll("[data-leech]").forEach(t=>t.oninput=e=>{S.notes["leech|"+t.dataset.leech]=e.target.value;save();});}
function vProgress(v){
  setTitle("Progress","More");
  const days=[];for(let i=13;i>=0;i--){const d=dstr(Date.now()-i*DAY);days.push([d,(S.daily[d]||{}).cards||0,activeOn(d)]);}
  const wk=(a,b)=>{let c=0,q=0,qo=0,r=0,m=0;for(let i=a;i<b;i++){const d=dstr(Date.now()-i*DAY);c+=(S.daily[d]||{}).cards||0;const ql=(S.qlog||{})[d]||{n:0,ok:0};q+=ql.n;qo+=ql.ok;r+=Object.values(S.read).filter(x=>x===d).length;m+=(S.sessions||[]).filter(s=>s.d===d).reduce((t,s)=>t+s.min,0);}return{c,q,qo,r,m};};
  const t=wk(0,7),p=wk(7,14),seen=seenIds(),mature=seen.filter(id=>S.srs[id].i>=21).length;
  const leeches=ALL_CARDS.filter(c=>S.srs[c.id]&&S.srs[c.id].l>=4);
  const oc=Object.keys(S.qstat||{}).map(k=>[k,S.qstat[k].oc||0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  const delta=(a,b)=>a===b?"":` <span class="tiny muted">(${a>b?"+":""}${a-b} vs last week)</span>`;
  v.innerHTML=`<div class="card"><div class="label" style="margin-top:0">Last 14 days</div><div style="display:grid;grid-template-columns:repeat(14,1fr);gap:3px">${days.map(([d,n,a])=>`<div title="${d}: ${n} cards" style="height:26px;border-radius:5px;background:${a?(n>=10?'var(--green,#2ecc71)':'rgba(46,204,113,.45)'):'rgba(255,255,255,.07)'}"></div>`).join("")}</div></div>
  <div class="card"><div class="label" style="margin-top:0">This week</div>${rr("Study minutes (sessions)",t.m+" min"+delta(t.m,p.m))}${rr("Cards reviewed",t.c+"")+delta(t.c,p.c).replace(/^/,"")}${rr("Quiz questions",t.q+" · "+(t.q?Math.round(t.qo/t.q*100):0)+"% right")}${rr("Chapters read",t.r+"")}</div>
  <div class="card"><div class="label" style="margin-top:0">Memory</div>${rr("Cards started",seen.length+" of "+ALL_CARDS.length)}${rr("Mature (21+ day interval)",mature+"",'green')}${rr("Leeches (missed 4+ times)",leeches.length+"",leeches.length?'orange':'')}</div>
  <div class="card"><div class="label" style="margin-top:0">Modules</div>${MODS.map(m=>{const p=modProg(m.id),pc=Math.round(p.seen/Math.max(1,p.cards)*100);return `<div style="margin:8px 0"><div class="small" style="display:flex;justify-content:space-between"><span>${m.icon} ${esc(m.title)}</span><span class="muted">${p.read}/${p.total} read · ${pc}% cards</span></div><div class="bar" style="margin:4px 0 0"><i style="width:${pc}%"></i></div></div>`;}).join("")}</div>
  ${weakCardHtml()}
  ${oc.length?`<div class="card"><div class="label" style="margin-top:0">Sure, but wrong</div><div class="small muted" style="margin-bottom:6px">Confident misses are the costly ones. Re-read these topics.</div>${oc.slice(0,5).map(([k,n])=>rr(esc(k),n+"",'red')).join("")}</div>`:""}
  ${leeches.length?`<div class="card"><div class="label" style="margin-top:0">Leech cards</div>${leeches.slice(0,8).map(c=>`<div class="small" style="padding:6px 0;border-top:1px solid var(--line,#333)">${esc(c.q)}</div>`).join("")}</div>`:""}`;
}
