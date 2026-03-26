<script setup lang="ts">
import { cn } from '~/shared/utils/cn'
</script>

<template>
  <div class="route-skeleton">
    <!-- Page header skeleton -->
    <div class="page-header-skeleton mb-6">
      <Skeleton height="32px" width="200px" class="mb-2" />
      <Skeleton height="16px" width="400px" />
    </div>
    
    <!-- Content area skeleton -->
    <div class="content-skeleton">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Main content skeleton -->
        <div class="lg:col-span-2 space-y-4">
          <SkeletonBlock height="200px" />
          <SkeletonBlock height="300px" />
        </div>
        
        <!-- Sidebar skeleton -->
        <div class="space-y-4">
          <SkeletonBlock height="150px" />
          <SkeletonBlock height="200px" />
        </div>
      </div>
    </div>
  </div>
</template>
