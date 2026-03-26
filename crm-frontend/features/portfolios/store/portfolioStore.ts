import { portfolioRepository } from "../api/portfolioRepository";
import type { Portfolio, PortfolioListParams } from "../types";
import { MemoryCache } from "@/shared/utils/cache";

export const usePortfolioStore = defineStore("portfolios", () => {
  // ── State ────────────────────────────────────────
  const portfolios = ref<Portfolio[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const total = ref(0);
  
  const cache = new MemoryCache<{ items: Portfolio[], total: number }>(30000); // 30s cache
  const clientCache = new MemoryCache<Portfolio[]>(30000);

  // AbortController for request cancellation
  let fetchController: AbortController | null = null;

  // ── Getters ──────────────────────────────────────
  const totalMarketValue = computed(() => 
    portfolios.value.reduce((sum, p) => sum + p.marketValue, 0)
  );

  const totalGainLoss = computed(() => 
    portfolios.value.reduce((sum, p) => sum + p.gainLoss, 0)
  );

  const overallGainLossPercent = computed(() => {
    const totalCost = portfolios.value.reduce((sum, p) => sum + p.costValue, 0);
    if (totalCost === 0) return 0;
    return (totalGainLoss.value / totalCost) * 100;
  });

  const assetAllocation = computed(() => {
    const allocation: Record<import("../types").AssetClass, { marketValue: number; color: string }> = {
      'Equity': { marketValue: 0, color: '#6366f1' },
      'Fixed Income': { marketValue: 0, color: '#3b82f6' },
      'Money Market': { marketValue: 0, color: '#22c55e' },
      'Alternative': { marketValue: 0, color: '#8b5cf6' },
      'Property': { marketValue: 0, color: '#f59e0b' },
    };

    portfolios.value.forEach(p => {
      if (allocation[p.assetClass]) {
        allocation[p.assetClass].marketValue += p.marketValue;
      }
    });

    const totalMV = totalMarketValue.value || 1;
    return Object.entries(allocation)
      .filter(([_, data]) => data.marketValue > 0)
      .map(([name, data]) => ({
        name,
        value: data.marketValue,
        percent: (data.marketValue / totalMV) * 100,
        color: data.color
      }))
      .sort((a, b) => b.value - a.value);
  });

  // ── Actions ──────────────────────────────────────
  async function fetchPortfolios(params?: PortfolioListParams) {
    const cacheKey = JSON.stringify(params || {});
    const cached = cache.get(cacheKey);
    if (cached) {
      portfolios.value = cached.items;
      total.value = cached.total;
      return;
    }

    fetchController?.abort();
    fetchController = new AbortController();

    loading.value = true;
    error.value = null;
    try {
      const response = await portfolioRepository.getPortfolios(params, { signal: fetchController.signal });
      portfolios.value = response.items;
      total.value = response.total;
      cache.set(cacheKey, { items: [...response.items], total: response.total });
    } catch (err: any) {
      if (err.name === 'AbortError' || err.message === 'canceled') return;
      error.value = err.message || "Failed to fetch portfolios";
    } finally {
      if (fetchController?.signal.aborted === false) {
        loading.value = false;
      }
    }
  }

  async function fetchClientPortfolios(clientId: string) {
    const cached = clientCache.get(clientId);
    if (cached) {
      portfolios.value = cached;
      total.value = cached.length;
      return;
    }

    fetchController?.abort();
    fetchController = new AbortController();

    loading.value = true;
    error.value = null;
    try {
      const data = await portfolioRepository.getPortfoliosByClientId(clientId, { signal: fetchController.signal });
      portfolios.value = data;
      total.value = data.length;
      clientCache.set(clientId, [...data]);
    } catch (err: any) {
      if (err.name === 'AbortError' || err.message === 'canceled') return;
      error.value = err.message || "Failed to fetch client portfolios";
    } finally {
      if (fetchController?.signal.aborted === false) {
        loading.value = false;
      }
    }
  }

  function clearCache() {
    cache.clear();
    clientCache.clear();
  }

  return {
    portfolios,
    loading,
    error,
    total,
    totalMarketValue,
    totalGainLoss,
    overallGainLossPercent,
    fetchPortfolios,
    fetchClientPortfolios,
    assetAllocation,
    clearCache
  };
});
