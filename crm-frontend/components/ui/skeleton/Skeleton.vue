<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from '~/shared/utils/cn'

interface SkeletonProps {
  width?: string
  height?: string  
  rounded?: string
  variant?: 'shimmer'
  class?: string
}

const props = withDefaults(defineProps<SkeletonProps>(), {
  variant: 'shimmer'
})
</script>

<template>
  <div
    :class="cn('skeleton shimmer transition-all duration-200', props.class)"
    :style="{ 
      width: props.width, 
      height: props.height, 
      borderRadius: props.rounded 
    }"
    role="presentation"
    aria-label="Loading content"
  />
</template>

<style scoped>
.skeleton {
  background: hsl(var(--skeleton-base, var(--muted)));
}

.shimmer {
  background: linear-gradient(
    90deg,
    hsl(var(--skeleton-base, var(--muted))) 25%,
    hsl(var(--skeleton-highlight, var(--muted-foreground) / 0.2)) 37%,
    hsl(var(--skeleton-base, var(--muted))) 63%
  );
  background-size: 400% 100%;
  animation: shimmer 1.8s linear infinite;
}

@keyframes shimmer {
  0% { background-position: 100% 0 }
  100% { background-position: -100% 0 }
}

/* Smooth transitions */
.skeleton-enter-active,
.skeleton-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.skeleton-enter-from,
.skeleton-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

@media (prefers-reduced-motion: reduce) {
  .shimmer {
    animation: none;
  }
}
</style>
