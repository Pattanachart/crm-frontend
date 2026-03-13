import type { ApiResponse, PaginatedResponse } from "@/shared/types/api";
import type {
  Client,
  ClientListItem,
  ClientListParams,
  ClientStats,
} from "../types";
import { buildQueryString } from "@/shared/utils/queryBuilder";
import type { AxiosRequestConfig } from "axios";

export const useClientRepository = () => {
  const { $api } = useNuxtApp();

  const getClients = async (
    params?: ClientListParams,
    config?: AxiosRequestConfig,
  ): Promise<PaginatedResponse<ClientListItem>> => {
    const query = params ? buildQueryString(params) : {};
    return $api.get<PaginatedResponse<ClientListItem>>("/clients", {
      params: query,
      ...config,
    });
  };

  const getClientById = async (id: string): Promise<Client> => {
    return $api.get<Client>(`/clients/${id}`);
  };

  const createClient = async (payload: Partial<Client>): Promise<Client> => {
    return $api.post<Client>("/clients", payload);
  };

  const updateClient = async (
    id: string,
    payload: Partial<Client>,
  ): Promise<Client> => {
    return $api.put<Client>(`/clients/${id}`, payload);
  };

  const deleteClient = async (id: string): Promise<void> => {
    await $api.delete(`/clients/${id}`);
  };

  const getClientStats = async (): Promise<ClientStats> => {
    return $api.get<ClientStats>("/clients/stats");
  };

  return {
    getClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient,
    getClientStats,
  };
};

// Export alias for backward compatibility
export const clientRepository = useClientRepository;
