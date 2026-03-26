<script setup lang="ts">
import { cn } from '~/shared/utils/cn'

interface Props {
  width?: string
  height?: string
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  width: '100%',
  height: '200px'
})
</script>

<template>
  <Skeleton 
    :width="props.width"
    :height="props.height"
    rounded="8px"
    :class="props.class"
  />
</template>
