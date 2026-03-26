import type { KPIData, Segment, PortfolioActivity } from "../types";
import type { AUMDataPoint } from "@/features/clients/types";
import type { AxiosRequestConfig } from "axios";

export const useDashboardRepository = () => {
  const { $api } = useNuxtApp();

  const getDashboardKPI = async (config?: AxiosRequestConfig): Promise<KPIData> => {
    return $api.get<KPIData>("/dashboard/kpi", config);
  };

  const getSegmentDistribution = async (config?: AxiosRequestConfig): Promise<Segment[]> => {
    return $api.get<Segment[]>("/dashboard/segments", config);
  };

  const getAUMHistory = async (months = 12, config?: AxiosRequestConfig): Promise<AUMDataPoint[]> => {
    return $api.get<AUMDataPoint[]>("/dashboard/aum-history", { 
      params: { months },
      ...config 
    });
  };

  const getUpcomingTasks = async (limit = 10, config?: AxiosRequestConfig): Promise<any[]> => {
    return $api.get<any[]>("/dashboard/upcoming-tasks", { 
      params: { limit },
      ...config
    });
  };

  const getRecentActivities = async (config?: AxiosRequestConfig): Promise<PortfolioActivity[]> => {
    return $api.get<PortfolioActivity[]>("/dashboard/activities", config);
  };

  return {
    getDashboardKPI,
    getSegmentDistribution,
    getAUMHistory,
    getUpcomingTasks,
    getRecentActivities,
  };
};

// Export alias for backward compatibility
export const dashboardRepository = useDashboardRepository;
