<script setup lang="ts">
import { cn } from '~/shared/utils/cn'

interface Props {
  visibleRows?: number
  rowHeight?: string
  columns?: number
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  visibleRows: 10,
  rowHeight: '44px',
  columns: 6
})

// Calculate column widths based on typical table layout
const columnWidths = computed(() => {
  const widths = ['25%', '20%', '15%', '15%', '10%', '10%']
  return widths.slice(0, props.columns)
})
</script>

<template>
  <div :class="cn('virtual-table-skeleton', props.class)">
    <!-- Header -->
    <div class="table-header flex border-b p-4">
      <Skeleton 
        v-for="col in columns" 
        :key="col"
        height="16px" 
        :width="columnWidths[col - 1]" 
      />
    </div>
    
    <!-- Virtual rows -->
    <div 
      v-for="row in visibleRows" 
      :key="row"
      class="flex border-b p-4"
      :style="{ height: rowHeight }"
    >
      <Skeleton 
        v-for="col in columns" 
        :key="col"
        height="16px" 
        :width="columnWidths[col - 1]" 
      />
    </div>
  </div>
</template>
