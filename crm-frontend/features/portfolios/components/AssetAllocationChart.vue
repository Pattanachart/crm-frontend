<template>
  <div class="allocation-card bg-white dark:bg-slate-900/60 p-6 rounded-[20px] shadow-sm">
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Asset Allocation</h3>
      <div class="text-[10px] font-bold text-slate-400">Total Portfolio</div>
    </div>

    <div class="flex flex-col md:flex-row items-center gap-8">
      <!-- Donut Chart -->
      <div class="relative w-48 h-48 flex-shrink-0">
        <svg viewBox="0 0 100 100" class="w-full h-full transform -rotate-90">
          <circle 
            v-for="(item, i) in data" 
            :key="i"
            cx="50" 
            cy="50" 
            r="40" 
            fill="transparent" 
            :stroke="item.color" 
            stroke-width="12" 
            :stroke-dasharray="getDashArray(item.percent)"
            :stroke-dashoffset="getOffset(i)"
            class="transition-all duration-1000 ease-out"
          />
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center">
            <span class="text-[10px] font-bold text-slate-400 uppercase">AUM</span>
            <span class="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">100%</span>
        </div>
      </div>

      <!-- Legend -->
      <div class="flex-1 grid grid-cols-1 gap-3 w-full">
        <div v-for="item in data" :key="item.name" class="flex items-center justify-between group">
          <div class="flex items-center gap-3">
            <div class="w-2.5 h-2.5 rounded-full" :style="{ background: item.color }"></div>
            <span class="text-sm font-bold text-slate-700 dark:text-slate-300">{{ item.name }}</span>
          </div>
          <div class="flex flex-col items-end">
            <span class="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">{{ item.percent.toFixed(1) }}%</span>
            <span class="text-[10px] font-bold text-slate-400 tabular-nums">{{ formatAUM(item.value) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatAUM } from '@/shared/utils/formatCurrency'

interface AllocationItem {
  name: string
  value: number
  percent: number
  color: string
}

const props = defineProps<{
  data: AllocationItem[]
}>()

// SVG stroke-dasharray works based on the circumference. 
// For r=40, circumference is 2 * PI * 40 ≈ 251.327
const CIRCUMFERENCE = 2 * Math.PI * 40;

const getDashArray = (percent: number) => {
  const value = (percent / 100) * CIRCUMFERENCE;
  return `${value} ${CIRCUMFERENCE}`;
};

const getOffset = (index: number) => {
  let accumulatedPercent = 0;
  for (let i = 0; i < index; i++) {
    accumulatedPercent += props.data?.[i]?.percent || 0;
  }
  return -(accumulatedPercent / 100) * CIRCUMFERENCE;
};
</script>
