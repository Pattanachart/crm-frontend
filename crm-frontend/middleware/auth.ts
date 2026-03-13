// ============================================================
// middleware/auth.ts — Route-level authentication & authorization guard
// ============================================================
// Runs before every navigation. Checks:
//  1. Is the user authenticated? → redirect to /login if not
//  2. Does the route require a specific permission? → 403 if missing
//  3. Does the route require a specific role?       → 403 if missing
//
// Page usage:
//   definePageMeta({ middleware: 'auth', permission: 'client:read', role: 'advisor' })
// ============================================================
export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore();

  // ── 1. Authentication check ───────────────────────────────
  if (!authStore.isAuthenticated) {
    return navigateTo("/login");
  }

  // ── 2. Permission check (e.g. 'client:write') ─────────────
  const requiredPermission = to.meta.permission as string | undefined;
  if (requiredPermission && !authStore.can(requiredPermission)) {
    throw createError({
      statusCode: 403,
      statusMessage: `Insufficient permissions: '${requiredPermission}' required.`,
    });
  }

  // ── 3. Role check (e.g. 'admin', 'manager') ───────────────
  const requiredRole = to.meta.role as
    | import("@/features/auth/types").UserRole
    | undefined;
  if (requiredRole && !authStore.is(requiredRole)) {
    // ✅ Fixed: previously called `is()` which was never imported/destructured
    throw createError({
      statusCode: 403,
      statusMessage: `Insufficient role: '${requiredRole}' required.`,
    });
  }
});
