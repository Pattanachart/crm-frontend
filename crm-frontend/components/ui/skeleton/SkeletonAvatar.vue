<script setup lang="ts">
import { cn } from '~/shared/utils/cn'

interface Props {
  size?: 'sm' | 'md' | 'lg'
  class?: string
}

const sizes = {
  sm: '32px',
  md: '40px', 
  lg: '48px'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md'
})
</script>

<template>
  <Skeleton 
    :width="sizes[size]"
    :height="sizes[size]"
    rounded="50%"
    :class="props.class"
  />
</template>
