import { mockDashboardData } from "../../../constants/mock/dashboard.mock";

export default defineEventHandler(async () => {
  await new Promise((resolve) => setTimeout(resolve, 150));
  return mockDashboardData.segments;
});
