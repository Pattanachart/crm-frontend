export default defineNuxtRouteMiddleware((to) => {
  // Redirect root to dashboard
  if (to.path === '/') {
    return navigateTo('/dashboard')
  }
})
