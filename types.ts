export type PaymentMethod = "annuity" | "equal-principal";

export type LoanInput = {
  principal: number;
  termMonths: number;
  firstPaymentDate: Date;
  method: PaymentMethod;
  promo: {
    enabled: boolean;
    rate: number;
    months: number;
  };
  floatingRate: number;
};

export type Phase = "promo" | "floating";

export type ScheduleRow = {
  period: number;
  openingBalance: number;
  rate: number;
  paymentDate: Date;
  interest: number;
  principal: number;
  totalPayment: number;
  closingBalance: number;
  phase: Phase;
};

export type Summary = {
  totalInterest: number;
  promoInterest: number;
  floatingInterest: number;
  totalPrincipal: number;
  grandTotal: number;
  promoMonthlyPayment: number | null;
  floatingMonthlyPayment: number;
};

export type CalcResult = {
  rows: ScheduleRow[];
  summary: Summary;
};

export const DEFAULT_INPUT: LoanInput = {
  principal: 1_990_000_000,
  termMonths: 300,
  firstPaymentDate: new Date(2024, 8, 5),
  method: "annuity",
  promo: {
    enabled: true,
    rate: 6.8,
    months: 36,
  },
  floatingRate: 11,
};
