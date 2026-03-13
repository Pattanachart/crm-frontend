import { mockDashboardData } from "../../../constants/mock/dashboard.mock";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const limit = parseInt(String(query.limit || 5));
  
  await new Promise((resolve) => setTimeout(resolve, 100));
  
  return mockDashboardData.upcomingTasks.slice(0, limit);
});
