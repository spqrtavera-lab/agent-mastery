/* Agent Bible: Florida. Core engine. Storage prefix ab_. No personal data lives in this file. */
"use strict";
const AB=window.AB={views:{},stamp:"12/11/2026"};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const DAY=864e5;
const pad=n=>String(n).padStart(2,"0");
const dstr=t=>{const d=new Date(t);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());};
const today=()=>dstr(Date.now());
const jget=(k,d)=>{try{const j=JSON.parse(localStorage.getItem(k)||"null");return j==null?d:j;}catch(e){return d;}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};

/* ---------- profile (private, localStorage only) ---------- */
const PH={name:"[Your Name]",brokerage:"[Your Brokerage]",phone:"[Your Phone]",footer:"[Your Footer]",website:"[Your Website]"};
AB.profile=jget("ab_profile",null);
const fill=s=>String(s).replace(/\{\{(\w+)\}\}/g,(m,k)=>esc((AB.profile&&AB.profile[k])||PH[k]||m));
const fmt=s=>fill(esc(s)).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
AB.esc=esc;AB.fmt=fmt;AB.fill=fill;

/* ---------- state ---------- */
const DEF=()=>({read:{},srs:{},quiz:{},qstat:{},missed:{},qmode:"eliminate",counts:{},dayType:{},targets:{work:{},shift:{}},
  tasks:{},gate:{},files:[],mail:[],social:[],weeks:{},start:"",netPerDeal:0,checks:{},nums:{},fs:16,rate:1,calcNet:{}});
AB.S=Object.assign(DEF(),jget("ab_state",{}));
const S=AB.S;
const save=()=>jset("ab_state",S);
AB.save=save;
const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800);};
AB.toast=toast;
const applyFs=()=>document.documentElement.style.setProperty("--fs",S.fs+"px");

/* ---------- content ---------- */
const MODS=BIBLE.mods.sort((a,b)=>a.order-b.order);
const MOD=Object.fromEntries(MODS.map(m=>[m.id,m]));
const LESSONS=MODS.flatMap(m=>m.lessons.map(l=>({...l,mod:m.id})));
const LES=Object.fromEntries(LESSONS.map(l=>[l.id,l]));
const CARDS=MODS.flatMap(m=>m.cards.map(c=>({...c,mod:m.id})));
const CARD=Object.fromEntries(CARDS.map(c=>[c.id,c]));
AB.MODS=MODS;AB.MOD=MOD;AB.LES=LES;
const BADGE={verified:["✅","Verified Dec 2026"],research:["📄","Research"],confirm:["⚠️","Confirm before relying"],mixed:["🔎","Mixed: see each line"]};
const badge=s=>{const b=BADGE[s]||BADGE.confirm;return `<span class="badge ${s}">${b[0]} ${b[1]}</span>`;};
AB.badge=badge;

/* ---------- router ---------- */
let sess=null,qz=null;
const setTitle=(a,b)=>{$("#tbT1").textContent=a;$("#tbT2").textContent=b;};
AB.setTitle=setTitle;
const go=h=>{if(location.hash==="#"+h)render();else location.hash=h;};
AB.go=go;window.go=go;
const TABOF={home:"home",m:"home",l:"home",search:"home",today:"today",score:"today",files:"today",file:"today",mail:"today",social:"today",calc:"calc",c:"calc",study:"study",plan:"study",progress:"more",cs:"study",quiz:"study",more:"more"};
function render(){
  const [r,a,b]=(location.hash.slice(1)||"home").split("/");
  const v=$("#view"),fn=AB.views[r]||AB.views.home;
  document.querySelectorAll(".tabs button").forEach(x=>x.classList.toggle("on",x.dataset.t===(TABOF[r]||"more")));
  $("#topbar").classList.toggle("has-back",!!a);
  fn(v,a,b);AB.banner();if(AB.ssDecorate)AB.ssDecorate(v,r);if(AB.bindLeech)AB.bindLeech(v);
  document.querySelectorAll(".tabs button").forEach(x=>{if(x.classList.contains("on"))x.setAttribute("aria-current","page");else x.removeAttribute("aria-current");});
}
AB.render=render;window.render=render;
window.addEventListener("hashchange",()=>{window.scrollTo(0,0);render();});
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{sess=null;qz=null;go(b.dataset.t);});
$("#backBtn").onclick=()=>history.length>1?history.back():go("home");

/* ---------- rendering of lesson blocks ---------- */
function tableHtml(t,mod){
  const ed=mod==="ab-numbers";
  if(t.head.length>=3&&!ed){
    const ti=t.head[0]==="#"?1:0;
    return t.rows.map(r=>`<div class="rowcard"><div class="rt">${ti?esc(r[0])+". ":""}${fmt(r[ti])}</div>${r.map((c,i)=>i===ti||(ti&&i===0)||!c?"":`<div class="kv"><b>${esc(t.head[i])}</b>${fmt(c)}</div>`).join("")}</div>`).join("");}
  return `<div class="scroll-x"><table class="tbl"><tr>${t.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr>${t.rows.map((r,ri)=>`<tr>${r.map((c,ci)=>{
    if(ed&&ci===1){const o=S.nums[ri];return `<td class="ed" data-ni="${ri}">${fmt(o!=null?o:c)}${o!=null?" ✎":""}</td>`;}return `<td>${fmt(c)}</td>`;}).join("")}</tr>`).join("")}</table></div>${ed?`<div class="small muted">Tap a value to change it. <a href="#" id="numReset">Reset to defaults</a></div>`:""}`;
}
function blockHtml(b,l){
  if(b.h!==undefined)return `<div class="block"><h3>${fmt(b.h)}</h3>${String(b.p||"").split("\n\n").map(p=>`<p>${fmt(p)}</p>`).join("")}</div>`;
  if(b.p!==undefined)return `<div class="block"><p>${fmt(b.p)}</p></div>`;
  if(b.list)return `<ul class="bl">${b.list.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul>`;
  if(b.ol)return `<ol class="bl">${b.ol.map(x=>`<li>${fmt(x)}</li>`).join("")}</ol>`;
  if(b.table)return `<div class="block">${tableHtml(b.table,l.mod)}</div>`;
  if(b.check){const ck=S.checks[l.id]||[];return `<div class="block">${b.check.map((x,i)=>`<div class="chk ${ck[i]?"on":""}" data-ck="${i}"><div class="box">${ck[i]?"✓":""}</div><span class="tx">${fmt(x)}</span></div>`).join("")}<button class="btn ready ${b.check.every((x,i)=>ck[i])?"primary":""}" ${b.check.every((x,i)=>ck[i])?"":"disabled"} id="readyBtn">${b.check.every((x,i)=>ck[i])?"✓ Ready to post":"Check every item to unlock Ready"}</button></div>`;}
  if(b.formula)return `<div class="block"><div class="formula">${esc(b.formula)}</div></div>`;
  if(b.example)return `<div class="block"><div class="example"><b>Example</b>${fmt(b.example)}</div></div>`;
  if(b.carry)return `<div class="block"><div class="carry"><b>Carry</b>${fmt(b.carry)}</div></div>`;
  if(b.trap)return `<div class="block"><div class="trap"><b>Watch out</b>${fmt(b.trap)}</div></div>`;
  if(b.sources)return `<div class="block sources"><b>Sources</b>${b.sources.map(s=>`<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>`).join("")}</div>`;
  return "";
}
const flat=l=>[l.title].concat(l.blocks.map(b=>b.h?b.h+" "+(b.p||""):b.p||(b.list||b.ol||b.check||[]).join(" ")||(b.table?b.table.head.join(" ")+" "+b.table.rows.map(r=>r.join(" ")).join(" "):"")||b.carry||b.trap||b.example||b.formula||(b.sources?"":""))).join(" ");
const spokenize=s=>String(s).replace(/×/g," times ").replace(/÷/g," divided by ").replace(/→/g,", then ").replace(/[≤]/g," at most ").replace(/≥/g," at least ").replace(/\|/g,". ").replace(/−/g," minus ").replace(/\*\*/g,"").replace(/\{\{(\w+)\}\}/g,(m,k)=>(AB.profile&&AB.profile[k])||PH[k]||"");
let speaking=false;
function stopSpeak(){if(window.speechSynthesis)speechSynthesis.cancel();speaking=false;const b=$("#lsBtn");if(b)b.textContent="▶︎ Listen";}
function speak(text){
  if(!window.speechSynthesis){toast("Listen isn't supported on this browser");return;}
  const b=$("#lsBtn");
  if(speechSynthesis.speaking&&!speechSynthesis.paused){speechSynthesis.pause();if(b)b.textContent="▶︎ Resume";return;}
  if(speechSynthesis.paused){speechSynthesis.resume();if(b)b.textContent="⏸ Pause";return;}
  speechSynthesis.cancel();
  const chunks=text.replace(/\s+/g," ").match(/[^.!?]+[.!?]*\s*/g)||[text],groups=[];let cur="";
  chunks.forEach(c=>{if((cur+c).length>220){groups.push(cur);cur=c;}else cur+=c;});if(cur)groups.push(cur);
  const vs=speechSynthesis.getVoices(),voice=vs.find(v=>/en[-_]US/i.test(v.lang));
  groups.forEach((g,i)=>{const u=new SpeechSynthesisUtterance(g);u.rate=S.rate;u.lang="en-US";if(voice)u.voice=voice;if(i===groups.length-1)u.onend=()=>{speaking=false;const bb=$("#lsBtn");if(bb)bb.textContent="▶︎ Listen";};speechSynthesis.speak(u);});
  speaking=true;if(b)b.textContent="⏸ Pause";
}

/* ---------- HOME ---------- */
const PAL=[["#0b3d1a","#22c55e"],["#0c2f55","#3b9bff"],["#3a1650","#b86bff"],["#4d2a07","#ffa73b"],["#4f0d22","#ff5c7c"],["#07403f","#2fe0cf"],["#3b3a08","#f0dc3a"],["#2a1a52","#7c8bff"]];
function art(key,emoji){
  let h=0;for(const c of key)h=(h*31+c.charCodeAt(0))>>>0;
  const p=(window.scenePal&&scenePal(key))||PAL[h%PAL.length],mo=(h>>3)%4,id="g"+(h%99991);let sh="";
  if(mo===0){let x=0,i=0;while(x<330){const w=18+((h>>>(i%9))&15)*2,ht=30+(((h>>>(i%7))+i*13)%55);sh+=`<rect x="${x}" y="${150-ht}" width="${w-3}" height="${ht}" fill="#000" opacity=".22"/>`;x+=w;i++;}}
  else if(mo===1){for(let i=-4;i<14;i++)sh+=`<line x1="${i*28}" y1="150" x2="${i*28+90}" y2="0" stroke="#fff" opacity=".07" stroke-width="10"/>`;}
  else if(mo===2){for(let i=1;i<6;i++)sh+=`<circle cx="250" cy="52" r="${i*22}" fill="none" stroke="#fff" opacity="${.16-i*.02}" stroke-width="2"/>`;}
  else{for(let y=12;y<150;y+=18)for(let x=12;x<330;x+=18)sh+=`<circle cx="${x}" cy="${y}" r="1.6" fill="#fff" opacity=".14"/>`;}
  return `<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient><radialGradient id="${id}r"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="320" height="150" fill="url(#${id})"/><circle cx="240" cy="62" r="92" fill="url(#${id}r)"/>${(window.sceneFor&&sceneFor(key))?sceneBlock(sceneFor(key),p,key,emoji):`${sh}<text x="236" y="98" font-size="70" text-anchor="middle" style="filter:drop-shadow(0 4px 6px rgba(0,0,0,.45))">${emoji}</text>`}</svg>`;
}
AB.art=art;
AB.views.home=function(v){
  stopSpeak();setTitle("AGENT BIBLE","Florida");
  const rem=AB.reminders?AB.reminders():[];
  v.innerHTML=`<div class="stamp"><span>Updated ${AB.stamp}</span><span>Study and reference only. Not legal, tax or lending advice.</span></div>
  <input class="search" id="q" placeholder="Search everything…" autocomplete="off">
  <div id="sres"></div>
  ${rem.length?`<div class="remind"><b class="green" style="font-size:12px;letter-spacing:.1em">MY REMINDERS</b>${rem.map(r=>`<div>${r}</div>`).join("")}</div>`:""}
  <div class="grid2" id="tiles">${MODS.map(m=>{const rd=m.lessons.filter(l=>S.read[l.id]).length;return `<div class="tile2" onclick="go('m/${m.id}')"><div class="art">${art(m.id,m.icon)}</div><div class="tb"><div class="tt">${esc(m.title)}${m.id==="ab-renting"?" <span class='tiny muted'>(tenant clients)</span>":m.id==="ab-leasing"?" <span class='tiny muted'>(landlord clients)</span>":""}</div><div class="ts">${rd}/${m.lessons.length} read · ${esc(m.sub)}</div></div></div>`;}).join("")}</div>`;
  const q=$("#q");q.oninput=()=>search(q.value);
};
function search(q){
  q=q.trim().toLowerCase();const o=$("#sres"),t=$("#tiles");if(q.length<2){o.innerHTML="";t.classList.remove("hide");return;}
  t.classList.add("hide");
  const L=LESSONS.filter(l=>(flat(l)+" "+MOD[l.mod].title).toLowerCase().includes(q)).slice(0,25);
  const C=CARDS.filter(c=>(c.q+" "+c.a).toLowerCase().includes(q)).slice(0,20);
  const K=(AB.CALCS||[]).filter(c=>(c.title+" "+c.sub).toLowerCase().includes(q));
  o.innerHTML=(L.length?`<div class="label">Lessons (${L.length})</div><div class="card" style="padding:0 8px">${L.map(l=>`<div class="list-item" onclick="go('l/${l.id}')"><span class="ic">${MOD[l.mod].icon}</span><div class="body"><div class="ttl">${esc(l.title)}</div><div class="sub">${esc(MOD[l.mod].title)} · ${BADGE[l.status][0]}</div></div><span class="chev">›</span></div>`).join("")}</div>`:"")
  +(K.length?`<div class="label">Calculators</div><div class="card" style="padding:0 8px">${K.map(c=>`<div class="list-item" onclick="go('c/${c.id}')"><span class="ic">${c.ic}</span><div class="body"><div class="ttl">${esc(c.title)}</div></div><span class="chev">›</span></div>`).join("")}</div>`:"")
  +(C.length?`<div class="label">Flashcards (${C.length})</div>${C.map(c=>`<div class="card" style="padding:12px 14px"><div style="font-weight:600">${fmt(c.q)}</div><div class="small green" style="margin-top:4px">${fmt(c.a)}</div></div>`).join("")}`:"")
  +(!L.length&&!C.length&&!K.length?'<div class="muted">No matches.</div>':"");
}

/* ---------- MODULE + LESSON ---------- */
AB.views.m=function(v,id){
  const m=MOD[id];if(!m)return go("home");stopSpeak();setTitle(m.title,m.sub);
  const isForms=id==="ab-forms";
  v.innerHTML=`${m.note?`<div class="note-box">${fmt(m.note)}</div>`:""}${isForms?`<div class="note-box">Pull the current version from Form Simplicity. Never paste or save form wording here.</div><input class="search" id="fq" placeholder="Filter forms…">`:""}
  <div class="card" style="padding:0 8px" id="ll">${m.lessons.map(l=>lessonRow(l)).join("")}</div>
  <div class="rowx"><button class="btn" onclick="sess=null;go('cs/${id}')">🃏 ${m.cards.length} cards</button><button class="btn" ${m.quiz.length?"":"disabled"} onclick="go('quiz/${id}')">❓ Quiz (${m.quiz.length})</button></div>`;
  if(isForms)$("#fq").oninput=e=>{const q=e.target.value.toLowerCase();$("#ll").innerHTML=m.lessons.filter(l=>!q||flat(l).toLowerCase().includes(q)).map(lessonRow).join("");};
};
const lessonRow=l=>`<div class="list-item" onclick="go('l/${l.id}')"><span class="check ${S.read[l.id]?"on":""}">${S.read[l.id]?"✓":""}</span><div class="body"><div class="ttl">${esc(l.title)}</div><div class="sub">${BADGE[l.status][0]} ${BADGE[l.status][1]} · ${l.minutes} min</div></div><span class="chev">›</span></div>`;
AB.views.l=function(v,id){
  const l=LES[id];if(!l)return go("home");const m=MOD[l.mod],i=m.lessons.findIndex(x=>x.id===id);
  setTitle(m.title,`Lesson ${i+1} of ${m.lessons.length}`);
  v.innerHTML=`<div class="lesson"><h2 style="margin-bottom:6px">${esc(l.title)}</h2><div class="meta">${badge(l.status)} <span style="margin-left:6px">${l.minutes} min</span></div>
  <div class="listen"><button class="btn sm" id="lsBtn">▶︎ Listen</button><select id="rate"><option value="0.85">Slow</option><option value="1">Normal</option><option value="1.2">Fast</option></select></div>
  ${l.blocks.map(b=>blockHtml(b,{...l,mod:l.id.replace(/^(ab-[a-z]+)-\d+$/,"$1")})).join("")}
  <button class="btn ${S.read[id]?"":"primary"}" id="rd">${S.read[id]?"✓ Read. Tap to undo":"Mark as read"}</button>
  <div class="lesson-nav"><button class="btn sm" style="flex:1" ${i?"":"disabled"} id="pv">‹ Prev</button><button class="btn sm" style="flex:1" ${i<m.lessons.length-1?"":"disabled"} id="nx">Next ›</button></div></div>`;
  $("#rate").value=String(S.rate);$("#rate").onchange=e=>{S.rate=+e.target.value;save();stopSpeak();};
  $("#lsBtn").onclick=()=>speak(spokenize(flat(l)));
  $("#rd").onclick=()=>{if(S.read[id])delete S.read[id];else S.read[id]=today();save();render();};
  if(i)$("#pv").onclick=()=>go("l/"+m.lessons[i-1].id);if(i<m.lessons.length-1)$("#nx").onclick=()=>go("l/"+m.lessons[i+1].id);
  v.querySelectorAll("[data-ck]").forEach(e=>e.onclick=()=>{const a=S.checks[id]=S.checks[id]||[];a[+e.dataset.ck]=!a[+e.dataset.ck];save();render();});
  const rb=$("#readyBtn");if(rb)rb.onclick=()=>{toast("Ready to post ✓");S.checks[id]=[];save();setTimeout(render,600);};
  v.querySelectorAll("[data-ni]").forEach(e=>e.onclick=()=>{const k=+e.dataset.ni,cur=S.nums[k]!=null?S.nums[k]:e.textContent.replace(" ✎","");const n=prompt("New value",cur);if(n!==null){S.nums[k]=n;save();render();}});
  const nr=$("#numReset");if(nr)nr.onclick=e=>{e.preventDefault();S.nums={};save();render();};
};

/* ---------- STUDY: flashcards (SM-2 style) ---------- */
const srsOf=id=>S.srs[id]||{e:2.5,i:0,d:0,r:0};
const due=id=>S.srs[id]&&S.srs[id].d<=Date.now();
function nextIvl(s,g){let i=s.i,e=s.e;if(g===1)i=Math.max(1,Math.round(i*1.2)||1);else if(g===2)i=i===0?1:Math.max(i+1,Math.round(i*e));else i=i===0?3:Math.max(i+2,Math.round(i*e*1.3));return i;}
function grade(id,g){const s=srsOf(id);if(g===0){s.l=(s.l||0)+1;s.i=0;s.e=Math.max(1.3,s.e-.2);s.d=Date.now()+10*60000;}else{s.i=nextIvl(s,g);if(g===1)s.e=Math.max(1.3,s.e-.15);if(g===3)s.e+=.1;s.r++;s.d=Date.now()+s.i*DAY;}S.srs[id]=s;save();}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const dueCount=()=>CARDS.filter(c=>due(c.id)).length;
const missedDue=()=>Object.keys(S.missed).filter(id=>S.missed[id].d<=Date.now());
AB.views.study=function(v){
  stopSpeak();setTitle("AGENT BIBLE","Study");
  const ws=weakTopics();
  v.innerHTML=`${AB.ssCard()}<div class="rowx" style="margin-bottom:10px"><div class="stat"><div class="n">${dueCount()}</div><div class="l">Cards due</div></div><div class="stat"><div class="n">${missedDue().length}</div><div class="l">Missed to redo</div></div><div class="stat"><div class="n">${CARDS.filter(c=>!S.srs[c.id]).length}</div><div class="l">New</div></div></div>
  <div class="rowx"><button class="btn primary" onclick="sess=null;go('cs/due')">Due cards</button><button class="btn" onclick="sess=null;go('cs/new')">New cards</button></div>
  <div class="rowx" style="margin-top:8px"><button class="btn" onclick="qz=null;go('quiz/missed')">Redo missed (1·3·7 days)</button><button class="btn" onclick="qz=null;go('quiz/weak')">Weakest topics</button></div>
  <div class="label">Topics, weakest first</div><div class="card" style="padding:0 8px">${ws.map(({m,st})=>`<div class="list-item"><span class="ic">${m.icon}</span><div class="body" onclick="go('quiz/${m.id}')"><div class="ttl">${esc(m.title)}</div><div class="sub">${st.n?`${Math.round(st.ok/st.n*100)}% correct · ${st.kn} knowledge gaps · ${st.pr} precision gaps`:"Not quizzed yet"} · ${m.cards.length} cards</div></div><button class="btn sm" onclick="sess=null;go('cs/${m.id}')">Cards</button></div>`).join("")}</div>`;
};
function weakTopics(){
  return MODS.filter(m=>m.quiz.length||m.cards.length).map(m=>{const st=(S.qstat[m.id]||{n:0,ok:0,kn:0,pr:0});return {m,st};})
    .sort((a,b)=>{const pa=a.st.n?a.st.ok/a.st.n:-1,pb=b.st.n?b.st.ok/b.st.n:-1;return a.st.n&&b.st.n?pa-pb:(a.st.n?-1:b.st.n?1:0)||pa-pb;});
}
AB.views.cs=function(v,mode){
  if(!sess||sess.mode!==mode){let ids;
    if(mode==="due")ids=CARDS.filter(c=>due(c.id)).map(c=>c.id);
    else if(mode==="new")ids=CARDS.filter(c=>!S.srs[c.id]).map(c=>c.id).slice(0,20);
    else if(MOD[mode]){const all=MOD[mode].cards.map(c=>c.id);ids=all.filter(due).concat(all.filter(x=>!S.srs[x]));if(!ids.length)ids=all;}
    else return go("study");
    sess={mode,ids:shuffle(ids).slice(0,40),i:0,good:0,again:0};}
  setTitle(MOD[mode]?MOD[mode].title:{due:"Due cards",new:"New cards",ss:"Study session"}[mode],sess.ids.length?`Card ${Math.min(sess.i+1,sess.ids.length)} of ${sess.ids.length}`:"Flashcards");
  if(!sess.ids.length||sess.i>=sess.ids.length){const t=sess.good+sess.again;
    v.innerHTML=`<div class="card score-big"><div class="pct">${t?Math.round(sess.good/t*100)+"%":"✓"}</div><div class="muted" style="margin-top:8px">${t?`${sess.good} good · ${sess.again} again`:"Nothing due here right now."}</div></div>${mode==="ss"&&ss?`<button class="btn primary" onclick="ssAdvance()">Next step ›</button>`:`<button class="btn primary" onclick="sess=null;go('study')">Done</button>`}`;return;}
  const c=CARD[sess.ids[sess.i]],m=MOD[c.mod],s=srsOf(c.id);
  v.innerHTML=`<div class="small muted" style="display:flex;justify-content:space-between"><span>${m.icon} ${esc(m.title)}</span><span class="pill pill-x">${esc(c.type)}</span></div><div class="bar"><i style="width:${sess.i/sess.ids.length*100}%"></i></div>
  <div class="fc-wrap"><div class="fc" id="fc"><div class="f"><div class="lbl">Question</div><div class="q">${fmt(c.q)}</div><div class="hint">Tap to flip</div></div><div class="b"><div class="lbl">Answer</div><div class="a">${fmt(c.a)}</div></div></div></div>
  <div class="grade"><button class="g0" data-g="0">Again<small>10 min</small></button><button class="g1" data-g="1">Hard<small>${nextIvl(s,1)}d</small></button><button class="g2" data-g="2">Good<small>${nextIvl(s,2)}d</small></button><button class="g3" data-g="3">Easy<small>${nextIvl(s,3)}d</small></button></div>
  ${(s.l||0)>=4?leechHtml(c.id):""}<div class="listen" style="margin-top:12px"><button class="btn sm" id="lsBtn">▶︎ Listen</button><button class="btn sm" onclick="go('m/${m.id}')">📖 Open topic</button><button class="btn sm ghost" onclick="sess.i++;render()">Skip</button></div>`;
  $("#fc").onclick=()=>$("#fc").classList.toggle("flip");
  $("#lsBtn").onclick=()=>speak(spokenize(c.q+". Answer. "+c.a));
  v.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{const g=+b.dataset.g;grade(c.id,g);S.daily=S.daily||{};const dd=S.daily[today()]=S.daily[today()]||{};dd.cards=(dd.cards||0)+1;save();if(g===0){sess.again++;sess.ids.push(c.id);}else sess.good++;sess.i++;render();});
};

/* ---------- STUDY: multiple choice with roles, eliminate mode, gap tracking ---------- */
// Option roles: correct | half_right | wrong_a | wrong_b. Questions without role tags count every wrong pick as a knowledge gap.
const ALLQ=MODS.flatMap(m=>m.quiz.map(q=>({...q,mod:m.id})));
const QBY=Object.fromEntries(ALLQ.map(q=>[q.id,q]));
const STEPS=[1,3,7];
function buildQ(q){
  const opts=q.opts.map((t,i)=>({t,ok:i===q.correct,role:i===q.correct?"correct":(q.roles&&q.roles[i])||"wrong"}));
  return {q,opts:shuffle(opts),gone:{},picked:null,final:null};
}
AB.views.quiz=function(v,mid){
  stopSpeak();
  if(!qz||qz.mid!==mid){
    let qs;
    if(mid==="missed")qs=missedDue().map(id=>QBY[id]).filter(Boolean);
    else if(mid==="weak"){const w=weakTopics().slice(0,3).map(x=>x.m.id);qs=ALLQ.filter(q=>w.includes(q.mod));}
    else if(MOD[mid])qs=MOD[mid].quiz.map(q=>({...q,mod:mid}));else return go("study");
    qz={mid,qs:shuffle(qs).slice(0,20),i:0,score:0,cur:null,review:mid==="missed"};
    qz.cur=qz.qs.length?buildQ(qz.qs[0]):null;}
  const title=MOD[mid]?MOD[mid].title:{missed:"Missed questions",weak:"Weakest topics",ss:"Study session"}[mid];
  setTitle(title,qz.qs.length?`Question ${Math.min(qz.i+1,qz.qs.length)} of ${qz.qs.length}`:"Quiz");
  if(!qz.qs.length||qz.i>=qz.qs.length){
    v.innerHTML=`<div class="card score-big"><div class="pct">${qz.qs.length?Math.round(qz.score/qz.qs.length*100)+"%":"✓"}</div><div class="muted" style="margin-top:8px">${qz.qs.length?`${qz.score} of ${qz.qs.length} correct`:"Nothing here right now. Missed questions return after 1, 3 and 7 days."}</div></div>${mid==="ss"&&ss?`<button class="btn primary" onclick="ssAdvance()">Next step ›</button>`:`<button class="btn primary" onclick="qz=null;go('study')">Done</button>`}`;return;}
  const c=qz.cur,q=c.q,em=S.qmode==="eliminate"&&c.final===null&&!c.locked;
  const stage=c.picked!=null?"done":(S.qmode==="eliminate"&&!c.elimDone?"elim":"pick");
  const live=c.opts.map((o,i)=>({o,i})).filter(x=>stage!=="pick"||!c.elimDone||!c.gone[x.i]);
  v.innerHTML=`<div class="seg" style="margin-bottom:10px"><button data-md="eliminate" class="${S.qmode==="eliminate"?"on":""}">Eliminate</button><button data-md="normal" class="${S.qmode==="normal"?"on":""}">Normal</button></div>
  <div class="bar"><i style="width:${qz.i/qz.qs.length*100}%"></i></div><div class="qq">${fmt(q.q)}</div>
  ${stage==="done"?"":`<div class="seg" style="margin:0 0 10px" role="group" aria-label="How sure are you?">${[["guess","Guess"],["think","Think so"],["sure","Sure"]].map(([k,l])=>`<button class="${(c.conf||"think")===k?"on":""}" data-cf="${k}">${l}</button>`).join("")}</div>`}
  ${stage==="elim"?`<div class="small muted" style="margin-bottom:8px">Tap the two options you think are clearly wrong (${Object.keys(c.gone).length}/2).</div>`:""}
  ${live.map(({o,i})=>`<button class="opt ${stage==="done"?(o.ok?"right":i===c.picked?"wrong":""):""}" data-o="${i}" style="${stage==="elim"&&c.gone[i]?"opacity:.35;text-decoration:line-through":""}" ${stage==="done"?"disabled":""}>${fmt(o.t)}</button>`).join("")}
  ${stage==="elim"?`<button class="btn primary" id="elimGo" ${Object.keys(c.gone).length===2?"":"disabled"}>Lock in. Now pick between the last two</button>`:""}
  ${stage==="done"?explainHtml(c)+`<button class="btn primary" id="qNext">${qz.i+1<qz.qs.length?"Next ›":"See score"}</button>`:""}
  <button class="btn ghost" style="margin-top:8px" onclick="qz=null;go('study')">Exit</button>`;
  v.querySelectorAll("[data-cf]").forEach(b=>b.onclick=()=>{c.conf=b.dataset.cf;render();});
  v.querySelectorAll("[data-md]").forEach(b=>b.onclick=()=>{S.qmode=b.dataset.md;save();qz.cur=buildQ(q);render();});
  v.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{const i=+b.dataset.o;
    if(stage==="elim"){if(c.gone[i])delete c.gone[i];else if(Object.keys(c.gone).length<2)c.gone[i]=1;render();return;}
    answer(c,i);render();});
  const eg=$("#elimGo");if(eg)eg.onclick=()=>{c.elimDone=true;
    // eliminating the correct option is itself a miss; reveal it
    const k=Object.keys(c.gone).find(i=>c.opts[i].ok);if(k!==undefined){c.elimMiss=true;answer(c,-1);}render();};
  const nx=$("#qNext");if(nx)nx.onclick=()=>{qz.i++;if(qz.i<qz.qs.length)qz.cur=buildQ(qz.qs[qz.i]);render();};
};
function explainHtml(c){
  const q=c.q,ok=c.opts.find(o=>o.ok),pick=c.picked>=0?c.opts[c.picked]:null,half=c.opts.find(o=>o.role==="half_right");
  return `<div class="explain">${c.final?"✓ Correct. ":(c.elimMiss?"✗ You eliminated the right answer. ":"✗ Not quite. ")}${fmt(q.explain)}<div class="tiny muted" style="margin-top:6px">Source: ${esc(MOD[q.mod].title)}${q.src?" · "+esc(q.src):""}${q.verify?" · verify":""}</div>
  ${half&&half!==ok?`<div class="small" style="margin-top:6px;color:var(--orange)">Trap: “${fmt(half.t)}” ${q.trap?fmt(q.trap):"is only partly true."}</div>`:""}</div>`;
}
function answer(c,i){
  c.picked=i;const q=c.q,o=i>=0?c.opts[i]:null,okk=!!(o&&o.ok);c.final=okk;if(okk)qz.score++;
  const t=S.qstat[q.mod]=S.qstat[q.mod]||{n:0,ok:0,kn:0,pr:0};t.n++;
  if(okk)t.ok++;else if(o&&o.role==="half_right")t.pr++;else t.kn++;
  const m=S.missed[q.id];
  if(!okk){S.missed[q.id]={s:0,d:Date.now()+STEPS[0]*DAY};}
  else if(m){m.s++;if(m.s>=STEPS.length)delete S.missed[q.id];else m.d=Date.now()+STEPS[m.s]*DAY;}
  S.quiz[q.mod]=Math.round(t.ok/t.n*100);
  if(c.conf==="sure"&&!okk)t.oc=(t.oc||0)+1;
  S.qlog=S.qlog||{};const ql=S.qlog[today()]=S.qlog[today()]||{n:0,ok:0};ql.n++;if(okk)ql.ok++;save();
}
/* ---------- STUDY SESSION, progress, leeches (shared design with the other study apps) ---------- */
let ss=null;
window.ss=null;Object.defineProperty(window,"ss",{get:()=>ss,set:v=>{ss=v;}});
const SS_COST={card:20,q:40};
const row=(l,v,c)=>`<div class="rr"><span class="l">${l}</span><span class="v ${c||""}">${v}</span></div>`;
const topicName=q=>MOD[q.mod].title;
function interleave(list){const out=[],rest=list.slice();let last=null;while(rest.length){let k=rest.findIndex(x=>x.mod!==last);if(k<0)k=0;const x=rest.splice(k,1)[0];out.push(x);last=x.mod;}return out;}
function mixedQs(n){
  const weak=weakTopics().filter(x=>x.st.n).slice(0,3).map(x=>x.m.id),readMods=MODS.filter(m=>m.lessons.some(l=>S.read[l.id])).map(m=>m.id);
  let pool=[].concat(shuffle(missedDue().map(id=>QBY[id]).filter(Boolean)),shuffle(ALLQ.filter(q=>weak.includes(q.mod))),shuffle(ALLQ.filter(q=>readMods.includes(q.mod))),shuffle(ALLQ));
  const seen={};pool=pool.filter(x=>seen[x.id]?false:(seen[x.id]=1));
  return interleave(pool.slice(0,n));
}
function planSession(min){
  const sec=min*60,capC=Math.round(sec*0.4/SS_COST.card);let ids=shuffle(CARDS.filter(c=>due(c.id)).map(c=>c.id)).slice(0,capC);
  if(ids.length<capC)ids=ids.concat(CARDS.filter(c=>!S.srs[c.id]).map(c=>c.id).slice(0,Math.min(8,capC-ids.length)));
  const qs=mixedQs(Math.max(4,Math.round(sec*0.3/SS_COST.q))),next=LESSONS.find(l=>!S.read[l.id]),stages=[];
  if(ids.length)stages.push({k:"cards",ids,label:"Flashcards: due first",min:Math.round(ids.length*SS_COST.card/60)});
  if(qs.length)stages.push({k:"quiz",qs,label:"Mixed quiz: weak topics first",min:Math.round(qs.length*SS_COST.q/60)});
  if(min>=25&&next){stages.push({k:"read",lid:next.id,label:"New: "+next.title,min:Math.max(5,next.minutes||6)});stages.push({k:"recall",label:"Close it and write what you remember",min:3});}
  return{min,stages,si:-1,start:Date.now(),cards:0,good:0,qn:0,qok:0};
}
AB.ssCard=()=>{const n=dueCount();return `<div class="card"><div style="font-weight:700">Study session</div><div class="small muted" style="margin:4px 0 10px">Pick your time. The app builds the queue: ${n} card${n===1?"":"s"} due, a mixed quiz on your weak topics, then one new chapter.</div><div class="rowx">${[15,25,45,60].map(m=>`<button class="btn ${m===25?"primary":""}" onclick="ss=null;go('plan/${m}')">${m} min</button>`).join("")}</div></div>`;};
function ssAdvance(){
  const st=ss.stages[ss.si];
  if(st&&st.k==="cards"&&sess){ss.cards+=sess.good+sess.again;ss.good+=sess.good;sess=null;}
  if(st&&st.k==="quiz"&&qz){ss.qn+=qz.qs.length;ss.qok+=qz.score;qz=null;}
  ss.si++;const n=ss.stages[ss.si];
  if(!n)return go("plan/done");
  if(n.k==="cards"){sess={mode:"ss",ids:n.ids,i:0,good:0,again:0};return go("cs/ss");}
  if(n.k==="quiz"){qz={mid:"ss",qs:n.qs,i:0,score:0,cur:buildQ(n.qs[0]),review:false};return go("quiz/ss");}
  if(n.k==="read")return go("l/"+n.lid);
  return go("plan/recall");
}
window.ssAdvance=ssAdvance;
function ssDecorate(v,r){
  if(!ss||r!=="l")return;const st=ss.stages[ss.si];if(!st||st.k!=="read")return;
  const b=document.createElement("button");b.className="btn primary";b.style.cssText="margin:14px 0 24px;width:100%";b.textContent="Done reading → close it and recall ›";b.onclick=()=>{S.read[st.lid]=S.read[st.lid]||today();save();ssAdvance();};v.appendChild(b);
}
AB.views.plan=function(v,arg){
  setTitle("Study session",ss?ss.min+" min plan":"Pick your time");
  if(arg==="done"){
    if(!ss)return go("study");
    const mins=Math.max(1,Math.round((Date.now()-ss.start)/60000));
    if(!ss.saved){ss.saved=true;S.sessions=S.sessions||[];S.sessions.push({d:today(),min:mins,cards:ss.cards,qn:ss.qn,qok:ss.qok});save();}
    const w=weakTopics().find(x=>x.st.n>=3);
    v.innerHTML=`<div class="card score-big"><div class="pct">✓</div><div class="muted" style="margin-top:8px">${mins} min · ${ss.cards} cards (${ss.good} good) · quiz ${ss.qok}/${ss.qn}</div></div><div class="card"><b>Tomorrow</b><div class="small muted" style="margin-top:4px">${w?`Weakest topic: ${esc(w.m.title)} (${Math.round(w.st.ok/w.st.n*100)}%). It leads your next quiz.`:"Keep the streak. Due cards come first."}</div></div><button class="btn primary" onclick="ss=null;go('study')">Done</button>`;return;}
  if(arg==="recall"){
    const k="recall|"+today();S.notes=S.notes||{};
    v.innerHTML=`<div class="card"><h3>Close the chapter. From memory:</h3><div class="small muted" style="margin:6px 0 10px">Write the three most important things you just read, in your own words. Checking yourself beats re-reading.</div><textarea class="notes" id="rc" placeholder="1. …&#10;2. …&#10;3. …">${esc(S.notes[k]||"")}</textarea></div><button class="btn primary" id="rcGo">Finish session ›</button>`;
    $("#rc").oninput=e=>{S.notes[k]=e.target.value;save();};$("#rcGo").onclick=()=>ssAdvance();return;}
  if(!ss||(arg&&+arg&&ss.min!==+arg&&ss.si<0))ss=planSession(+arg||25);
  v.innerHTML=`<div class="card"><h3>${ss.min}-minute session</h3><div class="small muted" style="margin:6px 0 10px">Order matters: retrieval first, mixed topics, then something new.</div>${ss.stages.map((s,i)=>`<div class="rr"><span class="l">${i+1}. ${esc(s.label)}</span><span class="v">~${s.min} min</span></div>`).join("")||'<div class="small muted">Nothing due yet. Read a chapter first.</div>'}</div>${ss.stages.length?'<button class="btn primary" id="ssGo">Start ›</button>':'<button class="btn primary" onclick="ss=null;go(\'home\')">Go to topics</button>'}`;
  const g=$("#ssGo");if(g)g.onclick=()=>ssAdvance();
};
const leechHtml=id=>{S.notes=S.notes||{};return `<div class="card" style="border-color:var(--orange)"><b>⚠ Leech card</b><div class="small muted" style="margin:4px 0 8px">You have missed this 4+ times. Repeating it will not fix it. Rewrite it in your own words or make a mnemonic.</div><textarea class="notes" data-leech="${esc(id)}" placeholder="My version / mnemonic…">${esc(S.notes["leech|"+id]||"")}</textarea></div>`;};
const bindLeech=v=>v.querySelectorAll("[data-leech]").forEach(t=>t.oninput=e=>{S.notes["leech|"+t.dataset.leech]=e.target.value;save();});
AB.views.progress=function(v){
  setTitle("Progress","More");S.daily=S.daily||{};S.qlog=S.qlog||{};
  const actv=d=>(S.daily[d]||{}).cards>0||(S.qlog[d]||{}).n>0||Object.values(S.read).includes(d);
  const days=[];for(let i=13;i>=0;i--){const d=dstr(Date.now()-i*DAY);days.push([d,(S.daily[d]||{}).cards||0,actv(d)]);}
  const wk=(a,b)=>{let c=0,q=0,qo=0,r=0,m=0;for(let i=a;i<b;i++){const d=dstr(Date.now()-i*DAY);c+=(S.daily[d]||{}).cards||0;const ql=S.qlog[d]||{n:0,ok:0};q+=ql.n;qo+=ql.ok;r+=Object.values(S.read).filter(x=>x===d).length;m+=(S.sessions||[]).filter(s=>s.d===d).reduce((t,s)=>t+s.min,0);}return{c,q,qo,r,m};};
  const t=wk(0,7),p=wk(7,14),seen=CARDS.filter(c=>S.srs[c.id]),mature=seen.filter(c=>S.srs[c.id].i>=21).length,leeches=seen.filter(c=>(S.srs[c.id].l||0)>=4);
  const oc=Object.keys(S.qstat).map(k=>[MOD[k]?MOD[k].title:k,S.qstat[k].oc||0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  const dl=(a,b)=>a===b?"":" ("+(a>b?"+":"")+(a-b)+" vs last wk)";
  v.innerHTML=`<div class="card"><div class="label" style="margin-top:0">Last 14 days</div><div style="display:grid;grid-template-columns:repeat(14,1fr);gap:3px">${days.map(([d,n,a])=>`<div title="${d}: ${n} cards" style="height:26px;border-radius:5px;background:${a?(n>=10?"#2ecc71":"rgba(46,204,113,.45)"):"rgba(255,255,255,.07)"}"></div>`).join("")}</div></div>
  <div class="card"><div class="label" style="margin-top:0">This week</div>${row("Study minutes (sessions)",t.m+" min"+dl(t.m,p.m))}${row("Cards reviewed",t.c+dl(t.c,p.c))}${row("Quiz questions",t.q+" · "+(t.q?Math.round(t.qo/t.q*100):0)+"% right")}${row("Chapters read",t.r+"")}</div>
  <div class="card"><div class="label" style="margin-top:0">Memory</div>${row("Cards started",seen.length+" of "+CARDS.length)}${row("Mature (21+ day interval)",mature+"","green")}${row("Leeches (missed 4+ times)",leeches.length+"",leeches.length?"orange":"")}</div>
  <div class="card"><div class="label" style="margin-top:0">Topics</div>${MODS.map(m=>{const rd=m.lessons.filter(l=>S.read[l.id]).length,sn=m.cards.filter(c=>S.srs[c.id]).length,pc=Math.round(sn/Math.max(1,m.cards.length)*100),st=S.qstat[m.id];return `<div style="margin:8px 0"><div class="small" style="display:flex;justify-content:space-between"><span>${m.icon} ${esc(m.title)}</span><span class="muted">${rd}/${m.lessons.length} read · ${pc}% cards${st&&st.n?" · quiz "+Math.round(st.ok/st.n*100)+"%":""}</span></div><div class="bar" style="margin:4px 0 0"><i style="width:${pc}%"></i></div></div>`;}).join("")}</div>
  ${oc.length?`<div class="card"><div class="label" style="margin-top:0">Sure, but wrong</div><div class="small muted" style="margin-bottom:6px">Confident misses are the costly ones. Re-read these topics.</div>${oc.slice(0,5).map(([k,n])=>row(esc(k),n+"","red")).join("")}</div>`:""}
  ${leeches.length?`<div class="card"><div class="label" style="margin-top:0">Leech cards</div>${leeches.slice(0,8).map(c=>`<div class="small" style="padding:6px 0;border-top:1px solid var(--line)">${esc(c.q)}</div>`).join("")}</div>`:""}`;
};
AB.ssDecorate=ssDecorate;AB.bindLeech=bindLeech;

window.sess=null;window.qz=null;
Object.defineProperty(window,"sess",{get:()=>sess,set:v=>{sess=v;}});
Object.defineProperty(window,"qz",{get:()=>qz,set:v=>{qz=v;}});
AB.dueCount=dueCount;AB.missedDue=missedDue;AB.applyFs=applyFs;AB.speak=speak;AB.stopSpeak=stopSpeak;AB.spokenize=spokenize;
