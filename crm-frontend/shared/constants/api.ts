export const apiConfig = {
  // Base URLs
  development: {
    baseURL: 'http://localhost:8080/api',
    timeout: 10000
  },
  production: {
    baseURL: 'https://api.crm-company.com',
    timeout: 15000
  },
  staging: {
    baseURL: 'https://staging-api.crm-company.com',
    timeout: 12000
  }
} as const

export const apiEndpoints = {
  // Auth endpoints
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    verify: '/auth/verify',
    refresh: '/auth/refresh',
    me: '/auth/me'
  },
  
  // Client endpoints
  clients: {
    list: '/clients',
    create: '/clients',
    update: (id: string) => `/clients/${id}`,
    delete: (id: string) => `/clients/${id}`,
    detail: (id: string) => `/clients/${id}`,
    search: '/clients/search',
    export: '/clients/export'
  },
  
  // Portfolio endpoints
  portfolios: {
    list: '/portfolios',
    create: '/portfolios',
    update: (id: string) => `/portfolios/${id}`,
    delete: (id: string) => `/portfolios/${id}`,
    detail: (id: string) => `/portfolios/${id}`,
    performance: (id: string) => `/portfolios/${id}/performance`,
    transactions: (id: string) => `/portfolios/${id}/transactions`
  },
  
  // Task endpoints
  tasks: {
    list: '/tasks',
    create: '/tasks',
    update: (id: string) => `/tasks/${id}`,
    delete: (id: string) => `/tasks/${id}`,
    assign: (id: string) => `/tasks/${id}/assign`,
    complete: (id: string) => `/tasks/${id}/complete`
  },
  
  // Analytics endpoints
  analytics: {
    kpi: '/analytics/kpi',
    aum: '/analytics/aum',
    segments: '/analytics/segments',
    performance: '/analytics/performance',
    reports: '/analytics/reports'
  }
} as const

export const getApiConfig = () => {
  const env = process.env.NODE_ENV || 'development'
  return apiConfig[env as keyof typeof apiConfig]
}
