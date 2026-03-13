import { defineStore } from "pinia";
import { communicationsRepository } from "../api/communicationsRepository";
import type { CommunicationLog, CommunicationListParams } from "../types";

export const useCommunicationStore = defineStore("communications", () => {
  // ── State ────────────────────────────────────────
  const logs = ref<CommunicationLog[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const total = ref(0);

  // AbortController for request cancellation
  let fetchController: AbortController | null = null;

  // ── Actions ──────────────────────────────────────
  async function fetchLogs(params?: CommunicationListParams) {
    fetchController?.abort();
    fetchController = new AbortController();

    loading.value = true;
    error.value = null;
    try {
      const response = await communicationsRepository.getCommunications(params, { signal: fetchController.signal });
      logs.value = response.items;
      total.value = response.total;
    } catch (err: any) {
      if (err.name === 'AbortError' || err.message === 'canceled') return;
      error.value = err.message || "Failed to fetch communications";
    } finally {
      if (fetchController?.signal.aborted === false) {
        loading.value = false;
      }
    }
  }

  async function addLog(data: Partial<CommunicationLog>) {
    loading.value = true;
    try {
      const newLog = await communicationsRepository.createCommunication(data);
      logs.value.unshift(newLog);
      return newLog;
    } catch (err: any) {
      error.value = err.message || "Failed to add communication log";
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return {
    logs,
    loading,
    error,
    total,
    fetchLogs,
    addLog,
  };
});
