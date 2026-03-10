// ============================================================
// services/api.ts — Centralized Axios instance
// ============================================================
import axios from "axios";

const api = axios.create({
  baseURL: process.env.NUXT_PUBLIC_API_URL || "http://localhost:8080/api/v1",
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ── Request Interceptor: attach JWT ──────────────────────────
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("crm_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ── Response Interceptor: handle 401 ─────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("crm_token");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
