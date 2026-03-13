import { mockDashboardData } from "../../../constants/mock/dashboard.mock";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const months = parseInt(String(query.months || 12));
  
  await new Promise((resolve) => setTimeout(resolve, 200));
  
  // Return last N months
  return mockDashboardData.aumHistory.slice(-months);
});
