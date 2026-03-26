import axios from "axios";

import type { AxiosInstance, AxiosRequestConfig } from "axios";

import axiosRetry from "axios-retry";



import { ApiError } from "../errors/apiError";

/**

 * Interface to override Axios methods to return Promise<T> directly

 */

export interface TypedAxiosInstance extends Omit<
  AxiosInstance,
  "get" | "post" | "put" | "patch" | "delete"
> {
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>;

  post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T>;

  put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T>;

  patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T>;

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>;
}

/**

 * Extended request config for internal tracking

 */

interface ExtendedAxiosRequestConfig extends AxiosRequestConfig {
  _startTime?: number;
}

/**

 * Stable stringify to ensure object keys are sorted

 */

const stableStringify = (obj: any): string => {
  if (!obj || typeof obj !== "object") return JSON.stringify(obj);

  return JSON.stringify(obj, Object.keys(obj).sort());
};

/**

 * Generate a unique key for a request

 */

const getRequestKey = (config: AxiosRequestConfig): string => {
  const { method, url, params, data } = config;

  return [
    method?.toLowerCase(),

    url,

    stableStringify(params),

    stableStringify(data),
  ].join("|");
};

/**

 * Factory to create the Enterprise API Client

 */

export const createApiClient = (
  baseURL: string = "/api",
  timeout: number = 10000,
): TypedAxiosInstance => {
  // SSR-safe: Each instance gets its own dedupe map

  const pendingRequests = new Map<string, Promise<any>>();

  const instance = axios.create({
    baseURL,

    timeout,

    withCredentials: true, // 🔥 BFF Pattern: send/receive HttpOnly cookies cross-origin
  });

  // 1. Retry Logic (Enterprise Stability)

  axiosRetry(instance, {
    retries: 3,

    retryDelay: axiosRetry.exponentialDelay,

    retryCondition: (error) => {
      // Only retry safe methods to prevent duplicate data creation

      const method = error.config?.method?.toUpperCase();

      const safeMethods = ["GET", "HEAD", "OPTIONS"];

      if (!method || !safeMethods.includes(method)) {
        return false;
      }

      // Retry on network errors or 5xx errors for safe methods only

      return (
        axiosRetry.isNetworkOrIdempotentRequestError(error) ||
        (error.response?.status ? error.response.status >= 500 : false)
      );
    },

    onRetry: (retryCount, error, config) => {
      console.warn(
        `[API] Retrying request (${retryCount}): ${config.url}`,
        error.message,
      );
    },
  });

  // 2. Request Interceptor (Auth & Performance)

  instance.interceptors.request.use((config) => {
    // Basic Observability: Track request start and ID

    (config as any)._startTime = Date.now();

    // Generate a unique Request ID for cross-system tracking (Frontend -> Gateway -> Backend)

    // Using a simple random string for SSR compatibility if crypto.randomUUID isn't available

    const requestId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 15);

    // Safe header manipulation - use proper AxiosHeaders creation

    if (!config.headers) {
      config.headers = {} as any;
    }

    // Use set method if available (Axios v1), fallback to direct assignment

    if (typeof (config.headers as any).set === "function") {
      (config.headers as any).set("X-Request-ID", requestId);
    } else {
      (config.headers as any)["X-Request-ID"] = requestId;
    }

    // Auth Token - REMOVED
    // Authentication is now handled exclusively in the plugin
    // This keeps utils layer clean and focused on HTTP concerns only

    return config;
  });

  // 3. Response Interceptor (Unwrap & Mapping)

  instance.interceptors.response.use(
    (response) => {
      // Basic Observability: Track latency

      const startTime = (response.config as any)._startTime;

      if (startTime) {
        const duration = Date.now() - startTime;

        if (duration > 1000) {
          // Safe header access for request ID

          const requestId =
            (response.config.headers as any)?.get?.("X-Request-ID") ||
            (response.config.headers as any)?.["X-Request-ID"];

          console.warn(
            `[API] Slow Request (${duration}ms): [${requestId}] ${response.config.url}`,
          );
        }
      }

      return response.data;
    },

    (error) => {
      const status = error.response?.status;

      let message =
        error.response?.data?.message || error.message || "API Request Failed";

      const data = error.response?.data;

      // Safe header access for request ID

      const requestId =
        (error.config?.headers as any)?.get?.("X-Request-ID") ||
        (error.config?.headers as any)?.["X-Request-ID"];

      if (requestId) {
        console.error(`[API] Error [${requestId}]: ${message}`, {
          url: error.config?.url,
          status,
        });
      }

      // Timeout mapping

      if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
        message = "Request timeout. Please try again.";

        throw new ApiError(message, 408, data);
      }

      throw new ApiError(message, status, data);
    },
  );

  // 4. Wrap with Deduplication Logic

  // CRITICAL: Deduplication is applied ONLY to 'GET' requests.

  // We NEVER deduplicate POST/PUT/PATCH/DELETE to avoid side-effect bugs.

  const typedInstance = instance as unknown as TypedAxiosInstance;

  const originalGet = typedInstance.get;

  typedInstance.get = function <T = any>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const key = getRequestKey({ method: "get", url, ...config });

    const pending = pendingRequests.get(key);

    if (pending) {
      return pending as Promise<T>;
    }

    const promise = originalGet.call(this, url, config) as Promise<T>;

    pendingRequests.set(key, promise);

    // SAFETY: TTL fallback to prevent memory leaks if finally() isn't called

    const ttlTimeout = setTimeout(() => {
      if (pendingRequests.has(key)) {
        pendingRequests.delete(key);
      }
    }, 30000); // 30s TTL

    // Clean up pending request regardless of outcome

    promise.finally(() => {
      clearTimeout(ttlTimeout);

      pendingRequests.delete(key);
    });

    return promise;
  };

  return typedInstance;
};
