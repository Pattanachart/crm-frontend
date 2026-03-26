<template>
  <div class="auth-layout" :class="{ dark: colorMode.value === 'dark' }">
    <slot />
  </div>
</template>

<script setup lang="ts">
const colorMode = useColorMode()
</script>

<style scoped>
.auth-layout {
  min-height: 100vh;
  @apply bg-slate-50 dark:bg-slate-950;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
</style>
