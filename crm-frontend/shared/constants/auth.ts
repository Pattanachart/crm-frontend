// ============================================================
// shared/constants/auth.ts — Single source of truth for auth keys
// ============================================================
// ⚠️  IMPORTANT: All files must import AUTH_TOKEN_KEY from here.
//     Never hardcode "auth_token" or "crm_token" anywhere else.
// ============================================================

/** localStorage key for the JWT access token */
export const AUTH_TOKEN_KEY = "crm_auth_token" as const;

/** localStorage key for the JWT refresh token */
export const AUTH_REFRESH_KEY = "crm_refresh_token" as const;

/** localStorage key for persisted user info */
export const AUTH_USER_KEY = "crm_user" as const;

/** Route that users are redirected to when unauthenticated */
export const AUTH_REDIRECT_LOGIN = "/login" as const;

/** Route that users are redirected to after successful login */
export const AUTH_REDIRECT_HOME = "/" as const;
