import { mockDashboardData } from "~/constants/mock/dashboard.mock";

export default defineEventHandler(async () => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 350));
  return mockDashboardData.recentActivities;
});
