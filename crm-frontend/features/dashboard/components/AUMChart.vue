<template>
    <div class="aum-chart">
        <div class="chart-header">
            <div>
                <div class="chart-title">AUM History</div>
                <div class="chart-subtitle">12-month total assets under management</div>
            </div>
            <div class="chart-legend">
                <span class="legend-item"><span class="legend-dot" style="background:#6366f1"></span> Total AUM</span>
                <span class="legend-item"><span class="legend-dot" style="background:#22c55e"></span> Inflow</span>
                <span class="legend-item"><span class="legend-dot" style="background:#ef4444"></span> Redemption</span>
            </div>
        </div>

        <!-- SVG Chart -->
        <div class="chart-area" ref="chartRef">
            <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" class="chart-svg">
                <!-- Grid lines -->
                <g class="grid">
                    <line v-for="(tick, i) in yTicks" :key="i" :x1="paddingLeft" :y1="yScale(tick)"
                        :x2="width - paddingRight" :y2="yScale(tick)" stroke-width="1" class="chart-grid-line" />
                </g>

                <!-- AUM Area Fill -->
                <path :d="aumAreaPath" fill="url(#aumGradient)" opacity="0.4" />

                <!-- AUM Line -->
                <path :d="aumLinePath" fill="none" stroke="#6366f1" stroke-width="2.5" stroke-linecap="round"
                    stroke-linejoin="round" />

                <!-- Inflow Line -->
                <path :d="inflowLinePath" fill="none" stroke="#22c55e" stroke-width="1.5" stroke-dasharray="4 3"
                    stroke-linecap="round" stroke-linejoin="round" />

                <!-- Redemption Line -->
                <path :d="redemptionLinePath" fill="none" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="4 3"
                    stroke-linecap="round" stroke-linejoin="round" />

                <!-- Data Points -->
                <template v-for="(d, i) in (data || [])" :key="`pt-${i}`">
                    <circle v-if="d && d.totalAUM !== undefined && d.totalAUM !== null && !isNaN(d.totalAUM)"
                        :cx="xScale(i)" :cy="yScale(d.totalAUM || 0)" r="4" fill="#6366f1" stroke-width="2"
                        class="chart-dot">
                        <title>{{ d.month }}: {{ formatAUM(d.totalAUM) }}</title>
                    </circle>
                </template>

                <!-- X Axis Labels -->
                <template v-for="(d, i) in (data || [])" :key="`lbl-${i}`">
                    <text v-if="d && d.month" :x="xScale(i)" :y="height - 8" text-anchor="middle" font-size="10"
                        class="chart-label">{{ formatMonth(d.month) }}</text>
                </template>

                <!-- Y Axis Labels -->
                <text v-for="(tick, i) in yTicks" :key="`ytick-${i}`" :x="paddingLeft - 8" :y="yScale(tick) + 4"
                    text-anchor="end" font-size="10" class="chart-label">{{ formatAxes(tick) }}</text>

                <!-- Gradient Def -->
                <defs>
                    <linearGradient id="aumGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#6366f1" stop-opacity="0.5" />
                        <stop offset="100%" stop-color="#6366f1" stop-opacity="0" />
                    </linearGradient>
                </defs>
            </svg>
        </div>
    </div>
</template>

<script setup lang="ts">
import { formatAUM } from '@/shared/utils/formatCurrency'
import type { AUMDataPoint } from '@/features/clients/types'

const props = defineProps<{
    data: readonly AUMDataPoint[]
}>()

const width = 560
const height = 220
const paddingLeft = 52
const paddingRight = 16
const paddingTop = 16
const paddingBottom = 28

// ── Scales ──────────────────────────────────────────────────
const allValues = computed(() => props.data?.flatMap(d => [d.totalAUM, d.newInflow, d.redemption]) || [])
const maxVal = computed(() => {
    const values = allValues.value.filter(v => v !== undefined && v !== null && !isNaN(v));
    return values.length > 0 ? Math.max(...values) * 1.1 : 100;
})
const minVal = computed(() => 0)

function xScale(i: number): number {
    const n = (props.data?.length || 1) - 1
    if (n === 0) return paddingLeft
    return paddingLeft + (i / n) * (width - paddingLeft - paddingRight)
}

function yScale(v: number): number {
    return paddingTop + (1 - (v - minVal.value) / (maxVal.value - minVal.value)) * (height - paddingTop - paddingBottom)
}

// ── Path Generators ──────────────────────────────────────────
function linePath(mapper: (d: AUMDataPoint) => number): string {
    if (!props.data?.length) return ''
    return props.data.map((d, i) => {
        const value = mapper(d);
        if (value === undefined || value === null || isNaN(value)) return '';
        return `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(value)}`;
    }).filter(Boolean).join(' ')
}

const aumLinePath = computed(() => linePath(d => d.totalAUM))
const inflowLinePath = computed(() => linePath(d => d.newInflow))
const redemptionLinePath = computed(() => linePath(d => d.redemption))

const aumAreaPath = computed(() => {
    if (!props.data?.length) return ''
    const validData = props.data.filter(d => d.totalAUM !== undefined && d.totalAUM !== null && !isNaN(d.totalAUM));
    if (!validData.length) return '';

    const line = validData.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(d.totalAUM)}`).join(' ')
    const n = validData.length - 1
    return `${line} L ${xScale(n)} ${yScale(0)} L ${xScale(0)} ${yScale(0)} Z`
})

// ── Y Ticks ──────────────────────────────────────────────────
const yTicks = computed(() => {
    const max = maxVal.value
    const step = Math.pow(10, Math.floor(Math.log10(max / 4)))
    const ticks: number[] = []
    for (let v = 0; v <= max; v += step * 4) ticks.push(v)
    return ticks.slice(0, 5)
})

// ── Formatters ───────────────────────────────────────────────
function formatAxes(v: number): string {
    if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)}B`
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)}M`
    if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`
    return String(v)
}

function formatMonth(m: string): string {
    const [, month] = m.split('-')
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return month ? months[parseInt(month) - 1] ?? m : m
}
</script>

<style scoped>
.aum-chart {
    @apply bg-white dark:bg-slate-900/50;
    border: none;
    border-radius: 16px;
    padding: 20px;
}

.chart-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;
}

.chart-title {
    font-size: 14px;
    font-weight: 600;
    @apply text-slate-900 dark:text-slate-100;
}

.chart-subtitle {
    font-size: 12px;
    @apply text-slate-500 dark:text-slate-400;
    margin-top: 3px;
}

.chart-legend {
    display: flex;
    gap: 14px;
    align-items: center;
}

.legend-item {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    @apply text-slate-500 dark:text-slate-400;
}

.legend-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
}

.chart-area {
    overflow: hidden;
}

.chart-svg {
    width: 100%;
    height: auto;
    overflow: visible;
}

.chart-dot {
    cursor: pointer;
    transition: r 0.2s;
    @apply stroke-white dark:stroke-slate-950;
}

.chart-dot:hover {
    r: 6;
}

.chart-grid-line {
    @apply stroke-slate-200 dark:stroke-slate-800;
}

.chart-label {
    @apply fill-slate-500 dark:fill-slate-400;
}
</style>
