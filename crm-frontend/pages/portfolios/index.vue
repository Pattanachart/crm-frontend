<script setup lang="ts">
import PortfolioTable from '@/features/portfolios/components/PortfolioTable.vue'
import { CRMIcons } from '@/components/common/icons'

definePageMeta({ layout: 'default' })
useHead({ title: 'Portfolios — SolutionCRM' })
</script>

<template>
  <div class="portfolios-page space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Portfolios</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Overview of all client assets and fund performance</p>
      </div>
      
      <div class="flex items-center gap-3">
        <button class="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-all shadow-sm">
          <CRMIcons.Refresh class="w-4 h-4" />
          <span>Update NAV</span>
        </button>
      </div>
    </div>

    <!-- Portfolio Table -->
    <PortfolioTable />
  </div>
</template>

<style scoped>
.portfolios-page {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
