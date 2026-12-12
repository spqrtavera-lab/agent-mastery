/* Agent Bible: calculator screens. Math lives in calc.js (tested). Inputs saved under ab_tools. */
"use strict";
(function(){
const {esc}=AB;
const TV=(()=>{try{return JSON.parse(localStorage.getItem("ab_tools")||"{}");}catch(e){return {};}})();
const saveTV=()=>{try{localStorage.setItem("ab_tools",JSON.stringify(TV));}catch(e){}};
const M=n=>n==null||!isFinite(n)?"—":(n<0?"-":"")+"$"+Math.abs(n).toLocaleString("en-US",{minimumFractionDigits:Math.abs(n)%1?2:0,maximumFractionDigits:2});
const P=n=>isFinite(n)?(Math.round(n*100)/100)+"%":"—";
const N=n=>isFinite(n)?String(Math.round(n*100)/100):"—";
const D=s=>{if(!s)return"—";const d=new Date(s+"T00:00:00Z");return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});};
const pf=()=>AB.profile||{};

AB.download=(name,text,type)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:type||"text/plain"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);};
AB.ics=(events,name)=>{
  const stamp=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
  const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Agent Bible//EN","CALSCALE:GREGORIAN"];
  events.forEach((e,i)=>{const d=e.date.replace(/-/g,""),n=new Date(addDays(e.date,1)+"T00:00:00Z").toISOString().slice(0,10).replace(/-/g,"");
    L.push("BEGIN:VEVENT","UID:ab-"+d+"-"+i+"-"+Math.random().toString(36).slice(2,8)+"@agent-bible","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+d,"DTEND;VALUE=DATE:"+n,"SUMMARY:"+String(e.title).replace(/[,;\n]/g," "),
    "BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+String(e.title).replace(/[,;\n]/g," "),"TRIGGER:-P2D","END:VALARM","END:VEVENT");});
  L.push("END:VCALENDAR");AB.download((name||"deadlines")+".ics",L.join("\r\n"),"text/calendar");
};

const YN=[["0","No"],["1","Yes"]];
const lines=s=>String(s||"").split("\n").map(x=>x.trim()).filter(Boolean).map(x=>x.split(/[,\s]+/).map(Number));

const CALCS=[
{id:"commission",ic:"💵",title:"My commission",sub:"Net per deal, after split, royalty, fees",
 fields:[["price","Sale price",300000],["sidePct","Your side %",3],["splitPct","Your split % (blank = sample)",()=>pf().commission&&pf().commission.splitPct||""],["royaltyPct","Royalty % (blank = sample)",()=>pf().commission&&pf().commission.royaltyPct||""],
  ["royaltyBasis","Royalty basis",()=>pf().commission&&pf().commission.royaltyBasis||"gci",[["gci","On gross commission"],["share","On your share"]]],
  ["referralPct","Niche or referral fee %",0],["referralFrom","Fee comes from",()=>pf().commission&&pf().commission.heroFeeFrom||"agent",[["agent","Your share"],["top","Top of gross"]]],["flatFees","Flat fees $",0],["taxReservePct","Tax reserve %",25]],
 run(v){const a={price:v.price,sidePct:v.sidePct,referralPct:v.referralPct,referralFrom:v.referralFrom,flatFees:v.flatFees,taxReservePct:v.taxReservePct,royaltyBasis:v.royaltyBasis};
  if(v.splitPct)a.splitPct=v.splitPct;if(v.royaltyPct)a.royaltyPct=v.royaltyPct;const r=commission(a);
  return{rows:[["Gross commission",M(r.gci)],["Referral or niche fee",M(r.referral)],["Your share after split",M(r.agentShare)],["Royalty",M(r.royalty)],["Net",M(r.net),"green"],["Tax reserve",M(r.taxReserve)],["After reserve",M(r.afterReserve),"green"]],
   note:(!v.splitPct||!v.royaltyPct?"Split or royalty left blank: sample values were used. Enter yours (or import your profile). ":"")+"Royalty basis: confirm with the broker."};}},
{id:"goal",ic:"🎯",title:"Income replacement",sub:"Yearly target → deals → weekly activity",
 fields:[["annualNetTarget","Yearly net target $",60000],["avgNetPerDeal","Net per deal $",6000],["apptsPerClosing","Appointments per closing",4],["convosPerAppt","Conversations per appointment",25],["dialsPerConvo","Dials per conversation",8],["weeks","Working weeks",48]],
 run(v){const r=goalToActivity(v);return{rows:[["Deals per year",N(r.dealsPerYear),"green"],["Deals per month",N(r.dealsPerMonth)],["Appointments per week",N(r.apptsPerWeek)],["Conversations per week",N(r.convosPerWeek)],["Dials per week",N(r.dialsPerWeek)]],note:"Planning estimates. Replace the ratios with your own once you have data."};}},
{id:"runway",ic:"🛫",title:"Exit runway",sub:"Months of cushion before leaving a paycheck",
 fields:[["reserves","Reserves $",24000],["monthlyExpenses","Monthly expenses $",6000],["monthlyOtherIncome","Other monthly income $",2000],["monthlyReNet","Real estate net per month $",1000]],
 run(v){const r=exitRunway(v);return{rows:[["Monthly gap",M(r.monthlyGap)],["Runway",r.months===Infinity?"No gap":N(r.months)+" months","green"]]};}},
{id:"piti",ic:"🏠",title:"Mortgage payment",sub:"Principal, interest, tax, insurance, flood, HOA, MI",
 fields:[["price","Price",350000],["downPct","Down %",5],["ratePct","Rate %",6.5],["years","Years",30],["annualTax","Tax per year $",4500],["annualIns","Insurance per year $",3000],["annualFlood","Flood per year $",0],["hoaMonthly","HOA per month $",0],["miAnnualPct","MI % per year",0.5]],
 run(v){const r=piti(v);return{rows:[["Loan",M(r.loan)],["Principal and interest",M(r.principalInterest)],["Mortgage insurance",M(r.mortgageInsurance)],["Monthly total",M(r.total),"green"]]};}},
{id:"afford",ic:"🧾",title:"Affordability",sub:"Max price from income and debts",
 fields:[["grossMonthly","Gross monthly income $",7000],["monthlyDebts","Monthly debts $",500],["frontPct","Front ratio %",31],["backPct","Back ratio %",43],["down","Down payment $",15000],["ratePct","Rate %",6.5],["years","Years",30],["taxInsPct","Tax + insurance % of price per year",2],["hoaMonthly","HOA per month $",0]],
 run(v){const r=affordability(v);return{rows:[["Max housing payment",M(r.maxHousing)],["Max price",M(r.maxPrice),"green"]],note:"Not a loan approval."};}},
{id:"fees",ic:"🎖️",title:"VA fee, FHA MIP, Heroes",sub:"Funding fee, upfront MIP, assistance",
 fields:[["loan","Loan before fee $",300000],["downPct","Down % (VA)",0],["firstUse","VA first use",1,YN],["exempt","VA fee exempt",0,YN],["first","First mortgage for Heroes $",300000]],
 run(v){const a=vaFundingFee({loanBeforeFee:v.loan,downPct:v.downPct,firstUse:+v.firstUse===1,exempt:+v.exempt===1});
  return{rows:[["VA funding fee %",P(a.pct)],["VA funding fee",M(a.fee),"green"],["FHA upfront MIP (1.75%)",M(fhaUpfrontMip(v.loan))],["Hometown Heroes assistance",M(hometownHeroes(v.first))]],note:"Confirm program status with a lender."};}},
{id:"cash",ic:"🧰",title:"Buyer cash to close",sub:"Down payment plus costs, less credits",
 fields:[["price","Price",300000],["loan","Loan",240000],["depositPaid","Deposit already paid $",4000],["sellerCredit","Seller credit $",0],["lenderFees","Lender fees $",0],["appraisal","Appraisal $",0],["inspections","Inspections $",0],["survey","Survey $",0],["settlement","Settlement $",0],["recording","Recording $",0],["prepaidsEscrows","Prepaids and escrows $",0],["hoaFees","HOA fees $",0],["buyerBroker","Buyer broker fee $",0],["buyerPaysOwnerTitle","Buyer pays owner's title",0,YN]],
 run(v){v.buyerPaysOwnerTitle=+v.buyerPaysOwnerTitle===1;const r=buyerCashToClose(v);return{rows:[["Down payment",M(r.downPayment)],["Note stamps + intangible tax",M(r.loanTaxes)],["Closing costs",M(r.closingCosts)],["Cash needed",M(r.cashNeeded),"green"]],note:"Closing math is not for Miami-Dade. Estimate only."};}},
{id:"net",ic:"📊",title:"Seller net sheet",sub:"Net at three prices, side by side",
 fields:[["p1","Price A",290000],["p2","Price B",300000],["p3","Price C",310000],["payoff","Mortgage payoff $",180000],["listingPct","Listing fee %",3],["buyerBrokerPct","Buyer broker %",2.5],["concessions","Concessions $",0],["repairs","Repairs $",0],["lienSearch","Lien search $",0],["estoppel","Estoppel $",0],["settlement","Settlement $",0],["other","Other $",0],["annualTax","Annual property tax $",0],["closing","Closing date",""],["discountPct","Tax discount %",4],["sellerPaysOwnerTitle","Seller pays owner's title",1,YN]],
 run(v){const tc=v.closing&&v.annualTax?taxProration({annualTax:v.annualTax,closing:v.closing,discountPct:v.discountPct}).sellerCredit:0;
  const R=[v.p1,v.p2,v.p3].map(p=>sellerNet({price:p,payoff:v.payoff,listingPct:v.listingPct,buyerBrokerPct:v.buyerBrokerPct,concessions:v.concessions,repairs:v.repairs,lienSearch:v.lienSearch,estoppel:v.estoppel,settlement:v.settlement,other:v.other,taxCredit:tc,sellerPaysOwnerTitle:+v.sellerPaysOwnerTitle===1}));
  const row=(l,f)=>`<div class="cols3"><div>${l}</div>${R.map(f).map(x=>`<div>${x}</div>`).join("")}</div>`;
  return{html:`<div class="res"><div class="cols3 h"><div></div><div>${M(v.p1)}</div><div>${M(v.p2)}</div><div>${M(v.p3)}</div></div>${row("Commissions",r=>M(r.commissions))}${row("Deed stamps",r=>M(r.deedStamps))}${row("Owner's title",r=>M(r.titlePremium))}${row("Tax credit",()=>M(tc))}${row("Total costs",r=>M(r.totalCosts))}${row("<b>Net</b>",r=>`<b class="green">${M(r.net)}</b>`)}</div>`,note:"Estimate only. Taxes are paid in arrears, so the seller credits the buyer. Not for Miami-Dade."};}},
{id:"stamps",ic:"🏛️",title:"Doc stamps and title",sub:"Deed, note, intangible, owner's title",
 fields:[["price","Price",300000],["loan","Loan",240000]],
 run(v){return{rows:[["Deed doc stamps ($0.70/$100)",M(deedStamps(v.price))],["Note doc stamps ($0.35/$100)",M(noteStamps(v.loan))],["Intangible tax (0.2%)",M(intangibleTax(v.loan))],["Owner's title premium",M(ownerTitlePremium(v.price))]],note:"Closing math is not for Miami-Dade."};}},
{id:"tax",ic:"🏷️",title:"Property tax",sub:"2026 vs 2027 vs 2028, homestead",
 fields:[["assessed","Assessed value",300000],["schoolMills","School millage",5],["nonSchoolMills","Non-school millage",10],["nonAdValorem","Non-ad valorem $",0],["homestead","Homestead",1,YN],["newResidentAfter2026","New resident after 2026",0,YN]],
 run(v){const r=[2026,2027,2028].map(y=>propertyTax({assessed:v.assessed,year:y,schoolMills:v.schoolMills,nonSchoolMills:v.nonSchoolMills,nonAdValorem:v.nonAdValorem,homestead:+v.homestead===1,newResidentAfter2026:+v.newResidentAfter2026===1}));
  const row=(l,f)=>`<div class="cols3"><div>${l}</div>${r.map(f).map(x=>`<div>${x}</div>`).join("")}</div>`;
  return{html:`<div class="res"><div class="cols3 h"><div></div><div>2026</div><div>2027</div><div>2028</div></div>${row("Non-school exemption",x=>M(x.nonSchoolExemption))}${row("Per year",x=>`<b class="green">${M(x.annual)}</b>`)}${row("Per month",x=>M(x.monthly))}</div>`,note:"Property tax is an estimate. Millage comes from the tax bill; non-ad valorem charges are extra. Assessment resets after a sale."};}},
{id:"timeline",ic:"📅",title:"Contract deadlines",sub:"Dated list from the Effective Date, .ics export",
 fields:[["effective","Effective Date",""],["closing","Closing date",""],["cash","Cash deal",0,YN],["emdDays","Initial deposit days",3],["addlDepositDays","Additional deposit days",10],["loanAppDays","Loan application days",5],["loanApprovalDays","Loan approval days",30],["inspectionDays","Inspection days",15],["floodDays","Flood cancel days",20],["titleDaysBefore","Title commitment days before closing (blank = form default)",""]],
 run(v){if(!v.effective)return{rows:[["Enter an Effective Date",""]]};
  const a={effective:v.effective,closing:v.closing||null,cash:+v.cash===1,emdDays:v.emdDays,addlDepositDays:v.addlDepositDays,loanAppDays:v.loanAppDays,loanApprovalDays:v.loanApprovalDays,inspectionDays:v.inspectionDays,floodDays:v.floodDays,titleDaysBefore:v.titleDaysBefore===""?null:v.titleDaysBefore};
  const t=contractTimeline(a);window._tl=t;
  return{html:`<div class="res">${t.map(x=>`<div class="dl"><span>${esc(x[0])}</span><b>${D(x[1])}</b></div>`).join("")}</div><button class="btn" id="icsBtn">📅 Export .ics</button>`,
   after(){const b=document.getElementById("icsBtn");if(b)b.onclick=()=>AB.ics(window._tl.map(x=>({title:x[0],date:x[1]})),"contract-deadlines");},
   note:"Holiday list runs through 2028. “Before closing” dates that fall on weekends: confirm with the title agent. Time for acceptance and the Effective Date never roll."};}},
{id:"notices",ic:"📬",title:"Notice dates",sub:"3-day notice and deposit clock",
 fields:[["delivered","3-day notice delivered",""],["extra","Extra court holidays (YYYY-MM-DD, comma separated)","","text1"],["vacated","Tenant vacated",""],["noticeSent","Claim notice sent",""],["noticeReceived","Claim notice received",""]],
 run(v){const rows=[];if(v.delivered)rows.push(["3-day notice expires",D(threeDayNotice(v.delivered,String(v.extra||"").split(/[,\s]+/).filter(Boolean)))]);
  if(v.vacated){const c=depositClock({vacated:v.vacated});rows.push(["Return deposit if no claim",D(c.returnIfNoClaim)],["Send claim notice by",D(c.claimNoticeDeadline)]);}
  if(v.noticeSent&&v.noticeReceived){const c=depositAfterNotice({noticeSent:v.noticeSent,noticeReceived:v.noticeReceived});rows.push(["Tenant must object by",D(c.tenantObjectBy)],["Remit balance by",D(c.remitBalanceBy)]);}
  return{rows:rows.length?rows:[["Enter a date above",""]],note:"Holiday list runs through 2028. Add court-observed holidays for notices. Send disputes to an attorney."};}},
{id:"rentprorate",ic:"🗓️",title:"Rent proration and move-in",sub:"First-month rent and total due",
 fields:[["rent","Monthly rent $",1800],["moveIn","Move-in date",""],["method","Method",()=>"actual",[["actual","Actual days"],["30day","30-day month"]]],["first","First month paid $",0],["last","Last month $",0],["deposit","Security deposit $",0],["petDeposit","Pet deposit $",0],["fees","Fees $",0]],
 run(v){if(!v.moveIn)return{rows:[["Enter a move-in date",""]]};const r=rentProration({rent:v.rent,moveIn:v.moveIn,method:v.method});
  return{rows:[["Days",r.days+" of "+r.daysInMonth],["Prorated rent",M(r.due),"green"],["Move-in funds (entered amounts)",M(moveInFunds(v))],["Prorated rent + funds",M(r.due+moveInFunds(v)),"green"]]};}},
{id:"tenant",ic:"🧍",title:"Tenant affordability",sub:"Income vs rent multiple",
 fields:[["grossMonthly","Gross monthly income $",5400],["rent","Rent $",1800],["multiple","Multiple",3]],
 run(v){const r=tenantAffordability(v);return{rows:[["Max rent at this multiple",M(r.maxRent)],["Income ÷ rent",N(r.ratio)+"×"],["Result",r.meets?"PASS":"FAIL",r.meets?"green":"red"]],note:"3× is a common screen, not a law. Apply written criteria equally to every applicant."};}},
{id:"rentcomps",ic:"🏘️",title:"Rent pricer",sub:"Low, median, high from comps",
 fields:[["subjectSqft","Subject sq ft",1500],["comps","Comps: rent, sqft, adjustment (one per line)","1700, 1400, 0\n1850, 1500, 0\n1900, 1600, -50","text"]],
 run(v){const cs=lines(v.comps).filter(x=>x[0]&&x[1]).map(x=>({rent:x[0],sqft:x[1],adjust:x[2]||0}));if(!cs.length)return{rows:[["Add at least one comp",""]]};const r=rentFromComps({subjectSqft:v.subjectSqft,comps:cs});
  return{rows:[["Low",M(r.low)],["Median",M(r.median),"green"],["High",M(r.high)],["By price per sq ft",M(r.bySqft)]],note:"Not an appraisal or a promise of results."};}},
{id:"leasefee",ic:"🤝",title:"Lease fee",sub:"Your net on a lease",
 fields:[["rent","Monthly rent $",1800],["months","Lease months",12],["pct","Fee % of lease (0 if using another)",0],["flat","Flat fee $ (0 if none)",0],["monthsRentFee","Fee in months of rent",1],["coBrokePct","Co-broke %",0],["splitPct","Split % (blank = sample)",()=>pf().commission&&pf().commission.splitPct||""],["royaltyPct","Royalty % (blank = sample)",()=>pf().commission&&pf().commission.royaltyPct||""]],
 run(v){const a={...v};if(!a.splitPct)delete a.splitPct;if(!a.royaltyPct)delete a.royaltyPct;const r=leaseFee(a);return{rows:[["Gross fee",M(r.gross)],["Your side",M(r.mySideGci)],["Net",M(r.net),"green"]],note:"Ask your broker for the lease fee floor in writing."};}},
{id:"commercial",ic:"🏢",title:"Commercial lease",sub:"Monthly, total, effective rate, commission",
 fields:[["rsf","Rentable SF",2000],["usf","Usable SF",1740],["rate","Base rate $/SF/yr",20],["nnn","NNN/CAM $/SF/yr",6],["months","Term months",60],["escalationPct","Annual bump %",3],["freeMonths","Free rent months",2],["tiPerSf","TI $/SF",0],["commissionPct","Commission %",4]],
 run(v){const r=commercialLease(v);return{rows:[["Monthly base, year 1",M(r.monthlyBaseYear1)],["Monthly with NNN, year 1",M(r.monthlyWithNnnYear1)],["Load factor",P(r.loadFactorPct)],["Total base rent",M(r.totalBaseRent)],["Net effective $/SF/yr",M(r.netEffectivePerSfYear)],["Commission",M(r.commission),"green"]],note:"Confirm broker approval, E&O and a mentor before taking a commercial file."};}},
{id:"cma",ic:"📐",title:"CMA adjuster",sub:"Value range from adjusted comps",
 fields:[["subjectSqft","Subject sq ft",1500],["comps","Comps: price, sqft, adjustments… (one per line)","300000, 1500, -5000\n310000, 1550","text"]],
 run(v){const cs=lines(v.comps).filter(x=>x[0]&&x[1]).map(x=>({price:x[0],sqft:x[1],adjustments:x.slice(2)}));if(!cs.length)return{rows:[["Add at least one comp",""]]};const r=cma({subjectSqft:v.subjectSqft,comps:cs});
  return{rows:[["Low",M(r.low)],["Average",M(r.average),"green"],["High",M(r.high)],["By price per sq ft",M(r.bySqft)]],note:"A CMA is your market opinion, not an appraisal. Say so."};}},
{id:"rental",ic:"📈",title:"Rental analysis",sub:"NOI, cap, cash flow, CoC, DSCR",
 fields:[["price","Price",200000],["cashIn","Cash invested $",50000],["monthlyRent","Monthly rent $",1800],["otherMonthly","Other income per month $",0],["vacancyPct","Vacancy %",8],["opexAnnual","Operating expenses per year $",6872],["annualDebtService","Debt service per year $",10000]],
 run(v){const r=rental(v);return{rows:[["NOI",M(r.noi)],["Cap rate",P(r.capRatePct)],["Cash flow per month",M(r.cashFlowMonthly),"green"],["Cash-on-cash",P(r.cashOnCashPct)],["DSCR",N(r.dscr)],["Gross rent multiplier",N(r.grm)],["1% rule",r.onePercentRule?"Meets":"Misses"]],note:"Not an appraisal or a promise of returns."};}},
{id:"brrrr",ic:"🔁",title:"BRRRR",sub:"Cash left in and cash flow after refinance",
 fields:[["purchase","Purchase $",120000],["rehab","Rehab $",40000],["closingCosts","Closing costs $",5000],["holding","Holding costs $",3000],["arv","ARV $",220000],["refiLtvPct","Refi LTV %",75],["refiCosts","Refi costs $",5000],["ratePct","Rate %",7.5],["years","Years",30],["monthlyRent","Rent per month $",1800],["monthlyExpenses","Expenses per month $",600]],
 run(v){const r=brrrr(v);return{rows:[["All-in",M(r.allIn)],["70% rule max offer",M(r.mao70)],["Refi loan",M(r.refiLoan)],["Cash left in",M(r.cashLeftIn),"green"],["Payment",M(r.payment)],["Cash flow per month",M(r.cashFlowMonthly)],["Cash-on-cash",r.cashOnCashPct===Infinity?"Infinite (no cash left)":P(r.cashOnCashPct)]],note:"Not an appraisal or a promise of returns."};}},
{id:"mailer",ic:"📮",title:"Mailer ROI",sub:"Cost and break-even for a drop",
 fields:[["pieces","Pieces",200],["costPerPiece","Cost per piece $",1],["postage","Postage per piece $",0],["responsePct","Response %",0.5],["closePct","Response → closing %",10],["netPerDeal","Net per deal $",6000]],
 run(v){const r=mailerRoi(v);return{rows:[["Cost",M(r.cost)],["Expected responses",N(r.responses)],["Expected deals",N(r.deals)],["Expected net",M(r.expectedNet)],["ROI",P(r.roiPct)],["Break-even deals",N(r.breakEvenDeals),"green"]]};}},
{id:"funnel",ic:"🔻",title:"Activity funnel",sub:"Conversion at each step",
 fields:[["dials","Dials",200],["live","Live conversations",25],["appts","Appointments",2],["signed","Agreements signed",1],["closed","Closed",1]],
 run(v){const r=funnel(v);return{rows:[["Dial → live",P(r.contactPct)],["Live → appointment",P(r.apptPct)],["Appointment → signed",P(r.signPct)],["Signed → closed",P(r.closePct)]]};}},
{id:"mileage",ic:"🚗",title:"Mileage",sub:"Deduction from miles",
 fields:[["miles","Miles",100],["date","Trip date",()=>today()],["rate","Rate $/mile (blank = default)",""]],
 run(v){return{rows:[["Deduction",M(mileage(v.miles,v.date,v.rate===""?undefined:v.rate)),"green"]],note:"Confirm with your CPA."};}}
];
AB.CALCS=CALCS;

AB.views.calc=function(v){
  AB.setTitle("AGENT BIBLE","Calculators");
  v.innerHTML=`<div class="grid2">${CALCS.map(c=>`<div class="tile2" onclick="go('c/${c.id}')"><div class="art">${AB.art("c-"+c.id,c.ic)}</div><div class="tb"><div class="tt">${esc(c.title)}</div><div class="ts">${esc(c.sub)}</div></div></div>`).join("")}</div><div class="small muted" style="margin-top:14px">Estimates only. Closing math is not for Miami-Dade.</div>`;
};
AB.views.c=function(v,id){
  const c=CALCS.find(x=>x.id===id);if(!c)return go("calc");AB.setTitle(c.title,"Calculator");
  const saved=TV[id]||{},val=f=>saved[f[0]]!==undefined?saved[f[0]]:(typeof f[2]==="function"?f[2]():f[2]);
  v.innerHTML=`<div class="card">${c.fields.map(f=>{const x=val(f),t=f[3];
    if(Array.isArray(t))return `<div class="f"><label>${esc(f[1])}</label><select data-k="${f[0]}">${t.map(o=>`<option value="${o[0]}" ${String(x)===String(o[0])?"selected":""}>${esc(o[1])}</option>`).join("")}</select></div>`;
    if(t==="text")return `<div class="f"><label>${esc(f[1].split(":")[0])}</label><textarea class="in" data-k="${f[0]}" data-t="text" rows="4">${esc(x)}</textarea></div>`;
    if(t==="text1")return `<div class="f"><label>${esc(f[1])}</label><input class="in" data-k="${f[0]}" data-t="text" value="${esc(x)}"></div>`;
    const isD=["effective","closing","delivered","vacated","noticeSent","noticeReceived","moveIn","date"].includes(f[0]);
    return `<div class="f"><label>${esc(f[1])}</label><input class="in" data-k="${f[0]}" ${isD?`type="date"`:`type="number" inputmode="decimal" step="any"`} value="${esc(x)}" data-t="${isD?"date":"num"}"></div>`;}).join("")}</div>
  <div id="out"></div><div class="est">Estimate only. Not legal, tax or lending advice.</div>
  <button class="btn ghost" style="margin-top:10px" id="rs">Reset inputs</button>`;
  const run=()=>{const o={};v.querySelectorAll("[data-k]").forEach(e=>{const k=e.dataset.k,t=e.dataset.t;o[k]=t==="text"||t==="date"?e.value:(e.tagName==="SELECT"?e.value:(e.value===""?"":+e.value));});
    TV[id]=o;saveTV();const n={...o};for(const k in n){if(n[k]===""&&/Pct|Fees|Costs|Deposit|Credit|\$/.test(k))n[k]=0;}
    for(const f of c.fields){const t=f[3];if(!t&&n[f[0]]===""&&!/split|royalty|rate$|titleDays|date|closing|effective/i.test(f[0]))n[f[0]]=0;}
    let r;try{r=c.run(n);}catch(e){r={rows:[["Check your inputs",""]]};}
    $("#out").innerHTML=(r.html||`<div class="res">${r.rows.map(x=>`<div class="rr"><span class="l">${esc(x[0])}</span><span class="v ${x[2]||""}">${x[1]}</span></div>`).join("")}</div>`)+(r.note?`<div class="small muted">${esc(r.note)}</div>`:"");
    if(r.after)r.after();};
  v.querySelectorAll("[data-k]").forEach(e=>{e.oninput=run;e.onchange=run;});
  $("#rs").onclick=()=>{delete TV[id];saveTV();AB.render();};run();
};
})();
