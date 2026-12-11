// Pure calculator functions. No DOM. Money in dollars, percents as whole numbers (6.5 = 6.5%).
const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;

// ---------- dates (all dates are 'YYYY-MM-DD' strings, handled in UTC) ----------
const toD = s => new Date(s + 'T00:00:00Z');
const toS = d => d.toISOString().slice(0, 10);
const addDays = (s, n) => { const d = toD(s); d.setUTCDate(d.getUTCDate() + n); return toS(d); };
// U.S. federal holidays, actual and observed dates. Extend each year.
const HOLIDAYS = new Set([
  '2026-01-01','2026-01-19','2026-02-16','2026-05-25','2026-06-19','2026-07-03','2026-07-04','2026-09-07','2026-10-12','2026-11-11','2026-11-26','2026-12-25',
  '2027-01-01','2027-01-18','2027-02-15','2027-05-31','2027-06-18','2027-06-19','2027-07-04','2027-07-05','2027-09-06','2027-10-11','2027-11-11','2027-11-25','2027-12-24','2027-12-25','2027-12-31',
  '2028-01-01','2028-01-17','2028-02-21','2028-05-29','2028-06-19','2028-07-04','2028-09-04','2028-10-09','2028-11-10','2028-11-11','2028-11-23','2028-12-25']);
const isOff = s => { const w = toD(s).getUTCDay(); return w === 0 || w === 6 || HOLIDAYS.has(s); };
const rollForward = s => { while (isOff(s)) s = addDays(s, 1); return s; };

// FR/Bar-style period: calendar days; if it ends on a weekend/holiday, move to next open day.
// Do NOT use for time for acceptance or the Effective Date (those never roll).
const contractDeadline = (start, days) => rollForward(addDays(start, days));

function contractTimeline({ effective, closing, cash = false, emdDays = 3, addlDepositDays = 10, loanAppDays = 5,
  loanApprovalDays = 30, inspectionDays = 15, floodDays = 20, titleDaysBefore = null }) {
  const t = titleDaysBefore ?? (cash ? 5 : 15);
  const out = [
    ['Initial deposit due', contractDeadline(effective, emdDays)],
    ['Seller gives lease info / survey / prior title policy', contractDeadline(effective, 5)],
    ['Additional deposit due (if any)', contractDeadline(effective, addlDepositDays)],
    ['Inspection period ends', contractDeadline(effective, inspectionDays)],
    ['Flood zone / elevation cancel window ends', contractDeadline(effective, floodDays)]];
  if (!cash) out.push(['Loan application due', contractDeadline(effective, loanAppDays)],
    ['Loan Approval Period ends', contractDeadline(effective, loanApprovalDays)]);
  if (closing) out.push(['Title commitment due', rollForward(addDays(closing, -t))],
    ['Survey deadline', rollForward(addDays(closing, -5))],
    ['Walk-through (day before or day of closing)', addDays(closing, -1)], ['Closing', closing]);
  return out.sort((a, b) => a[1].localeCompare(b[1]));
}

// Residential/commercial 3-day nonpayment notice: 3 days not counting Sat, Sun, legal holidays.
// Statute uses COURT-observed holidays: let the user add county court holidays.
function threeDayNotice(delivered, extraHolidays = []) {
  const extra = new Set(extraHolidays); let d = delivered, n = 0;
  while (n < 3) { d = addDays(d, 1); if (!isOff(d) && !extra.has(d)) n++; }
  return d;
}

// Security deposit clock, s. 83.49(3)
const depositClock = ({ vacated }) => ({ returnIfNoClaim: addDays(vacated, 15), claimNoticeDeadline: addDays(vacated, 30) });
const depositAfterNotice = ({ noticeSent, noticeReceived }) => ({
  tenantObjectBy: addDays(noticeReceived, 15), remitBalanceBy: addDays(noticeSent, 30) });

// ---------- agent money ----------
function commission({ price, sidePct, flatGci = 0, splitPct = 80, royaltyPct = 6, royaltyBasis = 'gci',
  referralPct = 0, referralFrom = 'agent', flatFees = 0, taxReservePct = 25 }) {
  const gci = flatGci || price * sidePct / 100;
  const referral = gci * referralPct / 100;
  const splitBase = referralFrom === 'top' ? gci - referral : gci;
  const agentShare = splitBase * splitPct / 100;
  const royalty = (royaltyBasis === 'gci' ? splitBase : agentShare) * royaltyPct / 100;
  const net = agentShare - royalty - (referralFrom === 'agent' ? referral : 0) - flatFees;
  return { gci: r2(gci), referral: r2(referral), agentShare: r2(agentShare), royalty: r2(royalty),
    net: r2(net), taxReserve: r2(net * taxReservePct / 100), afterReserve: r2(net * (1 - taxReservePct / 100)) };
}

function goalToActivity({ annualNetTarget, avgNetPerDeal, apptsPerClosing = 4, convosPerAppt = 25, dialsPerConvo = 8, weeks = 48 }) {
  const deals = annualNetTarget / avgNetPerDeal;
  const appts = deals * apptsPerClosing, convos = appts * convosPerAppt, dials = convos * dialsPerConvo;
  return { dealsPerYear: r2(deals), dealsPerMonth: r2(deals / 12), apptsPerWeek: r2(appts / weeks),
    convosPerWeek: r2(convos / weeks), dialsPerWeek: r2(dials / weeks) };
}

const exitRunway = ({ reserves, monthlyExpenses, monthlyOtherIncome = 0, monthlyReNet = 0 }) => {
  const gap = monthlyExpenses - monthlyOtherIncome - monthlyReNet;
  return { monthlyGap: r2(gap), months: gap <= 0 ? Infinity : r2(reserves / gap) };
};

// ---------- loans ----------
const payment = (loan, ratePct, years) => {
  const n = years * 12, i = ratePct / 100 / 12;
  return i === 0 ? loan / n : loan * i / (1 - Math.pow(1 + i, -n));
};
function piti({ price, downPct, ratePct, years = 30, annualTax = 0, annualIns = 0, annualFlood = 0, hoaMonthly = 0, miAnnualPct = 0, financedFee = 0 }) {
  const base = price * (1 - downPct / 100), loan = base + financedFee;
  const pi = payment(loan, ratePct, years), mi = base * miAnnualPct / 100 / 12;
  const total = pi + mi + (annualTax + annualIns + annualFlood) / 12 + hoaMonthly;
  return { loan: r2(loan), principalInterest: r2(pi), mortgageInsurance: r2(mi), total: r2(total) };
}
function affordability({ grossMonthly, monthlyDebts = 0, frontPct = 31, backPct = 43, down = 0, ratePct, years = 30, taxInsPct = 2.0, hoaMonthly = 0 }) {
  const maxHousing = Math.min(grossMonthly * frontPct / 100, grossMonthly * backPct / 100 - monthlyDebts);
  const k = payment(1, ratePct, years);
  const price = Math.max(0, (maxHousing - hoaMonthly + k * down) / (k + taxInsPct / 100 / 12));
  return { maxHousing: r2(maxHousing), maxPrice: Math.floor(price) };
}
function vaFundingFee({ loanBeforeFee, downPct = 0, firstUse = true, exempt = false }) {
  const pct = exempt ? 0 : downPct >= 10 ? 1.25 : downPct >= 5 ? 1.5 : firstUse ? 2.15 : 3.3;
  return { pct, fee: r2(loanBeforeFee * pct / 100) };
}
const fhaUpfrontMip = baseLoan => r2(baseLoan * 0.0175);
const hometownHeroes = firstMortgage => r2(Math.min(35000, Math.max(10000, firstMortgage * 0.05)));

// ---------- Florida closing numbers (not Miami-Dade) ----------
const deedStamps = price => r2(Math.ceil(price / 100) * 0.70);
const noteStamps = loan => r2(Math.ceil(loan / 100) * 0.35);
const intangibleTax = loan => r2(loan * 0.002);
function ownerTitlePremium(price) {
  const tiers = [[100000, 5.75], [1000000, 5.00], [5000000, 2.50], [10000000, 2.25], [Infinity, 2.00]];
  const k = Math.ceil(price / 1000) * 1000; let prev = 0, total = 0;
  for (const [top, rate] of tiers) { if (k > prev) total += (Math.min(k, top) - prev) / 1000 * rate; prev = top; }
  return r2(Math.max(100, total));
}
function buyerCashToClose({ price, loan, depositPaid = 0, sellerCredit = 0, lenderFees = 0, appraisal = 0, inspections = 0,
  survey = 0, settlement = 0, recording = 0, prepaidsEscrows = 0, hoaFees = 0, buyerBroker = 0, buyerPaysOwnerTitle = false }) {
  const down = price - loan;
  const taxes = loan > 0 ? noteStamps(loan) + intangibleTax(loan) : 0;
  const title = buyerPaysOwnerTitle ? ownerTitlePremium(price) : 0;
  const lenderPolicy = loan > 0 ? 25 : 0; // simultaneous-issue minimum; add endorsements in settlement
  const costs = taxes + title + lenderPolicy + lenderFees + appraisal + inspections + survey + settlement + recording + prepaidsEscrows + hoaFees + buyerBroker;
  return { downPayment: r2(down), loanTaxes: r2(taxes), closingCosts: r2(costs), cashNeeded: r2(down + costs - sellerCredit - depositPaid) };
}
// Taxes are paid in arrears: seller credits buyer from Jan 1 through the day before closing.
function taxProration({ annualTax, closing, discountPct = 4 }) {
  const y = +closing.slice(0, 4);
  const days = Math.round((toD(closing) - toD(y + '-01-01')) / 864e5);
  const inYear = Math.round((toD((y + 1) + '-01-01') - toD(y + '-01-01')) / 864e5);
  return { sellerDays: days, sellerCredit: r2(annualTax * (1 - discountPct / 100) * days / inYear) };
}
function sellerNet({ price, payoff = 0, listingPct = 0, buyerBrokerPct = 0, concessions = 0, repairs = 0, lienSearch = 0,
  estoppel = 0, settlement = 0, other = 0, taxCredit = 0, sellerPaysOwnerTitle = true }) {
  const fees = price * (listingPct + buyerBrokerPct) / 100;
  const stamps = deedStamps(price), title = sellerPaysOwnerTitle ? ownerTitlePremium(price) : 0;
  const costs = fees + stamps + title + concessions + repairs + lienSearch + estoppel + settlement + other + taxCredit;
  return { commissions: r2(fees), deedStamps: stamps, titlePremium: title, totalCosts: r2(costs), net: r2(price - payoff - costs) };
}
// Homestead estimate, Amendment 3 (approved Nov 3, 2026). Estimate only.
function propertyTax({ assessed, year = 2027, homestead = true, schoolMills, nonSchoolMills, nonAdValorem = 0, newResidentAfter2026 = false }) {
  let exSchool = 0, exOther = 0;
  if (homestead) {
    exSchool = Math.min(assessed, 25000);
    const oldRule = Math.min(assessed, 25000) + Math.min(Math.max(assessed - 50000, 0), 26411);
    if (year <= 2026 || (newResidentAfter2026 && year < 2032)) exOther = oldRule;
    else exOther = Math.min(assessed, year === 2027 ? 150000 : 250000);
  }
  const tax = (assessed - exSchool) * schoolMills / 1000 + (assessed - exOther) * nonSchoolMills / 1000 + nonAdValorem;
  return { schoolExemption: exSchool, nonSchoolExemption: exOther, annual: r2(tax), monthly: r2(tax / 12) };
}

// ---------- rentals and leasing ----------
function rentProration({ rent, moveIn, method = 'actual' }) {
  const y = +moveIn.slice(0, 4), m = +moveIn.slice(5, 7), day = +moveIn.slice(8, 10);
  const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const days = dim - day + 1;
  return { days, daysInMonth: dim, due: r2(rent * days / (method === '30day' ? 30 : dim)) };
}
const moveInFunds = ({ first = 0, last = 0, deposit = 0, petDeposit = 0, fees = 0 }) => r2(first + last + deposit + petDeposit + fees);
const tenantAffordability = ({ grossMonthly, rent, multiple = 3 }) => ({
  maxRent: r2(grossMonthly / multiple), ratio: r2(grossMonthly / rent), meets: grossMonthly >= rent * multiple });
function rentFromComps({ subjectSqft, comps }) { // comps: [{rent, sqft, adjust}]
  const adj = comps.map(c => c.rent + (c.adjust || 0)).sort((a, b) => a - b);
  const mid = Math.floor(adj.length / 2);
  const median = adj.length % 2 ? adj[mid] : (adj[mid - 1] + adj[mid]) / 2;
  const psf = comps.reduce((s, c) => s + (c.rent + (c.adjust || 0)) / c.sqft, 0) / comps.length;
  return { low: adj[0], median: r2(median), high: adj[adj.length - 1], bySqft: r2(psf * subjectSqft) };
}
function leaseFee({ rent, months = 12, pct = 0, flat = 0, monthsRentFee = 0, coBrokePct = 0, splitPct = 80, royaltyPct = 6 }) {
  const gross = flat || (monthsRentFee ? rent * monthsRentFee : rent * months * pct / 100);
  const mySide = gross * (1 - coBrokePct / 100);
  return { gross: r2(gross), mySideGci: r2(mySide), net: r2(mySide * splitPct / 100 - mySide * royaltyPct / 100) };
}

// ---------- commercial ----------
function commercialLease({ rsf, usf = 0, rate, nnn = 0, months = 60, escalationPct = 3, freeMonths = 0, tiPerSf = 0, commissionPct = 4 }) {
  const year1 = rsf * rate; let total = 0;
  for (let m = 0; m < months; m++) total += year1 * Math.pow(1 + escalationPct / 100, Math.floor(m / 12)) / 12;
  const free = year1 / 12 * freeMonths, base = total - free, ti = tiPerSf * rsf;
  return { monthlyBaseYear1: r2(year1 / 12), monthlyWithNnnYear1: r2((year1 + rsf * nnn) / 12),
    loadFactorPct: usf ? r2((rsf / usf - 1) * 100) : 0, totalBaseRent: r2(base),
    netEffectivePerSfYear: r2((base - ti) / rsf / (months / 12)), commission: r2(base * commissionPct / 100) };
}

// ---------- investor clients ----------
function rental({ price, cashIn, monthlyRent, otherMonthly = 0, vacancyPct = 8, opexAnnual, annualDebtService = 0 }) {
  const egi = (monthlyRent + otherMonthly) * 12 * (1 - vacancyPct / 100), noi = egi - opexAnnual, cf = noi - annualDebtService;
  return { noi: r2(noi), capRatePct: r2(noi / price * 100), cashFlowMonthly: r2(cf / 12),
    cashOnCashPct: cashIn ? r2(cf / cashIn * 100) : 0, dscr: annualDebtService ? r2(noi / annualDebtService) : 0,
    grm: r2(price / (monthlyRent * 12)), onePercentRule: monthlyRent >= price * 0.01 };
}
function brrrr({ purchase, rehab, closingCosts = 0, holding = 0, arv, refiLtvPct = 75, refiCosts = 0, ratePct, years = 30,
  monthlyRent, monthlyExpenses }) {
  const allIn = purchase + rehab + closingCosts + holding, refiLoan = arv * refiLtvPct / 100;
  const cashLeft = allIn + refiCosts - refiLoan, pi = payment(refiLoan, ratePct, years);
  const cf = monthlyRent - monthlyExpenses - pi;
  return { allIn: r2(allIn), mao70: r2(arv * 0.70 - rehab), refiLoan: r2(refiLoan), cashLeftIn: r2(cashLeft),
    equity: r2(arv - refiLoan), payment: r2(pi), cashFlowMonthly: r2(cf),
    cashOnCashPct: cashLeft > 0 ? r2(cf * 12 / cashLeft * 100) : Infinity };
}
function cma({ subjectSqft, comps }) { // comps: [{price, sqft, adjustments:[numbers]}]
  const rows = comps.map(c => { const a = c.price + (c.adjustments || []).reduce((s, x) => s + x, 0);
    return { adjusted: r2(a), psf: r2(a / c.sqft) }; });
  const vals = rows.map(r => r.adjusted), avgPsf = rows.reduce((s, r) => s + r.psf, 0) / rows.length;
  return { rows, low: Math.min(...vals), high: Math.max(...vals), average: r2(vals.reduce((s, v) => s + v, 0) / vals.length), bySqft: r2(avgPsf * subjectSqft) };
}

// ---------- marketing ----------
function mailerRoi({ pieces, costPerPiece, postage = 0, responsePct = 0.5, closePct = 10, netPerDeal }) {
  const cost = pieces * (costPerPiece + postage), responses = pieces * responsePct / 100, deals = responses * closePct / 100;
  return { cost: r2(cost), responses: r2(responses), deals: r2(deals), expectedNet: r2(deals * netPerDeal),
    roiPct: cost ? r2((deals * netPerDeal - cost) / cost * 100) : 0, breakEvenDeals: r2(cost / netPerDeal) };
}
const funnel = ({ dials = 0, live = 0, appts = 0, signed = 0, closed = 0 }) => {
  const p = (a, b) => b ? r2(a / b * 100) : 0;
  return { contactPct: p(live, dials), apptPct: p(appts, live), signPct: p(signed, appts), closePct: p(closed, signed) };
};
const mileage = (miles, date, rate) => r2(miles * (rate ?? (date < '2026-07-01' ? 0.725 : 0.76)));

if (typeof module !== 'undefined') module.exports = { r2, addDays, isOff, contractDeadline, contractTimeline, threeDayNotice,
  depositClock, depositAfterNotice, commission, goalToActivity, exitRunway, payment, piti, affordability, vaFundingFee,
  fhaUpfrontMip, hometownHeroes, deedStamps, noteStamps, intangibleTax, ownerTitlePremium, buyerCashToClose, taxProration,
  sellerNet, propertyTax, rentProration, moveInFunds, tenantAffordability, rentFromComps, leaseFee, commercialLease, rental,
  brrrr, cma, mailerRoi, funnel, mileage };
