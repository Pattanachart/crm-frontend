<template>
  <div class="clients-page">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-h1">Clients</h1>
        <p class="page-desc">Manage your client portfolio</p>
      </div>
      <div class="header-stats">
        <div class="stat-pill">
          <span class="stat-num">1,842</span>
          <span class="stat-lbl">Total</span>
        </div>
        <div class="stat-pill stat-pill--active">
          <span class="stat-num">1,654</span>
          <span class="stat-lbl">Active</span>
        </div>
      </div>
    </div>

    <!-- Client Table -->
    <TablesClientTable />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Clients — SolutionCRM' })
</script>

<style scoped>
.clients-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-h1 {
  font-size: 24px;
  font-weight: 800;
  @apply text-slate-900 dark:text-slate-100;
  margin: 0;
  letter-spacing: -0.3px;
}

.page-desc {
  font-size: 13px;
  @apply text-slate-500 dark:text-slate-400;
  margin: 4px 0 0;
}

.header-stats {
  display: flex;
  gap: 8px;
}

.stat-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
  border: 1px solid;
  border-radius: 12px;
  padding: 10px 20px;
  min-width: 80px;
}

.stat-pill--active {
  @apply bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800/30;
}

.stat-num {
  font-size: 20px;
  font-weight: 800;
  @apply text-slate-900 dark:text-slate-100;
  line-height: 1;
}

.stat-lbl {
  font-size: 11px;
  @apply text-slate-500 dark:text-slate-400;
  margin-top: 3px;
}
</style>
