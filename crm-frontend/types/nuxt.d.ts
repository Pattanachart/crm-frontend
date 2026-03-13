import type { TypedAxiosInstance } from "@/shared/utils/apiClient";

declare module "#app" {
  interface NuxtApp {
    $api: TypedAxiosInstance;
  }
}

declare module "vue" {
  interface ComponentCustomProperties {
    $api: TypedAxiosInstance;
  }
}
