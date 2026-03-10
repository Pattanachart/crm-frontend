<script setup lang="ts">
definePageMeta({
  layout: 'default'
})
</script>

<template>
  <div>
    <h1 class="text-xl font-bold text-gray-800 dark:text-gray-200 mb-6">Communications</h1>
    
    <div class="bg-white dark:bg-slate-900/50 p-6 rounded-lg shadow border border-slate-200 dark:border-slate-800">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-lg font-semibold text-gray-800 dark:text-gray-200">Communication Log</h2>
        <button class="bg-blue-600 dark:bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors">
          Add Communication
        </button>
      </div>
      
      <div class="text-gray-500 dark:text-gray-400 text-center py-8">
        No communications found.
      </div>
    </div>
  </div>
</template>
