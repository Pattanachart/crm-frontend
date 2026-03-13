// ============================================================
// shared/mocks/index.ts — Centralized mock data exports
// ============================================================
// Single entry point for all mock data
// Makes importing mock data easier and more organized
// ============================================================

export * from './clients.mock'
export * from './portfolios.mock'
export * from './communications.mock'
export * from './tasks.mock'

// Convenience exports for common mock combinations
export { MOCK_CLIENTS } from './clients.mock'
export { MOCK_PORTFOLIOS } from './portfolios.mock'
export { MOCK_COMMUNICATIONS } from './communications.mock'
export { MOCK_TASKS } from './tasks.mock'

// Helper functions
export { getClientPortfolios } from './portfolios.mock'
export { getClientCommunications } from './communications.mock'
export { getClientTasks, getOverdueTasks, getTasksByPriority, getTasksByStatus } from './tasks.mock'
