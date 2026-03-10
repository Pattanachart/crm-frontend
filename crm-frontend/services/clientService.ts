// ============================================================
// services/clientService.ts — Client API layer
// ============================================================
import api from "./api";
import type { Client, ClientListItem } from "~/types/client";

export interface ClientListParams {
  page?: number;
  limit?: number;
  search?: string;
  segment?: string;
  status?: string;
  riskProfile?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ── List / Search ─────────────────────────────────────────────
export const getClients = (params?: ClientListParams) =>
  api.get<PaginatedResponse<ClientListItem>>("/clients", { params });

// ── Single Client ─────────────────────────────────────────────
export const getClientById = (id: string) => api.get<Client>(`/clients/${id}`);

// ── Create Client ─────────────────────────────────────────────
export const createClient = (payload: Partial<Client>) =>
  api.post<Client>("/clients", payload);

// ── Update Client ─────────────────────────────────────────────
export const updateClient = (id: string, payload: Partial<Client>) =>
  api.put<Client>(`/clients/${id}`, payload);

// ── Delete Client ─────────────────────────────────────────────
export const deleteClient = (id: string) => api.delete(`/clients/${id}`);

// ── Client Portfolios ────────────────────────────────────────
export const getClientPortfolios = (clientId: string) =>
  api.get(`/clients/${clientId}/portfolios`);

// ── Client Communication History ─────────────────────────────
export const getClientCommunications = (
  clientId: string,
  params?: { page?: number; limit?: number },
) => api.get(`/clients/${clientId}/communications`, { params });

// ── Client Tasks ──────────────────────────────────────────────
export const getClientTasks = (clientId: string) =>
  api.get(`/clients/${clientId}/tasks`);
