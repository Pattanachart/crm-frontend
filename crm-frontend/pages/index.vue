<template>
  <div>
    <!-- ── Page Header ─────────────────────────────────── -->
    <div class="page-header">
      <div>
        <h1 class="page-h1">Dashboard</h1>
        <p class="page-desc">Overview of your CRM performance</p>
      </div>
      <div class="header-actions">
        <Button variant="outline" size="sm" class="btn-refresh" @click="reload" :disabled="store.loading">
          <CRMIcons.Refresh :class="['refresh-icon', { spinning: store.loading }]" aria-hidden="true" />
          Refresh
        </Button>
        <span class="last-sync" v-if="store.lastFetchedAt">
          Updated {{ formatRelative(store.lastFetchedAt.toISOString()) }}
        </span>
      </div>
    </div>

    <!-- ── Risk Alert Banner ──────────────────────────── -->
    <div class="mb-6">
      <DashboardRiskMismatchAlert :mismatch-count="store.kpi?.riskMismatchCount ?? 3"
        @review="$router.push('/clients?filter=risk-mismatch')" />
    </div>

    <!-- ── Loading State ──────────────────────────────── -->
    <div v-if="store.loading && !store.kpi" class="loading-grid">
      <Skeleton v-for="i in 6" :key="i" class="kpi-skeleton" />
    </div>

    <!-- ── Content ────────────────────────────────────── -->
    <template v-else>
      <!-- KPI Grid -->
      <div class="kpi-grid">
        <DashboardKPICard label="Total Clients" :value="store.kpi?.totalClients ?? 0" icon-key="TotalClients"
          icon-bg="rgba(99,102,241,0.15)" format="number" :subtext="`${store.kpi?.activeClients ?? 0} active`" />
        <DashboardKPICard label="Total AUM" :value="store.kpi?.totalAUM ?? 0" icon-key="TotalAUM"
          icon-bg="rgba(34,197,94,0.12)" format="aum" :trend="store.kpi?.aumGrowthPercent" variant="highlight" />
        <DashboardKPICard label="New Clients (Month)" :value="store.kpi?.newClientsThisMonth ?? 0" icon-key="NewClients"
          icon-bg="rgba(59,130,246,0.15)" format="number" />
        <DashboardKPICard label="Renewals Due" :value="store.kpi?.renewalsDue ?? 0" icon-key="Renewals"
          icon-bg="rgba(245,158,11,0.12)" format="number" subtext="This month" />
        <DashboardKPICard label="Overdue Tasks" :value="store.kpi?.tasksOverdue ?? 0" icon-key="Overdue"
          icon-bg="rgba(239,68,68,0.12)" format="number" />
        <DashboardKPICard label="AUM Growth" :value="store.kpi?.aumGrowthPercent ?? 0" icon-key="AUMGrowth"
          icon-bg="rgba(139,92,246,0.12)" format="percent" :trend="store.kpi?.aumGrowthPercent" />
      </div>

      <!-- Charts Row -->
      <div class="charts-grid">
        <!-- AUM Chart (wide) -->
        <div class="chart-col chart-wide">
          <DashboardAUMChart :data="store.aumHistory" />
        </div>
        <!-- Segmentation -->
        <div class="chart-col">
          <DashboardClientSegmentation :segments="store.segments" />
        </div>
      </div>

      <!-- Bottom Row: Tasks + Activity -->
      <div class="bottom-grid">
        <!-- Upcoming Tasks -->
        <div class="bottom-col">
          <DashboardUpcomingTasks :tasks="store.upcomingTasks" />
        </div>

        <!-- Quick Stats / Activity Feed -->
        <div class="bottom-col">
          <div class="activity-card">
            <div class="activity-header">
              <span class="activity-title">Portfolio Activity</span>
              <span class="activity-badge">Live</span>
            </div>
            <div class="activity-list">
              <div v-for="a in mockActivity" :key="a.id" class="activity-item">
                <div class="activity-icon" :style="{ background: a.iconBg }">
                  <component :is="CRMIcons[a.iconKey]" class="w-4 h-4" aria-hidden="true" />
                </div>
                <div class="activity-body">
                  <div class="activity-desc">{{ a.desc }}</div>
                  <div class="activity-time">{{ a.time }}</div>
                </div>
                <div class="activity-amount" :class="a.type">{{ a.amount }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useDashboardStore } from '~/stores/dashboardStore'
import { formatRelative } from '~/utils/formatDate'
import { CRMIcons, type CRMIconKey } from '~/components/icons/crm-icons'
import Button from '~/components/ui/button/Button.vue'
import Skeleton from '~/components/ui/skeleton/Skeleton.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Dashboard — SolutionCRM' })

const store = useDashboardStore()

// Load mock data on mount (swap to store.fetchAll() when API is ready)
onMounted(() => {
  store.loadMockData()
})

async function reload() {
  store.loadMockData()  // swap to: await store.fetchAll(true)
}

const mockActivity: { id: number; iconKey: CRMIconKey; iconBg: string; desc: string; amount: string; type: string; time: string }[] = [
  { id: 1, iconKey: 'Subscription', iconBg: 'rgba(34,197,94,0.15)', desc: 'Subscription — LTF Growth Fund', amount: '+฿1.2M', type: 'pos', time: '2 min ago' },
  { id: 2, iconKey: 'Redemption', iconBg: 'rgba(239,68,68,0.12)', desc: 'Redemption — Money Market Fund', amount: '-฿450K', type: 'neg', time: '18 min ago' },
  { id: 3, iconKey: 'Switch', iconBg: 'rgba(99,102,241,0.15)', desc: 'Switch — Equity to Bond Fund', amount: '฿820K', type: 'neu', time: '1h ago' },
  { id: 4, iconKey: 'Subscription', iconBg: 'rgba(34,197,94,0.15)', desc: 'Subscription — Global Tech Fund', amount: '+฿3.5M', type: 'pos', time: '2h ago' },
  { id: 5, iconKey: 'Redemption', iconBg: 'rgba(239,68,68,0.12)', desc: 'Redemption — Property Fund', amount: '-฿780K', type: 'neg', time: '3h ago' },
  { id: 6, iconKey: 'Subscription', iconBg: 'rgba(34,197,94,0.15)', desc: 'Subscription — Fixed Income Fund', amount: '+฿680K', type: 'pos', time: '4h ago' },
]
</script>

<style scoped>
/* ── Page Header ─────────────────────────────────────────── */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* shadcn Button override for dark theme */
.btn-refresh {
  @apply bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-500/10 dark:border-indigo-500/30 dark:text-indigo-400;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-refresh:hover:not(:disabled) {
  @apply bg-indigo-100 dark:bg-indigo-500/20;
}

.spinning {
  display: inline-block;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.last-sync {
  font-size: 11px;
  @apply text-slate-400 dark:text-slate-500;
}

/* ── Skeleton Loading Grid ──────────────────────────────── */
.loading-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.kpi-skeleton {
  height: 120px;
  border-radius: 16px;
  @apply bg-slate-100 dark:bg-slate-800;
}

/* ── KPI Grid ────────────────────────────────────────────── */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

@media (max-width: 1200px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}

/* ── Charts Grid ─────────────────────────────────────────── */
.charts-grid {
  display: grid;
  grid-template-columns: 3fr 2fr;
  gap: 16px;
  margin-bottom: 20px;
}

@media (max-width: 1100px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

/* ── Bottom Grid ─────────────────────────────────────────── */
.bottom-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 1000px) {
  .bottom-grid {
    grid-template-columns: 1fr;
  }
}

/* ── Activity Card ───────────────────────────────────────── */
.activity-card {
  @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
  border: 1px solid;
  border-radius: 16px;
  padding: 20px;
  height: 100%;
}

.activity-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.activity-title {
  font-size: 14px;
  font-weight: 600;
  @apply text-slate-900 dark:text-slate-100;
}

.activity-badge {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  @apply text-emerald-600 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-500/10;
  padding: 3px 10px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.activity-badge::before {
  content: '';
  width: 6px;
  height: 6px;
  background: currentColor;
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {

  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.3;
  }
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 10px;
  transition: background 0.15s;
}

.activity-item:hover {
  @apply bg-slate-50 dark:bg-white/5;
}

.activity-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  flex-shrink: 0;
}

.activity-body {
  flex: 1;
  min-width: 0;
}

.activity-desc {
  font-size: 12.5px;
  font-weight: 500;
  @apply text-slate-700 dark:text-slate-300;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.activity-time {
  font-size: 11px;
  @apply text-slate-400 dark:text-slate-500;
  margin-top: 2px;
}

.activity-amount {
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.activity-amount.pos {
  @apply text-emerald-600 dark:text-emerald-400;
}

.activity-amount.neg {
  @apply text-red-600 dark:text-red-400;
}

.activity-amount.neu {
  @apply text-slate-500 dark:text-slate-500;
}
</style>
