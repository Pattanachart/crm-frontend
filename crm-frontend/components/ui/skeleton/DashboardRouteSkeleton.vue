<script setup lang="ts">
import { cn } from '~/shared/utils/cn'
</script>

<template>
  <div class="dashboard-route-skeleton">
    <!-- KPI Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div v-for="i in 4" :key="i" class="p-6 border rounded-lg">
        <div class="space-y-3">
          <Skeleton height="20px" width="40px" rounded="8px" />
          <Skeleton height="16px" width="60%" />
          <Skeleton height="24px" width="40%" />
        </div>
      </div>
    </div>
    
    <!-- Charts and content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-4">
        <SkeletonBlock height="200px" />
        <SkeletonBlock height="300px" />
      </div>
      <div class="space-y-4">
        <SkeletonBlock height="150px" />
        <SkeletonBlock height="200px" />
      </div>
    </div>
  </div>
</template>
