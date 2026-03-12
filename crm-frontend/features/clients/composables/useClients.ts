// ============================================================
// composables/useClients.ts
// Wraps clientStore with filter management, pagination helpers,
// and a unified API for all views consuming client data.
// ============================================================

import { useClientStore } from "@/features/clients/store/clientStore";
import type {
  Client,
  ClientListItem,
  ClientSegment,
  ClientStatus,
  RiskProfileLevel,
  ClientListParams,
} from "@/features/clients/types";

export interface ClientFilters {
  search: string;
  segment: ClientSegment | "";
  status: ClientStatus | "";
  riskProfile: RiskProfileLevel | "";
  sortBy: string;
  sortOrder: "asc" | "desc";
}

export interface UseClientsReturn {
  // ── Reactive state ─────────────────────────────────────
  clients: Readonly<Ref<ClientListItem[]>>;
  selectedClient: Readonly<Ref<Client | null>>;
  loading: Readonly<Ref<boolean>>;
  loadingDetail: Readonly<Ref<boolean>>;
  error: Readonly<Ref<string | null>>;
  total: Readonly<Ref<number>>;
  totalPages: Readonly<Ref<number>>;
  currentPage: Readonly<Ref<number>>;
  filters: Readonly<Ref<ClientListParams>>;

  // ── Computed helpers ───────────────────────────────────
  hasClients: ComputedRef<boolean>;
  isEmpty: ComputedRef<boolean>;
  isFirstPage: ComputedRef<boolean>;
  isLastPage: ComputedRef<boolean>;

  // ── Actions ────────────────────────────────────────────
  fetchClients: (params?: Partial<ClientListParams>) => Promise<void>;
  fetchClientDetail: (id: string) => Promise<void>;
  setFilter: <K extends keyof ClientListParams>(
    key: K,
    value: ClientListParams[K],
  ) => void;
  resetFilters: () => void;
  goToPage: (page: number) => Promise<void>;
  nextPage: () => Promise<void>;
  prevPage: () => Promise<void>;
  clearSelected: () => void;
}

const DEFAULT_FILTERS: ClientListParams = {
  page: 1,
  limit: 20,
  search: "",
  segment: "",
  status: "",
  riskProfile: "",
  sortBy: "createdAt",
  sortOrder: "desc",
};

/**
 * useClients — Production-grade composable for client list & detail.
 *
 * Features:
 * - Full filter/sort/pagination management
 * - Granular loading states (list vs. detail)
 * - Typed filter helpers with automatic page reset
 * - Page navigation helpers (goToPage, nextPage, prevPage)
 *
 * @example
 * const { clients, loading, setFilter, goToPage } = useClients()
 * setFilter('segment', 'HNW')   // auto-resets to page 1
 */
export function useClients(): UseClientsReturn {
  const store = useClientStore();

  // ── Computed refs ─────────────────────────────────────────
  const clients = computed(() => store.clients);
  const selectedClient = computed(() => store.selectedClient);
  const loading = computed(() => store.loading);
  const loadingDetail = computed(() => store.loadingDetail);
  const error = computed(() => store.error);
  const total = computed(() => store.total);
  const totalPages = computed(() => store.totalPages);
  const currentPage = computed(() => store.page);
  const filters = computed(() => store.filters);

  const hasClients = computed(() => store.clients.length > 0);
  const isEmpty = computed(() => !store.loading && store.clients.length === 0);
  const isFirstPage = computed(() => store.page <= 1);
  const isLastPage = computed(() => store.page >= store.totalPages);

  // ── Actions ───────────────────────────────────────────────
  async function fetchClients(
    params?: Partial<ClientListParams>,
  ): Promise<void> {
    await store.fetchClients(params);
  }

  async function fetchClientDetail(id: string): Promise<void> {
    await store.fetchClientDetail(id);
  }

  function setFilter<K extends keyof ClientListParams>(
    key: K,
    value: ClientListParams[K],
  ): void {
    store.setFilter(key, value);
  }

  function resetFilters(): void {
    store.filters = { ...DEFAULT_FILTERS };
  }

  async function goToPage(page: number): Promise<void> {
    if (page < 1 || page > store.totalPages) return;
    store.setPage(page);
    await store.fetchClients();
  }

  async function nextPage(): Promise<void> {
    if (!isLastPage.value) await goToPage(store.page + 1);
  }

  async function prevPage(): Promise<void> {
    if (!isFirstPage.value) await goToPage(store.page - 1);
  }

  function clearSelected(): void {
    store.clearSelected();
  }

  return {
    clients,
    selectedClient,
    loading,
    loadingDetail,
    error,
    total,
    totalPages,
    currentPage,
    filters,
    hasClients,
    isEmpty,
    isFirstPage,
    isLastPage,
    fetchClients,
    fetchClientDetail,
    setFilter,
    resetFilters,
    goToPage,
    nextPage,
    prevPage,
    clearSelected,
  };
}
