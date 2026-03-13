<template>
  <div class="portfolio-table-wrap bg-white dark:bg-slate-900/60 rounded-[20px] overflow-hidden shadow-sm transition-all duration-300">
    <!-- ── Toolbar ──────────────────────────────────────── -->
    <div class="table-toolbar flex items-center gap-3 p-4 border-b border-slate-100 dark:border-slate-800/70 flex-wrap bg-slate-50/50 dark:bg-slate-900/30">
      <div class="search-box relative flex items-center group flex-1 min-w-[280px]">
        <CRMIcons.Search class="absolute left-3.5 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" aria-hidden="true" />
        <input 
          v-model="search" 
          type="text" 
          placeholder="Search funds or codes..."
          class="w-full pl-10 pr-10 py-2.5 bg-white border-slate-200 dark:bg-slate-800/50 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none border focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
          @input="onSearch" 
        />
      </div>

      <div class="filter-group flex items-center gap-2">
        <select v-model="assetFilter" class="select-filter" @change="applyFilters">
          <option value="">All Asset Classes</option>
          <option value="Equity">Equity</option>
          <option value="Fixed Income">Fixed Income</option>
          <option value="Money Market">Money Market</option>
          <option value="Alternative">Alternative</option>
          <option value="Property">Property</option>
        </select>
      </div>
    </div>

    <!-- ── Stats Header ────────────────────────────────── -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-0 border-b border-slate-100 dark:border-slate-800/70">
        <div class="p-4 border-r border-slate-100 dark:border-slate-800/70">
            <span class="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Market Value</span>
            <div class="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {{ formatAUM(totalMarketValue) }}
            </div>
        </div>
        <div class="p-4 border-r border-slate-100 dark:border-slate-800/70">
            <span class="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Unrealized P/L</span>
            <div class="text-xl font-extrabold mt-0.5 tabular-nums" :class="totalGainLoss >= 0 ? 'text-emerald-500' : 'text-red-500'">
                {{ totalGainLoss >= 0 ? '+' : '' }}{{ formatAUM(totalGainLoss) }}
            </div>
        </div>
        <div class="p-4">
            <span class="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Overall Return</span>
            <div class="text-xl font-extrabold mt-0.5 tabular-nums" :class="overallGainLossPercent >= 0 ? 'text-emerald-500' : 'text-red-500'">
                {{ overallGainLossPercent >= 0 ? '+' : '' }}{{ overallGainLossPercent.toFixed(2) }}%
            </div>
        </div>
    </div>

    <!-- ── Table ────────────────────────────────────────── -->
    <div class="overflow-x-auto relative">
      <table class="w-full border-collapse min-w-[1000px]">
        <thead>
          <tr class="bg-slate-50 dark:bg-slate-900/30 border-b border-slate-200 dark:border-slate-800">
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Fund</th>
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Asset Class</th>
            <th class="px-4 py-3.5 text-right text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Units</th>
            <th class="px-4 py-3.5 text-right text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">NAV</th>
            <th class="px-4 py-3.5 text-right text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Market Value</th>
            <th class="px-4 py-3.5 text-right text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">P/L (%)</th>
          </tr>
        </thead>
        <tbody>
          <!-- Loading State skipped for brevity -->
          <tr v-if="loading" v-for="i in 3" :key="i" class="animate-pulse">
            <td colspan="6" class="px-4 py-6 bg-slate-50/10 dark:bg-slate-800/10"></td>
          </tr>

          <tr v-else v-for="p in portfolios" :key="p.id" class="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
            <td class="px-4 py-3.5">
              <div class="flex flex-col">
                <span class="text-sm font-bold text-slate-900 dark:text-slate-100">{{ p.fundName }}</span>
                <span class="text-[11px] font-mono text-indigo-500 font-bold uppercase">{{ p.fundCode }}</span>
              </div>
            </td>
            <td class="px-4 py-3.5">
              <Badge :style="getAssetClassStyle(p.assetClass)" class="text-[10px] uppercase font-bold">{{ p.assetClass }}</Badge>
            </td>
            <td class="px-4 py-3.5 text-right text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">
              {{ formatNumber(p.units) }}
            </td>
            <td class="px-4 py-3.5 text-right text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">
              {{ p.nav.toFixed(3) }}
            </td>
            <td class="px-4 py-3.5 text-right text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {{ formatAUM(p.marketValue) }}
            </td>
            <td class="px-4 py-3.5 text-right">
              <div class="flex flex-col items-end">
                <span class="text-sm font-bold tabular-nums" :class="p.gainLoss >= 0 ? 'text-emerald-500' : 'text-red-500'">
                  {{ p.gainLoss >= 0 ? '+' : '' }}{{ formatAUM(p.gainLoss) }}
                </span>
                <span class="text-[10px] font-bold tabular-nums" :class="p.gainLossPercent >= 0 ? 'text-emerald-500' : 'text-red-500'">
                   {{ p.gainLossPercent >= 0 ? '+' : '' }}{{ p.gainLossPercent.toFixed(2) }}%
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePortfolioStore } from '../store/portfolioStore'
import { CRMIcons } from '@/components/common/icons'
import { formatAUM, formatNumber } from '@/shared/utils/formatCurrency'
import type { AssetClass } from '../types'

const store = usePortfolioStore()
const { portfolios, loading, totalMarketValue, totalGainLoss, overallGainLossPercent } = storeToRefs(store)

const search = ref('')
const assetFilter = ref('')

const applyFilters = () => {
  store.fetchPortfolios({ 
    search: search.value, 
    assetClass: assetFilter.value as any 
  })
}

let debounce: any
const onSearch = () => {
  clearTimeout(debounce)
  debounce = setTimeout(applyFilters, 300)
}

const getAssetClassStyle = (ac: AssetClass) => {
  switch (ac) {
    case 'Equity': return { background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }
    case 'Fixed Income': return { background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }
    case 'Money Market': return { background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }
    case 'Alternative': return { background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }
    case 'Property': return { background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }
  }
}

onMounted(() => {
  store.fetchPortfolios()
})
</script>

<style scoped>
.select-filter {
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  background-color: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  outline: none;
  cursor: pointer;
  transition: all 0.2s;
  color: #475569;
}

.dark .select-filter {
  background-color: rgba(30, 41, 59, 0.5);
  border-color: #334155;
  color: #cbd5e1;
}
</style>
