// ============================================================
// hooks/useAuthGuard.ts — DEPRECATED: use composables/useAuth.ts
// ============================================================
// This file is kept for backward compatibility only.
// It now delegates to authStore instead of creating its own refs,
// which was causing non-singleton state across components.
//
// ⚠️  New code should import from composables/useAuth.ts instead:
//     import { useAuth } from '~/composables/useAuth'
// ============================================================

/**
 * @deprecated Use `useAuth()` from `~/composables/useAuth` instead.
 * This wrapper will be removed in a future cleanup phase.
 */
export const useAuthGuard = () => {
  const store = useAuthStore();

  return {
    // ── Readonly state (from singleton Pinia store) ──────────
    isAuthenticated: computed(() => store.isAuthenticated),
    user: computed(() => store.user),
    permissions: computed(() => store.permissions),

    // ── Actions ───────────────────────────────────────────────
    login: (credentials: { email: string; password: string }) =>
      store.login(credentials),
    logout: () => store.logout(),
    checkAuth: () => store.checkAuth(),

    // ── Helpers ───────────────────────────────────────────────
    hasPermission: (permission: string) => store.can(permission),
    hasRole: (role: Parameters<typeof store.is>[0]) => store.is(role),
  };
};
