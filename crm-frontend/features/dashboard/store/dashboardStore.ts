import { defineStore } from "pinia";
import type { Segment, KPIData } from "../types";
import type {
  AUMDataPoint,
  Task,
} from "@/features/clients/types";
import type { PortfolioActivity } from "../types";

import { dashboardRepository } from "../api/dashboardRepository";
import { mockDashboardData } from "~/constants/mock/dashboard.mock";

// Initialize repository in Vue context
const getDashboardRepo = () => dashboardRepository();

// Segment color mapping
const segmentColors: Record<string, string> = {
  Retail: "#6366f1",
  HNW: "#8b5cf6",
  UHNW: "#ec4899",
  Institutional: "#f59e0b",
};

export const useDashboardStore = defineStore("dashboard", () => {
  // ── State ────────────────────────────────────────
  const kpi = ref<KPIData | null>(null);
  const segments = ref<Segment[]>([]);
  const aumHistory = ref<AUMDataPoint[]>([]);
  const upcomingTasks = ref<Task[]>([]);
  const recentActivities = ref<PortfolioActivity[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const lastFetchedAt = ref<Date | null>(null);

  // AbortController for centralized dashboard fetching
  let fetchController: AbortController | null = null;

  // ── Getters ──────────────────────────────────────
  const isStale = computed(() => {
    if (!lastFetchedAt.value) return true;
    const fiveMinutes = 5 * 60 * 1000;
    return Date.now() - lastFetchedAt.value.getTime() > fiveMinutes;
  });

  const totalClients = computed(() => kpi.value?.totalClients ?? 0);
  const activeClients = computed(() => kpi.value?.activeClients ?? 0);
  const aumGrowth = computed(() => kpi.value?.aumGrowthPercent ?? 0);

  const overdueTasks = computed(() => {
    const nowTs = Date.now();
    return upcomingTasks.value.filter(
      (task) =>
        task.dueDate &&
        new Date(task.dueDate).getTime() < nowTs &&
        task.status !== "Done",
    );
  });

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

  // ── Actions ──────────────────────────────────────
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

    // Cancel existing request
    fetchController?.abort();
    fetchController = new AbortController();

    loading.value = true;
    error.value = null;
    try {
      const config = { signal: fetchController.signal };
      
      const results = await Promise.allSettled([
        getDashboardRepo().getDashboardKPI(config),
        getDashboardRepo().getSegmentDistribution(config),
        getDashboardRepo().getAUMHistory(12, config),
        getDashboardRepo().getUpcomingTasks(8, config),
        getDashboardRepo().getRecentActivities(config),
      ]);

      const [kpiRes, segRes, aumRes, taskRes, actRes] = results;

      if (kpiRes.status === "fulfilled") kpi.value = kpiRes.value;
      if (segRes.status === "fulfilled") {
        segments.value = segRes.value;
      }
      if (aumRes.status === "fulfilled") aumHistory.value = aumRes.value;
      if (taskRes.status === "fulfilled") upcomingTasks.value = taskRes.value;
      if (actRes.status === "fulfilled") recentActivities.value = actRes.value;
      
      lastFetchedAt.value = new Date();
    } catch (err: any) {
      if (err.name === 'AbortError' || err.message === 'canceled') return;
      error.value = err?.message ?? "Dashboard load failed";
    } finally {
      if (fetchController?.signal.aborted === false) {
        loading.value = false;
      }
    }
  };

  const refreshKPI = async () => {
    try {
      kpi.value = await getDashboardRepo().getDashboardKPI();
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

  const loadMockData = () => {
    kpi.value = mockDashboardData.kpi;
    segments.value = mockDashboardData.segments;
    aumHistory.value = mockDashboardData.aumHistory;
    upcomingTasks.value = mockDashboardData.upcomingTasks;
    recentActivities.value = mockDashboardData.recentActivities;
    lastFetchedAt.value = new Date();
  };

  return {
    kpi,
    segments,
    aumHistory,
    upcomingTasks,
    recentActivities,
    loading,
    error,
    lastFetchedAt,
    isStale,
    totalClients,
    activeClients,
    aumGrowth,
    overdueTasks,
    upcomingTasksThisWeek,
    fetchAll,
    refreshKPI,
    markTaskComplete,
    loadMockData,
    reset,
  };
});
