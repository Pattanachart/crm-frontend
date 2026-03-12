<script setup lang="ts">
import { cn } from '~/shared/utils/cn'
</script>

<template>
  <div class="client-route-skeleton">
    <!-- Page header skeleton -->
    <div class="page-header-skeleton mb-6">
      <Skeleton height="32px" width="200px" class="mb-2" />
      <Skeleton height="16px" width="400px" />
    </div>
    
    <!-- Client table skeleton -->
    <div class="min-h-[400px]">
      <VirtualTableSkeleton :visible-rows="8" :columns="6" />
    </div>
  </div>
</template>
