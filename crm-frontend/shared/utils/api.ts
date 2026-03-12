// ============================================================
// shared/utils/api.ts — Centralized Axios instance
// ============================================================
// NOTE: This axios instance is used by feature services (clientService, etc.).
// It reads the auth token from AUTH_TOKEN_KEY (the single source of truth).
//
// This file is compiled in Nuxt's "shared" context where DOM globals
// (window, localStorage, Location) are not available. We use
// import.meta.client checks and dynamic globalThis access instead.
// ============================================================
import axios from "axios";
import { AUTH_TOKEN_KEY, AUTH_REDIRECT_LOGIN } from "@/shared/constants/auth";

const BASE_URL =
  (typeof process !== "undefined" && process.env.NUXT_PUBLIC_API_URL) ||
  "/api"; // Changed from 8080 to relative /api to use Nuxt server routes

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ── Safe client-only token helpers (avoid DOM global types) ──
/* eslint-disable @typescript-eslint/no-explicit-any */
function safeGetToken(): string | null {
  try {
    return (globalThis as any).localStorage?.getItem(AUTH_TOKEN_KEY) ?? null;
  } catch {
    return null;
  }
}

function safeRemoveToken(): void {
  try {
    (globalThis as any).localStorage?.removeItem(AUTH_TOKEN_KEY);
  } catch { /* noop */ }
}

function safeRedirect(path: string): void {
  try {
    (globalThis as any).location.href = path;
  } catch { /* noop */ }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ── Request Interceptor: attach JWT ──────────────────────────
api.interceptors.request.use((config) => {
  const token = safeGetToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response Interceptor: handle 401 ─────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const status = (error as { response?: { status?: number } }).response?.status;
    if (status === 401) {
      safeRemoveToken();
      safeRedirect(AUTH_REDIRECT_LOGIN);
    }
    return Promise.reject(error);
  },
);

export default api;
