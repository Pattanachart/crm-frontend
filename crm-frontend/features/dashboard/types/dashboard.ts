import type { Task, AUMDataPoint } from "~/features/clients/types";

export interface KPIData {
  totalClients: number;
  activeClients: number;
  totalAUM: number;
  newClientsThisMonth: number;
  renewalsDue: number;
  tasksOverdue: number;
  aumGrowthPercent: number;
  riskMismatchCount: number;
}

export interface Segment {
  name: string;
  value: number;
  color: string;
}

export interface DashboardData {
  kpi: KPIData;
  segments: Segment[];
  aumHistory: AUMDataPoint[];
  upcomingTasks: Task[];
}
