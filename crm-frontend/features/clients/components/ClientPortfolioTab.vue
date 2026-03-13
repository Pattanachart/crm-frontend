<template>
    <div class="tab-pane">
        <div v-if="portfolios?.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div v-for="p in portfolios" :key="p.id" 
                 class="rounded-2xl p-5 bg-white dark:bg-slate-900/60 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                <!-- Card top: fund + GL -->
                <div class="flex justify-between items-center mb-3.5">
                    <div class="text-xs font-bold uppercase tracking-wide text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/10 px-2.5 py-1 rounded-md">
                        {{ p.assetClass }}
                    </div>
                    <div class="text-sm font-bold tabular-nums" :class="p.gainLoss >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'">
                        {{ p.gainLoss >= 0 ? '+' : '' }}{{ formatAUM(p.gainLoss) }}
                        <span class="text-xs font-semibold opacity-80 ml-1">({{ formatPercent(p.gainLossPercent) }})</span>
                    </div>
                </div>
                <!-- Fund name -->
                <div class="text-sm font-bold text-slate-900 dark:text-white mb-1">{{ p.fundName }}</div>
                <div class="text-xs text-slate-400 dark:text-slate-500 mb-3.5">{{ p.fundCode }}</div>
                <!-- Stats grid -->
                <div class="grid grid-cols-2 gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 mb-3">
                    <div class="flex flex-col gap-1">
                        <span class="text-xs uppercase tracking-wide font-semibold text-slate-400 dark:text-slate-500">Market Value</span>
                        <span class="text-sm font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                            {{ formatAUM(p.marketValue) }}
                        </span>
                    </div>
                    <div class="flex flex-col gap-1">
                        <span class="text-xs uppercase tracking-wide font-semibold text-slate-400 dark:text-slate-500">Cost Value</span>
                        <span class="text-sm font-bold tabular-nums text-slate-700 dark:text-slate-300">
                            {{ formatAUM(p.costValue) }}
                        </span>
                    </div>
                    <div class="flex flex-col gap-1">
                        <span class="text-xs uppercase tracking-wide font-semibold text-slate-400 dark:text-slate-500">Units</span>
                        <span class="text-sm font-bold tabular-nums text-slate-700 dark:text-slate-300">
                            {{ p.units.toLocaleString('th-TH', { maximumFractionDigits: 4 }) }}
                        </span>
                    </div>
                    <div class="flex flex-col gap-1">
                        <span class="text-xs uppercase tracking-wide font-semibold text-slate-400 dark:text-slate-500">NAV/Unit</span>
                        <span class="text-sm font-bold tabular-nums text-slate-700 dark:text-slate-300">
                            {{ formatCurrency(p.nav) }}
                        </span>
                    </div>
                </div>
                <div class="text-xs text-slate-400 dark:text-slate-500">
                    Updated {{ formatRelative(p.lastUpdated) }}
                </div>
            </div>
        </div>
        <div v-else class="flex flex-col items-center justify-center py-20 px-4 text-center w-full col-span-full">
            <div class="w-16 h-16 rounded-3xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-300 dark:text-slate-700 mb-4">
                <CRMIcons.PortfolioChart class="w-8 h-8" />
            </div>
            <h3 class="text-base font-bold text-slate-900 dark:text-slate-200 m-0">No holdings found</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">This client doesn't have any active investment portfolios at the moment.</p>
        </div>
    </div>
</template>

<script setup lang="ts">
import { formatAUM, formatCurrency, formatPercent } from '@/shared/utils/formatCurrency'
import { formatRelative } from '@/shared/utils/formatDate'
import { CRMIcons } from '@/components/common/icons'
import type { Portfolio } from '@/features/portfolios/types'

defineProps<{
    portfolios: Portfolio[]
}>()
</script>
