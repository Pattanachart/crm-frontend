import { createApiClient } from "@/shared/utils/apiClient";

/**
 * Nuxt Plugin - Enterprise API Client (BFF Cookie Pattern)
 * 
 * Authentication is handled entirely via HttpOnly cookies:
 * - access_token: set by backend on login/refresh
 * - refresh_token: set by backend on login/refresh  
 * - csrf_token: readable by JS for CSRF Double Submit Cookie pattern
 * 
 * No Bearer token header is needed — the browser sends cookies automatically.
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();

  const apiClient = createApiClient(
    config.public.apiBase,
    config.public.apiTimeout
  );

  // 🔥 CSRF Protection: Read csrf_token cookie and set X-CSRF-Token header
  // on non-safe HTTP methods (POST, PUT, PATCH, DELETE)
  // NOTE: Axios stores config.method as lowercase ('post', 'get', etc.)
  //       so we must normalize to uppercase before comparing.
  apiClient.interceptors.request.use((reqConfig) => {
    const method = (reqConfig.method ?? "").toUpperCase(); // normalize lowercase → uppercase
    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (!safeMethods.includes(method)) {
      // Read csrf_token from cookie (it's NOT HttpOnly, so JS can read it)
      const csrfCookie = document.cookie
        .split("; ")
        .find((c) => c.startsWith("csrf_token="));

      const raw = csrfCookie?.substring("csrf_token=".length);
      const csrfToken = raw ? decodeURIComponent(raw) : null;

      if (csrfToken) {
        reqConfig.headers = reqConfig.headers || {};
        if (typeof (reqConfig.headers as any).set === "function") {
          (reqConfig.headers as any).set("X-CSRF-Token", csrfToken);
        } else {
          (reqConfig.headers as any)["X-CSRF-Token"] = csrfToken;
        }
      }
    }

    return reqConfig;
  });

  return {
    provide: {
      api: apiClient,
    },
  };
});
