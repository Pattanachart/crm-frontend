<template>
  <div class="flex gap-1 bg-white dark:bg-slate-900/60 rounded-2xl p-1.5 shadow-sm border border-slate-100 dark:border-slate-800">
    <button 
      v-for="tab in tabs" 
      :key="tab.key" 
      class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 border-none group"
      :class="[
        modelValue === tab.key 
          ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400' 
          : 'bg-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'
      ]"
      @click="$emit('update:modelValue', tab.key)"
    >
      <component 
        :is="CRMIcons[tab.iconKey]" 
        class="w-4 h-4 transition-transform group-hover:scale-110" 
        aria-hidden="true" 
      />
      {{ tab.label }}
      <span 
        v-if="tab.count !== undefined" 
        class="text-[10px] font-bold px-1.5 py-0.5 rounded-full transition-colors"
        :class="[
          modelValue === tab.key 
            ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400' 
            : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
        ]"
      >
        {{ tab.count }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { CRMIcons, type CRMIconKey } from '@/components/common/icons'

interface TabItem {
  key: string
  label: string
  iconKey: CRMIconKey
  count?: number
}

defineProps<{
  modelValue: string
  tabs: TabItem[]
}>()

defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()
</script>
