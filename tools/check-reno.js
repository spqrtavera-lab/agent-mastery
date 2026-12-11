// Validates content/m17.js
const fs=require("fs");let M;global.BIBLE={register:m=>M=m};
require("../content/m17.js");
const bad=[];const ids=new Set();
const id=x=>{if(ids.has(x))bad.push("dup id "+x);ids.add(x);};
M.lessons.forEach(l=>{id(l.id);if(!l.blocks.length)bad.push("empty "+l.id);if(!l.blocks.some(b=>b.carry))bad.push("no carry "+l.id);
  if(/\$/.test(JSON.stringify(l.blocks))&&!JSON.stringify(l.blocks).includes("Planning estimates"))bad.push("no price note "+l.id);});
M.cards.forEach(c=>{id(c.id);if(!c.q||!c.a)bad.push("card "+c.id);if(/\$/.test(c.a)&&!c.a.includes("Planning estimates"))bad.push("card note "+c.id);});
M.quiz.forEach(q=>{id(q.id);if(q.opts.length!==4||new Set(q.opts).size!==4)bad.push("opts "+q.id);if(!(q.correct>=0&&q.correct<4))bad.push("correct "+q.id);if(!q.explain)bad.push("explain "+q.id);
  if(q.roles&&(q.roles.length!==4||q.roles[q.correct]!=="correct"))bad.push("roles "+q.id);
  if(/\$/.test(q.q+q.opts.join()+q.explain)&&!q.explain.includes("Planning estimates"))bad.push("q note "+q.id);});
const txt=fs.readFileSync(__dirname+"/../content/m17.js","utf8");
["Tavera","Matthew","Rebecca","Ironclad","Toledo","Walkthrough","Realtor","patrol"].forEach(w=>{if(txt.includes(w))bad.push("forbidden "+w);});
const dist=[0,1,2,3].map(i=>M.quiz.filter(q=>q.correct===i).length);
console.log(M.lessons.length,"chapters",M.cards.length,"cards",M.quiz.length,"quiz","correct-index spread",dist.join("/"));
if(bad.length){console.log(bad.join("\n"));process.exit(1)}console.log("OK");
