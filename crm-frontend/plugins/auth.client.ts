// ============================================================
// plugins/auth.client.ts — Authentication hydration plugin
// ============================================================
// Automatically restores authentication state when the app loads.
// Runs only on client-side (via .client suffix) to avoid SSR issues.
//
// This plugin ensures users stay logged in after browser refresh
// by calling authStore.checkAuth() during Nuxt app initialization.
// ============================================================

export default defineNuxtPlugin(async () => {
  const authStore = useAuthStore()

  try {
    await authStore.checkAuth()
  } catch (error) {
    console.warn("[Auth] hydration failed:", error)
  }
});
