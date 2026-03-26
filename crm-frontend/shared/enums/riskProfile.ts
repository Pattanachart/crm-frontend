export enum RiskProfile {
  CONSERVATIVE = 'conservative',
  MODERATE = 'moderate',
  AGGRESSIVE = 'aggressive'
}

export const RISK_PROFILE_CONFIG = {
  [RiskProfile.CONSERVATIVE]: {
    label: 'Conservative',
    color: '#22c55e',
    bgColor: '#22c55e20',
    description: 'Low risk, stable returns'
  },
  [RiskProfile.MODERATE]: {
    label: 'Moderate',
    color: '#f59e0b',
    bgColor: '#f59e0b20',
    description: 'Balanced risk and returns'
  },
  [RiskProfile.AGGRESSIVE]: {
    label: 'Aggressive',
    color: '#ef4444',
    bgColor: '#ef444420',
    description: 'High risk, high returns potential'
  }
} as const

export type RiskProfileConfig = typeof RISK_PROFILE_CONFIG[RiskProfile]
