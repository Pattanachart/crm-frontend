// ============================================================
// hooks/usePermission.ts — Route-aware permission helpers
// ============================================================
// Provides computed permission/role checks scoped to the current
// route's meta fields, plus the full permission matrix for UI use.
//
// Usage:
//   const { can, is, hasRoutePermission } = usePermission()
//   const canWrite = can('client:write')
// ============================================================

export const usePermission = () => {
  const route = useRoute();
  const authStore = useAuthStore(); // ✅ singleton store, not useAuthGuard()

  // ── Route-scoped computed checks ─────────────────────────
  const hasRoutePermission = computed(() => {
    const required = route.meta.permission as string | undefined;
    return !required || authStore.can(required);
  });

  const hasRouteRole = computed(() => {
    const required = route.meta.role as string | undefined;
    return !required || authStore.is(required as Parameters<typeof authStore.is>[0]);
  });

  // ── Permission matrix (for UI display / documentation) ───
  // NOTE: actual enforcement is done by authStore.can() against the
  // permissions array returned by the backend — NOT this frontend map.
  const permissionMatrix = {
    "client:read":    "View client information",
    "client:write":   "Create and edit clients",
    "client:delete":  "Delete clients",
    "client:export":  "Export client data",

    "portfolio:read":   "View portfolio information",
    "portfolio:write":  "Create and edit portfolios",
    "portfolio:delete": "Delete portfolios",
    "portfolio:trade":  "Execute trades",

    "task:read":   "View tasks",
    "task:write":  "Create and edit tasks",
    "task:delete": "Delete tasks",
    "task:assign": "Assign tasks to others",

    "analytics:view":   "View analytics and reports",
    "analytics:export": "Export analytics data",

    "admin:users":    "Manage users",
    "admin:settings": "Manage system settings",
    "admin:audit":    "View audit logs",
  } as const;

  // ── Convenience helpers ───────────────────────────────────
  const can = (permission: keyof typeof permissionMatrix): boolean =>
    authStore.can(permission);

  const is = (role: Parameters<typeof authStore.is>[0]): boolean =>
    authStore.is(role);

  return {
    permissionMatrix,
    hasRoutePermission: readonly(hasRoutePermission),
    hasRouteRole: readonly(hasRouteRole),
    can,
    is,
  };
};
