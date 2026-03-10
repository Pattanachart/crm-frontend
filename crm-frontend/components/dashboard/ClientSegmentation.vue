<template>
    <div class="seg-chart">
        <div class="seg-header">
            <span class="seg-title">Client Segmentation</span>
            <span class="seg-total">{{ totalClients.toLocaleString() }} clients</span>
        </div>

        <!-- Donut-style bar -->
        <div class="seg-bar">
            <div v-for="seg in segments" :key="seg.segment" class="seg-bar-item" :style="{
                width: seg.percent + '%',
                background: SEGMENT_CONFIG[seg.segment].color,
            }" :title="`${seg.segment}: ${seg.percent.toFixed(1)}%`" />
        </div>

        <!-- Legend -->
        <div class="seg-legend">
            <div v-for="seg in segments" :key="seg.segment" class="seg-legend-item">
                <div class="seg-dot" :style="{ background: SEGMENT_CONFIG[seg.segment].color }" />
                <div class="seg-info">
                    <div class="seg-name">{{ seg.segment }}</div>
                    <div class="seg-stats">
                        <span class="seg-count">{{ seg.count.toLocaleString() }}</span>
                        <span class="seg-aum">{{ formatAUM(seg.aum) }}</span>
                    </div>
                </div>
                <div class="seg-pct" :style="{ color: SEGMENT_CONFIG[seg.segment].color }">
                    {{ seg.percent.toFixed(1) }}%
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { SEGMENT_CONFIG } from '~/constants'
import { formatAUM } from '~/utils/formatCurrency'
import type { SegmentDistribution } from '~/types/client'

const props = defineProps<{
    segments: SegmentDistribution[]
}>()

const totalClients = computed(() => props.segments.reduce((s, x) => s + x.count, 0))
</script>

<style scoped>
.seg-chart {
    @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
    border: 1px solid;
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
