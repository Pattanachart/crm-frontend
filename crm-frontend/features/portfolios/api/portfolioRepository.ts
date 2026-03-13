import type { Portfolio, PortfolioListParams } from "../types";
import { buildQueryString } from "@/shared/utils/queryBuilder";
import type { AxiosRequestConfig } from "axios";

export const usePortfolioRepository = () => {
  const { $api } = useNuxtApp();

  const getPortfolios = async (
    params?: PortfolioListParams,
    config?: AxiosRequestConfig,
  ): Promise<{ items: Portfolio[]; total: number }> => {
    const query = params ? buildQueryString(params) : {};
    return $api.get("/portfolios", { params: query, ...config });
  };

  const getPortfolioById = async (
    id: string,
    config?: AxiosRequestConfig,
  ): Promise<Portfolio> => {
    return $api.get<Portfolio>(`/portfolios/${id}`, config);
  };

  const getPortfoliosByClientId = async (
    clientId: string,
    config?: AxiosRequestConfig,
  ): Promise<Portfolio[]> => {
    return $api.get<Portfolio[]>(`/clients/${clientId}/portfolios`, config);
  };

  const createPortfolio = async (
    data: Portfolio,
    config?: AxiosRequestConfig,
  ): Promise<Portfolio> => {
    return $api.post<Portfolio>("/portfolios", data, config);
  };

  const updatePortfolio = async (
    id: string,
    data: Portfolio,
    config?: AxiosRequestConfig,
  ): Promise<Portfolio> => {
    return $api.put<Portfolio>(`/portfolios/${id}`, data, config);
  };

  const deletePortfolio = async (
    id: string,
    config?: AxiosRequestConfig,
  ): Promise<void> => {
    return $api.delete(`/portfolios/${id}`, config);
  };

  return {
    getPortfolios,
    getPortfolioById,
    getPortfoliosByClientId,
    createPortfolio,
    updatePortfolio,
    deletePortfolio,
  };
};

// Export alias for backward compatibility
export const portfolioRepository = usePortfolioRepository();
