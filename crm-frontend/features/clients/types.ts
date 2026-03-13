// ============================================================
// types/client.ts — Client domain types for SolutionCRM
// ============================================================

import type { PaginationParams } from "@/shared/types/api";

export type RiskProfileLevel =
  | "Conservative"
  | "Moderate"
  | "Growth"
  | "Aggressive";
export type ClientSegment = "Retail" | "HNW" | "UHNW" | "Institutional";
export type ClientStatus = "Active" | "Inactive" | "Prospect" | "Suspended";
export type Gender = "Male" | "Female" | "Other";

// ── Core Client Entity ──────────────────────────────────────
export interface Client {
  id: string;
  clientCode: string; // e.g. "C-000123"
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  gender?: Gender;
  dateOfBirth?: string; // ISO date string
  nationalId?: string;
  address?: ClientAddress;
  segment: ClientSegment;
  status: ClientStatus;
  riskProfile: RiskProfileLevel;
  riskScore?: number; // 1–100
  aum: number; // Total AUM in THB
  portfolioCount: number;
  relationshipManagerId?: string;
  relationshipManagerName?: string;
  createdAt: string;
  updatedAt: string;
  lastContactDate?: string;
  tags?: string[];
  notes?: string;
}

// ── Address ─────────────────────────────────────────────────
export interface ClientAddress {
  street?: string;
  district?: string;
  province?: string;
  postalCode?: string;
  country?: string;
}

// ── Portfolio Summary (embedded in client profile) ──────────
export interface PortfolioSummary {
  id: string;
  name: string;
  fundCode: string;
  fundName: string;
  units: number;
  nav: number; // NAV per unit
  marketValue: number;
  costValue: number;
  gainLoss: number;
  gainLossPercent: number;
  assetClass: string;
  lastUpdated: string;
}

// ── Communication Log ────────────────────────────────────────
export interface CommunicationLog {
  id: string;
  clientId: string;
  type: "Email" | "Phone" | "Meeting" | "Line" | "Note";
  subject: string;
  body?: string;
  direction: "Inbound" | "Outbound";
  createdAt: string;
  createdBy: string;
  attachments?: string[];
}

// ── Task ─────────────────────────────────────────────────────
export interface Task {
  id: string;
  clientId?: string;
  clientName?: string;
  title: string;
  description?: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  status: "Todo" | "InProgress" | "Done" | "Cancelled";
  dueDate?: string;
  createdAt: string;
  assignedTo?: string;
}

// ── Table / List DTOs ────────────────────────────────────────
export interface ClientListItem {
  id: string;
  clientCode: string;
  fullName: string;
  email: string;
  phone: string;
  segment: ClientSegment;
  status: ClientStatus;
  riskProfile: RiskProfileLevel;
  aum: number;
  portfolioCount: number;
  relationshipManagerName?: string;
  lastContactDate?: string;
  createdAt: string;
}

export interface ClientListParams extends PaginationParams {
  search?: string;
  segment?: string;
  status?: string;
  riskProfile?: string;
}

export interface ClientStats {
  total: number;
  active: number;
  prospect: number;
}

// ── Dashboard KPI ────────────────────────────────────────────
export interface DashboardKPI {
  totalClients: number;
  activeClients: number;
  totalAUM: number; // THB
  aumGrowthPercent: number;
  newClientsThisMonth: number;
  renewalsDue: number;
  tasksOverdue: number;
  riskMismatchCount: number; // clients with portfolio risk > defined profile
}

// ── Segment Distribution ─────────────────────────────────────
export interface SegmentDistribution {
  segment: ClientSegment;
  count: number;
  aum: number;
  percent: number;
}

// ── AUM Chart Data ────────────────────────────────────────────
export interface AUMDataPoint {
  month: string; // "2025-01"
  totalAUM: number;
  newInflow: number;
  redemption: number;
}
