/* Agent Bible: Today, Scoreboard, My Files, Mail log, Social log, Settings. */
"use strict";
(function(){
const {esc,fmt,S,save,toast,setTitle,badge}=AB;
const pf=()=>AB.profile||{};
const COUNTERS=[
 ["Calls",[["dials","Dials"],["live","Live conversations"],["vm","Voicemails"],["texts","Texts (consented only)"]]],
 ["Outreach",[["doors","Doors"],["letters","Letters"],["postcards","Postcards"],["emails","Emails"]]],
 ["Social",[["posts","Social posts"],["comments","Comments"],["dms","DMs"]]],
 ["Pipeline",[["followups","Follow-ups"],["hero","Service-hero touches"],["apptsSet","Appointments set"],["apptsHeld","Appointments held"],["signed","Agreements signed"],["listings","Listings taken"],["offers","Offers written"],["contracts","Contracts"],["closings","Closings"]]],
 ["Effort",[["hours","Hours"],["miles","Miles"],["spent","Dollars spent"]]]];
const DEFT={work:{dials:100,live:5,letters:2,posts:1},shift:{dials:25,live:1}};
function targets(type){
  const t={...DEFT[type]},p=pf();
  if(p.sprint&&p.sprint.targets){const s=p.sprint.targets;
    if(type==="work"){if(s.dialsPerWorkDayLow)t.dials=s.dialsPerWorkDayLow;if(s.liveConversationsPerWeek)t.live=Math.ceil(s.liveConversationsPerWeek/5);if(s.lettersPerWeek)t.letters=Math.ceil(s.lettersPerWeek/5);if(s.heroTouchesPerWeek)t.hero=1;}}
  if(p.targets&&p.targets[type])Object.assign(t,p.targets[type]);
  return Object.assign(t,S.targets[type]||{});
}
const cnt=(d,k)=>((S.counts[d]||{})[k])||0;
const dayType=d=>S.dayType[d]||"work";
const active=d=>Object.values(S.counts[d]||{}).some(x=>x>0);
function streak(){let s=0;for(let i=0;i<730;i++){const d=dstr(Date.now()-i*DAY);if(active(d))s++;else if(i>0)break;}return s;}
const bump=(k,n)=>{const d=today();S.counts[d]=S.counts[d]||{};S.counts[d][k]=Math.max(0,(S.counts[d][k]||0)+n);save();if(navigator.vibrate)navigator.vibrate(8);AB.render();};
const setc=(k,n)=>{const d=today();S.counts[d]=S.counts[d]||{};S.counts[d][k]=Math.max(0,n);save();AB.render();};

function seg(cur){const t=[["today","Today"],["score","Score"],["files","Files"],["mail","Mail"],["social","Social"]];
  return `<div class="seg5">${t.map(x=>`<button class="${x[0]===cur?"on":""}" onclick="go('${x[0]}')">${x[1]}</button>`).join("")}</div>`;}

/* ---------- TODAY ---------- */
const GATE=["List scrubbed against Florida and national Do Not Call","Time is 8 a.m. to 8 p.m. where they are","No more than 3 calls to one number in 24 hours","No auto-dialer, recording drop or text to cold numbers without written consent"];
AB.views.today=function(v){
  setTitle("AGENT BIBLE","Today");const d=today(),dt=dayType(d),tg=targets(dt);
  const g=S.gate[d]||[],open=GATE.every((x,i)=>g[i]);
  const tasks=S.tasks[d]||[{t:"",done:false},{t:"",done:false},{t:"",done:false}];
  v.innerHTML=`${seg("today")}
  <div class="rowx" style="margin-bottom:10px"><div class="stat"><div class="n">${streak()}</div><div class="l">Day streak</div></div><div class="stat"><div class="n">${cnt(d,"dials")}</div><div class="l">Dials</div></div><div class="stat"><div class="n">${cnt(d,"live")}</div><div class="l">Live convos</div></div></div>
  <div class="seg" style="margin-bottom:10px"><button class="${dt==="work"?"on":""}" data-dt="work">Work day</button><button class="${dt==="shift"?"on":""}" data-dt="shift">Shift day (light)</button></div>
  <div class="card"><h3 style="margin-bottom:6px">3 tasks only</h3>${tasks.map((t,i)=>`<div class="chk ${t.done?"on":""}" style="align-items:center"><div class="box" data-td="${i}">${t.done?"✓":""}</div><input class="in" data-tt="${i}" value="${esc(t.t)}" placeholder="Task ${i+1}" style="min-height:40px"></div>`).join("")}</div>
  <div class="card"><h3 style="margin-bottom:4px">Calling gate</h3><div class="small muted" style="margin-bottom:4px">Unlocks the dial counter for today.</div>${GATE.map((x,i)=>`<div class="chk ${g[i]?"on":""}" data-g="${i}"><div class="box">${g[i]?"✓":""}</div><span class="tx">${esc(x)}</span></div>`).join("")}</div>
  ${COUNTERS.map(([grp,items])=>`<div class="label">${grp}</div><div class="card" style="padding:4px 14px">${items.map(([k,l])=>{const n=cnt(d,k),t=tg[k],lock=k==="dials"&&!open;
    return `<div class="ctr ${lock?"locked":""}"><div><div class="nm">${esc(l)}</div>${t?`<div class="tg">Target ${t}</div>`:""}</div><div class="ctl"><button data-m="${k}" aria-label="minus">−</button><div class="val" data-v="${k}">${n}</div><button class="plus" data-p="${k}" aria-label="plus">+</button></div>${t?`<div class="bar"><i style="width:${Math.min(100,n/t*100)}%"></i></div>`:""}</div>`;}).join("")}</div>`).join("")}
  <div class="small muted" style="margin:8px 0">A live conversation means a real person talked past hello. Voicemails are counted separately. Long-press a number to type it.</div>`;
  v.querySelectorAll("[data-dt]").forEach(b=>b.onclick=()=>{S.dayType[d]=b.dataset.dt;save();AB.render();});
  v.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{if(b.dataset.p==="dials"&&!open){toast("Check the calling gate first");return;}bump(b.dataset.p,1);});
  v.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>bump(b.dataset.m,-1));
  v.querySelectorAll("[data-v]").forEach(e=>{let tm;const k=e.dataset.v;const start=()=>{tm=setTimeout(()=>{const n=prompt("Enter count",cnt(d,k));if(n!==null&&!isNaN(+n))setc(k,+n);},550);};const stop=()=>clearTimeout(tm);
    e.addEventListener("touchstart",start,{passive:true});e.addEventListener("touchend",stop);e.addEventListener("touchmove",stop);e.addEventListener("mousedown",start);e.addEventListener("mouseup",stop);e.addEventListener("mouseleave",stop);});
  v.querySelectorAll("[data-g]").forEach(e=>e.onclick=()=>{const a=S.gate[d]=S.gate[d]||[];a[+e.dataset.g]=!a[+e.dataset.g];save();AB.render();});
  v.querySelectorAll("[data-tt]").forEach(e=>e.onchange=()=>{const a=S.tasks[d]=S.tasks[d]||tasks;a[+e.dataset.tt].t=e.value;save();});
  v.querySelectorAll("[data-td]").forEach(e=>e.onclick=()=>{const a=S.tasks[d]=S.tasks[d]||tasks;a[+e.dataset.td].done=!a[+e.dataset.td].done;save();AB.render();});
};

/* ---------- SCOREBOARD ---------- */
const startDate=()=>S.start||(pf().sprint&&pf().sprint.start)||"";
function sumRange(a,b,k){let s=0;for(let t=new Date(a+"T00:00:00Z").getTime();t<=new Date(b+"T00:00:00Z").getTime();t+=DAY)s+=cnt(new Date(t).toISOString().slice(0,10),k);return s;}
function weekRows(st){const rows=[];for(let w=0;w<13;w++){const a=addDays(st,w*7),b=addDays(st,w*7+6);let wd=0;
  for(let i=0;i<7;i++){const d=addDays(a,i);if(dayType(d)==="work"&&active(d))wd++;}
  rows.push({w:w+1,a,wd,dials:sumRange(a,b,"dials"),live:sumRange(a,b,"live"),letters:sumRange(a,b,"letters"),hero:sumRange(a,b,"hero"),set:sumRange(a,b,"apptsSet"),signed:sumRange(a,b,"signed"),closed:sumRange(a,b,"closings")});}return rows;}
AB.views.score=function(v){
  setTitle("AGENT BIBLE","Scoreboard");const st=startDate();
  if(!st){v.innerHTML=`${seg("score")}<div class="card"><h3>Set your start date</h3><div class="f" style="margin-top:8px"><input class="in" type="date" id="sd"></div><div class="small muted">Or import your profile in More → Settings.</div></div>`;$("#sd").onchange=e=>{S.start=e.target.value;save();AB.render();};return;}
  const rows=weekRows(st),T=k=>rows.reduce((s,r)=>s+r[k],0),f=funnel({dials:T("dials"),live:T("live"),appts:T("set"),signed:T("signed"),closed:T("closed")});
  const days=Math.floor((Date.now()-new Date(st+"T00:00:00").getTime())/DAY);
  const reviews=[30,60,90].map(n=>{const end=addDays(st,n),live=sumRange(st,end,"live"),ap=sumRange(st,end,"apptsSet"),weeks=n/7;
    const adv=[];if(days>=n){if(live<25*weeks*0.6)adv.push("Low conversations: raise dial volume or fix the list.");if(ap===0)adv.push("Zero appointments: rewrite the opener or change the list.");if(!adv.length)adv.push("On track. Keep the system.");}
    return {n,live,ap,days,adv};});
  v.innerHTML=`${seg("score")}<div class="stamp"><span>Start ${esc(st)}</span><a href="#" id="chg">change</a></div>
  <div class="card"><h3 style="margin-bottom:6px">Funnel</h3><div class="rr"><span class="l">Dial → live</span><span class="v">${f.contactPct}%</span></div><div class="rr"><span class="l">Live → appointment</span><span class="v">${f.apptPct}%</span></div><div class="rr"><span class="l">Appointment → signed</span><span class="v">${f.signPct}%</span></div><div class="rr"><span class="l">Signed → closed</span><span class="v">${f.closePct}%</span></div></div>
  ${reviews.map(r=>`<div class="card"><b>Day ${r.n} review</b> <span class="muted small">${days>=r.n?"due now":"in "+(r.n-days)+" days"}</span><div class="small muted" style="margin-top:4px">${r.live} live conversations · ${r.ap} appointments set</div>${r.adv.map(a=>`<div style="margin-top:6px">${esc(a)}</div>`).join("")}</div>`).join("")}
  <div class="label">13-week grid</div><div class="card scroll-x" style="padding:8px"><table class="wk"><tr><th>Wk</th><th>Days</th><th>Dials</th><th>Live</th><th>Ltr</th><th>Hero</th><th>Set</th><th>Sign</th><th>Close</th></tr>${rows.map(r=>`<tr><td>${r.w}</td><td>${r.wd}</td><td>${r.dials}</td><td>${r.live}</td><td>${r.letters}</td><td>${r.hero}</td><td>${r.set}</td><td>${r.signed}</td><td>${r.closed}</td></tr>`).join("")}</table></div>
  <div class="label">Weekly notes</div>${rows.map(r=>`<div class="f"><label>Week ${r.w}</label><input class="in" data-wn="${r.w}" value="${esc(S.weeks[r.w]||"")}"></div>`).join("")}
  <div class="rowx"><button class="btn" id="csv">Export CSV</button><button class="btn" id="bk">Backup JSON</button></div>`;
  $("#chg").onclick=e=>{e.preventDefault();const n=prompt("Start date (YYYY-MM-DD)",st);if(n&&/^\d{4}-\d\d-\d\d$/.test(n)){S.start=n;save();AB.render();}};
  v.querySelectorAll("[data-wn]").forEach(e=>e.onchange=()=>{S.weeks[e.dataset.wn]=e.value;save();});
  $("#csv").onclick=()=>{const h="week,start,work_days,dials,live,letters,hero_touches,appts_set,signed,closed,notes";AB.download("scoreboard.csv",[h].concat(rows.map(r=>[r.w,r.a,r.wd,r.dials,r.live,r.letters,r.hero,r.set,r.signed,r.closed,'"'+String(S.weeks[r.w]||"").replace(/"/g,'""')+'"'].join(","))).join("\n"),"text/csv");};
  $("#bk").onclick=exportBackup;
};
function exportBackup(){AB.download("agent-bible-backup-"+today()+".json",JSON.stringify({ab_state:S,ab_tools:JSON.parse(localStorage.getItem("ab_tools")||"{}")},null,1),"application/json");}

/* ---------- MY FILES ---------- */
const TYPES={buyer:["Buyer","ab-buyers-01"],seller:["Seller","ab-sellers-01"],tenant:["Tenant","ab-renting-01"],landlord:["Landlord","ab-leasing-01"],commercial:["Commercial","ab-commercial-01"]};
const stagesOf=t=>{const l=AB.LES[TYPES[t][1]],b=l&&l.blocks.find(x=>x.ol);return b?b.ol:[];};
const ADD=(s,n)=>addDays(s,n);
function deadlines(f){
  const o=f.over||{};let out=[];
  if(f.type==="tenant"||f.type==="landlord"){
    if(f.eff)out.push(["Lease start / move-in",f.eff]);
    if(f.eff&&f.termMonths){const d=new Date(f.eff+"T00:00:00Z");d.setUTCMonth(d.getUTCMonth()+ +f.termMonths);const end=d.toISOString().slice(0,10);out.push(["Lease ends",end],["Renewal reminder (90 days before end)",ADD(end,-90)]);}
    if(f.close)out.push(["Move-out (starts 15/30-day deposit clock)",f.close],["Return deposit if no claim",ADD(f.close,15)],["Send claim notice by",ADD(f.close,30)]);
  }else if(f.eff){
    out=contractTimeline({effective:f.eff,closing:f.close||null,cash:!!f.cash,emdDays:+o.emdDays||3,addlDepositDays:+o.addl||10,loanAppDays:+o.loanApp||5,loanApprovalDays:+o.loanAppr||30,inspectionDays:+o.insp||15,floodDays:+o.flood||20,titleDaysBefore:o.title?+o.title:null});}
  return out.sort((a,b)=>a[1].localeCompare(b[1]));
}
AB.deadlines=()=>{const r=[];S.files.forEach(f=>deadlines(f).forEach(d=>{if(!(f.done||{})[d[0]])r.push({file:f,label:d[0],date:d[1]});}));return r.sort((a,b)=>a.date.localeCompare(b.date));};
AB.banner=function(){
  const t=today(),lim=addDays(t,2),hit=AB.deadlines().filter(x=>x.date<=lim&&x.date>=addDays(t,-3));const el=$("#dlBanner");
  el.innerHTML=hit.length?`<div class="dl-banner" onclick="go('file/${hit[0].file.id}')">⏰ ${esc(hit[0].file.nick)}: ${esc(hit[0].label)} ${hit[0].date===t?"today":hit[0].date<t?"was "+hit[0].date:"on "+hit[0].date}${hit.length>1?` (+${hit.length-1} more)`:""}</div>`:"";
};
AB.views.files=function(v){
  setTitle("AGENT BIBLE","My Files");
  v.innerHTML=`${seg("files")}<button class="btn primary" id="nf" style="margin-bottom:12px">+ New file</button>
  ${S.files.length?`<div class="card" style="padding:0 8px">${S.files.map(f=>{const nx=deadlines(f).filter(d=>!(f.done||{})[d[0]]&&d[1]>=today())[0];return `<div class="list-item" onclick="go('file/${f.id}')"><span class="ic">📁</span><div class="body"><div class="ttl">${esc(f.nick)}</div><div class="sub">${TYPES[f.type][0]}${nx?" · next: "+esc(nx[0])+" "+nx[1]:""}</div></div><span class="chev">›</span></div>`;}).join("")}</div>`:`<div class="muted">No files yet. Use a nickname only. Client details stay in your CRM.</div>`}`;
  $("#nf").onclick=()=>{const nick=prompt("Nickname only (no client personal data)");if(!nick)return;const type=(prompt("Type: buyer, seller, tenant, landlord or commercial","buyer")||"").toLowerCase();if(!TYPES[type])return toast("Pick one of the five types");
    const f={id:"f"+Date.now(),type,nick,eff:"",close:"",cash:false,termMonths:12,over:{},checks:[],done:{}};S.files.unshift(f);save();go("file/"+f.id);};
};
AB.views.file=function(v,id){
  const f=S.files.find(x=>x.id===id);if(!f)return go("files");setTitle(f.nick,TYPES[f.type][0]+" file");
  const lease=f.type==="tenant"||f.type==="landlord",ds=deadlines(f),st=stagesOf(f.type),t=today(),lim=addDays(t,2);
  const inp=(k,l,tp,val)=>`<div class="f"><label>${l}</label><input class="in" type="${tp}" data-f="${k}" value="${esc(val==null?"":val)}"></div>`;
  v.innerHTML=`<div class="card"><h3 style="margin-bottom:8px">Dates</h3>
   ${inp("eff",lease?"Lease start / move-in":"Effective Date","date",f.eff)}${inp("close",lease?"Move-out (optional)":"Closing date","date",f.close)}
   ${lease?inp("termMonths","Lease term (months)","number",f.termMonths):`<div class="f"><label>Payment</label><select data-f="cash"><option value="0" ${f.cash?"":"selected"}>Financed</option><option value="1" ${f.cash?"selected":""}>Cash</option></select></div>
   <div class="small muted" style="margin-bottom:6px">Deadline blanks (leave empty for form defaults)</div><div class="rowx">${[["emdDays","Deposit days"],["addl","Addl deposit"],["loanApp","Loan app"]].map(x=>inp("o."+x[0],x[1],"number",f.over[x[0]])).join("")}</div><div class="rowx">${[["loanAppr","Loan approval"],["insp","Inspection"],["flood","Flood"],["title","Title days before"]].map(x=>inp("o."+x[0],x[1],"number",f.over[x[0]])).join("")}</div>`}</div>
  <div class="card"><h3 style="margin-bottom:6px">Deadlines</h3>${ds.length?ds.map(d=>{const dn=(f.done||{})[d[0]];return `<div class="dl ${dn?"done":d[1]<=lim&&d[1]>=addDays(t,-3)?"soon":""}" data-dd="${esc(d[0])}" style="cursor:pointer"><span>${dn?"✓ ":""}${esc(d[0])}</span><b>${d[1]}</b></div>`;}).join("")+`<button class="btn" style="margin-top:10px" id="ics">📅 Add to calendar (.ics)</button><div class="small muted" style="margin-top:6px">Tap a deadline to mark it done. Red banner shows 2 days before. Weekend “before closing” dates: confirm with title. Holiday list runs through 2028.</div>`:`<div class="muted">Enter an Effective Date to build the list.</div>`}</div>
  <div class="card"><h3 style="margin-bottom:6px">Stages</h3>${st.map((s,i)=>`<div class="chk ${f.checks[i]?"on":""}" data-s="${i}"><div class="box">${f.checks[i]?"✓":""}</div><span class="tx">${fmt(s)}</span></div>`).join("")}</div>
  <button class="btn ghost" id="del" style="color:var(--red)">Delete file</button>`;
  v.querySelectorAll("[data-f]").forEach(e=>e.onchange=()=>{const k=e.dataset.f;if(k.startsWith("o."))f.over[k.slice(2)]=e.value;else if(k==="cash")f.cash=e.value==="1";else f[k]=e.value;save();AB.render();});
  v.querySelectorAll("[data-s]").forEach(e=>e.onclick=()=>{f.checks[+e.dataset.s]=!f.checks[+e.dataset.s];save();AB.render();});
  v.querySelectorAll("[data-dd]").forEach(e=>e.onclick=()=>{const k=e.dataset.dd;f.done=f.done||{};f.done[k]=!f.done[k];save();AB.render();});
  const ib=$("#ics");if(ib)ib.onclick=()=>AB.ics(ds.map(d=>({title:f.nick+": "+d[0],date:d[1]})),"file-"+f.nick.replace(/\W+/g,"-"));
  $("#del").onclick=()=>{if(confirm("Delete this file?")){S.files=S.files.filter(x=>x!==f);save();go("files");}};
};

/* ---------- MAIL LOG ---------- */
AB.views.mail=function(v){
  setTitle("AGENT BIBLE","Mail log");
  const rows=S.mail.map(m=>{const r=mailerRoi({pieces:m.pieces,costPerPiece:m.cpp,netPerDeal:+S.netPerDeal||1});return {m,r};});
  v.innerHTML=`${seg("mail")}<button class="btn primary" id="nm" style="margin-bottom:12px">+ Log a drop</button>
  <div class="f"><label>Net per deal $ (for break-even)</label><input class="in" type="number" inputmode="decimal" id="npd" value="${S.netPerDeal||""}"></div>
  ${rows.map(({m,r},i)=>`<div class="card"><b>${esc(m.date)} · ${esc(m.list)}</b><div class="small muted">${m.pieces} pieces · ${m.responses} responses (${m.pieces?Math.round(m.responses/m.pieces*1000)/10:0}%) · ${m.calls} calls · ${m.appts} appts · ${m.closings} closings</div>
   <div class="rr"><span class="l">Cost</span><span class="v">$${r.cost.toLocaleString()}</span></div>${+S.netPerDeal?`<div class="rr"><span class="l">Break-even deals</span><span class="v green">${r.breakEvenDeals}</span></div><div class="rr"><span class="l">Actual net − cost</span><span class="v">$${Math.round(m.closings*S.netPerDeal-r.cost).toLocaleString()}</span></div>`:""}
   <button class="btn sm ghost" data-del="${i}">Delete</button></div>`).join("")||'<div class="muted">No drops logged.</div>'}`;
  $("#npd").onchange=e=>{S.netPerDeal=+e.target.value||0;save();AB.render();};
  v.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(confirm("Delete this drop?")){S.mail.splice(+b.dataset.del,1);save();AB.render();}});
  $("#nm").onclick=()=>{const g=(q,d)=>prompt(q,d);const list=g("List name","Farm");if(list===null)return;const pieces=+g("Pieces",200),cpp=+g("All-in cost per piece $ (print + postage)",1),responses=+g("Responses",0),calls=+g("Calls made",0),appts=+g("Appointments",0),closings=+g("Closings",0);
    S.mail.unshift({date:today(),list,pieces,cpp,responses,calls,appts,closings});save();AB.render();};
};

/* ---------- SOCIAL LOG ---------- */
const SOC=[["views","Views"],["eng","Engagement"],["fol","Followers"],["vis","Profile visits"],["leads","Leads"]];
AB.views.social=function(v){
  setTitle("AGENT BIBLE","Social log");
  const sorted=S.social.slice().sort((a,b)=>b.month.localeCompare(a.month));
  const rules=(pf().myMarketingRules||[]);
  v.innerHTML=`${seg("social")}<button class="btn primary" id="ns" style="margin-bottom:12px">+ Log a month</button>
  ${rules.length?`<div class="remind"><b class="green" style="font-size:12px;letter-spacing:.1em">MY MARKETING RULES</b>${rules.map(r=>`<div>${esc(r)}</div>`).join("")}</div>`:""}
  ${sorted.map(e=>{const prev=sorted.find(p=>p.platform===e.platform&&p.month<e.month);return `<div class="card"><b>${esc(e.platform)} · ${esc(e.month)}</b>${SOC.map(([k,l])=>{const d=prev?e[k]-prev[k]:null;return `<div class="rr"><span class="l">${l}</span><span class="v">${e[k]}${d!==null?` <span class="small ${d>=0?"green":"red"}">${d>=0?"+":""}${d}</span>`:""}</span></div>`;}).join("")}<button class="btn sm ghost" data-ds="${S.social.indexOf(e)}">Delete</button></div>`;}).join("")||'<div class="muted">No months logged. Keep what produced conversations.</div>'}`;
  v.querySelectorAll("[data-ds]").forEach(b=>b.onclick=()=>{if(confirm("Delete this entry?")){S.social.splice(+b.dataset.ds,1);save();AB.render();}});
  $("#ns").onclick=()=>{const platform=prompt("Platform (Facebook, Instagram…)","Facebook");if(!platform)return;const month=prompt("Month (YYYY-MM)",today().slice(0,7));if(!month)return;const e={platform,month};SOC.forEach(([k,l])=>e[k]=+(prompt(l,0)||0));S.social.push(e);save();AB.render();};
};

/* ---------- reminders (profile) ---------- */
AB.reminders=function(){
  const p=pf(),r=[],t=today();if(!AB.profile)return r;
  const exp=p.license&&p.license.expires;if(exp){const n=Math.ceil((new Date(exp+"T00:00:00")-new Date(t+"T00:00:00"))/DAY);r.push(`🪪 License expires in <b>${n}</b> days (${esc(exp)})${p.license.renewalFiled===false?". Renewal not filed.":""}`);}
  ((p.sprint&&p.sprint.reviews)||[]).filter(d=>d>=t).slice(0,2).forEach(d=>r.push(`📅 Review ${esc(d)}`));
  const dl=AB.deadlines().filter(x=>x.date>=t).slice(0,3);dl.forEach(x=>r.push(`📁 ${esc(x.file.nick)}: ${esc(x.label)} ${x.date}`));
  if(p.openItems&&p.openItems.length)r.push(`📝 ${p.openItems.length} open items <a href="#more/items">see list</a>`);
  return r;
};

/* ---------- MORE / SETTINGS ---------- */
const SRC=[["DBPR real estate education","https://www2.myfloridalicense.com/licensing/real-estate-commission/"],["Florida Realtors forms update, Dec 2026","https://www.floridarealtors.org/news-media/news-articles/2026/12/florida-realtors-updates-contracts-and-forms"],["Florida Realtors forms, Jan 2026","https://www.floridarealtors.org/news-media/news-articles/2026/01/florida-realtors-rolls-out-new-updated-forms"],["Florida Realtors 2026 legislative report","https://www.floridarealtors.org/advocacy/2026-legislative-final-report"],["Amendment 3 summary","https://www.flchamber.com/amendment3"],["2027 conforming limits","https://www.housingwire.com/articles/fhfa-raises-2027-conforming-loan-limit-855400/"],["2027 FHA limits (third party; confirm at HUD)","https://fhaloanlimits.net/florida/"],["Closing taxes and title rates","https://barneswalker.com/florida-closing-costs-by-the-numbers/"],["VA funding fee","https://nerdwallet.com/article/mortgages/va-loan-funding-fee-explained"],["Hometown Heroes status","https://www.mikesteeleloans.com/florida-hometown-heroes"],["Flood disclosure (sale)","https://m.flsenate.gov/statutes/689.302"],["Chapter 83 notices (s. 83.56)","https://m.flsenate.gov/Statutes/83.56"],["FinCEN rule status","https://www.gtlaw.com/de/insights/2026/5/fincen-issues-updated-faqs-following-vacatur-of-residential-real-estate-reporting-rule"],["Veteran landlord pilot (SB 1602)","https://ludwinlaw.com/new-florida-laws-july-2026/"]];
AB.views.more=function(v,sec){
  AB.stopSpeak();
  if(!sec){setTitle("AGENT BIBLE","More");const it=[["progress","📊","Progress and weekly summary","Streak, memory, weak spots, leeches"],["settings","⚙️","Settings","Profile, text size, targets, reset"],["backup","💾","Backup and restore","Export or import everything"],["items","📝","My open items","From your profile"],["sources","🔗","Sources","Where the facts come from"],["about","ℹ️","About and install","Add to Home Screen, status badges"]];
    v.innerHTML=`<div class="card" style="padding:0 8px">${it.map(x=>`<div class="list-item" onclick="go('more/${x[0]}')"><span class="ic">${x[1]}</span><div class="body"><div class="ttl">${x[2]}</div><div class="sub">${x[3]}</div></div><span class="chev">›</span></div>`).join("")}</div><div class="stamp" style="margin-top:12px"><span>Updated ${AB.stamp}</span><span>Not legal, tax or lending advice. Your broker's policy and the current form control.</span></div>`;return;}
  if(sec==="progress")return AB.views.progress(v);
  if(sec==="settings"){setTitle("Settings","More");const p=AB.profile;
    v.innerHTML=`<div class="card"><h3>Private profile</h3><div class="small muted" style="margin:6px 0 10px">${p?"Loaded on this phone only. It is never uploaded.":"Import your private profile.json to fill your name, brokerage, phone and footer in scripts and letters."}</div>
    <div class="rowx"><button class="btn" id="imp">Import profile.json</button><button class="btn" id="exp" ${p?"":"disabled"}>Export</button></div><button class="btn ghost" style="margin-top:8px" id="clr" ${p?"":"disabled"}>Remove profile from this phone</button><input type="file" id="fi" accept="application/json,.json" class="hide"></div>
    <div class="card"><h3 style="margin-bottom:8px">Text size</h3><div class="seg">${[15,16,18,20].map(n=>`<button data-fs="${n}" class="${S.fs===n?"on":""}">${n}</button>`).join("")}</div></div>
    ${["work","shift"].map(t=>`<div class="card"><h3 style="margin-bottom:8px">${t==="work"?"Work day":"Shift day"} targets</h3>${COUNTERS.flatMap(g=>g[1]).map(([k,l])=>`<div class="rr"><span class="l">${l}</span><input class="in" style="width:90px;min-height:38px" type="number" inputmode="numeric" data-tg="${t}.${k}" value="${targets(t)[k]||""}" placeholder="—"></div>`).join("")}</div>`).join("")}
    <button class="btn ghost" id="rst" style="color:var(--red)">Reset all progress</button>`;
    $("#imp").onclick=()=>$("#fi").click();
    $("#fi").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(typeof j!=="object"||Array.isArray(j))throw 0;localStorage.setItem("ab_profile",JSON.stringify(j));AB.profile=j;toast("Profile loaded");AB.render();}catch(x){toast("That file is not valid JSON");}};r.readAsText(f);};
    const ex=$("#exp");if(ex)ex.onclick=()=>AB.download("profile.json",JSON.stringify(AB.profile,null,2),"application/json");
    const cl=$("#clr");if(cl)cl.onclick=()=>{if(confirm("Remove the profile from this phone?")){localStorage.removeItem("ab_profile");AB.profile=null;AB.render();}};
    v.querySelectorAll("[data-fs]").forEach(b=>b.onclick=()=>{S.fs=+b.dataset.fs;save();AB.applyFs();AB.render();});
    v.querySelectorAll("[data-tg]").forEach(e=>e.onchange=()=>{const [t,k]=e.dataset.tg.split(".");S.targets[t]=S.targets[t]||{};if(e.value==="")delete S.targets[t][k];else S.targets[t][k]=+e.value;save();});
    $("#rst").onclick=()=>{if(confirm("Erase all progress, counters, files and logs on this phone? This cannot be undone.")){localStorage.removeItem("ab_state");localStorage.removeItem("ab_tools");location.reload();}};return;}
  if(sec==="backup"){setTitle("Backup","More");v.innerHTML=`<div class="card"><p class="small muted" style="margin-bottom:10px">Saves progress, counters, files and logs. Your private profile is not included.</p><button class="btn primary" id="be">Export backup JSON</button><button class="btn" style="margin-top:8px" id="bi">Import backup</button><input type="file" id="bf" accept=".json" class="hide"></div>`;
    $("#be").onclick=exportBackup;$("#bi").onclick=()=>$("#bf").click();
    $("#bf").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(!j.ab_state)throw 0;if(!confirm("Replace everything on this phone with this backup?"))return;localStorage.setItem("ab_state",JSON.stringify(j.ab_state));localStorage.setItem("ab_tools",JSON.stringify(j.ab_tools||{}));location.reload();}catch(x){toast("Not a valid backup file");}};r.readAsText(f);};return;}
  if(sec==="items"){setTitle("Open items","More");const it=(AB.profile&&AB.profile.openItems)||[];v.innerHTML=it.length?`<div class="card">${it.map(x=>`<div class="rr"><span class="l" style="color:var(--gray-l)">${esc(x)}</span></div>`).join("")}</div>`:`<div class="muted">No open items. Import a profile with an openItems list.</div>`;return;}
  if(sec==="sources"){setTitle("Sources","More");v.innerHTML=`<div class="card sources">${SRC.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join("")}</div>`;return;}
  if(sec==="about"){setTitle("About","More");const n=AB.MODS.length,l=AB.MODS.reduce((s,m)=>s+m.lessons.length,0),c=AB.MODS.reduce((s,m)=>s+m.cards.length,0),q=AB.MODS.reduce((s,m)=>s+m.quiz.length,0);
    v.innerHTML=`<div class="card about"><h2 style="margin-bottom:10px">Agent Bible: Florida</h2><p>Offline study and quick reference for a new Florida sales associate. ${n} topics · ${l} lessons · ${c} flashcards · ${q} quiz questions · ${AB.CALCS.length} calculators.</p>
    <p><b>Status badges:</b> ${badge("verified")} checked against a web source in December 2026. ${badge("research")} from earlier research. ${badge("confirm")} general knowledge; check before relying on it.</p>
    <p><b>Add to iPhone:</b> open this page in Safari, tap Share, then Add to Home Screen. It works offline after the first load.</p>
    <p><b>Not advice.</b> Study and reference only. Forms: pull the current version from Form Simplicity; this app describes fields in plain words and never reproduces form text.</p></div>`;}
};
})();
