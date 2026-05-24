"use client";

import type { LoanInput, PaymentMethod } from "@/types";
import { formatVND, parseVNDInput, formatDateISO } from "@/lib/format";

type Props = {
  value: LoanInput;
  onChange: (v: LoanInput) => void;
};

export default function LoanInputForm({ value, onChange }: Props) {
  const update = <K extends keyof LoanInput>(key: K, v: LoanInput[K]) =>
    onChange({ ...value, [key]: v });

  const updatePromo = <K extends keyof LoanInput["promo"]>(
    key: K,
    v: LoanInput["promo"][K],
  ) => onChange({ ...value, promo: { ...value.promo, [key]: v } });

  const floatingMonths = value.termMonths - (value.promo.enabled ? value.promo.months : 0);
  const floatingStartPeriod = value.promo.enabled ? value.promo.months + 1 : 1;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Số tiền vay (VND)">
          <input
            type="text"
            inputMode="numeric"
            value={formatVND(value.principal)}
            onChange={(e) => update("principal", parseVNDInput(e.target.value))}
            className="input"
          />
        </Field>
        <Field label="Thời gian vay (tháng)">
          <input
            type="number"
            min={1}
            max={600}
            value={value.termMonths}
            onChange={(e) => update("termMonths", Number(e.target.value) || 0)}
            className="input"
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Ngày trả nợ đầu tiên">
          <input
            type="date"
            value={formatDateISO(value.firstPaymentDate)}
            onChange={(e) => {
              const [y, m, d] = e.target.value.split("-").map(Number);
              if (y && m && d) update("firstPaymentDate", new Date(y, m - 1, d));
            }}
            className="input"
          />
        </Field>
        <Field label="Phương pháp tính">
          <select
            value={value.method}
            onChange={(e) => update("method", e.target.value as PaymentMethod)}
            className="input"
          >
            <option value="annuity">Gốc + lãi chia đều hàng tháng</option>
            <option value="equal-principal">Gốc cố định, lãi giảm dần</option>
          </select>
        </Field>
      </div>

      <div className="border-t pt-5">
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={value.promo.enabled}
            onChange={(e) => updatePromo("enabled", e.target.checked)}
            className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500"
          />
          <span className="font-medium text-slate-700">
            Có giai đoạn ưu đãi lãi suất
          </span>
        </label>

        {value.promo.enabled && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pl-8">
            <Field label="Lãi suất ưu đãi (%/năm)">
              <input
                type="number"
                step={0.1}
                min={0}
                max={30}
                value={value.promo.rate}
                onChange={(e) => updatePromo("rate", Number(e.target.value) || 0)}
                className="input"
              />
            </Field>
            <Field label="Số kỳ áp dụng ưu đãi (tháng)">
              <input
                type="number"
                min={1}
                max={value.termMonths - 1}
                value={value.promo.months}
                onChange={(e) => updatePromo("months", Number(e.target.value) || 0)}
                className="input"
              />
            </Field>
          </div>
        )}
      </div>

      <Field
        label={`Lãi suất thả nổi (%/năm)`}
        hint={
          value.promo.enabled
            ? `Áp dụng cho kỳ ${floatingStartPeriod} đến ${value.termMonths} (${floatingMonths} tháng)`
            : `Áp dụng cho toàn bộ ${value.termMonths} kỳ`
        }
      >
        <input
          type="number"
          step={0.1}
          min={0}
          max={30}
          value={value.floatingRate}
          onChange={(e) => update("floatingRate", Number(e.target.value) || 0)}
          className="input"
        />
      </Field>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
      {hint && <span className="text-xs text-slate-500 mt-1 block">{hint}</span>}
    </label>
  );
}
