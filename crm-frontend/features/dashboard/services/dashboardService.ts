// ============================================================
// services/dashboardService.ts — Dashboard API layer
// ============================================================
import api from "@/shared/utils/api";
import type {
  DashboardKPI,
  SegmentDistribution,
  AUMDataPoint,
} from "~/features/clients/types";

export const getDashboardKPI = () => api.get<DashboardKPI>("/dashboard/kpi");

export const getSegmentDistribution = () =>
  api.get<SegmentDistribution[]>("/dashboard/segments");

export const getAUMHistory = (months = 12) =>
  api.get<AUMDataPoint[]>("/dashboard/aum-history", { params: { months } });

export const getUpcomingTasks = (limit = 10) =>
  api.get("/dashboard/upcoming-tasks", { params: { limit } });
