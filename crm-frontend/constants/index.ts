// ============================================================
// constants/index.ts — Business constants for SolutionCRM
// ============================================================

import type { ClientSegment, RiskProfileLevel } from "~/types/client";
import type { CRMIconKey } from "~/components/icons/crm-icons";

// ── AUM Tier Thresholds (THB) ────────────────────────────────
export const AUM_TIERS = {
  RETAIL: 0, // 0 – 499,999
  HNW: 500_000, // 500,000 – 4,999,999
  UHNW: 5_000_000, // 5,000,000 – 49,999,999
  INSTITUTIONAL: 50_000_000,
} as const;

export function getSegmentFromAUM(aum: number): ClientSegment {
  if (aum >= AUM_TIERS.INSTITUTIONAL) return "Institutional";
  if (aum >= AUM_TIERS.UHNW) return "UHNW";
  if (aum >= AUM_TIERS.HNW) return "HNW";
  return "Retail";
}

// ── Risk Profile Config ──────────────────────────────────────
export const RISK_PROFILES: Record<
  RiskProfileLevel,
  {
    label: string;
    color: string;
    bgColor: string;
    scoreRange: [number, number];
  }
> = {
  Conservative: {
    label: "Conservative",
    color: "#3b82f6", // blue
    bgColor: "#dbeafe",
    scoreRange: [1, 25],
  },
  Moderate: {
    label: "Moderate",
    color: "#22c55e", // green
    bgColor: "#dcfce7",
    scoreRange: [26, 50],
  },
  Growth: {
    label: "Growth",
    color: "#f59e0b", // amber
    bgColor: "#fef3c7",
    scoreRange: [51, 75],
  },
  Aggressive: {
    label: "Aggressive",
    color: "#ef4444", // red
    bgColor: "#fee2e2",
    scoreRange: [76, 100],
  },
};

// ── Segment Config ───────────────────────────────────────────
export const SEGMENT_CONFIG: Record<
  ClientSegment,
  { label: string; color: string; bgColor: string; minAUM: number }
> = {
  Retail: { label: "Retail", color: "#6b7280", bgColor: "#f3f4f6", minAUM: 0 },
  HNW: { label: "HNW", color: "#3b82f6", bgColor: "#dbeafe", minAUM: 500_000 },
  UHNW: {
    label: "UHNW",
    color: "#8b5cf6",
    bgColor: "#ede9fe",
    minAUM: 5_000_000,
  },
  Institutional: {
    label: "Institutional",
    color: "#f59e0b",
    bgColor: "#fef3c7",
    minAUM: 50_000_000,
  },
};

// ── Client Status Config ─────────────────────────────────────
export const STATUS_CONFIG = {
  Active: { label: "Active", color: "#22c55e", bgColor: "#dcfce7" },
  Inactive: { label: "Inactive", color: "#6b7280", bgColor: "#f3f4f6" },
  Prospect: { label: "Prospect", color: "#3b82f6", bgColor: "#dbeafe" },
  Suspended: { label: "Suspended", color: "#ef4444", bgColor: "#fee2e2" },
} as const;

// ── Task Priority Config ─────────────────────────────────────
export const PRIORITY_CONFIG = {
  Low: {
    label: "Low",
    color: "#6b7280",
    bgColor: "#f3f4f6",
    iconKey: "SortDesc" as CRMIconKey,
  },
  Medium: {
    label: "Medium",
    color: "#3b82f6",
    bgColor: "#dbeafe",
    iconKey: "ArrowRight" as CRMIconKey,
  },
  High: {
    label: "High",
    color: "#f59e0b",
    bgColor: "#fef3c7",
    iconKey: "SortAsc" as CRMIconKey,
  },
  Urgent: {
    label: "Urgent",
    color: "#ef4444",
    bgColor: "#fee2e2",
    iconKey: "Warning" as CRMIconKey,
  },
} as const;

// ── Navigation ───────────────────────────────────────────────
export const NAV_ITEMS: readonly {
  label: string;
  to: string;
  iconKey: CRMIconKey;
}[] = [
  { label: "Dashboard", to: "/", iconKey: "Dashboard" },
  { label: "Clients", to: "/clients", iconKey: "Clients" },
  { label: "Portfolios", to: "/portfolios", iconKey: "Portfolio" },
  { label: "Tasks", to: "/tasks", iconKey: "Tasks" },
  { label: "Communications", to: "/communications", iconKey: "Communications" },
  { label: "Analytics", to: "/analytics", iconKey: "Analytics" },
] as const;

// ── Chart Colors ─────────────────────────────────────────────
export const CHART_COLORS = [
  "#6366f1", // indigo
  "#3b82f6", // blue
  "#22c55e", // green
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // purple
  "#ec4899", // pink
];
