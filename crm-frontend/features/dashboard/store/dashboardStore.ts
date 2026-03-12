// ============================================================
// stores/dashboardStore.ts — Dashboard Pinia store
// ============================================================
import { defineStore } from "pinia";

import type { Segment } from "~/features/dashboard/types/dashboard";
import type {
  DashboardKPI,
  AUMDataPoint,
  SegmentDistribution,
  Task,
} from "~/features/clients/types";

import {
  getDashboardKPI,
  getSegmentDistribution,
  getAUMHistory,
  getUpcomingTasks,
} from "~/features/dashboard/services/dashboardService";
import { mockDashboardData } from "~/constants/mock/dashboard.mock";

// Segment color mapping
const segmentColors: Record<string, string> = {
  Retail: "#6366f1",
  HNW: "#8b5cf6",
  UHNW: "#ec4899",
  Institutional: "#f59e0b",
};

export const useDashboardStore = defineStore("dashboard", () => {
  // ── State (ref) ────────────────────────────────────────
  const kpi = ref<DashboardKPI | null>(null);
  const segments = ref<Segment[]>([]);
  const aumHistory = ref<AUMDataPoint[]>([]);
  const upcomingTasks = ref<Task[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const lastFetchedAt = ref<Date | null>(null);

  // ── Getters (computed) ─────────────────────────────────
  const isStale = computed(() => {
    if (!lastFetchedAt.value) return true;
    const fiveMinutes = 5 * 60 * 1000;
    return Date.now() - lastFetchedAt.value.getTime() > fiveMinutes;
  });

  // ✅ Performance-optimized computed getters
  const totalClients = computed(() => kpi.value?.totalClients ?? 0);
  const activeClients = computed(() => kpi.value?.activeClients ?? 0);
  const aumGrowth = computed(() => kpi.value?.aumGrowthPercent ?? 0);

  // ✅ Optimized date comparison
  const overdueTasks = computed(() => {
    const nowTs = Date.now();
    return upcomingTasks.value.filter(
      (task) =>
        task.dueDate &&
        new Date(task.dueDate).getTime() < nowTs &&
        task.status !== "Done",
    );
  });

  // ✅ Optimized week calculation
  const upcomingTasksThisWeek = computed(() => {
    const now = new Date();
    const weekFromNow = new Date();
    weekFromNow.setDate(now.getDate() + 7);
    const weekFromNowTs = weekFromNow.getTime();
    const nowTs = now.getTime();

    return upcomingTasks.value.filter((task) => {
      if (!task.dueDate) return false;
      const dueDateTs = new Date(task.dueDate).getTime();
      return (
        dueDateTs >= nowTs &&
        dueDateTs <= weekFromNowTs &&
        task.status !== "Done"
      );
    });
  });

  // ── Actions (functions) ────────────────────────────────
  const reset = () => {
    kpi.value = null;
    segments.value = [];
    aumHistory.value = [];
    upcomingTasks.value = [];
    loading.value = false;
    error.value = null;
    lastFetchedAt.value = null;
  };

  const fetchAll = async (force = false) => {
    if (!force && !isStale.value) return;
    loading.value = true;
    error.value = null;
    try {
      const [kpiRes, segRes, aumRes, taskRes] = await Promise.allSettled([
        getDashboardKPI(),
        getSegmentDistribution(),
        getAUMHistory(12),
        getUpcomingTasks(8),
      ]);
      if (kpiRes.status === "fulfilled") kpi.value = kpiRes.value.data;
      if (segRes.status === "fulfilled") {
        // Transform SegmentDistribution to Segment format
        segments.value = segRes.value.data.map((item) => ({
          name: item.segment,
          value: item.percent,
          color: segmentColors[item.segment] || "#6366f1",
        }));
      }
      if (aumRes.status === "fulfilled") aumHistory.value = aumRes.value.data;
      if (taskRes.status === "fulfilled")
        upcomingTasks.value = taskRes.value.data;
      lastFetchedAt.value = new Date();
    } catch (err: any) {
      error.value = err?.message ?? "Dashboard load failed";
    } finally {
      loading.value = false;
    }
  };

  const refreshKPI = async () => {
    try {
      const result = await getDashboardKPI();
      kpi.value = result.data;
      lastFetchedAt.value = new Date();
    } catch (err: any) {
      error.value = err?.message ?? "KPI update failed";
    }
  };

  const markTaskComplete = (taskId: string) => {
    const task = upcomingTasks.value.find((t) => t.id === taskId);
    if (task) {
      task.status = "Done";
    }
  };

  // ── Mock Data ───────────────────────────────────────────
  const loadMockData = () => {
    kpi.value = mockDashboardData.kpi;
    segments.value = mockDashboardData.segments;
    aumHistory.value = mockDashboardData.aumHistory;
    upcomingTasks.value = mockDashboardData.upcomingTasks;
    lastFetchedAt.value = new Date();
  };

  // ── Return Store API ─────────────────────────────────────
  return {
    // State (remove readonly to allow Pinia to manage)
    kpi,
    segments,
    aumHistory,
    upcomingTasks,
    loading,
    error,
    lastFetchedAt,

    // Getters
    isStale,
    totalClients,
    activeClients,
    aumGrowth,
    overdueTasks,
    upcomingTasksThisWeek,

    // Actions
    fetchAll,
    refreshKPI,
    markTaskComplete,
    loadMockData,
    reset,
  };
});
