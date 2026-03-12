// ============================================================
// stores/clientStore.ts — Scalable Pinia client store
// ============================================================
// Designed for 1M+ clients with server-side pagination
// Optimized with shallowRef and Object.freeze for memory efficiency
// ============================================================
import { defineStore } from "pinia";
import { ref, computed, shallowRef } from "vue";
import { clientService } from "~/features/clients/services/clientService";
import type { Client, ClientListItem, ClientListParams } from "~/features/clients/types";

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
      const response = await clientService.getClients(filters.value);
      
      // Optimization: Object.freeze tells Vue the data is immutable,
      // skipping nested reactivity tracking for these objects.
      const frozenData = Object.freeze(response.data);
      clients.value = frozenData as ClientListItem[];

      pagination.value = {
        page: response.pagination.page,
        limit: response.pagination.limit,
        total: response.pagination.total,
        totalPages: response.pagination.totalPages,
        hasNext: response.pagination.hasNext,
        hasPrev: response.pagination.hasPrev
      };

      pageCache.value.set(cacheKey, {
        data: clients.value,
        pagination: { ...pagination.value },
        timestamp: Date.now()
      });
      evictOldCache();

    } finally {
      loading.value = false;
    }
  };

  const fetchClientDetail = async (id: string) => {
    loadingDetail.value = true;
    error.value = null;
    try {
      const response = await clientService.getClientById(id);
      // Optimization: Freeze detail data as well
      selectedClient.value = Object.freeze(response.data) as Client;
    } catch (err: any) {
      error.value = err?.response?.data?.message ?? "Failed to load client details";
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
    filters.value = { ...filters.value, [key]: value };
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
        const response = await clientService.getClients(prefetchFilters);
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
    clearSelected,
    setPage,
    setFilter,
    goToPage,
    clearCache,
    prefetchPage
  };
});
