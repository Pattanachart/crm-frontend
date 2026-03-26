// ============================================================
// shared/types/api.ts — Centralized API response types
// ============================================================
// Standardizes API responses across all services for type safety
// and consistent error handling in the CRM frontend.
// ============================================================

// ── Base API Response ───────────────────────────────────────
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success?: boolean;
}

// ── Paginated Response ───────────────────────────────────────
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// ── Error Response ───────────────────────────────────────────
export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: Record<string, any>;
}

// ── Common Request Payloads ───────────────────────────────────
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchParams extends PaginationParams {
  search?: string;
  filters?: Record<string, any>;
}
