import { type Ref } from "vue";

export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter();
  const loadingBar = ref();

  router.beforeEach((to, from) => {
    // Start loading for route changes
    if (to.meta.loading !== false) {
      loadingBar.value?.start();
    }
  });

  router.afterEach(() => {
    // Finish loading
    loadingBar.value?.finish();
  });

  // Provide loading bar globally
  nuxtApp.provide("loadingBar", loadingBar);
});

declare module "#app" {
  interface NuxtApp {
    $loadingBar: Ref<any>;
  }
}

declare module "vue" {
  interface ComponentCustomProperties {
    $loadingBar: Ref<any>;
  }
}
