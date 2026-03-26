// ============================================================
// shared/mocks/communications.mock.ts — Communication mock data
// ============================================================
// Used by client profile pages and communication components
// Centralized communication mock data for consistency across the app
// ============================================================

import type { CommunicationLog } from "../../features/clients/types"

export const MOCK_COMMUNICATIONS: CommunicationLog[] = [
    {
        id: 'cm1',
        clientId: 'client-001',
        type: 'Phone',
        subject: 'Annual review call',
        body: 'Client confirmed they want to switch to moderate allocation. Discussed Q1 performance.',
        direction: 'Outbound',
        createdAt: '2025-03-05T10:30:00Z',
        createdBy: 'RM Team A'
    },
    {
        id: 'cm2',
        clientId: 'client-001',
        type: 'Email',
        subject: 'Fund Recommendation Report',
        body: 'Sent monthly fund update and ESG fund recommendation brochure.',
        direction: 'Outbound',
        createdAt: '2025-02-20T09:00:00Z',
        createdBy: 'RM Team A'
    },
    {
        id: 'cm3',
        clientId: 'client-001',
        type: 'Meeting',
        subject: 'Year-end Portfolio Review',
        direction: 'Inbound',
        createdAt: '2025-01-15T14:00:00Z',
        createdBy: 'RM Team A'
    },
    {
        id: 'cm4',
        clientId: 'client-001',
        type: 'Line',
        subject: 'Quick check-in on NAV drop',
        body: 'Client asked about the recent Global Tech Fund NAV drop. Explained market conditions.',
        direction: 'Inbound',
        createdAt: '2024-12-10T16:45:00Z',
        createdBy: 'RM Team A'
    },
    {
        id: 'cm5',
        clientId: 'client-001',
        type: 'Email',
        subject: 'Quarterly Performance Report',
        body: 'Attached Q4 2024 performance summary and outlook for Q1 2025.',
        direction: 'Outbound',
        createdAt: '2024-12-31T16:00:00Z',
        createdBy: 'RM Team A'
    },
    {
        id: 'cm6',
        clientId: 'client-001',
        type: 'Meeting',
        subject: 'Risk Assessment Review',
        direction: 'Inbound',
        createdAt: '2024-11-20T10:00:00Z',
        createdBy: 'RM Team A'
    },
    {
        id: 'cm7',
        clientId: 'client-001',
        type: 'Phone',
        subject: 'Market Volatility Update',
        body: 'Called to discuss recent market volatility and portfolio positioning.',
        direction: 'Outbound',
        createdAt: '2024-10-15T11:30:00Z',
        createdBy: 'RM Team A'
    },
    {
        id: 'cm8',
        clientId: 'client-001',
        type: 'Email',
        subject: 'New Fund Launch',
        body: 'Information about new ESG-focused fund launching next month.',
        direction: 'Outbound',
        createdAt: '2024-09-01T09:15:00Z',
        createdBy: 'RM Team A'
    }
]

// Helper function to get communications for a specific client
export function getClientCommunications(clientId: string): CommunicationLog[] {
    // In real app, this would filter by clientId
    // For now, return mock communications with proper clientId assignment
    return MOCK_COMMUNICATIONS.map(comm => ({
        ...comm,
        clientId
    }))
}
