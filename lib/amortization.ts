import { addMonths } from "date-fns";
import type {
  CalcResult,
  LoanInput,
  PaymentMethod,
  Phase,
  ScheduleRow,
  Summary,
} from "@/types";

function annuityPayment(
  balance: number,
  annualRatePct: number,
  remainingPeriods: number,
): number {
  if (annualRatePct === 0) return balance / remainingPeriods;
  const r = annualRatePct / 12 / 100;
  return (balance * r) / (1 - Math.pow(1 + r, -remainingPeriods));
}

function buildSegment(args: {
  startPeriod: number;
  count: number;
  openingBalance: number;
  annualRatePct: number;
  method: PaymentMethod;
  totalTermMonths: number;
  firstPaymentDate: Date;
  phase: Phase;
  fixedPrincipalForEqual: number;
  pmtForAnnuity: number;
}): { rows: ScheduleRow[]; endingBalance: number; totalInterest: number } {
  const rows: ScheduleRow[] = [];
  let balance = args.openingBalance;
  let totalInterest = 0;
  const monthlyRate = args.annualRatePct / 12 / 100;

  for (let i = 0; i < args.count; i++) {
    const period = args.startPeriod + i;
    const interest = balance * monthlyRate;
    let principalPaid: number;
    let totalPayment: number;

    if (args.method === "annuity") {
      totalPayment = args.pmtForAnnuity;
      principalPaid = totalPayment - interest;
    } else {
      principalPaid = args.fixedPrincipalForEqual;
      totalPayment = principalPaid + interest;
    }

    // Last period adjustment to fully amortize (avoid tiny residual)
    const isLastPeriod = period === args.totalTermMonths;
    if (isLastPeriod) {
      principalPaid = balance;
      totalPayment = principalPaid + interest;
    }

    const opening = balance;
    balance = balance - principalPaid;
    if (Math.abs(balance) < 0.01) balance = 0;

    rows.push({
      period,
      openingBalance: opening,
      rate: args.annualRatePct,
      paymentDate: addMonths(args.firstPaymentDate, period - 1),
      interest,
      principal: principalPaid,
      totalPayment,
      closingBalance: balance,
      phase: args.phase,
    });

    totalInterest += interest;
  }

  return { rows, endingBalance: balance, totalInterest };
}

export function calculateSchedule(input: LoanInput): CalcResult {
  const { principal, termMonths, firstPaymentDate, method } = input;
  const promoEnabled = input.promo.enabled && input.promo.months > 0;
  const promoMonths = promoEnabled
    ? Math.min(input.promo.months, termMonths)
    : 0;
  const floatingMonths = termMonths - promoMonths;

  // Equal-principal: fixed principal each month for the whole term
  const equalPrincipal = principal / termMonths;

  // Phase 1: promo (if any)
  let allRows: ScheduleRow[] = [];
  let runningBalance = principal;
  let promoInterest = 0;
  let promoMonthlyPayment: number | null = null;

  if (promoEnabled && promoMonths > 0) {
    const pmt1 =
      method === "annuity"
        ? annuityPayment(principal, input.promo.rate, termMonths)
        : 0;
    promoMonthlyPayment =
      method === "annuity"
        ? pmt1
        : equalPrincipal + (principal * input.promo.rate) / 12 / 100;

    const seg1 = buildSegment({
      startPeriod: 1,
      count: promoMonths,
      openingBalance: principal,
      annualRatePct: input.promo.rate,
      method,
      totalTermMonths: termMonths,
      firstPaymentDate,
      phase: "promo",
      fixedPrincipalForEqual: equalPrincipal,
      pmtForAnnuity: pmt1,
    });
    allRows = seg1.rows;
    runningBalance = seg1.endingBalance;
    promoInterest = seg1.totalInterest;
  }

  // Phase 2: floating
  let floatingInterest = 0;
  let floatingMonthlyPayment = 0;

  if (floatingMonths > 0) {
    const pmt2 =
      method === "annuity"
        ? annuityPayment(runningBalance, input.floatingRate, floatingMonths)
        : 0;
    floatingMonthlyPayment =
      method === "annuity"
        ? pmt2
        : equalPrincipal + (runningBalance * input.floatingRate) / 12 / 100;

    const seg2 = buildSegment({
      startPeriod: promoMonths + 1,
      count: floatingMonths,
      openingBalance: runningBalance,
      annualRatePct: input.floatingRate,
      method,
      totalTermMonths: termMonths,
      firstPaymentDate,
      phase: "floating",
      fixedPrincipalForEqual: equalPrincipal,
      pmtForAnnuity: pmt2,
    });
    allRows = allRows.concat(seg2.rows);
    floatingInterest = seg2.totalInterest;
  }

  const totalInterest = promoInterest + floatingInterest;
  const summary: Summary = {
    totalInterest,
    promoInterest,
    floatingInterest,
    totalPrincipal: principal,
    grandTotal: principal + totalInterest,
    promoMonthlyPayment,
    floatingMonthlyPayment,
  };

  return { rows: allRows, summary };
}
