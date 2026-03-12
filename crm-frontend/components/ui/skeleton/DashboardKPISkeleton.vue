<script setup lang="ts">
import { cn } from '~/shared/utils/cn'
import Skeleton from './Skeleton.vue'
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    <div v-for="i in 4" :key="i" class="p-6 border rounded-lg">
      <div class="space-y-3">
        <Skeleton height="20px" width="40px" rounded="8px" />
        <Skeleton height="16px" width="60%" />
        <Skeleton height="24px" width="40%" />
      </div>
    </div>
  </div>
</template>
