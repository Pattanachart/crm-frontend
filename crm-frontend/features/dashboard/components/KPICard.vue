<template>
    <Card class="kpi-card" :class="[`kpi-card--${variant}`]">
        <CardHeader class="kpi-top">
            <div class="kpi-icon-wrap" :style="{ background: iconBg }">
                <component :is="resolvedIcon" class="kpi-icon-svg" aria-hidden="true" />
            </div>
            <div v-if="trend !== undefined" class="kpi-trend" :class="trend >= 0 ? 'trend-up' : 'trend-down'">
                <component :is="trend >= 0 ? CRMIcons.AUMGrowth : CRMIcons.SortDesc" class="trend-arrow"
                    aria-hidden="true" />
                {{ Math.abs(trend).toFixed(1) }}%
            </div>
        </CardHeader>
        <CardContent>
            <div class="kpi-value">{{ formattedValue }}</div>
            <CardTitle class="kpi-label">{{ label }}</CardTitle>
            <p v-if="subtext" class="kpi-subtext">{{ subtext }}</p>
        </CardContent>
    </Card>
</template>

<script setup lang="ts"> 
import { CRMIcons, type CRMIconKey } from '@/components/common/icons/crm-icons'

import { computed } from 'vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'

import { formatAUM, formatNumber } from '@/shared/utils/formatCurrency'


interface Props {
    label: string
    value: number | string
    iconKey?: CRMIconKey
    iconBg?: string
    trend?: number
    subtext?: string
    format?: 'number' | 'aum' | 'percent' | 'text'
    variant?: 'default' | 'highlight'
}

const props = withDefaults(defineProps<Props>(), {
    iconKey: 'Dashboard',
    iconBg: 'rgba(99,102,241,0.15)',
    format: 'number',
    variant: 'default',
})

const resolvedIcon = computed(() => CRMIcons[props.iconKey])

const formattedValue = computed(() => {
    if (typeof props.value === 'string') return props.value
    switch (props.format) {
        case 'aum': return formatAUM(props.value)
        case 'percent': return `${props.value.toFixed(1)}%`
        case 'text': return String(props.value)
        default: return formatNumber(props.value)
    }
})
</script>

<style scoped>
.kpi-card {
    @apply bg-white border border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
    border-radius: 16px !important;
    padding: 0 !important;
    transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
    cursor: default;
}

.kpi-card:hover {
    transform: translateY(-2px);
    @apply border-indigo-200 shadow-lg shadow-indigo-100/50 dark:border-indigo-500/30 dark:shadow-xl dark:shadow-black/30;
}

.kpi-card--highlight {
    @apply bg-gradient-to-br from-indigo-50/80 to-purple-50/80 border-indigo-200 dark:from-indigo-900/20 dark:to-purple-900/10 dark:border-indigo-500/30;
}

.kpi-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    padding: 20px 20px 8px !important;
    gap: 0;
}

.kpi-icon-wrap {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.kpi-icon-svg {
    width: 22px;
    height: 22px;
    @apply text-slate-700 dark:text-white/80;
    stroke-width: 1.75;
}

.kpi-trend {
    display: flex;
    align-items: center;
    gap: 3px;
    font-size: 12px;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 20px;
}

.trend-arrow {
    width: 12px;
    height: 12px;
}

.trend-up {
    @apply text-emerald-600 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-500/10;
}

.trend-down {
    @apply text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-500/10;
}

/* CardContent padding override */
:deep(.kpi-card > div:last-child) {
    padding: 0 20px 20px !important;
}

.kpi-value {
    font-size: 28px;
    font-weight: 800;
    @apply text-slate-900 dark:text-slate-50;
    line-height: 1;
    letter-spacing: -0.5px;
    margin-bottom: 6px;
}

.kpi-label {
    font-size: 13px !important;
    font-weight: 500 !important;
    @apply text-slate-500 dark:text-white/50;
    line-height: 1.3 !important;
}

.kpi-subtext {
    font-size: 12px;
    @apply text-slate-400 dark:text-white/30;
    margin-top: 4px;
}
</style>
