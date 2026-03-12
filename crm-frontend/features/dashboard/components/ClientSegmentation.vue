<template>
    <div class="seg-chart">
        <div class="seg-header">
            <span class="seg-title">Client Segmentation</span>
            <span class="seg-total">{{ totalClients.toLocaleString() }} clients</span>
        </div>

        <!-- Donut-style bar -->
        <div class="seg-bar">
            <div v-for="seg in segments" :key="seg.name" class="seg-bar-item" :style="{
                width: seg.value + '%',
                background: seg.color,
            }" :title="`${seg.name}: ${seg.value.toFixed(1)}%`" />
        </div>

        <!-- Legend -->
        <div class="seg-legend">
            <div v-for="seg in segments" :key="seg.name" class="seg-legend-item">
                <div class="seg-dot" :style="{ background: seg.color }" />
                <div class="seg-info">
                    <div class="seg-name">{{ seg.name }}</div>
                    <div class="seg-stats">
                        <span class="seg-count">{{ Math.round(seg.value * 10) }}%</span>
                    </div>
                </div>
                <div class="seg-pct" :style="{ color: seg.color }">
                    {{ seg.value.toFixed(1) }}%
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { Segment } from '@/features/dashboard/types/dashboard'

const props = defineProps<{
    segments: readonly Segment[]
}>()

// Mock total clients since new format doesn't have count
const totalClients = computed(() => 1842)
</script>

<style scoped>
.seg-chart {
    @apply bg-white dark:bg-slate-900/50;
    border: none;
    border-radius: 16px;
    padding: 20px;
}

.seg-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 16px;
}

.seg-title {
    font-size: 14px;
    font-weight: 600;
    @apply text-slate-900 dark:text-slate-100;
}

.seg-total {
    font-size: 12px;
    @apply text-slate-400 dark:text-slate-500;
}

/* Stacked bar */
.seg-bar {
    display: flex;
    height: 8px;
    border-radius: 99px;
    overflow: hidden;
    gap: 2px;
    margin-bottom: 20px;
}

.seg-bar-item {
    border-radius: 99px;
    transition: opacity 0.2s;
}

.seg-bar-item:hover {
    opacity: 0.8;
}

/* Legend */
.seg-legend {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.seg-legend-item {
    display: flex;
    align-items: center;
    gap: 10px;
}

.seg-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
}

.seg-info {
    flex: 1;
}

.seg-name {
    font-size: 13px;
    font-weight: 500;
    @apply text-slate-700 dark:text-slate-300;
    line-height: 1;
}

.seg-stats {
    display: flex;
    gap: 8px;
    margin-top: 3px;
}

.seg-count {
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-500;
}

.seg-aum {
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-500;
}

.seg-pct {
    font-size: 14px;
    font-weight: 700;
}
</style>
