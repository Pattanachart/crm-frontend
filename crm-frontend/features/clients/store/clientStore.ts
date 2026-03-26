// ============================================================
// stores/clientStore.ts — Scalable Pinia client store
// ============================================================
// Designed for 1M+ clients with server-side pagination
// Optimized with shallowRef and Object.freeze for memory efficiency
// ============================================================
import { defineStore } from "pinia";
import { ref, computed, shallowRef } from "vue";
import { clientRepository } from "@/features/clients/api/clientRepository";

// Initialize repository in Vue context
const getClientRepo = () => clientRepository();
import type { Client, ClientListItem, ClientListParams, ClientStats } from "~/features/clients/types";
import { ApiError } from "@/shared/errors/apiError";

interface ClientPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export const useClientStore = defineStore("clients", () => {
  // ── State ────────────────────────────────────────────────
  // Optimization: shallowRef prevents Vue from creating proxies for every property
  // in every object in the array. This is critical for 1M row scalability.
  const clients = shallowRef<ClientListItem[]>([]);
  
  const pagination = ref<ClientPagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  });
  
  const loading = ref(false);
  const loadingDetail = ref(false);
  
  const filters = ref<ClientListParams>({
    page: 1,
    limit: 20,
    search: "",
    segment: "",
    status: "",
    riskProfile: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  
  const selectedClient = shallowRef<Client | null>(null);
  const pageCache = ref(new Map<string, { data: ClientListItem[], pagination: ClientPagination, timestamp: number }>());
  const error = ref<string | null>(null);
  const stats = ref<ClientStats>({ total: 0, active: 0, prospect: 0 });

  // Add AbortController for centralized request cancellation
  let fetchController: AbortController | null = null;
  let detailController: AbortController | null = null;

  // ── Computed ──────────────────────────────────────────────
  const hasClients = computed(() => clients.value.length > 0);
  const isFirstPage = computed(() => pagination.value.page <= 1);
  const isLastPage = computed(() => pagination.value.page >= pagination.value.totalPages);

  const total = computed(() => pagination.value.total);
  const totalPages = computed(() => pagination.value.totalPages);
  const page = computed(() => pagination.value.page);

  // Generate cache key from current filters
  const getCacheKey = (params: ClientListParams): string => {
    return `${params.page}-${params.limit}-${params.search}-${params.segment}-${params.status}-${params.riskProfile}-${params.sortBy}-${params.sortOrder}`;
  };

  // LRU cache eviction (keep max 5 pages)
  const evictOldCache = () => {
    if (pageCache.value.size > 5) {
      let oldestKey = "";
      let oldestTime = Date.now();
      for (const [key, value] of pageCache.value) {
        if (value.timestamp < oldestTime) {
          oldestTime = value.timestamp;
          oldestKey = key;
        }
      }
      pageCache.value.delete(oldestKey);
    }
  };

  // ── Actions ───────────────────────────────────────────────
  const fetchClients = async (params?: Partial<ClientListParams>) => {
    // 1. Cancel previous request if any
    fetchController?.abort();
    fetchController = new AbortController();

    loading.value = true;
    error.value = null;

    if (params) {
      filters.value = { ...filters.value, ...params };
    }

    const cacheKey = getCacheKey(filters.value);
    const cached = pageCache.value.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < 300000) {
      clients.value = cached.data;
      pagination.value = cached.pagination;
      loading.value = false;
      return;
    }

    try {
      const response = await getClientRepo().getClients(filters.value, { 
        signal: fetchController.signal 
      });
      
      if (!response) {
        throw new Error("No response from server");
      }

      // Optimization: Object.freeze tells Vue the data is immutable
      const dataItems = Array.isArray(response.data) ? response.data : [];
      clients.value = Object.freeze(dataItems) as ClientListItem[];

      if (response.pagination) {
        pagination.value = {
          page: response.pagination.page || 1,
          limit: response.pagination.limit || 20,
          total: response.pagination.total || 0,
          totalPages: response.pagination.totalPages || 0,
          hasNext: !!response.pagination.hasNext,
          hasPrev: !!response.pagination.hasPrev
        };
      }

      pageCache.value.set(cacheKey, {
        data: clients.value,
        pagination: { ...pagination.value },
        timestamp: Date.now()
      });
      evictOldCache();

    } catch (err: any) {
      // Don't set error state for aborted requests
      if (err.name === 'AbortError' || err.message === 'canceled') return;

      if (err instanceof ApiError) {
        error.value = err.message;
      } else {
        error.value = err.message || "Failed to fetch clients";
      }
      console.error(err);
    } finally {
      // Only set loading to false if this was the active request
      if (fetchController?.signal.aborted === false) {
        loading.value = false;
      }
    }
  };

  const fetchClientStats = async () => {
    try {
      const response = await getClientRepo().getClientStats();
      if (response) {
        stats.value = response;
      }
    } catch (err) {
      console.error("Failed to fetch client stats", err);
    }
  };

  const fetchClientDetail = async (id: string) => {
    loadingDetail.value = true;
    error.value = null;
    try {
      const clientData = await getClientRepo().getClientById(id);
      if (clientData) {
        selectedClient.value = Object.freeze(clientData) as Client;
      }
    } catch (err: any) {
      if (err instanceof ApiError) {
        error.value = err.message;
      } else {
        error.value = err?.response?.data?.message ?? "Failed to load client details";
      }
    } finally {
      loadingDetail.value = false;
    }
  };

  const clearSelected = () => {
    selectedClient.value = null;
  };

  const setPage = (newPage: number) => {
    filters.value.page = newPage;
  };

  const setFilter = (key: keyof ClientListParams, value: any) => {
    filters.value = { ...filters.value, [key]: value, page: 1 };
    fetchClients();
  };

  const goToPage = async (page: number) => {
    if (page < 1 || page > pagination.value.totalPages) return;
    filters.value.page = page;
    await fetchClients();
  };

  const clearCache = () => {
    pageCache.value.clear();
  };

  const prefetchPage = async (page: number) => {
    const prefetchFilters = { ...filters.value, page };
    const cacheKey = getCacheKey(prefetchFilters);
    if (!pageCache.value.has(cacheKey)) {
      try {
        const response = await getClientRepo().getClients(prefetchFilters);
        // Optimization: Freeze prefetched data
        pageCache.value.set(cacheKey, {
          data: Object.freeze(response.data) as ClientListItem[],
          pagination: {
            page: response.pagination.page,
            limit: response.pagination.limit,
            total: response.pagination.total,
            totalPages: response.pagination.totalPages,
            hasNext: response.pagination.hasNext,
            hasPrev: response.pagination.hasPrev
          },
          timestamp: Date.now()
        });
        evictOldCache();
      } catch (err) {
        // Silent fail for prefetch
      }
    }
  };

  const createClient = async (payload: Partial<Client>) => {
    loading.value = true;
    try {
      const response = await getClientRepo().createClient(payload);
      clearCache();
      return response;
    } finally {
      loading.value = false;
    }
  };

  const updateClient = async (id: string, payload: Partial<Client>) => {
    loading.value = true;
    try {
      const response = await getClientRepo().updateClient(id, payload);
      clearCache();
      return response;
    } finally {
      loading.value = false;
    }
  };

  return {
    clients,
    pagination,
    loading,
    loadingDetail,
    filters,
    selectedClient,
    pageCache,
    error,
    hasClients,
    isFirstPage,
    isLastPage,
    total,
    totalPages,
    page,
    fetchClients,
    fetchClientDetail,
    createClient,
    updateClient,
    clearSelected,
    setPage,
    setFilter,
    goToPage,
    clearCache,
    prefetchPage,
    stats,
    fetchClientStats,
  };
});
