// ============================================================
// features/clients/services/clientService.ts — Client API service
// ============================================================
// Service layer that handles all client-related API calls.
// Uses the centralized axios instance with JWT authentication.
// ============================================================

import api from "@/shared/utils/api";
import type { ApiResponse, PaginatedResponse, PaginationParams } from "@/shared/types/api";
import type { Client, ClientListItem, ClientListParams } from "~/features/clients/types";

// ── Service Object ─────────────────────────────────────────────
export const clientService = {
  // ── CRUD Operations ─────────────────────────────────────
  async getClients(params?: ClientListParams): Promise<PaginatedResponse<ClientListItem>> {
    const { data } = await api.get<PaginatedResponse<ClientListItem>>("/clients", { params });
    return data;
  },

  async getClientById(id: string): Promise<ApiResponse<Client>> {
    const { data } = await api.get<ApiResponse<Client>>(`/clients/${id}`);
    return data;
  },

  async createClient(payload: Partial<Client>): Promise<ApiResponse<Client>> {
    const { data } = await api.post<ApiResponse<Client>>("/clients", payload);
    return data;
  },

  async updateClient(id: string, payload: Partial<Client>): Promise<ApiResponse<Client>> {
    const { data } = await api.put<ApiResponse<Client>>(`/clients/${id}`, payload);
    return data;
  },

  async deleteClient(id: string): Promise<ApiResponse<void>> {
    const { data } = await api.delete<ApiResponse<void>>(`/clients/${id}`);
    return data;
  },

  // ── Client-specific Operations ───────────────────────────
  async getClientPortfolios(clientId: string): Promise<ApiResponse<any>> {
    const { data } = await api.get<ApiResponse<any>>(`/clients/${clientId}/portfolios`);
    return data;
  },

  async getClientCommunications(
    clientId: string,
    params?: { page?: number; limit?: number },
  ): Promise<PaginatedResponse<any>> {
    const { data } = await api.get<PaginatedResponse<any>>(`/clients/${clientId}/communications`, { params });
    return data;
  },

  async getClientTasks(clientId: string): Promise<ApiResponse<any>> {
    const { data } = await api.get<ApiResponse<any>>(`/clients/${clientId}/tasks`);
    return data;
  }
};
