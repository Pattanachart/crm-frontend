import { z } from 'zod'

export const riskProfileEnum = z.enum(['conservative', 'moderate', 'aggressive'])
export const clientTierEnum = z.enum(['bronze', 'silver', 'gold', 'platinum'])
export const investorTypeEnum = z.enum(['individual', 'corporate', 'institution'])

export const clientSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  riskProfile: riskProfileEnum,
  tier: clientTierEnum,
  investorType: investorTypeEnum,
  aum: z.number().min(0, 'AUM must be positive'),
  joinDate: z.string().optional(),
  lastActive: z.string().optional(),
  status: z.enum(['active', 'inactive', 'prospect']).default('prospect')
})

export const clientUpdateSchema = clientSchema.partial()

export type ClientInput = z.infer<typeof clientSchema>
export type ClientUpdate = z.infer<typeof clientUpdateSchema>
