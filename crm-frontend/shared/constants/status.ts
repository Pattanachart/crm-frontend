// Extracted from index.ts
import type { CRMIconKey } from "~/components/icons/crm-icons";

export const STATUS_CONFIG = {
  Active: { label: "Active", color: "#22c55e", bgColor: "#dcfce7" },
  Inactive: { label: "Inactive", color: "#6b7280", bgColor: "#f3f4f6" },
  Prospect: { label: "Prospect", color: "#3b82f6", bgColor: "#dbeafe" },
  Suspended: { label: "Suspended", color: "#ef4444", bgColor: "#fee2e2" },
} as const;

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
