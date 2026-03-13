<template>
  <div class="dashboard">
    <!-- ── Greeting Header ───────────────────────────────── -->
    <header class="dash-header">
      <div class="greeting-area">
        <h1 class="greeting-text text-slate-900 dark:text-white">
          {{ greetingPhrase }}, <span class="greeting-name">Team</span> 👋
        </h1>
        <ClientOnly>
          <p class="greeting-sub text-slate-500 dark:text-slate-400">
            <span class="greeting-date">{{ formattedDate }}</span>
            <span class="greeting-divider text-slate-300 dark:text-slate-700">·</span>
            <span class="greeting-stat" v-if="kpi">{{ kpi.totalClients.toLocaleString() }} clients under
              management</span>
          </p>
        </ClientOnly>
      </div>
      <div class="header-right">
        <ClientOnly>
          <button class="btn-refresh-modern bg-white border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 hover:enabled:bg-indigo-50 hover:enabled:border-indigo-200 hover:enabled:text-indigo-600 dark:hover:enabled:bg-indigo-500/10 dark:hover:enabled:border-indigo-500/40 dark:hover:enabled:text-indigo-400" @click="reload" :disabled="loading">
            <CRMIcons.Refresh :class="['refresh-icon-modern', { spinning: loading }]" aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </ClientOnly>
        <ClientOnly>
          <span class="sync-badge text-slate-400 dark:text-slate-500" v-if="lastFetchedAt">
            <span class="sync-dot bg-emerald-400" /> {{ formatRelative(lastFetchedAt.toISOString()) }}
          </span>
        </ClientOnly>
      </div>
    </header>

    <!-- ── Risk Alert Banner ──────────────────────────── -->
    <Transition name="slide-down">
      <div v-if="kpi && kpi.riskMismatchCount > 0" class="alert-banner bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20">
        <div class="alert-icon-wrap bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
          <CRMIcons.Warning class="w-4 h-4" aria-hidden="true" />
        </div>
        <div class="alert-content">
          <span class="alert-text text-amber-800 dark:text-amber-200">
            <strong>{{ kpi.riskMismatchCount }} clients</strong> have risk profile mismatches requiring review
          </span>
        </div>
        <button class="alert-action bg-amber-100 border-amber-300 text-amber-700 dark:bg-amber-500/20 dark:border-amber-500/30 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/30" @click="$router.push('/clients?filter=risk-mismatch')">
          Review Now
          <CRMIcons.ChevronRight class="w-3 h-3" aria-hidden="true" />
        </button>
        <button class="alert-close text-amber-400 dark:text-amber-500 hover:bg-amber-100 dark:hover:bg-amber-500/10" @click="dismissAlert" aria-label="Dismiss">×</button>
      </div>
    </Transition>

    <!-- ── Error State ─────────────────────────────── -->
    <div v-if="error && !kpi" class="error-state bg-red-50/50 border-red-200 dark:bg-red-500/5 dark:border-red-500/20" role="alert">
      <div class="error-icon-wrap">⚠️</div>
      <p class="error-msg text-red-600 dark:text-red-400">{{ error }}</p>
      <button class="btn-retry bg-red-500 hover:bg-red-600 text-white" @click="reload">Try Again</button>
    </div>

    <!-- ── Dashboard Content ──────────────────────── -->
    <!-- Dashboard Content with Nested Suspense -->
    <div class="dashboard-content">
      <!-- KPI Cards -->
      <Suspense>
        <template #default>
          <div class="kpi-row">
            <div v-for="card in kpiCards" :key="card.label" class="kpi-card-modern bg-white border-slate-200/80 dark:bg-slate-900/60 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-500/30"
              :class="{ 'kpi-card-featured bg-gradient-to-br from-indigo-50/80 to-purple-50/60 border-indigo-200/60 dark:from-indigo-900/20 dark:to-purple-900/15 dark:border-indigo-500/25': card.featured }">
              <div class="kpi-top-modern">
                <div class="kpi-icon-modern" :style="{ background: card.iconBg, color: card.iconColor }">
                  <component :is="CRMIcons[card.iconKey as keyof typeof CRMIcons]" class="w-5 h-5" aria-hidden="true" />
                </div>
                <div v-if="card.trend !== undefined" class="kpi-trend"
                  :class="card.trend >= 0 ? 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10' : 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-500/10'">
                  <CRMIcons.TrendingUp v-if="card.trend >= 0" class="w-3 h-3" aria-hidden="true" />
                  <CRMIcons.TrendingDown v-else class="w-3 h-3" aria-hidden="true" />
                  {{ Math.abs(card.trend).toFixed(1) }}%
                </div>
              </div>
              <div class="kpi-value-modern text-slate-900 dark:text-white">{{ card.displayValue }}</div>
              <div class="kpi-label-modern text-slate-500 dark:text-slate-400">{{ card.label }}</div>
              <div class="kpi-sub-modern text-slate-400 dark:text-slate-500" v-if="card.subtext">{{ card.subtext }}</div>
              <!-- Sparkline decoration -->
              <svg v-if="card.featured" class="kpi-sparkline text-indigo-500 dark:text-indigo-400" viewBox="0 0 120 30" preserveAspectRatio="none">
                <path d="M0,28 L10,24 L20,25 L30,20 L40,22 L50,18 L60,15 L70,16 L80,10 L90,8 L100,5 L110,6 L120,2"
                  fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.3" />
                <path
                  d="M0,28 L10,24 L20,25 L30,20 L40,22 L50,18 L60,15 L70,16 L80,10 L90,8 L100,5 L110,6 L120,2 L120,30 L0,30 Z"
                  fill="currentColor" opacity="0.06" />
              </svg>
            </div>
          </div>
        </template>
        <template #fallback>
          <DashboardKPISkeleton />
        </template>
      </Suspense>

      <!-- Charts Row -->
      <ClientOnly>
        <Suspense>
          <template #default>
            <div class="charts-row">
              <div class="chart-card chart-main bg-white dark:bg-slate-900/60">
                <DashboardAUMChart :data="aumHistory" />
              </div>
              <div class="chart-card chart-side bg-white dark:bg-slate-900/60">
                <DashboardClientSegmentation :segments="segments" />
              </div>
            </div>
          </template>
          <template #fallback>
            <div class="charts-row">
              <div class="chart-card chart-main">
                <SkeletonBlock height="200px" />
              </div>
              <div class="chart-card chart-side">
                <SkeletonBlock height="200px" />
              </div>
            </div>
          </template>
        </Suspense>
      </ClientOnly>

      <!-- Bottom Row: Tasks + Activity -->
      <ClientOnly>
        <Suspense>
          <template #default>
            <div class="bottom-row">
              <div class="bottom-card bg-white dark:bg-slate-900/60">
                <DashboardUpcomingTasks :tasks="upcomingTasks" />
              </div>
              <div class="bottom-card bg-white dark:bg-slate-900/60">
                <div class="activity-card-modern">
                  <div class="activity-header-modern">
                    <h3 class="activity-title-modern text-slate-900 dark:text-white">Portfolio Activity</h3>
                    <span class="live-badge text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10">
                      <span class="live-dot" />
                      Live
                    </span>
                  </div>
                    <div class="activity-feed">
                    <TransitionGroup name="feed">
                      <div v-for="a in recentActivities" :key="a.id" class="feed-item hover:bg-slate-50 dark:hover:bg-white/5">
                        <div class="feed-icon" :style="{ background: a.iconBg }">
                          <component :is="CRMIcons[a.iconKey as keyof typeof CRMIcons]" class="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div class="feed-body">
                          <p class="feed-desc text-slate-700 dark:text-slate-200">{{ a.desc }}</p>
                          <span class="feed-time text-slate-400 dark:text-slate-500">{{ a.time }}</span>
                        </div>
                        <span class="feed-amount" :class="{
                          'text-emerald-600 dark:text-emerald-400': a.type === 'pos',
                          'text-red-500 dark:text-red-400': a.type === 'neg',
                          'text-slate-500 dark:text-slate-400': a.type === 'neu'
                        }">{{ a.amount }}</span>
                      </div>
                    </TransitionGroup>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <template #fallback>
            <div class="bottom-row">
              <div class="bottom-card">
                <SkeletonBlock height="300px" />
              </div>
              <div class="bottom-card">
                <SkeletonBlock height="300px" />
              </div>
            </div>
          </template>
        </Suspense>
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatRelative } from '@/shared/utils/formatDate'
import { formatAUM, formatNumber } from '@/shared/utils/formatCurrency'
import { CRMIcons, type CRMIconKey } from '@/components/common/icons'

// Import dashboard components
import DashboardAUMChart from '~/features/dashboard/components/AUMChart.vue'
import DashboardClientSegmentation from '~/features/dashboard/components/ClientSegmentation.vue'
import DashboardUpcomingTasks from '~/features/dashboard/components/UpcomingTasks.vue'

definePageMeta({
  layout: 'default',
  skeleton: 'DashboardRouteSkeleton',
  loading: true
})
useHead({ title: 'Dashboard — SolutionCRM' })

// ── Composable ──────────────────────────────────
const { kpi, segments, aumHistory, upcomingTasks, recentActivities, loading, error, lastFetchedAt, refresh } = useDashboard()

onMounted(() => refresh())

async function reload() {
  refresh(true)
}

// ── Alert dismiss ───────────────────────────────
const alertDismissed = ref(false)
function dismissAlert() { alertDismissed.value = true }

// ── Greeting ────────────────────────────────────
const greetingPhrase = computed(() => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
})

const formattedDate = computed(() =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })
)

// ── KPI Cards data ──────────────────────────────
const kpiCards = computed(() => [
  {
    label: 'Total Clients',
    displayValue: formatNumber(kpi.value?.totalClients ?? 0),
    iconKey: 'TotalClients' as CRMIconKey,
    iconBg: 'rgba(99,102,241,0.12)',
    iconColor: '#6366f1',
    subtext: `${kpi.value?.activeClients ?? 0} active`,
    featured: false,
  },
  {
    label: 'Total AUM',
    displayValue: formatAUM(kpi.value?.totalAUM ?? 0),
    iconKey: 'TotalAUM' as CRMIconKey,
    iconBg: 'rgba(34,197,94,0.12)',
    iconColor: '#22c55e',
    trend: kpi.value?.aumGrowthPercent ?? 0,
    featured: true,
  },
  {
    label: 'New Clients',
    displayValue: formatNumber(kpi.value?.newClientsThisMonth ?? 0),
    iconKey: 'NewClients' as CRMIconKey,
    iconBg: 'rgba(59,130,246,0.12)',
    iconColor: '#3b82f6',
    subtext: 'This month',
    featured: false,
  },
  {
    label: 'Renewals Due',
    displayValue: formatNumber(kpi.value?.renewalsDue ?? 0),
    iconKey: 'Renewals' as CRMIconKey,
    iconBg: 'rgba(245,158,11,0.12)',
    iconColor: '#f59e0b',
    subtext: 'This month',
    featured: false,
  },
  {
    label: 'Overdue Tasks',
    displayValue: formatNumber(kpi.value?.tasksOverdue ?? 0),
    iconKey: 'Overdue' as CRMIconKey,
    iconBg: 'rgba(239,68,68,0.10)',
    iconColor: '#ef4444',
    featured: false,
  },
  {
    label: 'AUM Growth',
    displayValue: `+${(kpi.value?.aumGrowthPercent ?? 0).toFixed(1)}%`,
    iconKey: 'AUMGrowth' as CRMIconKey,
    iconBg: 'rgba(139,92,246,0.12)',
    iconColor: '#8b5cf6',
    trend: kpi.value?.aumGrowthPercent ?? 0,
    featured: false,
  },
])
</script>

<style scoped>
/* ── Dashboard Container ──────────────────────────────── */
.dashboard {
  max-width: 1400px;
  margin: 0 auto;
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ── Header ───────────────────────────────────────────── */
.dash-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 28px;
  gap: 16px;
  flex-wrap: wrap;
}

@media (max-width: 640px) {
  .dash-header {
    margin-bottom: 20px;
  }
}

.greeting-text {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.5px;
  margin: 0;
}

/* @media (max-width: 640px) moved to Tailwind inline or handled below */

@media (max-width: 640px) {
  .greeting-text {
    font-size: 20px;
  }
}

.greeting-name {
  background: linear-gradient(135deg, #6366f1, #a855f7);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.greeting-sub {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 0 0;
  font-size: 13px;
}

.greeting-divider {
  opacity: 0.5;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-refresh-modern {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid;
}

.btn-refresh-modern:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.12);
}

.btn-refresh-modern:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.refresh-icon-modern {
  width: 14px;
  height: 14px;
  stroke-width: 2;
}

.sync-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}

.sync-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

/* ── Alert Banner ────────────────────────────────────── */
.alert-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  margin-bottom: 24px;
  border: 1px solid;
}

.alert-icon-wrap {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.alert-text {
  font-size: 13px;
}

.alert-content {
  flex: 1;
}

.alert-action {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.alert-action:hover {
  opacity: 0.9;
}

.alert-close {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.alert-close:hover {
  opacity: 0.8;
}

/* ── Transition ──────────────────────────────────────── */
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

/* ── Error State ──────────────────────────────────────── */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  border-radius: 20px;
  border: 1px solid;
  gap: 12px;
}

.error-icon-wrap {
  font-size: 32px;
}

.error-msg {
  font-size: 14px;
}

.btn-retry {
  padding: 8px 20px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: all 0.15s;
}

.btn-retry:hover {
  transform: translateY(-1px);
}

/* ── Loading Shimmer ──────────────────────────────────── */
.loading-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.kpi-shimmer {
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  border: 1px solid;
}

.shimmer-bar {
  border-radius: 6px;
  animation: shimmer 1.5s ease-in-out infinite;
}

.shimmer-bar.short {
  width: 40%;
  height: 12px;
}

.shimmer-bar.long {
  width: 70%;
  height: 28px;
}

.shimmer-bar.medium {
  width: 55%;
  height: 10px;
}

@keyframes shimmer {

  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.4;
  }
}

/* ── KPI Cards Grid ───────────────────────────────────── */
.kpi-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

@media (max-width: 1200px) {

  .kpi-row,
  .loading-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {

  .kpi-row,
  .loading-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
}

@media (max-width: 400px) {

  .kpi-row,
  .loading-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}

.kpi-card-modern {
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  padding: 20px 18px 16px;
  border: 1px solid;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  cursor: default;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

@media (max-width: 640px) {
  .kpi-card-modern {
    padding: 16px 14px 12px;
    border-radius: 12px;
  }
}

.kpi-card-modern:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(99, 102, 241, 0.1), 0 2px 6px rgba(0, 0, 0, 0.04);
}



.kpi-top-modern {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.kpi-icon-modern {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.kpi-trend {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 20px;
}



.kpi-value-modern {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.5px;
  line-height: 1.1;
  font-feature-settings: 'tnum';
}

.kpi-label-modern {
  font-size: 13px;
  font-weight: 500;
  margin-top: 6px;
}

.kpi-sub-modern {
  font-size: 11px;
  margin-top: 4px;
}

.kpi-sparkline {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 50%;
  height: 35px;
}

/* ── Chart Cards ──────────────────────────────────────── */
.charts-row {
  display: grid;
  grid-template-columns: 3fr 2fr;
  gap: 16px;
  margin-bottom: 20px;
}

@media (max-width: 1100px) {
  .charts-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .charts-row {
    gap: 10px;
    margin-bottom: 10px;
  }
}

.chart-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

/* ── Bottom Row ───────────────────────────────────────── */
.bottom-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 1000px) {
  .bottom-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .bottom-row {
    gap: 10px;
  }
}

.bottom-card {
  border-radius: 16px;
  border: none;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* ── Activity Card Modern ─────────────────────────────── */
.activity-card-modern {
  padding: 20px;
  height: 100%;
}

.activity-header-modern {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.activity-title-modern {
  font-size: 15px;
  font-weight: 700;
  margin: 0;
}

.live-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 3px 10px;
  border-radius: 20px;
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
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

.activity-feed {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.feed-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  transition: background 0.15s;
}

.feed-item:hover {
  opacity: 0.9;
}

.feed-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.feed-body {
  flex: 1;
  min-width: 0;
}

.feed-desc {
  font-size: 13px;
  font-weight: 500;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.feed-time {
  font-size: 11px;
}

.feed-amount {
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
  font-feature-settings: 'tnum';
}



/* ── Feed Transition ──────────────────────────────────── */
.feed-enter-active {
  transition: all 0.3s ease;
}

.feed-enter-from {
  opacity: 0;
  transform: translateX(-12px);
}

/* ── Spinning ─────────────────────────────────────────── */
.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
