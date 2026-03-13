import { createApiClient } from "@/shared/utils/apiClient";
import { AUTH_TOKEN_KEY } from '@/shared/constants/auth';

/**
 * Nuxt Plugin - Enterprise API Client (SSR-Safe)
 * 
 * Creates a fresh API client instance for each request to prevent:
 * 1. State leaks between users (security) 
 * 2. Token issues in SSR (authentication)
 * 3. Memory leaks (performance)
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();

  // Clean factory approach - no mutation after creation
  const apiClient = createApiClient(
    config.public.apiBase,
    config.public.apiTimeout
  );

  // ✅ SSR-Safe Auth: Override with useCookie for server-side token access
  // This ensures authentication works during SSR
  apiClient.interceptors.request.use((config) => {
    const token = useCookie(AUTH_TOKEN_KEY).value;
    if (token) {
      config.headers = config.headers || {};
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  });

  return {
    provide: {
      api: apiClient,
    },
  };
});
