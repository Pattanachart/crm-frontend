export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');
  
  // Artificial Latency
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  const segs = ['Retail', 'HNW', 'UHNW', 'Institutional'];
  const index = parseInt(id?.replace('c', '') || '1') - 1;

  return {
    data: {
      id: id || 'c1',
      clientCode: `C-${String(1000000 + index + 1).slice(1)}`,
      fullName: `Client ${index + 1}`,
      email: `client${index + 1}@example.com`,
      phone: `08${String(10000000 + index).slice(1)}`,
      riskProfile: 'Moderate',
      segment: segs[index % 4],
      aum: (index % 1000) * 100000,
      status: 'Active',
      portfolioCount: 3,
      createdAt: new Date(2020, 0, 1).toISOString(),
      lastContactDate: new Date(2024, 0, 1).toISOString(),
      address: "123 Mock Street, Bangkok, Thailand",
      occupation: "Business Owner",
      dateOfBirth: "1985-06-15"
    }
  };
});
