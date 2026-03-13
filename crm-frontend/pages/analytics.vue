<template>
  <div class="analytics-page space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Analytics</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Portfolio intelligence & asset distribution insights</p>
      </div>
      
      <div class="flex items-center gap-3">
        <button class="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-all shadow-sm">
          <CRMIcons.Filter class="w-4 h-4" />
          <span>All Clients</span>
        </button>
      </div>
    </div>

    <!-- Stats Overview -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="stat-card bg-indigo-600 p-5 rounded-[20px] text-white shadow-lg shadow-indigo-500/20 relative overflow-hidden group">
            <CRMIcons.Portfolio class="absolute -right-2 -bottom-2 w-24 h-24 opacity-10 group-hover:scale-110 transition-transform" />
            <span class="text-[10px] uppercase font-bold opacity-80 tracking-wider">Total Portfolio AUM</span>
            <div class="text-2xl font-extrabold mt-1 tabular-nums">{{ formatAUM(totalMarketValue) }}</div>
            <div class="flex items-center gap-1.5 mt-2 text-[11px] font-bold">
                <CRMIcons.TrendingUp class="w-3.5 h-3.5" />
                <span>+4.2% from last month</span>
            </div>
        </div>

        <div class="stat-card bg-white dark:bg-slate-900/60 p-5 rounded-[20px] shadow-sm border border-slate-100 dark:border-slate-800">
            <span class="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Unrealized P/L</span>
            <div class="text-2xl font-extrabold mt-1 tabular-nums" :class="totalGainLoss >= 0 ? 'text-emerald-500' : 'text-red-500'">
                {{ totalGainLoss >= 0 ? '+' : '' }}{{ formatAUM(totalGainLoss) }}
            </div>
            <div class="text-[11px] font-bold text-slate-400 mt-2">Aggregated across all assets</div>
        </div>

        <div class="stat-card bg-white dark:bg-slate-900/60 p-5 rounded-[20px] shadow-sm border border-slate-100 dark:border-slate-800">
            <span class="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Overall Return</span>
            <div class="text-2xl font-extrabold mt-1 tabular-nums" :class="overallGainLossPercent >= 0 ? 'text-emerald-500' : 'text-red-500'">
                {{ overallGainLossPercent >= 0 ? '+' : '' }}{{ overallGainLossPercent.toFixed(2) }}%
            </div>
            <div class="text-[11px] font-bold text-slate-400 mt-2">Weighted average return</div>
        </div>

        <div class="stat-card bg-white dark:bg-slate-900/60 p-5 rounded-[20px] shadow-sm border border-slate-100 dark:border-slate-800 text-center flex flex-col items-center justify-center">
            <div class="text-xs font-bold text-slate-400">Yield to Maturity</div>
            <div class="text-2xl font-extrabold mt-0.5 text-slate-900 dark:text-white tabular-nums">3.85%</div>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Asset Allocation -->
        <div class="lg:col-span-5">
            <AssetAllocationChart :data="assetAllocation" />
        </div>

        <!-- Portfolio Growth / Performance -->
        <div class="lg:col-span-7 bg-white dark:bg-slate-900/60 p-6 rounded-[20px] shadow-sm flex flex-col">
            <div class="flex items-center justify-between mb-6">
                <div>
                    <h3 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">AUM Growth Performance</h3>
                    <p class="text-[10px] text-slate-400 mt-0.5">Aggregated performance vs. Benchmark</p>
                </div>
                <div class="flex gap-2">
                    <button class="px-2 py-1 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">1Y</button>
                    <button class="px-2 py-1 rounded-md text-[10px] font-bold text-slate-400">ALL</button>
                </div>
            </div>
            
            <div class="flex-1">
                <PerformanceTrendChart v-if="aumHistory.length" :data="aumHistory" />
                <div v-else class="h-full flex flex-col items-center justify-center opacity-50">
                    <CRMIcons.Analytics class="w-12 h-12 text-slate-200 dark:text-slate-800 mb-3" />
                    <p class="text-sm text-slate-400 font-medium italic">Loading historical performance...</p>
                </div>
            </div>
        </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePortfolioStore } from '@/features/portfolios/store/portfolioStore'
import { useDashboardStore } from '@/features/dashboard/store/dashboardStore'
import { CRMIcons } from '@/components/common/icons'
import { formatAUM } from '@/shared/utils/formatCurrency'
import AssetAllocationChart from '@/features/portfolios/components/AssetAllocationChart.vue'
import PerformanceTrendChart from '@/features/portfolios/components/PerformanceTrendChart.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Analytics — SolutionCRM' })

const portfolioStore = usePortfolioStore()
const dashStore = useDashboardStore()

const { assetAllocation, totalMarketValue, totalGainLoss, overallGainLossPercent } = storeToRefs(portfolioStore)
const { aumHistory } = storeToRefs(dashStore)

onMounted(() => {
  portfolioStore.fetchPortfolios()
  if (!aumHistory.value.length) {
    dashStore.fetchAll()
  }
})
</script>

<style scoped>
.analytics-page {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
