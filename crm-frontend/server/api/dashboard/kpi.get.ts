import { mockDashboardData } from "../../../constants/mock/dashboard.mock";

export default defineEventHandler(async () => {
  // Artificial Latency
  await new Promise((resolve) => setTimeout(resolve, 200));
  return mockDashboardData.kpi;
});
