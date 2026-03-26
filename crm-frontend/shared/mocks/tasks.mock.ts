// ============================================================
// shared/mocks/tasks.mock.ts — Task mock data
// ============================================================
// Used by client profile pages and task components
// Centralized task mock data for consistency across the app
// ============================================================

import type { Task } from "../../features/clients/types"

export const MOCK_TASKS: Task[] = [
    {
        id: 't1',
        clientId: 'client-001',
        clientName: 'สมชาย อยู่ดีมีสุข',
        title: 'Annual KYC Renewal',
        description: 'Renew KYC documents and update risk assessment before 30 March 2025.',
        priority: 'High',
        status: 'InProgress',
        dueDate: '2025-03-30',
        createdAt: '2025-03-01',
        assignedTo: 'RM Team A'
    },
    {
        id: 't2',
        clientId: 'client-001',
        clientName: 'สมชาย อยู่ดีมีสุข',
        title: 'Portfolio Rebalancing Review',
        description: 'Review current allocation vs target. Propose rebalancing to reduce equity by 10%.',
        priority: 'Medium',
        status: 'Todo',
        dueDate: '2025-04-05',
        createdAt: '2025-03-05',
        assignedTo: 'RM Team A'
    },
    {
        id: 't3',
        clientId: 'client-001',
        clientName: 'สมชาย อยู่ดีมีสุข',
        title: 'Send ESG Fund Proposal',
        priority: 'Low',
        status: 'Todo',
        dueDate: '2025-04-15',
        createdAt: '2025-03-06',
        assignedTo: 'RM Team A'
    },
    {
        id: 't4',
        clientId: 'client-001',
        clientName: 'สมชาย อยู่ดีมีสุข',
        title: 'Schedule Q2 Review Meeting',
        priority: 'Medium',
        status: 'Todo',
        dueDate: '2025-04-20',
        createdAt: '2025-03-08',
        assignedTo: 'RM Team A'
    },
    {
        id: 't5',
        clientId: 'client-001',
        clientName: 'สมชาย อยู่ดีมีสุข',
        title: 'Q4 2024 Performance Report',
        priority: 'Medium',
        status: 'Done',
        dueDate: '2025-01-20',
        createdAt: '2025-01-05',
        assignedTo: 'RM Team A'
    },
    {
        id: 't6',
        clientId: 'client-001',
        clientName: 'สมชาย อยู่ดีมีสุข',
        title: 'Update Contact Information',
        description: 'Verify and update client phone number and email address.',
        priority: 'Low',
        status: 'Todo',
        dueDate: '2025-05-01',
        createdAt: '2025-03-10',
        assignedTo: 'RM Team A'
    },
    {
        id: 't7',
        clientId: 'client-001',
        clientName: 'สมชาย อยู่ดีมีสุข',
        title: 'Risk Profile Validation',
        description: 'Validate current risk profile matches investment objectives.',
        priority: 'High',
        status: 'Todo',
        dueDate: '2025-03-25',
        createdAt: '2025-02-28',
        assignedTo: 'RM Team A'
    },
    {
        id: 't8',
        clientId: 'client-001',
        clientName: 'สมชาย อยู่ดีมีสุข',
        title: 'Tax Planning Consultation',
        description: 'Schedule tax planning session for year-end optimization.',
        priority: 'Medium',
        status: 'Cancelled',
        dueDate: '2024-12-15',
        createdAt: '2024-11-20',
        assignedTo: 'RM Team A'
    }
]

// Helper function to get tasks for a specific client
export function getClientTasks(clientId: string, clientName?: string): Task[] {
    // In real app, this would filter by clientId
    // For now, return mock tasks with proper clientId and clientName assignment
    return MOCK_TASKS.map(task => ({
        ...task,
        clientId,
        clientName: clientName || task.clientName
    }))
}

// Helper function to get overdue tasks
export function getOverdueTasks(tasks: Task[]): Task[] {
    const now = new Date()
    return tasks.filter(task => 
        task.dueDate && 
        new Date(task.dueDate) < now && 
        task.status !== 'Done' && 
        task.status !== 'Cancelled'
    )
}

// Helper function to get tasks by priority
export function getTasksByPriority(tasks: Task[], priority: Task['priority']): Task[] {
    return tasks.filter(task => task.priority === priority)
}

// Helper function to get tasks by status
export function getTasksByStatus(tasks: Task[], status: Task['status']): Task[] {
    return tasks.filter(task => task.status === status)
}
