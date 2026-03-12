<template>
  <div class="clients-page">

    <!-- ── Page Header ─────────────────────────────────── -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-h1">Clients</h1>
        <p class="page-desc">Manage and monitor your client portfolio</p>
      </div>
      <div class="header-right">
        <!-- Quick stats -->
        <div class="stat-chips">
          <div class="stat-chip">
            <span class="stat-dot dot-total" />
            <span class="stat-value">1,842</span>
            <span class="stat-label">Total</span>
          </div>
          <div class="stat-divider" />
          <div class="stat-chip">
            <span class="stat-dot dot-active" />
            <span class="stat-value stat-value--green">1,654</span>
            <span class="stat-label">Active</span>
          </div>
          <div class="stat-divider" />
          <div class="stat-chip">
            <span class="stat-dot dot-prospect" />
            <span class="stat-value stat-value--blue">188</span>
            <span class="stat-label">Prospects</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Client Table ───────────────────────────────── -->
    <ClientOnly>
      <TablesClientTable />
      <template #fallback>
        <div class="table-loading-skeleton">
          <!-- Optional: add a simple skeleton here -->
          Loading clients...
        </div>
      </template>
    </ClientOnly>

  </div>
</template>

<script setup lang="ts">
definePageMeta({ 
  layout: 'default',
  skeleton: 'ClientRouteSkeleton',
  loading: true
})
useHead({ title: 'Clients — SolutionCRM' })
</script>

<style scoped>
.clients-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  animation: fadeIn 0.35s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ── Page Header ───────────────────────────────────────── */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.header-left {
  display: flex;
  flex-direction: column;
}

.page-h1 {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.5px;
  margin: 0;
  @apply text-slate-900 dark:text-white;
}

.page-desc {
  font-size: 13px;
  margin: 5px 0 0;
  @apply text-slate-500 dark:text-slate-400;
}

/* ── Stat Chips ────────────────────────────────────────── */
.stat-chips {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 8px 16px;
  border-radius: 14px;
  border: 1px solid;
  @apply bg-white border-slate-200 dark:bg-slate-900/60 dark:border-slate-800;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.stat-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
}

.stat-chip:first-child {
  padding-left: 0;
}

.stat-chip:last-child {
  padding-right: 0;
}

.stat-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot-total {
  @apply bg-slate-400 dark:bg-slate-500;
}

.dot-active {
  @apply bg-emerald-500;
}

.dot-prospect {
  @apply bg-blue-400;
}

.stat-value {
  font-size: 15px;
  font-weight: 800;
  line-height: 1;
  @apply text-slate-900 dark:text-white;
  font-feature-settings: 'tnum';
}

.stat-value--green {
  @apply text-emerald-600 dark:text-emerald-400;
}

.stat-value--blue {
  @apply text-blue-600 dark:text-blue-400;
}

.stat-label {
  font-size: 11px;
  @apply text-slate-500 dark:text-slate-400;
}

.stat-divider {
  width: 1px;
  height: 24px;
  @apply bg-slate-200 dark:bg-slate-700;
}
</style>
