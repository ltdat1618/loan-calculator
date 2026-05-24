"use client";

import { useState } from "react";
import type { CalcResult, LoanInput } from "@/types";
import { formatVND, formatDate, formatPercent } from "@/lib/format";
import { exportToExcel } from "@/lib/excel-export";

type Props = {
  input: LoanInput;
  result: CalcResult;
};

export default function AmortizationTable({ input, result }: Props) {
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    setBusy(true);
    try {
      await exportToExcel(input, result);
    } catch (e) {
      console.error(e);
      alert("Lỗi khi xuất Excel. Xem console để biết chi tiết.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200">
      <div className="flex items-center justify-between p-5 border-b border-slate-200">
        <div>
          <h3 className="font-semibold text-slate-800">Bảng chi tiết lịch trả nợ</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {result.rows.length} kỳ thanh toán
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={busy}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition flex items-center gap-2"
        >
          {busy ? "Đang xuất..." : "📥 Export Excel"}
        </button>
      </div>

      <div className="overflow-auto max-h-[600px]">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-emerald-600 text-white z-10">
            <tr>
              <Th>Số kỳ</Th>
              <Th align="right">Gốc chịu lãi</Th>
              <Th>Lãi suất</Th>
              <Th>Ngày trả nợ</Th>
              <Th align="right">Tiền lãi/tháng</Th>
              <Th align="right">Tiền gốc/tháng</Th>
              <Th align="right">Thanh toán/tháng</Th>
              <Th align="right">Dư nợ gốc</Th>
            </tr>
          </thead>
          <tbody>
            {result.rows.map((r, i) => {
              const prevPhase = i > 0 ? result.rows[i - 1].phase : null;
              const isPhaseChange = prevPhase && prevPhase !== r.phase;
              return (
                <tr
                  key={r.period}
                  className={`border-t border-slate-100 hover:bg-slate-50 ${
                    isPhaseChange ? "border-t-2 border-t-amber-400" : ""
                  }`}
                >
                  <Td align="center">{r.period}</Td>
                  <Td align="right">{formatVND(r.openingBalance)}</Td>
                  <Td align="center" className="bg-orange-50 font-medium">
                    {formatPercent(r.rate)}
                  </Td>
                  <Td align="center">{formatDate(r.paymentDate)}</Td>
                  <Td align="right">{formatVND(r.interest)}</Td>
                  <Td align="right">{formatVND(r.principal)}</Td>
                  <Td align="right" className="font-semibold">
                    {formatVND(r.totalPayment)}
                  </Td>
                  <Td align="right">{formatVND(r.closingBalance)}</Td>
                </tr>
              );
            })}
            <tr className="bg-amber-50 border-t-2 border-amber-300 font-bold">
              <Td>Tổng</Td>
              <Td></Td>
              <Td></Td>
              <Td></Td>
              <Td align="right">{formatVND(result.summary.totalInterest)}</Td>
              <Td align="right">{formatVND(result.summary.totalPrincipal)}</Td>
              <Td align="right">{formatVND(result.summary.grandTotal)}</Td>
              <Td></Td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "center" | "right";
}) {
  const alignClass =
    align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
  return (
    <th
      className={`${alignClass} px-3 py-2.5 font-semibold text-xs uppercase tracking-wider whitespace-nowrap`}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  align = "left",
  className = "",
}: {
  children?: React.ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
}) {
  const alignClass =
    align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
  return (
    <td className={`${alignClass} px-3 py-2 whitespace-nowrap ${className}`}>
      {children}
    </td>
  );
}
