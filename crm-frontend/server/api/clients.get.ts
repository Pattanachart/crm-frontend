export default defineEventHandler(async (event) => {
  const query = getQuery(event) || {};
  
  const page = parseInt(String(query.page || 1));
  const limit = parseInt(String(query.limit || 20));
  const search = String(query.search || '');
  
  const TOTAL_IN_DB = 1000000;
  const startIndex = (page - 1) * limit;

  // O(1) Generator
  const generateClient = (index: number) => {
    const id = `c${index + 1}`;
    const segs = ['Retail', 'HNW', 'UHNW', 'Institutional'];
    return {
      id,
      clientCode: `C-${String(1000000 + index + 1).slice(1)}`,
      fullName: `Client ${index + 1}${search ? ` (${search})` : ''}`,
      email: `client${index + 1}@example.com`,
      phone: `08${String(10000000 + index).slice(1)}`,
      riskProfile: 'Moderate',
      segment: segs[index % 4],
      aum: (index % 1000) * 100000,
      status: 'Active',
      portfolioCount: 1,
      createdAt: new Date(2020, 0, 1).toISOString(),
      lastContactDate: new Date(2024, 0, 1).toISOString()
    };
  };

  const data = Array.from({ length: Math.min(limit, TOTAL_IN_DB - startIndex) }, (_, i) => 
    generateClient(startIndex + i)
  );

  const totalPages = Math.ceil(TOTAL_IN_DB / limit);

  // Artificial Latency
  await new Promise(resolve => setTimeout(resolve, 100));

  return {
    data,
    pagination: {
      page,
      limit,
      total: TOTAL_IN_DB,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  };
});
