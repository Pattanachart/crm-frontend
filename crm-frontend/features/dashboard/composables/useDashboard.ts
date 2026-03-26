// ============================================================
// composables/useDashboard.ts
// Wraps dashboardStore with SSR-safe data fetching, caching,
// and reactive loading states for all dashboard consumers.
// ============================================================

import { computed, onMounted, type ComputedRef } from "vue";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import type {
  DashboardKPI,
  Task,
  AUMDataPoint,
} from "@/features/clients/types";
import type { PortfolioActivity } from "../types";

interface Segment {
  name: string;
  value: number;
  color: string;
}

export interface UseDashboardReturn {
  // ── Reactive state ─────────────────────────────────────
  kpi: ComputedRef<DashboardKPI | null>;
  segments: ComputedRef<readonly Segment[]>;
  aumHistory: ComputedRef<readonly AUMDataPoint[]>;
  upcomingTasks: ComputedRef<readonly Task[]>;
  recentActivities: ComputedRef<readonly PortfolioActivity[]>;
  loading: ComputedRef<boolean>;
  error: ComputedRef<string | null>;
  lastFetchedAt: ComputedRef<Date | null>;
  isStale: ComputedRef<boolean>;

  // ── Actions ────────────────────────────────────────────
  refresh: (force?: boolean) => Promise<void>;
  loadMock: () => void;
}

/**
 * useDashboard
 */
export function useDashboard(): UseDashboardReturn {
  // ── Store Instance (Singleton) ─────────────────────────────
  const store = useDashboardStore();

  // ── Performance Optimized Computed ─────────────────────────
  const kpi = computed(() => store.kpi);
  const segments = computed(() => store.segments);
  const aumHistory = computed(() => store.aumHistory);
  const upcomingTasks = computed(() => store.upcomingTasks);
  const recentActivities = computed(() => store.recentActivities);
  const loading = computed(() => store.loading);
  const error = computed(() => store.error);
  const lastFetchedAt = computed(() => store.lastFetchedAt);
  const isStale = computed(() => store.isStale);

  // ── Smart Actions with Error Handling ─────────────────────────
  const refresh = async (force = false): Promise<void> => {
    try {
      await store.fetchAll(force);
    } catch (err) {
      console.error("Dashboard refresh failed:", err);
      throw err;
    }
  };

  const loadMock = (): void => {
    try {
      store.loadMockData();
    } catch (err) {
      console.error("Mock data load failed:", err);
    }
  };

  // ── Auto-initialisation (SSR-safe) ────────────────────────────
  onMounted(() => {
    if (!store.kpi && !store.loading) {
      loadMock();
    }
  });

  // ── Return Optimized API ─────────────────────────────────────
  return {
    kpi,
    segments,
    aumHistory,
    upcomingTasks,
    recentActivities,
    loading,
    error,
    lastFetchedAt,
    isStale,
    refresh,
    loadMock,
  };
}
