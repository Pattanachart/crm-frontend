// ============================================================
// shared/mocks/portfolios.mock.ts — Portfolio mock data
// ============================================================
// Used by client profile pages and portfolio components
// Centralized portfolio mock data for consistency across the app
// ============================================================

import type { PortfolioSummary } from "../../features/clients/types"

export const MOCK_PORTFOLIOS: PortfolioSummary[] = [
    {
        id: 'p1',
        name: 'Core Growth',
        fundCode: 'LTF-001',
        fundName: 'LTF Growth Fund',
        units: 12500.5,
        nav: 88.50,
        marketValue: 1_106_250,
        costValue: 1_000_000,
        gainLoss: 106_250,
        gainLossPercent: 10.625,
        assetClass: 'Equity',
        lastUpdated: '2025-03-09'
    },
    {
        id: 'p2',
        name: 'Stability',
        fundCode: 'BOND-02',
        fundName: 'Thai Bond Fund',
        units: 80000,
        nav: 11.25,
        marketValue: 900_000,
        costValue: 850_000,
        gainLoss: 50_000,
        gainLossPercent: 5.88,
        assetClass: 'Fixed Income',
        lastUpdated: '2025-03-09'
    },
    {
        id: 'p3',
        name: 'Global',
        fundCode: 'GLOB-03',
        fundName: 'Global Tech Fund',
        units: 2000,
        nav: 221.50,
        marketValue: 443_000,
        costValue: 480_000,
        gainLoss: -37_000,
        gainLossPercent: -7.71,
        assetClass: 'Global Equity',
        lastUpdated: '2025-03-09'
    },
    {
        id: 'p4',
        name: 'ESG Focus',
        fundCode: 'ESG-04',
        fundName: 'Sustainable ESG Fund',
        units: 5000,
        nav: 156.25,
        marketValue: 781_250,
        costValue: 750_000,
        gainLoss: 31_250,
        gainLossPercent: 4.17,
        assetClass: 'ESG',
        lastUpdated: '2025-03-08'
    },
    {
        id: 'p5',
        name: 'Money Market',
        fundCode: 'MM-05',
        fundName: 'Liquidity Fund',
        units: 100000,
        nav: 1.00,
        marketValue: 100_000,
        costValue: 100_000,
        gainLoss: 0,
        gainLossPercent: 0,
        assetClass: 'Money Market',
        lastUpdated: '2025-03-10'
    }
]

// Helper function to get portfolios for a specific client
export function getClientPortfolios(clientId: string): PortfolioSummary[] {
    // In real app, this would filter by clientId
    // For now, return all mock portfolios
    return MOCK_PORTFOLIOS
}
