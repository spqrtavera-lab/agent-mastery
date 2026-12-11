// Builds content/m17.js (Renovation Build Cards) from content/_import/Reno Build Deck Public.json
// Usage: node tools/build-reno.js
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const D=JSON.parse(fs.readFileSync(path.join(root,"content/_import/Reno Build Deck Public.json"),"utf8"));
const NOTE="Polk County, FL reference, Sept 2026. Planning estimates. Get current local quotes before you order.";
const $=n=>"$"+Math.round(n).toLocaleString("en-US");
const rng=(()=>{let s=17;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296;})();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const withNote=t=>/\$/.test(t)?t+" "+NOTE:t;
const num=x=>Number.isInteger(x)?String(x):String(+x.toFixed(2));
const rangeTxt=r=>r[0]===r[1]?"about "+$(r[0]):$(r[0])+" to "+$(r[1]);
const rows=(a)=>a||[];
const sum=(st,g)=>["mat","lab"].reduce((t,k)=>t+rows(st[k]).reduce((s,x)=>s+(x.q>0?x.q*x[g]:0),0),0);
const total=(p,g)=>p.steps.reduce((t,st)=>t+sum(st,g),0);
const lineTxt=x=>x.q>0?`${x.n} (${num(x.q)} ${x.u})`:`if needed: ${x.n}`;
const days=d=>d===1?"1 day":num(d)+" days";

// ---------- lessons
const lessons=[];let ln=0;const lid=()=>"m17-"+String(++ln).padStart(2,"0");
const mins=bl=>Math.max(3,Math.round(bl.reduce((n,b)=>n+JSON.stringify(b).split(/\s+/).length,0)/170));
{ const blocks=[];
  D.rules.forEach(r=>{blocks.push({h:r.title,p:withNote(r.body.join("\n"))});blocks.push({carry:r.carry});});
  lessons.push({id:lid(),title:"Rules of the Rehab",minutes:mins(blocks),blocks});}
const order=D.categories;
const projs=order.flatMap(c=>D.projects.filter(p=>p.cat===c));
projs.forEach(p=>{
  const B=[];
  B.push({h:"Scope and benchmark",p:`${p.scope}\n${p.bench.text}\n${NOTE}`});
  const on=[p.order_note,p.grade_note].filter(Boolean);
  if(on.length)B.push({h:"Order of work and grade choice",p:on.join("\n")});
  p.steps.forEach((st,i)=>{
    const lines=[st.what];
    if(st.permit)lines.push("Permit: "+st.permit);
    if(rows(st.done).length)lines.push("Done when: "+st.done.join("; ")+".");
    B.push({h:`Step ${i+1}: ${st.title} (${st.trade}, ${days(st.days)})`,p:lines.join("\n")});
    const tbl=(label,arr)=>{if(!arr.length)return;B.push({table:{head:[label,"Qty","Rental $","Retail $"],rows:arr.map(x=>x.q>0?[x.n+(x.note?" ("+x.note+")":""),num(x.q)+" "+x.u,$(x.q*x.r),$(x.q*x.t)]:[x.n+" (if needed"+(x.note?": "+x.note:"")+")","–",x.r?$(x.r)+"/"+x.u:"–",x.t?$(x.t)+"/"+x.u:"–"])}});};
    tbl("Parts",rows(st.mat));tbl("Labor",rows(st.lab));
    if(rows(st.watch).length)B.push({trap:st.watch.join(" ")});
  });
  const shop=new Map();
  p.steps.forEach(st=>rows(st.mat).forEach(m=>{if(m.q>0){const k=m.n+"|"+m.u;const e=shop.get(k)||{n:m.n,u:m.u,q:0};e.q+=m.q;shop.set(k,e);}}));
  if(shop.size)B.push({copy:{label:"Shopping list (all steps)",lines:[...shop.values()].map(e=>`${e.n}: ${num(e.q)} ${e.u}`)}});
  const tr=total(p,"r"),tt=total(p,"t");
  B.push({example:`Total by grade, base scope, materials plus labor. "If needed" lines are not included and come on top: rental grade ${$(tr)}, retail grade ${$(tt)}. ${NOTE}`});
  B.push({carry:`${p.title}: rental ${rangeTxt(p.bench.R)}. Retail ${rangeTxt(p.bench.T)}.`});
  lessons.push({id:lid(),title:`${p.cat}: ${p.title}`,minutes:mins(B),blocks:B,_p:p.id});
});
const LID={};lessons.forEach(l=>{if(l._p)LID[l._p]=l.id;});lessons.forEach(l=>delete l._p);

// ---------- cards
const cards=[];let cn=0;const cid=()=>"m17-c"+String(++cn).padStart(3,"0");
const card=(type,q,a)=>cards.push({id:cid(),type,q,a:withNote(a)});
D.drills.forEach(d=>card(/^(What do you do|Say the)/.test(d.q)?"scenario":"number",d.q,d.a));
projs.forEach(p=>{
  card("number",`What is the typical rental-grade and retail-grade cost for ${p.title}?`,p.bench.text);
  card("term",`${p.title}: what is the order of work?`,p.steps.map((s,i)=>`${i+1}. ${s.title}`).join(" "));
  p.steps.forEach(s=>{
    if(rows(s.watch).length)card("trap",`${p.title}: what are the red flags at the "${s.title}" step?`,s.watch.join(" "));
    card("term",`${p.title}: who does the "${s.title}" step and how long does it take?`,`${s.trade}, about ${days(s.days)}. ${s.what.split(/(?<=\.)\s/)[0]}`);
  });
});
D.rules.forEach(r=>card("term",`Rules of the rehab: what is the one line to carry for "${r.title}"?`,r.carry));
// scenarios from rules
card("scenario","Two bids agree on scope and price. A third is 15 percent lower. What do you do?","Assume the low bid left something out. Line it up against your scope, find the missing line, and do not take it on price alone.");
card("scenario","A contractor wants 50 percent upfront on a roof. What do you do?","Push back. Never more than 30 to 40 percent upfront, and 10 is better. Tie draws to finished milestones you walked and hold back 15 percent until final inspection and lien releases.");
card("scenario","Your shower wall is soft above the tub and the corner grout is cracked. Patch or rebuild?","Rebuild. A failed shower is a rebuild, never a patch. Pull tile to studs, rebuild the pan, backer and membrane, and flood-test before any wall goes up.");
card("scenario","The roof is 16 years old and does not leak. Replace it?","Yes. At 15 years or older the insurer treats it as a replacement even if it is dry. Roof first, because everything under a leaking roof gets redone twice.");
card("scenario","The AC repair quote is more than a third of a new system. What do you do?","Replace. The one-third rule: if the repair costs more than about a third of replacing the whole thing, replace it.");
card("scenario","You are repiping and the walls are open. What else do you do now?","Add the circuit and anything else that needs open walls. If it is open anyway, do it now.");

// ---------- quiz
const quiz=[];let qn=0;const qid=()=>"m17-q"+String(++qn).padStart(2,"0");
const addQ=(q,right,wrongs,explain,extra={})=>{
  const opts=[{t:right,role:"correct"},...wrongs.map((w,i)=>({t:typeof w==="string"?w:w.t,role:typeof w==="string"?(i===0?"wrong_a":"wrong_b"):w.role}))];
  if(new Set(opts.map(o=>o.t)).size!==4)throw new Error("dupe opts: "+q);
  const sh=shuffle(opts);
  const o={id:qid(),q,opts:sh.map(x=>x.t),correct:sh.findIndex(x=>x.role==="correct"),explain:/\$/.test(q+sh.map(x=>x.t).join(" "))&&!/\$/.test(explain)?explain+" "+NOTE:withNote(explain)};
  if(extra.roles)o.roles=sh.map(x=>x.role);
  if(extra.src)o.src=extra.src;if(extra.trap)o.trap=extra.trap;
  quiz.push(o);
};
const SRC="Rules of the rehab";
// hand-built: [q, right, [3 wrongs], explain]
[
["How old does a roof have to be before the insurer treats it as a replacement even if it does not leak?","15 years",["10 years","20 years","25 years"],"Roof, fifteen years. The insurer decides, not the tenant."],
["At what age is an AC system on the replace-it list?","12 years",["7 years","17 years","22 years"],"AC: twelve years. A 3-ton changeout carries about $8,750."],
["At what age is a water heater on the replace-it list?","10 years",["5 years","15 years","20 years"],"Water heater: ten years. Code-complete about $1,600."],
["Which electrical panel is replace-on-sight?","Federal Pacific Stab-Lok",["Square D QO","Siemens","Eaton CH"],"Federal Pacific Stab-Lok, Zinsco, Challenger and fuse boxes are replace-on-sight."],
["Which years does polybutylene supply pipe cover?","1978 to 1995",["1950 to 1965","1996 to 2010","2011 to 2020"],"Polybutylene supply ran from 1978 to 1995 and drives the $7,500 repipe contingency."],
["Which houses carry the cast iron drain risk?","Built before 1975",["Built 1985 to 1995","Built 1996 to 2005","Built after 2010"],"Cast iron drains are a pre-1975 risk. Carry $10,000 until a camera clears it."],
["Which years are the aluminum branch wiring window?","1965 to 1973",["1945 to 1955","1980 to 1990","1995 to 2005"],"Aluminum branch wiring: 1965 to 1973. Pigtail repair $2,500 to $6,000, rewire $11,000 to $16,000."],
["Black adhesive under old floor tile in which kind of house means test for asbestos first?","Built before 1980",["Built 1990 to 2000","Built after 2005","Only houses with a slab leak"],"Presume asbestos in pre-1980 tile and mastic. A test runs $400 to $800."],
["The one-third rule says to replace when the repair costs more than about what?","A third of replacing the whole thing",["A tenth of the house value","Twice the replacement","Half the monthly rent"],"If the repair costs more than about a third of replacing the whole thing, replace it."],
["A house has its second slab leak. What does the repair-or-replace rule say?","Repipe: a pattern is a system problem",["Reroute that line again","Patch the slab and monitor","Wait for a third leak"],"One slab leak is a reroute. A second is a repipe. Local problems get repaired, system problems get replaced.",{}],
["Florida puts extra duties on a contractor who takes more than what share upfront?","10 percent",["25 percent","50 percent","75 percent"],"Over 10 percent upfront: the contractor must apply for the permit within 30 days and start within 90."],
["How much do you hold back until final inspection and lien releases?","15 percent",["5 percent","25 percent","50 percent"],"Draws tie to milestones you walked, with 15 percent held back until final inspection and lien releases."],
["Two bids agree and a third is 15 percent lower. What is the most likely reason?","The low bid left something out",["The low bidder has the best crew","It is a volume discount","Prices drop on Fridays"],"If two bids agree and one is 15 percent low, the low one left something out."],
["Why do you replace allowances with specific products?","Allowances resolve upward",["Allowances are illegal in Florida","Allowances lock the price down","Inspectors reject them"],"Kill every allowance. They resolve upward, so write the product, quantity and unit."],
["After the cabinets are set, how long does counter fabrication usually take before install?","7 to 14 days",["1 to 2 days","3 to 4 weeks","6 to 8 weeks"],"The fabricator cannot template until cabinets are set and level. Then it is 7 to 14 days. Schedule it or pay holding costs."],
["Wall area is roughly how many times the floor area?","2.5 to 3 times",["Equal to the floor","1.2 times","5 times"],"Wall area = 2.5 to 3 times the floor area. Ceiling area equals floor area."],
["About how many linear feet of baseboard does a 1,200 sq ft floor need?","About 400 LF",["About 120 LF","About 800 LF","About 1,200 LF"],"Baseboard is about 1 linear foot per 3 sq ft of floor."],
["How do you estimate roof area from the footprint?","Footprint plus 5 to 12 percent for pitch",["Footprint minus 10 percent","Footprint times 2","Footprint divided by pitch"],"Roof = footprint + 5 to 12 percent for pitch. About 20 squares on a 1,300 sq ft house."],
["How much should grade fall away from the house?","6 inches in 10 feet",["1 inch in 10 feet","2 feet in 10 feet","It should be flat"],"Grade should fall 6 inches in 10 feet away from the house."],
["A pin moisture meter reads above about what percent when water is active?","17 percent",["5 percent","10 percent","30 percent"],"Over about 17 percent means active water. Meter the wall before you scope."],
["What contingency do you add for a house built in 1968 or one you could not fully see?","25 percent",["5 percent","10 percent","15 percent"],"Add 20 percent contingency, 25 percent on anything pre-1975 or unseen, before the MAO."],
["Which contingency line carries $10,000 until a camera clears it?","Cast iron drains on a pre-1975 house",["Aluminum wire","Polybutylene repipe","Roof decking"],"Pre-1975: carry $10,000 for cast iron until a sewer camera clears it."],
["What does a $300 sewer camera delete from your numbers?","The $10,000 cast iron contingency",["The roof reserve","The repipe contingency","The permit fees"],"A sewer camera is a buy-down test: pay to remove uncertainty before the offer."],
["What does pulling one outlet cover tell you for free?","Whether the wire is copper or aluminum",["Whether the panel is Zinsco","Whether the roof is 15 years old","Whether there is mold"],"Copper or aluminum: free to check, worth $2,500 to $16,000."],
["A bathroom remodel changes the layout. Which rule holds?","Keep at least one tub and never reduce the bath count",["Remove every tub","Convert to a half bath","Move the toilet to save money"],"Layout keeps at least one tub in the house and does not reduce the bathroom count."],
["A failed shower has a soft wall above the tub. What is the call?","Rebuild it, never patch",["Re-caulk the corner","Paint over the stain","Add a fan and wait"],"A failed shower is a rebuild at $2,800 to $6,000. If water got behind the tile the whole assembly is gone."],
["What share of a kitchen price are the cabinets?","30 to 40 percent",["5 to 10 percent","50 to 60 percent","70 to 80 percent"],"Cabinets are 30 to 40 percent of the kitchen, so decide on the boxes first."],
["On a rental kitchen, what usually beats refacing on price in Polk?","Ready-to-assemble plywood boxes",["Custom hardwood","Imported marble","Refacing with veneer"],"Ready-to-assemble plywood boxes beat refacing on price in Polk. Particleboard face frames will not hold new hinges."],
["What does one unrated garage door do to impact windows?","Cancels every impact window credit",["Adds a second credit","Nothing","Doubles the permit fee"],"One unrated door cancels every impact window credit. Check the label."],
["Which work always needs a permit in Lakeland?","Roof replacement",["Interior paint","New flooring","A cabinet swap"],"Always required: electrical, plumbing, mechanical, roof, windows, garage door, pool, driveway, fence. Paint, flooring, cabinets and fixtures are exempt."],
["Cosmetic rehab runs about how much per sq ft before contingency?","$15 to $20",["$35 to $45","$55 to $70","$70 or more"],"Per sq ft sanity before contingency: cosmetic $15 to $20, medium $35 to $45, heavy $55 to $70, original everything $70+."],
["What is a typical hourly range for a laborer?","$25 to $40",["$45 to $70","$90 to $130","$150 to $200"],"Laborer $25 to $40. Carpenter $45 to $70, plumber $90 to $130, handyman about $85."],
["What happens to roofing labor after a named storm?","It can double",["It drops by half","It stays flat","It is capped by the county"],"After a named storm, roofing labor can double and tree work runs 20 to 50 percent higher. Wait out the surge or price it in."],
["Which trade goes first in the sequence?","Roof",["Flooring","Paint","Fixtures"],"Roof first: everything under a leaking roof is done twice. Then demo, rough trades, drywall, paint, cabinets, counters, floors, fixtures, final."],
["What does an appraiser think of a kitchen above about $25,000 on a $190 a sq ft flip?","The money does not come back",["It adds dollar for dollar","It doubles the ARV","It triggers a permit"],"Above about $25,000 on a $190 a sq ft flip, the kitchen money does not come back."],
].forEach(h=>addQ(h[0],h[1],h[2],h[3],h[4]||{}));

// order-of-work questions
const allTitles=[...new Set(D.projects.flatMap(p=>p.steps.map(s=>s.title)))];
projs.forEach((p,k)=>{
  if(p.steps.length<3)return;
  const i=k%(p.steps.length-1);
  const asked=p.steps[i].title,right=p.steps[i+1].title;
  const own=new Set(p.steps.map(s=>s.title));
  let pool=p.steps.map(s=>s.title).filter(t=>t!==asked&&t!==right);
  pool=shuffle(pool);
  const fill=shuffle(allTitles.filter(t=>!own.has(t)));
  const wr=[...pool,...fill].slice(0,3);
  addQ(`${p.title}: which step comes right after "${asked}"?`,right,wr,`The order of work is ${p.steps.map((s,j)=>`${j+1}. ${s.title}`).join(", ")}.`,{src:`Reno Build Deck · ${p.title}`});
});

// price-range questions
const ov=(a,b)=>a[0]<=b[1]&&b[0]<=a[1];
const okR=p=>p.bench.R[0]<p.bench.R[1]&&p.bench.R[1]/p.bench.R[0]<=4;
const okT=p=>p.bench.T[0]<p.bench.T[1]&&p.bench.T[1]/p.bench.T[0]<=4;
let price=0;
projs.forEach(p=>{
  if(price>=22)return;
  [["R","rental"],["T","retail"]].forEach(([g,gl])=>{
    if(price>=22)return;
    const o=g==="R"?"T":"R";
    if(!(g==="R"?okR(p):okT(p))||!(o==="R"?okR(p):okT(p))||ov(p.bench.R,p.bench.T))return;
    const pickFrom=D.projects.filter(x=>x!==p&&(g==="R"?okR(x):okT(x))&&!ov(x.bench[g],p.bench[g])&&!ov(x.bench[g],p.bench[o]));
    if(pickFrom.length<2)return;
    const ds=shuffle(pickFrom);const w=[];
    for(const x of ds){if(w.every(y=>!ov(y,x.bench[g])))w.push(x.bench[g]);if(w.length===2)break;}
    if(w.length<2)return;
    addQ(`What is the typical ${gl}-grade cost range for ${p.title}?`,rangeTxt(p.bench[g]),[{t:rangeTxt(p.bench[o]),role:"half_right"},{t:rangeTxt(w[0]),role:"wrong_a"},{t:rangeTxt(w[1]),role:"wrong_b"}],`${p.bench.text}`,{roles:1,src:`Reno Build Deck · ${p.title}`,trap:`${rangeTxt(p.bench[o])} is the ${o==="R"?"rental":"retail"}-grade range, not the ${gl}-grade one.`});
    price++;
  });
});

// ---------- rehab pricer presets (midpoint of each benchmark range)
const PM={roof:"roof",hvac:"ac",elec:"panel",plumb:"waterheater",kit:"kitchen-full",bath:"bath-full",floor:"lvp",paint:"paint",win:"windows",ext:"yard",misc:"ops"};
const mid=r=>Math.round((r[0]+r[1])/2/100)*100;
const PID=Object.fromEntries(D.projects.map(p=>[p.id,p]));
const presets={label:"Build Cards midpoints",note:NOTE,rental:{},retail:{}};
Object.entries(PM).forEach(([k,id])=>{presets.rental[k]=mid(PID[id].bench.R);presets.retail[k]=mid(PID[id].bench.T);});
// ---------- module
const M={id:"m17",part:2,title:"Renovation Build Cards",icon:"🧱",
 summary:`How to scope, order, price and sequence a rehab one project at a time: bathrooms, kitchens, roof, AC, repipe and more. Every chapter gives the order of work, the parts and labor by grade, the red flags and a done-when checklist. ${NOTE}`,
 minutes:lessons.reduce((n,l)=>n+l.minutes,0),lessons,cards,quiz,presets,
 drills:[
  "Pick one project chapter and write your own scope for it in the order of work, with a quantity and unit on every line.",
  "Take a real bid and line it up against a chapter's parts and labor, step by step. Circle every line the bid leaves out.",
  "Say five numbers as pairs out loud: roof, fifteen years, twelve thousand; AC, twelve years, eighty-seven fifty; and so on.",
  "Buy a $40 pin moisture meter and check one wall in the next house you walk.",
  "Write your own top ten numbers on one card and quiz yourself in the truck before every walk.",
  "Log one real bid today: item, unit, price, date. Compare it to the chapter benchmark and note the drift."]};
fs.writeFileSync(path.join(root,"content/m17.js"),"BIBLE.register("+JSON.stringify(M,null,1)+");\n");
console.log(M.lessons.length+" chapters, "+cards.length+" cards, "+quiz.length+" quiz, "+M.minutes+" min");
