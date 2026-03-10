// ============================================================
// stores/dashboardStore.ts — Dashboard Pinia store
// ============================================================
import { defineStore } from "pinia";
import type {
  DashboardKPI,
  SegmentDistribution,
  AUMDataPoint,
  Task,
} from "~/types/client";
import {
  getDashboardKPI,
  getSegmentDistribution,
  getAUMHistory,
  getUpcomingTasks,
} from "~/services/dashboardService";

interface DashboardState {
  kpi: DashboardKPI | null;
  segments: SegmentDistribution[];
  aumHistory: AUMDataPoint[];
  upcomingTasks: Task[];
  loading: boolean;
  error: string | null;
  lastFetchedAt: Date | null;
}

export const useDashboardStore = defineStore("dashboard", {
  state: (): DashboardState => ({
    kpi: null,
    segments: [],
    aumHistory: [],
    upcomingTasks: [],
    loading: false,
    error: null,
    lastFetchedAt: null,
  }),

  getters: {
    isStale: (state) => {
      if (!state.lastFetchedAt) return true;
      const fiveMinutes = 5 * 60 * 1000;
      return Date.now() - state.lastFetchedAt.getTime() > fiveMinutes;
    },
  },

  actions: {
    async fetchAll(force = false) {
      if (!force && !this.isStale) return;
      this.loading = true;
      this.error = null;
      try {
        const [kpiRes, segRes, aumRes, taskRes] = await Promise.allSettled([
          getDashboardKPI(),
          getSegmentDistribution(),
          getAUMHistory(12),
          getUpcomingTasks(8),
        ]);
        if (kpiRes.status === "fulfilled") this.kpi = kpiRes.value.data;
        if (segRes.status === "fulfilled") this.segments = segRes.value.data;
        if (aumRes.status === "fulfilled") this.aumHistory = aumRes.value.data;
        if (taskRes.status === "fulfilled")
          this.upcomingTasks = taskRes.value.data;
        this.lastFetchedAt = new Date();
      } catch (err: any) {
        this.error = err?.message ?? "Dashboard load failed";
      } finally {
        this.loading = false;
      }
    },

    // ── MOCK DATA for development (remove after API ready) ──
    loadMockData() {
      this.kpi = {
        totalClients: 1_842,
        activeClients: 1_654,
        totalAUM: 4_280_000_000,
        aumGrowthPercent: 12.4,
        newClientsThisMonth: 38,
        renewalsDue: 24,
        tasksOverdue: 7,
        riskMismatchCount: 3,
      };
      this.segments = [
        { segment: "Retail", count: 1_243, aum: 450_000_000, percent: 67.5 },
        { segment: "HNW", count: 412, aum: 1_280_000_000, percent: 22.4 },
        { segment: "UHNW", count: 143, aum: 1_850_000_000, percent: 7.8 },
        { segment: "Institutional", count: 44, aum: 700_000_000, percent: 2.3 },
      ];
      this.aumHistory = [
        {
          month: "2024-03",
          totalAUM: 3_500_000_000,
          newInflow: 120_000_000,
          redemption: 45_000_000,
        },
        {
          month: "2024-04",
          totalAUM: 3_620_000_000,
          newInflow: 145_000_000,
          redemption: 55_000_000,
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
          redemption: 60_000_000,
        },
        {
          month: "2024-07",
          totalAUM: 3_840_000_000,
          newInflow: 160_000_000,
          redemption: 35_000_000,
        },
        {
          month: "2024-08",
          totalAUM: 3_920_000_000,
          newInflow: 140_000_000,
          redemption: 50_000_000,
        },
        {
          month: "2024-09",
          totalAUM: 4_000_000_000,
          newInflow: 180_000_000,
          redemption: 42_000_000,
        },
        {
          month: "2024-10",
          totalAUM: 4_080_000_000,
          newInflow: 155_000_000,
          redemption: 38_000_000,
        },
        {
          month: "2024-11",
          totalAUM: 4_120_000_000,
          newInflow: 125_000_000,
          redemption: 65_000_000,
        },
        {
          month: "2024-12",
          totalAUM: 4_180_000_000,
          newInflow: 170_000_000,
          redemption: 45_000_000,
        },
        {
          month: "2025-01",
          totalAUM: 4_240_000_000,
          newInflow: 140_000_000,
          redemption: 50_000_000,
        },
        {
          month: "2025-02",
          totalAUM: 4_280_000_000,
          newInflow: 165_000_000,
          redemption: 48_000_000,
        },
      ];
      this.upcomingTasks = [
        {
          id: "1",
          clientId: "c1",
          clientName: "สมชาย อยู่ดีมีสุข",
          title: "Annual Portfolio Review",
          priority: "High",
          status: "Todo",
          dueDate: "2025-03-12",
          createdAt: "2025-03-01",
          assignedTo: "RM Team A",
        },
        {
          id: "2",
          clientId: "c2",
          clientName: "นภา เจริญสุข",
          title: "KYC Renewal",
          priority: "Urgent",
          status: "InProgress",
          dueDate: "2025-03-10",
          createdAt: "2025-03-01",
          assignedTo: "RM Team B",
        },
        {
          id: "3",
          clientId: "c3",
          clientName: "วิทยา ทองดี",
          title: "Risk Profile Update",
          priority: "Medium",
          status: "Todo",
          dueDate: "2025-03-15",
          createdAt: "2025-03-02",
          assignedTo: "RM Team A",
        },
        {
          id: "4",
          clientId: "c4",
          clientName: "อรุณี สดใส",
          title: "Follow-up Call",
          priority: "Low",
          status: "Todo",
          dueDate: "2025-03-18",
          createdAt: "2025-03-03",
          assignedTo: "RM Team C",
        },
        {
          id: "5",
          clientId: "c5",
          clientName: "พิทยา มณีรัตน์",
          title: "Fund Recommendation",
          priority: "High",
          status: "Todo",
          dueDate: "2025-03-14",
          createdAt: "2025-03-04",
          assignedTo: "RM Team B",
        },
      ];
      this.lastFetchedAt = new Date();
    },
  },
});
