const vnd = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 0,
});

const vndCurrency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export function formatVND(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return vnd.format(Math.round(n));
}

export function formatVNDCurrency(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return vndCurrency.format(Math.round(n));
}

export function formatPercent(n: number, decimals = 2): string {
  return `${n.toFixed(decimals)}%`;
}

export function formatDate(d: Date): string {
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatDateISO(d: Date): string {
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${year}-${month}-${day}`;
}

export function parseVNDInput(s: string): number {
  const clean = s.replace(/[^\d]/g, "");
  return clean === "" ? 0 : Number(clean);
}
