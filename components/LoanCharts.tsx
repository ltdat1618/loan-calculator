"use client";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { CalcResult } from "@/types";
import { formatVND } from "@/lib/format";

type Props = {
  result: CalcResult;
  promoMonths: number;
  hasPromo: boolean;
};

const COLORS = {
  promo: "#10b981",
  floating: "#ef4444",
  principal: "#6366f1",
  interest: "#f43f5e",
  balance: "#0ea5e9",
};

export default function LoanCharts({ result, promoMonths, hasPromo }: Props) {
  // Downsample for large schedules to keep chart smooth (e.g., 300 rows → ~60 points)
  const step = Math.max(1, Math.floor(result.rows.length / 80));
  const balanceData = result.rows
    .filter((r, i) => i % step === 0 || i === result.rows.length - 1)
    .map((r) => ({
      period: r.period,
      "Dư nợ gốc": Math.round(r.closingBalance),
    }));

  const breakdownData = result.rows
    .filter((r, i) => i % step === 0 || i === result.rows.length - 1)
    .map((r) => ({
      period: r.period,
      "Tiền gốc": Math.round(r.principal),
      "Tiền lãi": Math.round(r.interest),
    }));

  const pieData = [
    { name: "Tiền gốc", value: Math.round(result.summary.totalPrincipal) },
    { name: "Tiền lãi", value: Math.round(result.summary.totalInterest) },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <ChartCard title="Dư nợ gốc theo kỳ">
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={balanceData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
            <XAxis dataKey="period" tick={{ fontSize: 11 }} />
            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}tr`}
              width={50}
            />
            <Tooltip
              formatter={(v) => formatVND(Number(v)) + " đ"}
              labelFormatter={(v) => `Kỳ ${v}`}
            />
            {hasPromo && (
              <ReferenceLine
                x={promoMonths}
                stroke="#f59e0b"
                strokeDasharray="3 3"
                label={{ value: "Hết ưu đãi", fontSize: 11, fill: "#b45309" }}
              />
            )}
            <Line
              type="monotone"
              dataKey="Dư nợ gốc"
              stroke={COLORS.balance}
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Gốc / lãi mỗi kỳ">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={breakdownData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
            <XAxis dataKey="period" tick={{ fontSize: 11 }} />
            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}tr`}
              width={50}
            />
            <Tooltip
              formatter={(v) => formatVND(Number(v)) + " đ"}
              labelFormatter={(v) => `Kỳ ${v}`}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {hasPromo && (
              <ReferenceLine
                x={promoMonths}
                stroke="#f59e0b"
                strokeDasharray="3 3"
              />
            )}
            <Bar dataKey="Tiền gốc" stackId="a" fill={COLORS.principal} />
            <Bar dataKey="Tiền lãi" stackId="a" fill={COLORS.interest} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Tỷ lệ gốc / lãi trong tổng thanh toán" colSpan>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              cx="50%"
              cy="50%"
              outerRadius={90}
              label={({ name, percent }) =>
                `${name}: ${((percent ?? 0) * 100).toFixed(1)}%`
              }
              labelLine={false}
            >
              <Cell fill={COLORS.principal} />
              <Cell fill={COLORS.interest} />
            </Pie>
            <Tooltip formatter={(v) => formatVND(Number(v)) + " đ"} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function ChartCard({
  title,
  children,
  colSpan,
}: {
  title: string;
  children: React.ReactNode;
  colSpan?: boolean;
}) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-slate-200 p-5 ${
        colSpan ? "lg:col-span-2" : ""
      }`}
    >
      <h3 className="text-sm font-semibold text-slate-700 mb-2">{title}</h3>
      {children}
    </div>
  );
}
