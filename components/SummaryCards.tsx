"use client";

import type { Summary } from "@/types";
import { formatVND } from "@/lib/format";

type Props = {
  summary: Summary;
  hasPromo: boolean;
  promoMonths: number;
  totalMonths: number;
};

export default function SummaryCards({
  summary,
  hasPromo,
  promoMonths,
  totalMonths,
}: Props) {
  const floatingMonths = totalMonths - (hasPromo ? promoMonths : 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card
        title="Tổng lãi phải trả"
        value={formatVND(summary.totalInterest)}
        accent="rose"
      >
        {hasPromo && (
          <div className="mt-3 space-y-1 text-xs">
            <Row
              label={`Lãi ưu đãi (${promoMonths} kỳ)`}
              value={formatVND(summary.promoInterest)}
            />
            <Row
              label={`Lãi thả nổi (${floatingMonths} kỳ)`}
              value={formatVND(summary.floatingInterest)}
            />
          </div>
        )}
      </Card>

      <Card
        title="Tổng gốc + lãi"
        value={formatVND(summary.grandTotal)}
        accent="emerald"
      >
        <div className="mt-3 space-y-1 text-xs">
          <Row
            label="Tiền gốc"
            value={formatVND(summary.totalPrincipal)}
          />
          <Row
            label="Tiền lãi"
            value={formatVND(summary.totalInterest)}
          />
        </div>
      </Card>

      <Card
        title="Tiền trả hàng tháng"
        value={
          hasPromo && summary.promoMonthlyPayment != null
            ? formatVND(summary.promoMonthlyPayment)
            : formatVND(summary.floatingMonthlyPayment)
        }
        accent="indigo"
        suffix={
          hasPromo && summary.promoMonthlyPayment != null
            ? `(${promoMonths} kỳ đầu)`
            : undefined
        }
      >
        {hasPromo && summary.promoMonthlyPayment != null && (
          <div className="mt-3 space-y-1 text-xs">
            <Row
              label={`Sau ưu đãi (${floatingMonths} kỳ)`}
              value={formatVND(summary.floatingMonthlyPayment)}
              emphasize
            />
          </div>
        )}
      </Card>
    </div>
  );
}

function Card({
  title,
  value,
  accent,
  suffix,
  children,
}: {
  title: string;
  value: string;
  accent: "rose" | "emerald" | "indigo";
  suffix?: string;
  children?: React.ReactNode;
}) {
  const accentMap = {
    rose: "border-rose-200 bg-rose-50",
    emerald: "border-emerald-200 bg-emerald-50",
    indigo: "border-indigo-200 bg-indigo-50",
  };
  return (
    <div
      className={`rounded-2xl border ${accentMap[accent]} p-5 flex flex-col`}
    >
      <div className="text-sm font-medium text-slate-600">{title}</div>
      <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
      {suffix && <div className="text-xs text-slate-500 mt-1">{suffix}</div>}
      {children}
    </div>
  );
}

function Row({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="flex justify-between border-t border-slate-200/70 pt-1">
      <span className="text-slate-600">{label}</span>
      <span
        className={
          emphasize ? "font-semibold text-slate-900" : "text-slate-800"
        }
      >
        {value}
      </span>
    </div>
  );
}
