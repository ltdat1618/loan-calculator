"use client";

import { useMemo, useState } from "react";
import { DEFAULT_INPUT, type LoanInput } from "@/types";
import { calculateSchedule } from "@/lib/amortization";
import LoanInputForm from "@/components/LoanInputForm";
import SummaryCards from "@/components/SummaryCards";
import LoanCharts from "@/components/LoanCharts";
import AmortizationTable from "@/components/AmortizationTable";

export default function Home() {
  const [input, setInput] = useState<LoanInput>(DEFAULT_INPUT);

  const isValid =
    input.principal > 0 &&
    input.termMonths > 0 &&
    input.termMonths <= 600 &&
    input.floatingRate >= 0 &&
    input.floatingRate <= 30 &&
    (!input.promo.enabled ||
      (input.promo.months > 0 &&
        input.promo.months < input.termMonths &&
        input.promo.rate >= 0 &&
        input.promo.rate <= 30));

  const result = useMemo(() => {
    if (!isValid) return null;
    try {
      return calculateSchedule(input);
    } catch {
      return null;
    }
  }, [input, isValid]);

  return (
    <main className="min-h-screen px-4 md:px-8 py-8 max-w-6xl mx-auto">
      <header className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
          Công cụ tính lãi vay đa giai đoạn
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Hỗ trợ tính khoản vay có nhiều giai đoạn lãi suất (ưu đãi cố định +
          thả nổi). Khắc phục hạn chế của các công cụ chỉ cho phép 1 mức lãi
          suất phẳng.
        </p>
      </header>

      <div className="space-y-6">
        <LoanInputForm value={input} onChange={setInput} />

        {isValid && result ? (
          <>
            <SummaryCards
              summary={result.summary}
              hasPromo={input.promo.enabled && input.promo.months > 0}
              promoMonths={input.promo.months}
              totalMonths={input.termMonths}
            />
            <LoanCharts
              result={result}
              promoMonths={input.promo.months}
              hasPromo={input.promo.enabled && input.promo.months > 0}
            />
            <AmortizationTable input={input} result={result} />
          </>
        ) : (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
            ⚠️ Vui lòng kiểm tra lại thông số: số tiền vay {">"} 0, thời gian
            vay 1–600 tháng, lãi suất 0–30%, số kỳ ưu đãi nhỏ hơn tổng kỳ vay.
          </div>
        )}
      </div>

      <footer className="mt-12 text-center text-xs text-slate-400">
        Bảng tính minh họa, kết quả thực tế có thể khác do điều chỉnh lãi suất
        thả nổi định kỳ.
      </footer>
    </main>
  );
}
