<script setup lang="ts">
import { cn } from '~/shared/utils/cn'

const progress = ref(0)

const start = () => {
  progress.value = 0
  const interval = setInterval(() => {
    if (progress.value < 90) {
      progress.value += Math.random() * 30
    }
  }, 100)
  
  return () => clearInterval(interval)
}

const finish = () => {
  progress.value = 100
  setTimeout(() => {
    progress.value = 0
  }, 200)
}

// Expose methods globally
defineExpose({ start, finish })
</script>

<template>
  <div class="global-loading-bar">
    <div 
      class="loading-progress"
      :style="{ width: `${progress}%` }"
    />
  </div>
</template>

<style scoped>
.global-loading-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.1);
}

.loading-progress {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6);
  transition: width 0.3s ease;
}
</style>
