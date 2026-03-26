// ============================================================
// composables/useAuth.ts — Thin composable wrapper over authStore
// ============================================================
// Provides a Vue composable API that components can use without
// knowing about Pinia directly. This is the recommended way to
// consume auth state in templates and setup scripts.
//
// Usage:
//   const { user, isAuthenticated, can, is, login, logout } = useAuth()
//   const canWrite = can('client:write')
//   const isAdmin  = is('admin')
// ============================================================

export function useAuth() {
  const store = useAuthStore();

  return {
    // ── Reactive state (readonly to prevent accidental mutation) ──
    user: computed(() => store.user),
    isAuthenticated: computed(() => store.isAuthenticated),
    isCheckingAuth: computed(() => store.isCheckingAuth),
    permissions: computed(() => store.permissions),
    avatarInitials: computed(() => store.avatarInitials),
    error: computed(() => store.error),

    // ── Permission / Role helpers ─────────────────────────────
    can: (permission: string) => store.can(permission),
    is: (role: Parameters<typeof store.is>[0]) => store.is(role),
    isAnyRole: (roles: Parameters<typeof store.isAnyRole>[0]) =>
      store.isAnyRole(roles),

    // ── Actions ───────────────────────────────────────────────
    checkAuth: () => store.checkAuth(),
    login: (credentials: { email: string; password: string }) =>
      store.login(credentials),
    logout: () => store.logout(),
  };
}
