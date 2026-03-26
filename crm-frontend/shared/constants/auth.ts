// ============================================================
// shared/constants/auth.ts — Single source of truth for auth keys
// ============================================================
// ⚠️  BFF Cookie Pattern: Tokens are managed by HttpOnly cookies.
//     Only user UI state is stored in localStorage.
// ============================================================

/** localStorage key for persisted user info (UI hydration only — NOT tokens) */
export const AUTH_USER_KEY = "crm_user" as const;

/** Route that users are redirected to when unauthenticated */
export const AUTH_REDIRECT_LOGIN = "/login" as const;

/** Route that users are redirected to after successful login */
export const AUTH_REDIRECT_HOME = "/" as const;
