import { defineEventHandler, getQuery } from 'h3'

const mockTasks = [
  {
    id: 't-1',
    clientId: 'c-1',
    clientName: 'สมชาย อยู่ดีมีสุข',
    title: 'Review ESG Portfolio',
    description: 'Quarterly review of ESG fund performance and risk alignment.',
    priority: 'High',
    status: 'Todo',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString(), // 2 days from now
    createdAt: new Date().toISOString(),
    assignedTo: 'RM Team A'
  },
  {
    id: 't-2',
    clientId: 'c-2',
    clientName: 'วิภาวี สุขใจ',
    title: 'KYC Update Required',
    description: 'Client document will expire next week. Need to contact for update.',
    priority: 'Urgent',
    status: 'InProgress',
    dueDate: new Date(Date.now() + 86400000 * 1).toISOString(), // 1 day from now
    createdAt: new Date().toISOString(),
    assignedTo: 'RM Team A'
  },
  {
    id: 't-3',
    clientId: 'c-3',
    clientName: 'เกรียงศักดิ์ รัตนเดชา',
    title: 'Wealth Plan Discussion',
    description: 'Annual wealth planning session for the next fiscal year.',
    priority: 'Medium',
    status: 'Todo',
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString(),
    createdAt: new Date().toISOString(),
    assignedTo: 'RM Team B'
  },
  {
    id: 't-4',
    clientId: 'c-4',
    clientName: 'นารี มีทรัพย์',
    title: 'Onboarding Call',
    description: 'Initial onboarding call for new HNW individual.',
    priority: 'High',
    status: 'Done',
    dueDate: new Date(Date.now() - 86400000 * 1).toISOString(),
    createdAt: new Date().toISOString(),
    assignedTo: 'RM Team A'
  }
]

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { status, priority, search } = query

  let filteredTasks = [...mockTasks]

  if (status) {
    filteredTasks = filteredTasks.filter(t => t.status === status)
  }

  if (priority) {
    filteredTasks = filteredTasks.filter(t => t.priority === priority)
  }

  if (search) {
    const s = String(search).toLowerCase()
    filteredTasks = filteredTasks.filter(t => 
      t.title.toLowerCase().includes(s) || 
      t.clientName?.toLowerCase().includes(s)
    )
  }

  return {
    items: filteredTasks,
    total: filteredTasks.length
  }
})
