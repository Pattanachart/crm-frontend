<template>
  <div class="performance-chart h-full flex flex-col">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-4">
        <label class="flex items-center gap-2 cursor-pointer group">
          <input type="checkbox" v-model="showTotal" class="hidden" />
          <div class="w-3 h-3 rounded-full border-2 border-indigo-500 transition-all" :class="showTotal ? 'bg-indigo-500' : 'bg-transparent'"></div>
          <span class="text-[11px] font-bold text-slate-500 group-hover:text-slate-700">Total AUM</span>
        </label>
        <label class="flex items-center gap-2 cursor-pointer group">
          <input type="checkbox" v-model="showBench" class="hidden" />
          <div class="w-3 h-3 rounded-full border-2 border-emerald-500 transition-all" :class="showBench ? 'bg-emerald-500' : 'bg-transparent'"></div>
          <span class="text-[11px] font-bold text-slate-500 group-hover:text-slate-700">Benchmark</span>
        </label>
      </div>
      <div class="text-[10px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-md">
        Outperforming by +1.2%
      </div>
    </div>

    <div class="flex-1 relative" ref="containerRef">
      <svg v-if="data.length" class="w-full h-full overflow-visible">
        <!-- Main Line -->
        <path v-if="showTotal" :d="mainPath" fill="none" stroke="#6366f1" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="chart-line" />
        
        <!-- Benchmark Line -->
        <path v-if="showBench" :d="benchPath" fill="none" stroke="#10b981" stroke-width="1.5" stroke-dasharray="4 4" stroke-linecap="round" stroke-linejoin="round" class="chart-line-muted" />

        <!-- Area Gradient -->
        <path v-if="showTotal" :d="areaPath" fill="url(#perfGradient)" />

        <defs>
          <linearGradient id="perfGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6366f1" stop-opacity="0.15" />
            <stop offset="100%" stop-color="#6366f1" stop-opacity="0" />
          </linearGradient>
        </defs>

        <g v-if="hoverPoint" class="tracking-line">
            <line :x1="xScale(hoverIndex!)" y1="0" :x2="xScale(hoverIndex!)" :y2="height" stroke="#6366f1" stroke-width="1" stroke-dasharray="2 2" />
            <circle :cx="xScale(hoverIndex!)" :cy="yScale(hoverPoint.totalAUM)" r="5" fill="#6366f1" stroke="white" stroke-width="2" />
        </g>
      </svg>
      
      <!-- Hover Overlay -->
      <div class="absolute inset-0 z-10" @mousemove="onMouseMove" @mouseleave="hoverIndex = null"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AUMDataPoint } from '@/features/clients/types'

const props = defineProps<{
  data: readonly AUMDataPoint[]
}>()

const containerRef = ref<HTMLElement | null>(null)
const width = ref(600)
const height = ref(200)
const hoverIndex = ref<number | null>(null)

const showTotal = ref(true)
const showBench = ref(true)

const padding = { top: 10, bottom: 20, left: 0, right: 0 }

const hoverPoint = computed(() => {
    if (hoverIndex.value === null || !props.data[hoverIndex.value]) return null
    return props.data[hoverIndex.value]
})

const xScale = (i: number) => {
    const space = (width.value - padding.left - padding.right) / (props.data.length - 1)
    return padding.left + i * space
}

const minAUM = computed(() => Math.min(...props.data.map(d => d.totalAUM)) * 0.95)
const maxAUM = computed(() => Math.max(...props.data.map(d => d.totalAUM)) * 1.05)

const yScale = (val: number) => {
    const range = maxAUM.value - minAUM.value
    const h = height.value - padding.top - padding.bottom
    return height.value - padding.bottom - ((val - minAUM.value) / range) * h
}

const mainPath = computed(() => {
    return props.data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(d.totalAUM)}`).join(' ')
})

const benchPath = computed(() => {
    // Simulated benchmark: starts at same point but has different volatility
    const startVal = props.data[0]?.totalAUM || 100
    return props.data.map((d, i) => {
        const factor = 1 + (Math.sin(i * 1.5) * 0.02) + (i * 0.005)
        return `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(startVal * factor)}`
    }).join(' ')
})

const areaPath = computed(() => {
    const line = mainPath.value
    if (!line) return ''
    return `${line} L ${xScale(props.data.length - 1)} ${height.value} L ${xScale(0)} ${height.value} Z`
})

const onMouseMove = (e: MouseEvent) => {
    if (!containerRef.value) return
    const rect = containerRef.value.getBoundingClientRect()
    const x = e.clientX - rect.left
    const i = Math.round(x / ((width.value - padding.left - padding.right) / (props.data.length - 1)))
    if (i >= 0 && i < props.data.length) {
        hoverIndex.value = i
    }
}

onMounted(() => {
    if (containerRef.value) {
        width.value = containerRef.value.clientWidth
        height.value = containerRef.value.clientHeight
    }
})
</script>

<style scoped>
.chart-line {
    transition: d 0.3s ease;
}
.tracking-line {
    pointer-events: none;
}
</style>
