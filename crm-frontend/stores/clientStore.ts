// ============================================================
// stores/clientStore.ts — Pinia client store (Production)
// ============================================================
import { defineStore } from "pinia";
import type { Client, ClientListItem } from "~/types/client";
import {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
} from "~/services/clientService";
import type { ClientListParams } from "~/services/clientService";

interface ClientState {
  clients: ClientListItem[];
  selectedClient: Client | null;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  loading: boolean;
  loadingDetail: boolean;
  error: string | null;
  filters: ClientListParams;
}

export const useClientStore = defineStore("clients", {
  state: (): ClientState => ({
    clients: [],
    selectedClient: null,
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
    loading: false,
    loadingDetail: false,
    error: null,
    filters: {
      page: 1,
      limit: 20,
      search: "",
      segment: "",
      status: "",
      riskProfile: "",
      sortBy: "createdAt",
      sortOrder: "desc",
    },
  }),

  getters: {
    activeClients: (state) =>
      state.clients.filter((c) => c.status === "Active"),
    clientsBySegment: (state) => (segment: string) =>
      state.clients.filter((c) => c.segment === segment),
  },

  actions: {
    async fetchClients(params?: Partial<ClientListParams>) {
      this.loading = true;
      this.error = null;
      if (params) this.filters = { ...this.filters, ...params };
      try {
        const res = await getClients(this.filters);
        this.clients = res.data.data;
        this.total = res.data.total;
        this.page = res.data.page;
        this.totalPages = res.data.totalPages;
      } catch (err: any) {
        this.error = err?.response?.data?.message ?? "Failed to load clients";
      } finally {
        this.loading = false;
      }
    },

    async fetchClientDetail(id: string) {
      this.loadingDetail = true;
      this.error = null;
      try {
        const res = await getClientById(id);
        this.selectedClient = res.data;
      } catch (err: any) {
        this.error = err?.response?.data?.message ?? "Failed to load client";
      } finally {
        this.loadingDetail = false;
      }
    },

    async createClient(payload: Partial<Client>) {
      const res = await createClient(payload);
      await this.fetchClients();
      return res.data;
    },

    async updateClient(id: string, payload: Partial<Client>) {
      const res = await updateClient(id, payload);
      if (this.selectedClient?.id === id) {
        this.selectedClient = res.data;
      }
      await this.fetchClients();
      return res.data;
    },

    async deleteClient(id: string) {
      await deleteClient(id);
      this.clients = this.clients.filter((c) => c.id !== id);
      if (this.selectedClient?.id === id) this.selectedClient = null;
    },

    setFilter(key: keyof ClientListParams, value: any) {
      this.filters = { ...this.filters, [key]: value, page: 1 };
    },

    setPage(page: number) {
      this.filters = { ...this.filters, page };
    },

    clearSelected() {
      this.selectedClient = null;
    },
  },
});
