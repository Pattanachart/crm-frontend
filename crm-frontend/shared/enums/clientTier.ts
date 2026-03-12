export enum ClientTier {
  BRONZE = 'bronze',
  SILVER = 'silver',
  GOLD = 'gold',
  PLATINUM = 'platinum'
}

export const CLIENT_TIER_CONFIG = {
  [ClientTier.BRONZE]: {
    label: 'Bronze',
    color: '#92400e',
    bgColor: '#92400e20',
    minAUM: 0,
    maxAUM: 1000000,
    benefits: ['Basic portfolio management', 'Quarterly reports']
  },
  [ClientTier.SILVER]: {
    label: 'Silver',
    color: '#6b7280',
    bgColor: '#6b728020',
    minAUM: 1000000,
    maxAUM: 5000000,
    benefits: ['Priority support', 'Monthly reports', 'Tax optimization']
  },
  [ClientTier.GOLD]: {
    label: 'Gold',
    color: '#eab308',
    bgColor: '#eab30820',
    minAUM: 5000000,
    maxAUM: 20000000,
    benefits: ['Dedicated advisor', 'Real-time insights', 'Custom strategies']
  },
  [ClientTier.PLATINUM]: {
    label: 'Platinum',
    color: '#8b5cf6',
    bgColor: '#8b5cf620',
    minAUM: 20000000,
    maxAUM: Infinity,
    benefits: ['White-glove service', 'Exclusive opportunities', 'Family office services']
  }
} as const

export type ClientTierConfig = typeof CLIENT_TIER_CONFIG[ClientTier]
