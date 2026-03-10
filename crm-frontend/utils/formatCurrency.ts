// ============================================================
// utils/formatCurrency.ts
// ============================================================
export function formatCurrency(
  value: number,
  currency = "THB",
  locale = "th-TH",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatAUM(value: number): string {
  if (value >= 1_000_000_000) return `฿${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `฿${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `฿${(value / 1_000).toFixed(1)}K`;
  return `฿${value.toLocaleString("th-TH")}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("th-TH").format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}
