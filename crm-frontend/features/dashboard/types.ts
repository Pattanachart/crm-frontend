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

export interface PortfolioActivity {
  id: number;
  iconKey: string; // Will cast to CRMIconKey in component
  iconBg: string;
  desc: string;
  amount: string;
  type: 'pos' | 'neg' | 'neu';
  time: string;
}

export interface DashboardData {
  kpi: KPIData;
  segments: Segment[];
  aumHistory: AUMDataPoint[];
  upcomingTasks: Task[];
  recentActivities: PortfolioActivity[];
}
