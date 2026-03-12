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

export function formatAUM(value: number | undefined | null): string {
  // Handle undefined, null, or non-numeric values
  if (value === undefined || value === null || isNaN(value)) return '฿0';
  
  const numValue = Number(value);
  if (numValue >= 1_000_000_000) return `฿${(numValue / 1_000_000_000).toFixed(2)}B`;
  if (numValue >= 1_000_000) return `฿${(numValue / 1_000_000).toFixed(2)}M`;
  if (numValue >= 1_000) return `฿${(numValue / 1_000).toFixed(1)}K`;
  return `฿${numValue.toLocaleString("th-TH")}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("th-TH").format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}
