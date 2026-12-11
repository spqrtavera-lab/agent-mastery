const c = require('./calc.js'); const assert = require('assert/strict');
let n = 0; const eq = (a, b, msg) => { assert.deepEqual(a, b, msg); n++; };
// commission: $300k, 3%, 80/20, 6% royalty on gross
eq(c.commission({ price: 300000, sidePct: 3 }).net, 6660);
eq(c.commission({ price: 300000, sidePct: 3, referralPct: 30 }).net, 3960);
eq(c.commission({ price: 300000, sidePct: 3, royaltyBasis: 'share' }).net, 6768);
// loans
eq(c.r2(c.payment(300000, 6.5, 30)), 1896.2);
eq(c.vaFundingFee({ loanBeforeFee: 400000 }), { pct: 2.15, fee: 8600 });
eq(c.vaFundingFee({ loanBeforeFee: 400000, firstUse: false }).fee, 13200);
eq(c.vaFundingFee({ loanBeforeFee: 400000, exempt: true }).fee, 0);
eq(c.vaFundingFee({ loanBeforeFee: 380000, downPct: 5, firstUse: false }).pct, 1.5);
eq(c.fhaUpfrontMip(289500), 5066.25);
eq(c.hometownHeroes(150000), 10000); eq(c.hometownHeroes(300000), 15000); eq(c.hometownHeroes(900000), 35000);
// closing math
eq(c.deedStamps(300000), 2100); eq(c.noteStamps(240000), 840); eq(c.intangibleTax(240000), 480);
eq(c.ownerTitlePremium(300000), 1575); eq(c.ownerTitlePremium(350000), 1825); eq(c.ownerTitlePremium(500000), 2575);
eq(c.ownerTitlePremium(10000), 100); eq(c.ownerTitlePremium(1500000), 6325);
const s = c.sellerNet({ price: 300000, payoff: 180000, listingPct: 3, buyerBrokerPct: 2.5 });
eq([s.commissions, s.deedStamps, s.titlePremium, s.net], [16500, 2100, 1575, 99825]);
const b = c.buyerCashToClose({ price: 300000, loan: 240000, depositPaid: 4000 });
eq([b.downPayment, b.loanTaxes, b.cashNeeded], [60000, 1320, 57345]);
eq(c.taxProration({ annualTax: 3650, closing: '2027-03-01', discountPct: 0 }), { sellerDays: 59, sellerCredit: 590 });
// property tax: $300k homestead
const t = y => c.propertyTax({ assessed: 300000, year: y, schoolMills: 5, nonSchoolMills: 10 });
eq(t(2026).nonSchoolExemption, 51411); eq(t(2027).nonSchoolExemption, 150000); eq(t(2028).nonSchoolExemption, 250000);
eq([t(2027).annual, t(2028).annual], [2875, 1875]);
eq(c.propertyTax({ assessed: 300000, year: 2027, schoolMills: 5, nonSchoolMills: 10, newResidentAfter2026: true }).nonSchoolExemption, 51411);
// dates: Effective Fri 2026-12-11
eq(c.contractDeadline('2026-12-11', 3), '2026-12-14');
eq(c.contractDeadline('2026-12-11', 15), '2026-12-28');
eq(c.contractDeadline('2026-12-11', 30), '2027-01-11');
eq(c.contractDeadline('2026-12-11', 14), '2026-12-28'); // Dec 25 holiday, then weekend
eq(c.threeDayNotice('2026-12-11'), '2026-12-16');
eq(c.threeDayNotice('2026-12-23'), '2026-12-29');
eq(c.depositClock({ vacated: '2026-12-31' }), { returnIfNoClaim: '2027-01-15', claimNoticeDeadline: '2027-01-30' });
eq(c.depositAfterNotice({ noticeSent: '2027-01-20', noticeReceived: '2027-01-23' }), { tenantObjectBy: '2027-02-07', remitBalanceBy: '2027-02-19' });
assert.ok(c.contractTimeline({ effective: '2026-12-11', closing: '2027-01-22' }).length === 11); n++;
assert.ok(c.contractTimeline({ effective: '2026-12-11', closing: '2027-01-22', cash: true }).length === 9); n++;
// rentals
eq(c.rentProration({ rent: 1800, moveIn: '2026-12-11' }), { days: 21, daysInMonth: 31, due: 1219.35 });
eq(c.tenantAffordability({ grossMonthly: 5400, rent: 1800 }).meets, true);
eq(c.rentFromComps({ subjectSqft: 1500, comps: [{ rent: 1700, sqft: 1400 }, { rent: 1850, sqft: 1500 }, { rent: 1900, sqft: 1600, adjust: -50 }] }).median, 1850);
eq(c.leaseFee({ rent: 1800, monthsRentFee: 1 }).net, 1332);
// commercial
const L = c.commercialLease({ rsf: 2000, usf: 1740, rate: 20, nnn: 6, months: 60, escalationPct: 3, freeMonths: 2 });
eq([L.monthlyBaseYear1, L.monthlyWithNnnYear1, L.loadFactorPct, L.totalBaseRent, L.commission], [3333.33, 4333.33, 14.94, 205698.77, 8227.95]);
// investor
const R = c.rental({ price: 200000, cashIn: 50000, monthlyRent: 1800, vacancyPct: 8, opexAnnual: 6872, annualDebtService: 10000 });
eq([R.noi, R.capRatePct, R.dscr, R.cashOnCashPct], [13000, 6.5, 1.3, 6]);
const B = c.brrrr({ purchase: 120000, rehab: 40000, closingCosts: 5000, holding: 3000, arv: 220000, refiCosts: 5000, ratePct: 7.5, monthlyRent: 1800, monthlyExpenses: 600 });
eq([B.allIn, B.mao70, B.refiLoan, B.cashLeftIn], [168000, 114000, 165000, 8000]);
eq(c.cma({ subjectSqft: 1500, comps: [{ price: 300000, sqft: 1500, adjustments: [-5000] }, { price: 310000, sqft: 1550 }] }).average, 302500);
// marketing and goals
const M = c.mailerRoi({ pieces: 200, costPerPiece: 1, netPerDeal: 6660 });
eq([M.cost, M.responses, M.deals, M.expectedNet], [200, 1, 0.1, 666]);
eq(c.funnel({ dials: 200, live: 25, appts: 2, signed: 1, closed: 1 }).contactPct, 12.5);
eq(c.goalToActivity({ annualNetTarget: 66600, avgNetPerDeal: 6660 }).dealsPerYear, 10);
eq(c.exitRunway({ reserves: 24000, monthlyExpenses: 6000, monthlyOtherIncome: 2000, monthlyReNet: 1000 }).months, 8);
eq(c.mileage(100, '2026-08-01'), 76); eq(c.mileage(100, '2026-02-01'), 72.5);
console.log(n + ' calculator checks passed');
