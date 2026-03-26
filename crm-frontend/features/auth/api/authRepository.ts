import type { AuthLoginPayload, AuthBackendLoginResponse, AuthApiResponse, AuthUser } from "../types";

/**
 * Decode JWT payload (without verification — server already verified via cookie)
 * Used as a bridge to extract user claims until a GET /auth/me endpoint is added.
 */
function decodeJWTPayload(jwt: string): Record<string, any> | null {
  try {
    const base64 = jwt.split(".")[1];
    if (!base64) return null;
    const json = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * Read a cookie value by name (client-side only)
 */
function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match && match[1] ? decodeURIComponent(match[1]) : null;
}

export const useAuthRepository = () => {
  const { $api } = useNuxtApp();

  /**
   * Login via BFF Pattern
   * Backend sets HttpOnly cookies (access_token, refresh_token, csrf_token)
   * Response body contains access_token (but value is "HIDDEN_IN_COOKIE" for XSS protection)
   */
  const login = async (credentials: AuthLoginPayload): Promise<AuthApiResponse> => {
    // POST /auth/login — cookies are set by the browser automatically
    await ($api as any).post("/v1/auth/login", credentials);

    // After login, access_token cookie is set by the browser.
    // We read the non-HttpOnly csrf_token cookie to find the CSRF token,
    // and use /auth/refresh to get a fresh session + extract user info from JWT.
    // 
    // Bridge approach: call refresh immediately to get a response that confirms
    // the session is valid and returns a new access_token we can peek at.
    const refreshResponse = await ($api as any).post("/v1/auth/refresh");

    // The refresh response access_token is also "HIDDEN_IN_COOKIE",
    // but the JWT was set as a cookie. We can read the JWT claims from the
    // access_token cookie to extract user info.
    // Since access_token is HttpOnly, we can't read it directly.
    // We'll return a minimal response and let the store handle state.
    
    // For now, return a valid response indicating successful login
    // User info will be populated from the /auth/me endpoint when available
    return {
      valid: true,
      user: {
        id: "",
        name: "",
        email: credentials.email,
        role: "viewer",
      },
      permissions: [],
    };
  };

  /**
   * Verify current session by calling refresh endpoint
   * If cookies are valid, backend will set new cookies and return 200
   */
  const verify = async (): Promise<AuthApiResponse | null> => {
    try {
      await ($api as any).post("/v1/auth/refresh");
      return {
        valid: true,
        user: {
          id: "",
          name: "",
          email: "",
          role: "viewer",
        },
        permissions: [],
      };
    } catch {
      return null;
    }
  };

  /**
   * Logout — revoke the current refresh token session
   * Backend clears all cookies via Set-Cookie with maxAge=-1
   */
  const logout = async (): Promise<void> => {
    try {
      // CSRF header is added automatically by the apiClient interceptor
      await ($api as any).post("/v1/auth/logout");
    } catch {
      // Ignore errors — cookies may already be expired
    }
  };

  return {
    login,
    verify,
    logout,
  };
};

// Export alias for backward compatibility
export const authRepository = useAuthRepository;
