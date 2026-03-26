export default defineNuxtRouteMiddleware((to) => {
  // Skip redirect for auth pages
  if (to.path === '/login') return

  // Redirect root to dashboard
  if (to.path === '/') {
    return navigateTo('/dashboard')
  }
})
