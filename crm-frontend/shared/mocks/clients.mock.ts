import type { ClientListItem, ClientSegment, ClientStatus, RiskProfileLevel } from "../../features/clients/types"

// ============================================================
// shared/mocks/clients.mock.ts — Centralized client mock data
// ============================================================
// Used by clientStore and useClients composable when USE_MOCK_API = true
// Easy to replace with real API data later.
// ============================================================

export const MOCK_CLIENTS: ClientListItem[] = Array.from({ length: 10000 }, (_, i) => {
  const segs = ['Retail', 'HNW', 'UHNW', 'Institutional'] as const
  const stats = ['Active', 'Active', 'Active', 'Inactive', 'Prospect'] as const
  const risks = ['Conservative', 'Moderate', 'Growth', 'Aggressive'] as const
  const seg = segs[i % segs.length]
  const stat = stats[i % stats.length]
  const risk = risks[i % risks.length]

  // Use fixed reference date to ensure Server and Client match perfectly during hydration
  const baseDate = new Date('2025-03-10T00:00:00Z').getTime()

  return {
    id: `c${i + 1}`,
    clientCode: `C-${String(100001 + i).slice(1)}`,
    fullName: CLIENT_NAMES[i % CLIENT_NAMES.length]!,
    email: `client${i + 1}@example.com`,
    phone: `08${String(10000000 + i).slice(1)}`,
    segment: seg as ClientSegment,
    status: stat as ClientStatus,
    riskProfile: risk as RiskProfileLevel,
    aum: seg === 'Institutional' ? 80_000_000 + i * 5_000_000
      : seg === 'UHNW' ? 6_000_000 + i * 500_000
        : seg === 'HNW' ? 600_000 + i * 50_000
          : 50_000 + i * 5_000,
    portfolioCount: 1 + (i % 5),
    relationshipManagerName: RM_NAMES[i % RM_NAMES.length]!,
    lastContactDate: new Date(baseDate - (i * 3600000 * 24)).toISOString(),
    createdAt: new Date(baseDate - (i * 3600000 * 24 * 30)).toISOString(),
  }
})

// Mock client names and RM names for data variety
const CLIENT_NAMES: string[] = [
  'สมชาย อยู่ดีมีสุข', 'นภา เจริญสุข', 'วิทยา ทองดี', 'อรุณี สดใส',
  'พิทยา มณีรัตน์', 'ศิริพร รักไทย', 'ธนา ศักดิ์ดี', 'มาลี ใจดี',
  'ประสิทธิ์ เลิศกุล', 'วันชัย สุขสบาย'
]

const RM_NAMES: string[] = ['RM Team A', 'RM Team B', 'RM Team C']
