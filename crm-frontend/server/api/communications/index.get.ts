import { defineEventHandler, getQuery } from 'h3'

const mockLogs = [
  {
    id: 'comm-1',
    clientId: 'c-1',
    clientName: 'สมชาย อยู่ดีมีสุข',
    type: 'Phone',
    subject: 'Follow up on ESG Portfolio',
    body: 'Discussed the quarterly performance and risk alignment. Client expressed interest in increasing exposure.',
    direction: 'Outbound',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    createdBy: 'RM Team A'
  },
  {
    id: 'comm-2',
    clientId: 'c-2',
    clientName: 'วิภาวี สุขใจ',
    type: 'Email',
    subject: 'KYC Document Request',
    body: 'Requested updated identification documents for compliance review.',
    direction: 'Outbound',
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    createdBy: 'System'
  },
  {
    id: 'comm-3',
    clientId: 'c-1',
    clientName: 'สมชาย อยู่ดีมีสุข',
    type: 'Meeting',
    subject: 'Annual Review 2024',
    body: 'Face-to-face meeting at the headquarters to review the yearly investment strategy.',
    direction: 'Inbound',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    createdBy: 'RM Team A'
  },
  {
    id: 'comm-4',
    clientId: 'c-4',
    clientName: 'นารี มีทรัพย์',
    type: 'Line',
    subject: 'Quick question about tax',
    body: 'Client messaged via Line asking about the tax implications of the recent dividend.',
    direction: 'Inbound',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    createdBy: 'RM Team B'
  }
]

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { type, search, clientId } = query

  let filtered = [...mockLogs]

  if (clientId) {
    filtered = filtered.filter(l => l.clientId === clientId)
  }

  if (type) {
    filtered = filtered.filter(l => l.type === type)
  }

  if (search) {
    const s = String(search).toLowerCase()
    filtered = filtered.filter(l => 
      l.subject.toLowerCase().includes(s) || 
      l.clientName?.toLowerCase().includes(s)
    )
  }

  return {
    items: filtered,
    total: filtered.length
  }
})
