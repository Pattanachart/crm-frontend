<script setup lang="ts">
import { cn } from '~/shared/utils/cn'

interface Props {
  lines?: number
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  lines: 3
})
</script>

<template>
  <div :class="cn('space-y-2', props.class)">
    <Skeleton 
      v-for="i in lines" 
      :key="i"
      height="16px"
      :width="i === lines ? '75%' : '100%'"
      rounded="4px"
    />
  </div>
</template>
