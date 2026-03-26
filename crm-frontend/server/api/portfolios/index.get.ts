import { defineEventHandler, getQuery } from 'h3'

const mockPortfolios = [
  {
    id: 'p-1',
    clientId: 'c-1',
    clientName: 'สมชาย อยู่ดีมีสุข',
    name: 'Retirement Growth',
    fundCode: 'SCBRMS',
    fundName: 'SCB SET50 RMF',
    units: 12500.50,
    nav: 15.242,
    marketValue: 190532.62,
    costValue: 150000.00,
    gainLoss: 40532.62,
    gainLossPercent: 27.02,
    assetClass: 'Equity',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'p-2',
    clientId: 'c-1',
    clientName: 'สมชาย อยู่ดีมีสุข',
    name: 'Emergency Fund',
    fundCode: 'K-MONEY',
    fundName: 'K Money Market Fund',
    units: 50000.00,
    nav: 1.052,
    marketValue: 52600.00,
    costValue: 52000.00,
    gainLoss: 600.00,
    gainLossPercent: 1.15,
    assetClass: 'Money Market',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'p-3',
    clientId: 'c-2',
    clientName: 'วิภาวี สุขใจ',
    name: 'Wealth Core',
    fundCode: 'B-GLOBAL',
    fundName: 'Bualuang Global Equity',
    units: 8500.25,
    nav: 22.450,
    marketValue: 190830.61,
    costValue: 175000.00,
    gainLoss: 15830.61,
    gainLossPercent: 9.05,
    assetClass: 'Equity',
    lastUpdated: new Date().toISOString()
  }
]

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { clientId, search, assetClass } = query

  let filtered = [...mockPortfolios]

  if (clientId) {
    filtered = filtered.filter(p => p.clientId === clientId)
  }

  if (assetClass) {
    filtered = filtered.filter(p => p.assetClass === assetClass)
  }

  if (search) {
    const s = String(search).toLowerCase()
    filtered = filtered.filter(p => 
      p.fundName.toLowerCase().includes(s) || 
      p.fundCode.toLowerCase().includes(s)
    )
  }

  return {
    items: filtered,
    total: filtered.length
  }
})
