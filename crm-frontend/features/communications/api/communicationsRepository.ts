import type { CommunicationLog, CommunicationListParams } from "../types";
import { buildQueryString } from "@/shared/utils/queryBuilder";
import type { AxiosRequestConfig } from "axios";

export const useCommunicationsRepository = () => {
  const { $api } = useNuxtApp();

  const getCommunications = async (
    params?: CommunicationListParams,
    config?: AxiosRequestConfig,
  ): Promise<{ items: CommunicationLog[]; total: number }> => {
    const query = params ? buildQueryString(params) : {};
    return $api.get("/communications", { params: query, ...config });
  };

  const getCommunicationById = async (
    id: string,
    config?: AxiosRequestConfig,
  ): Promise<CommunicationLog> => {
    return $api.get<CommunicationLog>(`/communications/${id}`, config);
  };

  const createCommunication = async (
    data: Partial<CommunicationLog>,
    config?: AxiosRequestConfig,
  ): Promise<CommunicationLog> => {
    return $api.post<CommunicationLog>("/communications", data, config);
  };

  const deleteCommunication = async (
    id: string,
    config?: AxiosRequestConfig,
  ): Promise<void> => {
    return $api.delete(`/communications/${id}`, config);
  };

  return {
    getCommunications,
    getCommunicationById,
    createCommunication,
    deleteCommunication,
  };
};

// Export alias for backward compatibility
export const communicationsRepository = useCommunicationsRepository();
