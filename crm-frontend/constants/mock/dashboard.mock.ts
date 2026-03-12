import type {
  Task,
  DashboardKPI,
  AUMDataPoint,
} from "~/features/clients/types";

interface Segment {
  name: string;
  value: number;
  color: string;
}

export const mockDashboardData = {
  kpi: {
    totalClients: 1_842,
    activeClients: 1_654,
    totalAUM: 4_280_000_000,
    aumGrowthPercent: 12.4,
    newClientsThisMonth: 38,
    renewalsDue: 24,
    tasksOverdue: 7,
    riskMismatchCount: 3,
  } as DashboardKPI,

  segments: [
    { name: "Retail", value: 67.5, color: "#6366f1" },
    { name: "HNW", value: 22.4, color: "#8b5cf6" },
    { name: "UHNW", value: 7.8, color: "#ec4899" },
    { name: "Institutional", value: 2.3, color: "#f59e0b" },
  ] as Segment[],

  aumHistory: [
    {
      month: "2024-03",
      totalAUM: 3_500_000_000,
      newInflow: 120_000_000,
      redemption: 80_000_000,
    },
    {
      month: "2024-04",
      totalAUM: 3_620_000_000,
      newInflow: 150_000_000,
      redemption: 50_000_000,
    },
    {
      month: "2024-05",
      totalAUM: 3_710_000_000,
      newInflow: 130_000_000,
      redemption: 40_000_000,
    },
    {
      month: "2024-06",
      totalAUM: 3_780_000_000,
      newInflow: 110_000_000,
      redemption: 40_000_000,
    },
    {
      month: "2024-07",
      totalAUM: 3_840_000_000,
      newInflow: 100_000_000,
      redemption: 40_000_000,
    },
    {
      month: "2024-08",
      totalAUM: 3_920_000_000,
      newInflow: 140_000_000,
      redemption: 60_000_000,
    },
    {
      month: "2024-09",
      totalAUM: 4_000_000_000,
      newInflow: 120_000_000,
      redemption: 40_000_000,
    },
    {
      month: "2024-10",
      totalAUM: 4_080_000_000,
      newInflow: 110_000_000,
      redemption: 30_000_000,
    },
    {
      month: "2024-11",
      totalAUM: 4_120_000_000,
      newInflow: 80_000_000,
      redemption: 40_000_000,
    },
    {
      month: "2024-12",
      totalAUM: 4_180_000_000,
      newInflow: 100_000_000,
      redemption: 40_000_000,
    },
    {
      month: "2025-01",
      totalAUM: 4_240_000_000,
      newInflow: 90_000_000,
      redemption: 30_000_000,
    },
    {
      month: "2025-02",
      totalAUM: 4_280_000_000,
      newInflow: 80_000_000,
      redemption: 40_000_000,
    },
  ] as AUMDataPoint[],

  upcomingTasks: [
    {
      id: "1",
      title: "Annual Portfolio Review",
      clientName: "สมชาย อยู่ดีมีสุข",
      dueDate: "2025-03-12",
      priority: "High",
      status: "Todo",
      createdAt: "2025-03-01T08:00:00Z",
    },
    {
      id: "2",
      title: "KYC Renewal",
      clientName: "นภา เจริญสุข",
      dueDate: "2025-03-10",
      priority: "High",
      status: "Todo",
      createdAt: "2025-03-01T08:00:00Z",
    },
    {
      id: "3",
      title: "Risk Profile Update",
      clientName: "วิทยา ทองดี",
      dueDate: "2025-03-15",
      priority: "Medium",
      status: "Todo",
      createdAt: "2025-03-01T08:00:00Z",
    },
    {
      id: "4",
      title: "Follow-up Call",
      clientName: "อรุณี สดใส",
      dueDate: "2025-03-18",
      priority: "Low",
      status: "Todo",
      createdAt: "2025-03-01T08:00:00Z",
    },
    {
      id: "5",
      title: "Fund Recommendation",
      clientName: "พิทยา มณีรัตน์",
      dueDate: "2025-03-14",
      priority: "High",
      status: "Todo",
      createdAt: "2025-03-01T08:00:00Z",
    },
  ] as Task[],
};
