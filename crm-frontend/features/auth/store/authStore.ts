import { defineStore } from "pinia";
import {
  AUTH_USER_KEY,
  AUTH_REDIRECT_LOGIN,
  AUTH_REDIRECT_HOME,
} from "@/shared/constants/auth";
import { authRepository } from "../api/authRepository";
import type { AuthUser, UserRole, AuthLoginPayload, AuthApiResponse } from "../types";

// Initialize repository in Vue context
const getAuthRepo = () => authRepository();

/**
 * Auth Store (Pinia) — Cookie-Based BFF Pattern
 * Tokens are managed by HttpOnly cookies (browser handles them automatically).
 * Only user info + permissions are stored in localStorage for UI hydration.
 */
export const useAuthStore = defineStore("auth", () => {
  // ── State ────────────────────────────────────────
  const user = ref<AuthUser | null>(null);
  const permissions = ref<string[]>([]);
  const isAuthenticated = ref(false);
  const isCheckingAuth = ref(false);
  const error = ref<string | null>(null);

  // ── Getters ──────────────────────────────────────
  const avatarInitials = computed((): string => {
    if (!user.value?.name) return "?";
    return user.value.name
      .split(" ")
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase() ?? "")
      .join("");
  });

  const can = computed(() => (permission: string): boolean => {
    return (
      permissions.value.includes(permission) ||
      permissions.value.includes("*")
    );
  });

  const is = computed(() => (role: UserRole): boolean => {
    return user.value?.role === role;
  });

  const isAnyRole = computed(() => (roles: UserRole[]): boolean => {
    return roles.includes(user.value?.role as UserRole);
  });

  // ── Actions ──────────────────────────────────────

  /**
   * Check if the user has an active session by calling /auth/refresh
   * If the HttpOnly cookie is valid, backend will respond with 200
   */
  const checkAuth = async (): Promise<void> => {
    if (import.meta.server) return;

    isCheckingAuth.value = true;
    error.value = null;

    try {
      // Try to hydrate from localStorage first (instant UI)
      const cached = localStorage.getItem(AUTH_USER_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          user.value = parsed.user || null;
          permissions.value = parsed.permissions || [];
          isAuthenticated.value = true;
        } catch {
          localStorage.removeItem(AUTH_USER_KEY);
        }
      }

      // Verify session is still valid via cookie-based refresh
      const response = await getAuthRepo().verify();

      if (response?.valid) {
        // Session is valid — keep current hydrated state
        isAuthenticated.value = true;
      } else {
        clearState();
      }
    } catch {
      clearState();
    } finally {
      isCheckingAuth.value = false;
    }
  };

  /**
   * Login with email/password
   * Backend sets HttpOnly cookies automatically
   */
  const login = async (credentials: AuthLoginPayload): Promise<void> => {
    error.value = null;

    try {
      const response = await getAuthRepo().login(credentials);
      setAuthState(response);
      await navigateTo(AUTH_REDIRECT_HOME as string);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Login failed. Please try again.";
      error.value = message;
      throw err;
    }
  };

  /**
   * Logout — revoke session and clear state
   */
  const logout = async (): Promise<void> => {
    await getAuthRepo().logout();
    clearState();
    await navigateTo(AUTH_REDIRECT_LOGIN as string);
  };

  // ── Private helpers ──────────────────────────────

  /**
   * Set auth state — only persist user info to localStorage (NOT tokens)
   */
  const setAuthState = (response: AuthApiResponse): void => {
    user.value = response.user;
    permissions.value = response.permissions ?? [];
    isAuthenticated.value = true;

    // Persist user info for UI hydration only (NOT security-sensitive)
    if (process.client) {
      localStorage.setItem(
        AUTH_USER_KEY,
        JSON.stringify({ user: response.user, permissions: response.permissions })
      );
    }
  };

  const clearState = (): void => {
    if (process.client) {
      localStorage.removeItem(AUTH_USER_KEY);
    }
    user.value = null;
    permissions.value = [];
    isAuthenticated.value = false;
  };

  return {
    user,
    permissions,
    isAuthenticated,
    isCheckingAuth,
    error,
    avatarInitials,
    can,
    is,
    isAnyRole,
    checkAuth,
    login,
    logout,
  };
});
