// ============================================================
// stores/authStore.ts — Centralized Auth State (Pinia Singleton)
// ============================================================
// Replaces the old hooks/useAuthGuard.ts which created new refs
// on every call (non-singleton). Pinia ensures one shared instance
// across the entire application.
// ============================================================
import { defineStore } from "pinia";
import {
  AUTH_TOKEN_KEY,
  AUTH_REFRESH_KEY,
  AUTH_USER_KEY,
  AUTH_REDIRECT_LOGIN,
  AUTH_REDIRECT_HOME,
} from "@/shared/constants/auth";

// ── Types ──────────────────────────────────────────────────────
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials?: string; // e.g. "AU"
}

export type UserRole = "admin" | "manager" | "advisor" | "viewer";

interface AuthLoginPayload {
  email: string;
  password: string;
}

interface AuthApiResponse {
  valid: boolean;
  token: string;
  refreshToken?: string;
  user: AuthUser;
  permissions: string[];
}

interface AuthState {
  user: AuthUser | null;
  permissions: string[];
  isAuthenticated: boolean;
  isCheckingAuth: boolean;
  error: string | null;
}

// ── Store ──────────────────────────────────────────────────────
export const useAuthStore = defineStore("auth", () => {
  // ── State (ref) ────────────────────────────────────────
  const user = ref<AuthUser | null>(null);
  const permissions = ref<string[]>([]);
  const isAuthenticated = ref(false);
  const isCheckingAuth = ref(false);
  const error = ref<string | null>(null);

  // ── Getters (computed) ─────────────────────────────────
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

  // ── Actions (functions) ────────────────────────────────
  const checkAuth = async (): Promise<void> => {
    if (import.meta.server) return; // SSR: skip localStorage

    isCheckingAuth.value = true;
    error.value = null;

    try {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) {
        clearState();
        return;
      }

      const { $api } = useNuxtApp();
      const response = await ($api as any)(
        "/auth/verify",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      ) as AuthApiResponse;

      if (response?.valid && response.user) {
        setAuthState(response);
      } else {
        await logout();
      }
    } catch {
      await logout();
    } finally {
      isCheckingAuth.value = false;
    }
  };

  const login = async (credentials: AuthLoginPayload): Promise<void> => {
    error.value = null;

    try {
      const { $api } = useNuxtApp();
      const response = await ($api as any)(
        "/auth/login",
        {
          method: "POST",
          body: credentials,
        },
      ) as AuthApiResponse;

      setAuthState(response);
      await navigateTo(AUTH_REDIRECT_HOME as string);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Login failed. Please try again.";
      error.value = message;
      throw err;
    }
  };

  const logout = async (): Promise<void> => {
    clearState();
    await navigateTo(AUTH_REDIRECT_LOGIN as string);
  };

  // ── Private helpers ──────────────────────────────────────
  const setAuthState = (response: AuthApiResponse): void => {
    localStorage.setItem(AUTH_TOKEN_KEY, response.token);
    if (response.refreshToken) {
      localStorage.setItem(AUTH_REFRESH_KEY, response.refreshToken);
    }
    // Persist user for quick rehydration on next visit
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.user));

    user.value = response.user;
    permissions.value = response.permissions ?? [];
    isAuthenticated.value = true;
  };

  const clearState = (): void => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_REFRESH_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    user.value = null;
    permissions.value = [];
    isAuthenticated.value = false;
  };

  // ── Return Store API ─────────────────────────────────────
  return {
    // State
    user,
    permissions,
    isAuthenticated,
    isCheckingAuth,
    error,

    // Getters
    avatarInitials,
    can,
    is,
    isAnyRole,

    // Actions
    checkAuth,
    login,
    logout,
  };
});
