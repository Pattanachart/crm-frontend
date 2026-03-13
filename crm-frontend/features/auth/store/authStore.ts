import { defineStore } from "pinia";
import {
  AUTH_TOKEN_KEY,
  AUTH_REFRESH_KEY,
  AUTH_USER_KEY,
  AUTH_REDIRECT_LOGIN,
  AUTH_REDIRECT_HOME,
} from "@/shared/constants/auth";
import { authRepository } from "../api/authRepository";
import type { AuthUser, UserRole, AuthLoginPayload, AuthApiResponse } from "../types";

// Initialize repository in Vue context
const getAuthRepo = () => authRepository();

/**
 * Auth Store (Pinia)
 * Manages authentication state and permissions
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
  const checkAuth = async (): Promise<void> => {
    if (import.meta.server) return;

    isCheckingAuth.value = true;
    error.value = null;

    try {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) {
        clearState();
        return;
      }

      const response = await getAuthRepo().verify(token);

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

  const logout = async (): Promise<void> => {
    await getAuthRepo().logout();
    clearState();
    await navigateTo(AUTH_REDIRECT_LOGIN as string);
  };

  // ── Private helpers ──────────────────────────────
  const setAuthState = (response: AuthApiResponse): void => {
    if (process.client) {
      localStorage.setItem(AUTH_TOKEN_KEY, response.token);
      if (response.refreshToken) {
        localStorage.setItem(AUTH_REFRESH_KEY, response.refreshToken);
      }
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.user));
    }

    user.value = response.user;
    permissions.value = response.permissions ?? [];
    isAuthenticated.value = true;
  };

  const clearState = (): void => {
    if (process.client) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_REFRESH_KEY);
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
