<template>
    <div class="profile-page">

        <!-- ── Loading ─────────────────────────────────────── -->
        <div v-if="loading" class="state-center">
            <div class="spinner-ring" />
            <p class="state-text">Loading client profile...</p>
        </div>

        <!-- ── Not Found ───────────────────────────────────── -->
        <div v-else-if="!client" class="state-center">
            <div class="state-icon-wrap state-warn">
                <CRMIcons.Warning class="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 class="state-title">Client Not Found</h2>
            <NuxtLink to="/clients" class="btn-back">
                <CRMIcons.Back class="w-4 h-4" aria-hidden="true" />
                Back to Clients
            </NuxtLink>
        </div>

        <!-- ── Profile Content ─────────────────────────────── -->
        <template v-else>

            <!-- Back nav -->
            <div class="breadcrumb">
                <NuxtLink to="/clients" class="breadcrumb-link">
                    <CRMIcons.Back class="w-3.5 h-3.5" aria-hidden="true" />
                    Clients
                </NuxtLink>
                <span class="breadcrumb-sep">/</span>
                <span class="breadcrumb-current">{{ client.fullName }}</span>
            </div>

            <!-- ── Hero ──────────────────────────────────────── -->
            <div class="hero-card">
                <!-- Avatar + gradient header strip -->
                <div class="hero-strip" :style="{ background: avatarGradient }" />
                <div class="hero-body">
                    <!-- Left: Avatar + info -->
                    <div class="hero-left">
                        <div class="client-avatar" :style="{ background: avatarGradient }">
                            {{ initials }}
                        </div>
                        <div class="client-info">
                            <div class="client-code-badge">{{ client.clientCode }}</div>
                            <h1 class="client-name">{{ client.fullName }}</h1>
                            <div class="client-meta">
                                <span class="meta-item">
                                    <CRMIcons.Email class="meta-icon" aria-hidden="true" />
                                    {{ client.email }}
                                </span>
                                <span class="meta-sep">·</span>
                                <span class="meta-item">
                                    <CRMIcons.Phone class="meta-icon" aria-hidden="true" />
                                    {{ client.phone }}
                                </span>
                            </div>
                            <!-- Badges row -->
                            <div class="badge-row">
                                <span class="profile-badge" :style="segmentStyle">{{ client.segment }}</span>
                                <span class="profile-badge" :style="statusStyle">{{ client.status }}</span>
                                <span class="profile-badge" :style="riskStyle">{{ client.riskProfile }}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Action buttons -->
                    <div class="hero-actions">
                        <button class="action-btn" @click="activeTab = 'communications'">
                            <CRMIcons.Chat class="w-4 h-4" aria-hidden="true" />
                            Log Contact
                        </button>
                        <button class="action-btn" @click="activeTab = 'tasks'">
                            <CRMIcons.Tasks class="w-4 h-4" aria-hidden="true" />
                            Add Task
                        </button>
                        <NuxtLink :to="`/clients/${client.id}/edit`" class="action-btn action-btn--primary">
                            <CRMIcons.Edit class="w-4 h-4" aria-hidden="true" />
                            Edit Profile
                        </NuxtLink>
                    </div>
                </div>

                <!-- ── KPI Strip ──────────────────────────────── -->
                <div class="kpi-strip">
                    <div class="kpi-item">
                        <div class="kpi-value kpi-indigo">{{ formatAUM(client.aum) }}</div>
                        <div class="kpi-label">Total AUM</div>
                    </div>
                    <div class="kpi-divider" />
                    <div class="kpi-item">
                        <div class="kpi-value">{{ client.portfolioCount }}</div>
                        <div class="kpi-label">Portfolios</div>
                    </div>
                    <div class="kpi-divider" />
                    <div class="kpi-item">
                        <div class="kpi-value">
                            <span class="risk-pill"
                                :style="{ background: riskStyle.background, color: riskStyle.color }">
                                {{ client.riskScore ?? '—' }}/100
                            </span>
                        </div>
                        <div class="kpi-label">Risk Score</div>
                    </div>
                    <div class="kpi-divider" />
                    <div class="kpi-item">
                        <div class="kpi-value kpi-sm">{{ client.relationshipManagerName ?? '—' }}</div>
                        <div class="kpi-label">Relationship Manager</div>
                    </div>
                    <div class="kpi-divider" />
                    <div class="kpi-item">
                        <div class="kpi-value kpi-sm">{{ formatRelative(client.lastContactDate) }}</div>
                        <div class="kpi-label">Last Contact</div>
                    </div>
                </div>
            </div>

            <!-- ── Tabs ───────────────────────────────────────── -->
            <div class="tab-bar">
                <button v-for="tab in tabs" :key="tab.key" class="tab-btn" :class="{ active: activeTab === tab.key }"
                    @click="activeTab = tab.key">
                    <component :is="CRMIcons[tab.iconKey]" class="tab-icon" aria-hidden="true" />
                    {{ tab.label }}
                    <span v-if="tab.count" class="tab-count">{{ tab.count }}</span>
                </button>
            </div>

            <!-- ── Tab Content ──────────────────────────────── -->
            <Transition name="tab-fade" mode="out-in">

                <!-- Overview Tab -->
                <div v-if="activeTab === 'overview'" key="overview" class="tab-pane">
                    <div class="overview-grid">

                        <!-- Personal Info -->
                        <div class="info-card">
                            <h3 class="card-heading">
                                <CRMIcons.User class="card-heading-icon" aria-hidden="true" />
                                Personal Information
                            </h3>
                            <div class="info-rows">
                                <div class="info-row"><span class="info-key">Full Name</span><span class="info-val">{{
                                    client.fullName }}</span></div>
                                <div class="info-row"><span class="info-key">Email</span><span class="info-val">{{
                                    client.email }}</span></div>
                                <div class="info-row"><span class="info-key">Phone</span><span class="info-val">{{
                                    client.phone }}</span></div>
                                <div class="info-row"><span class="info-key">Gender</span><span class="info-val">{{
                                    client.gender ?? '—' }}</span></div>
                                <div class="info-row"><span class="info-key">Date of Birth</span><span
                                        class="info-val">{{ formatDate(client.dateOfBirth) }}</span></div>
                                <div class="info-row">
                                    <span class="info-key">National ID</span>
                                    <span class="info-val masked">{{ client.nationalId ? '***-**-' +
                                        client.nationalId.slice(-4) : '—' }}</span>
                                </div>
                            </div>
                        </div>

                        <!-- Account Info -->
                        <div class="info-card">
                            <h3 class="card-heading">
                                <CRMIcons.RiskProfile class="card-heading-icon" aria-hidden="true" />
                                Account Information
                            </h3>
                            <div class="info-rows">
                                <div class="info-row">
                                    <span class="info-key">Client Code</span>
                                    <span class="info-val-code">{{ client.clientCode }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Segment</span>
                                    <span class="profile-badge sm" :style="segmentStyle">{{ client.segment }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Status</span>
                                    <span class="profile-badge sm" :style="statusStyle">{{ client.status }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Risk Profile</span>
                                    <span class="profile-badge sm" :style="riskStyle">{{ client.riskProfile }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Risk Score</span>
                                    <div class="risk-bar-wrap">
                                        <div class="risk-bar">
                                            <div class="risk-fill"
                                                :style="{ width: (client.riskScore ?? 0) + '%', background: riskStyle.color }" />
                                        </div>
                                        <span class="risk-num">{{ client.riskScore ?? 0 }}/100</span>
                                    </div>
                                </div>
                                <div class="info-row"><span class="info-key">Member Since</span><span
                                        class="info-val">{{ formatDate(client.createdAt) }}</span></div>
                            </div>
                        </div>

                        <!-- Address -->
                        <div class="info-card">
                            <h3 class="card-heading">
                                <CRMIcons.ArrowRight class="card-heading-icon" aria-hidden="true" />
                                Address
                            </h3>
                            <div class="info-rows" v-if="client.address">
                                <div class="info-row"><span class="info-key">Street</span><span class="info-val">{{
                                    client.address.street ?? '—' }}</span></div>
                                <div class="info-row"><span class="info-key">District</span><span class="info-val">{{
                                    client.address.district ?? '—' }}</span></div>
                                <div class="info-row"><span class="info-key">Province</span><span class="info-val">{{
                                    client.address.province ?? '—' }}</span></div>
                                <div class="info-row"><span class="info-key">Postal Code</span><span class="info-val">{{
                                    client.address.postalCode ?? '—' }}</span></div>
                                <div class="info-row"><span class="info-key">Country</span><span class="info-val">{{
                                    client.address.country ?? 'Thailand' }}</span></div>
                            </div>
                            <p v-else class="empty-mini">No address on record</p>
                        </div>

                        <!-- Tags & Notes -->
                        <div class="info-card">
                            <h3 class="card-heading">
                                <CRMIcons.Note class="card-heading-icon" aria-hidden="true" />
                                Tags &amp; Notes
                            </h3>
                            <div class="tags-wrap" v-if="client.tags?.length">
                                <span v-for="tag in client.tags" :key="tag" class="tag-chip">{{ tag }}</span>
                            </div>
                            <p v-else class="empty-mini">No tags</p>
                            <div v-if="client.notes" class="notes-box">{{ client.notes }}</div>
                        </div>

                    </div>
                </div>

                <!-- Portfolio Tab -->
                <div v-else-if="activeTab === 'portfolio'" key="portfolio" class="tab-pane">
                    <div class="portfolio-grid">
                        <div v-for="p in mockPortfolios" :key="p.id" class="portfolio-card">
                            <!-- Card top: fund + GL -->
                            <div class="port-top">
                                <div class="port-asset-badge">{{ p.assetClass }}</div>
                                <div class="port-gl" :class="p.gainLoss >= 0 ? 'gl-pos' : 'gl-neg'">
                                    {{ p.gainLoss >= 0 ? '+' : '' }}{{ formatAUM(p.gainLoss) }}
                                    <span class="gl-pct">({{ formatPercent(p.gainLossPercent) }})</span>
                                </div>
                            </div>
                            <!-- Fund name -->
                            <div class="port-name">{{ p.fundName }}</div>
                            <div class="port-code">{{ p.fundCode }}</div>
                            <!-- Stats grid -->
                            <div class="port-stats">
                                <div class="port-stat">
                                    <span class="ps-label">Market Value</span>
                                    <span class="ps-val ps-highlight">{{ formatAUM(p.marketValue) }}</span>
                                </div>
                                <div class="port-stat">
                                    <span class="ps-label">Cost Value</span>
                                    <span class="ps-val">{{ formatAUM(p.costValue) }}</span>
                                </div>
                                <div class="port-stat">
                                    <span class="ps-label">Units</span>
                                    <span class="ps-val">{{ p.units.toLocaleString('th-TH', {
                                        maximumFractionDigits: 4
                                    }) }}</span>
                                </div>
                                <div class="port-stat">
                                    <span class="ps-label">NAV/Unit</span>
                                    <span class="ps-val">{{ formatCurrency(p.nav) }}</span>
                                </div>
                            </div>
                            <div class="port-footer">Updated {{ formatRelative(p.lastUpdated) }}</div>
                        </div>
                    </div>
                </div>

                <!-- Communications Tab -->
                <div v-else-if="activeTab === 'communications'" key="comms" class="tab-pane">
                    <div class="comm-feed">
                        <div v-for="c in mockComms" :key="c.id" class="comm-card">
                            <div class="comm-icon-wrap" :style="{ background: commIconBg(c.type) }">
                                <component :is="commIconComponent(c.type)" class="w-4 h-4" aria-hidden="true" />
                            </div>
                            <div class="comm-content">
                                <div class="comm-top">
                                    <span class="comm-subject">{{ c.subject }}</span>
                                    <span class="comm-dir-badge"
                                        :class="c.direction === 'Inbound' ? 'dir-in' : 'dir-out'">
                                        {{ c.direction }}
                                    </span>
                                </div>
                                <div class="comm-meta-row">
                                    <span class="comm-type-tag">{{ c.type }}</span>
                                    <span class="comm-sep">·</span>
                                    <span class="comm-time">{{ formatDateTime(c.createdAt) }}</span>
                                    <span class="comm-sep">·</span>
                                    <span class="comm-by">{{ c.createdBy }}</span>
                                </div>
                                <p v-if="c.body" class="comm-body">{{ c.body }}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tasks Tab -->
                <div v-else-if="activeTab === 'tasks'" key="tasks" class="tab-pane">
                    <div class="tasks-feed">
                        <div v-for="t in mockTasks" :key="t.id" class="task-card-detail"
                            :class="{ 'task-done': t.status === 'Done', 'task-overdue': isTaskOverdue(t) }">
                            <div class="task-pbar" :style="{ background: PRIORITY_CONFIG[t.priority].color }" />
                            <div class="task-body-detail">
                                <div class="task-top-row">
                                    <span class="task-title-detail" :class="{ 'line-through': t.status === 'Done' }">{{
                                        t.title }}</span>
                                    <div class="task-badges">
                                        <span class="task-status-badge"
                                            :style="{ color: statusTaskColor(t.status), background: statusTaskBg(t.status) }">
                                            {{ t.status }}
                                        </span>
                                        <span class="task-priority-badge"
                                            :style="{ color: PRIORITY_CONFIG[t.priority].color, background: PRIORITY_CONFIG[t.priority].bgColor }">
                                            {{ t.priority }}
                                        </span>
                                    </div>
                                </div>
                                <p v-if="t.description" class="task-desc-detail">{{ t.description }}</p>
                                <div class="task-footer-row">
                                    <span class="task-due-detail" :class="{ 'due-overdue': isTaskOverdue(t) }">
                                        <CRMIcons.Calendar class="w-3 h-3" aria-hidden="true" />
                                        {{ formatDate(t.dueDate) }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </Transition>
        </template>
    </div>
</template>

<script setup lang="ts">
import { SEGMENT_CONFIG, RISK_PROFILES } from '@/shared/constants'
import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/shared/constants/status'
import { formatAUM, formatCurrency, formatPercent } from '@/shared/utils/formatCurrency'
import { formatDate, formatDateTime, formatRelative } from '@/shared/utils/formatDate'
import type { Client, PortfolioSummary, CommunicationLog, Task } from '@/features/clients/types'
import { CRMIcons, type CRMIconKey } from '@/components/icons/crm-icons'

definePageMeta({ layout: 'default' })
const route = useRoute()
useHead({ title: 'Client Profile — SolutionCRM' })

const loading = ref(false)

const client = ref<Client>({
    id: route.params.id as string,
    clientCode: 'C-00042',
    firstName: 'สมชาย', lastName: 'อยู่ดีมีสุข', fullName: 'สมชาย อยู่ดีมีสุข',
    email: 'somchai@example.com', phone: '081-234-5678', gender: 'Male',
    dateOfBirth: '1975-06-15', nationalId: '1234567890123',
    segment: 'HNW', status: 'Active', riskProfile: 'Moderate', riskScore: 42,
    aum: 2_450_000, portfolioCount: 3, relationshipManagerName: 'RM Team A',
    createdAt: '2021-03-10', updatedAt: '2025-03-08', lastContactDate: '2025-03-05',
    tags: ['VIP', 'Annual Review Due', 'Digital'],
    notes: 'Client prefers to be contacted via Line. Interested in ESG funds. Planning retirement in 2030.',
    address: { street: '123 ถนนสุขุมวิท ซอย 11', district: 'คลองเตย', province: 'กรุงเทพมหานคร', postalCode: '10110', country: 'Thailand' },
})

const tabs: { key: string; label: string; iconKey: CRMIconKey; count?: number }[] = [
    { key: 'overview', label: 'Overview', iconKey: 'User' },
    { key: 'portfolio', label: 'Portfolio', iconKey: 'PortfolioChart', count: 3 },
    { key: 'communications', label: 'Communications', iconKey: 'Chat', count: 4 },
    { key: 'tasks', label: 'Tasks', iconKey: 'Tasks', count: 4 },
]
const activeTab = ref('overview')

const initials = computed(() =>
    client.value?.fullName.split(' ').slice(0, 2).map(w => w[0]).join('') ?? 'CL'
)

const AVATAR_GRADIENTS = [
    'linear-gradient(135deg,#6366f1,#8b5cf6)',
    'linear-gradient(135deg,#3b82f6,#06b6d4)',
    'linear-gradient(135deg,#22c55e,#10b981)',
    'linear-gradient(135deg,#f59e0b,#ef4444)',
]
const avatarGradient = computed(() => {
    const idx = (client.value?.id?.charCodeAt(0) ?? 0) % AVATAR_GRADIENTS.length
    return AVATAR_GRADIENTS[idx]
})

const segmentStyle = computed(() => {
    const cfg = SEGMENT_CONFIG[client.value!.segment]
    return { color: cfg.color, background: cfg.bgColor }
})
const statusStyle = computed(() => {
    const cfg = STATUS_CONFIG[client.value!.status]
    return { color: cfg.color, background: cfg.bgColor }
})
const riskStyle = computed(() => {
    const cfg = RISK_PROFILES[client.value!.riskProfile]
    return { color: cfg.color, background: cfg.bgColor }
})

const mockPortfolios: PortfolioSummary[] = [
    { id: 'p1', name: 'Core Growth', fundCode: 'LTF-001', fundName: 'LTF Growth Fund', units: 12500.5, nav: 88.50, marketValue: 1_106_250, costValue: 1_000_000, gainLoss: 106_250, gainLossPercent: 10.625, assetClass: 'Equity', lastUpdated: '2025-03-09' },
    { id: 'p2', name: 'Stability', fundCode: 'BOND-02', fundName: 'Thai Bond Fund', units: 80000, nav: 11.25, marketValue: 900_000, costValue: 850_000, gainLoss: 50_000, gainLossPercent: 5.88, assetClass: 'Fixed Income', lastUpdated: '2025-03-09' },
    { id: 'p3', name: 'Global', fundCode: 'GLOB-03', fundName: 'Global Tech Fund', units: 2000, nav: 221.50, marketValue: 443_000, costValue: 480_000, gainLoss: -37_000, gainLossPercent: -7.71, assetClass: 'Global Equity', lastUpdated: '2025-03-09' },
]

const mockComms: CommunicationLog[] = [
    { id: 'cm1', clientId: client.value.id, type: 'Phone', subject: 'Annual review call', body: 'Client confirmed they want to switch to moderate allocation. Discussed Q1 performance.', direction: 'Outbound', createdAt: '2025-03-05T10:30:00Z', createdBy: 'RM Team A' },
    { id: 'cm2', clientId: client.value.id, type: 'Email', subject: 'Fund Recommendation Report', body: 'Sent monthly fund update and ESG fund recommendation brochure.', direction: 'Outbound', createdAt: '2025-02-20T09:00:00Z', createdBy: 'RM Team A' },
    { id: 'cm3', clientId: client.value.id, type: 'Meeting', subject: 'Year-end Portfolio Review', direction: 'Inbound', createdAt: '2025-01-15T14:00:00Z', createdBy: 'RM Team A' },
    { id: 'cm4', clientId: client.value.id, type: 'Line', subject: 'Quick check-in on NAV drop', body: 'Client asked about the recent Global Tech Fund NAV drop. Explained market conditions.', direction: 'Inbound', createdAt: '2024-12-10T16:45:00Z', createdBy: 'RM Team A' },
]

const mockTasks: Task[] = [
    { id: 't1', clientId: client.value.id, clientName: client.value.fullName, title: 'Annual KYC Renewal', description: 'Renew KYC documents and update risk assessment before 30 March 2025.', priority: 'High', status: 'InProgress', dueDate: '2025-03-30', createdAt: '2025-03-01' },
    { id: 't2', clientId: client.value.id, clientName: client.value.fullName, title: 'Portfolio Rebalancing Review', description: 'Review current allocation vs target. Propose rebalancing to reduce equity by 10%.', priority: 'Medium', status: 'Todo', dueDate: '2025-04-05', createdAt: '2025-03-05' },
    { id: 't3', clientId: client.value.id, clientName: client.value.fullName, title: 'Send ESG Fund Proposal', priority: 'Low', status: 'Todo', dueDate: '2025-04-15', createdAt: '2025-03-06' },
    { id: 't4', clientId: client.value.id, clientName: client.value.fullName, title: 'Q4 2024 Performance Report', priority: 'Medium', status: 'Done', dueDate: '2025-01-20', createdAt: '2025-01-05' },
]

function commIconComponent(type: string) {
    const map: Record<string, typeof CRMIcons[CRMIconKey]> = {
        Phone: CRMIcons.Phone, Email: CRMIcons.Email, Meeting: CRMIcons.Meeting,
        Line: CRMIcons.Chat, Note: CRMIcons.Note,
    }
    return map[type] ?? CRMIcons.Chat
}
function commIconBg(type: string): string {
    const map: Record<string, string> = {
        Phone: 'rgba(34,197,94,0.12)', Email: 'rgba(59,130,246,0.12)',
        Meeting: 'rgba(99,102,241,0.12)', Line: 'rgba(34,197,94,0.12)', Note: 'rgba(245,158,11,0.12)',
    }
    return map[type] ?? 'rgba(99,102,241,0.12)'
}
function statusTaskColor(status: string): string {
    const m: Record<string, string> = { Todo: '#6b7280', InProgress: '#3b82f6', Done: '#22c55e', Cancelled: '#ef4444' }
    return m[status] ?? '#6b7280'
}
function statusTaskBg(status: string): string {
    const m: Record<string, string> = { Todo: 'rgba(107,114,128,0.1)', InProgress: 'rgba(59,130,246,0.1)', Done: 'rgba(34,197,94,0.1)', Cancelled: 'rgba(239,68,68,0.1)' }
    return m[status] ?? 'rgba(107,114,128,0.1)'
}
function isTaskOverdue(task: Task): boolean {
    return task.status !== 'Done' && !!task.dueDate && new Date(task.dueDate) < new Date()
}
</script>

<style scoped>
/* ── Page ─────────────────────────────────────────────── */
.profile-page {
    display: flex;
    flex-direction: column;
    gap: 16px;
    animation: fadeIn 0.35s ease-out;
    max-width: 1400px;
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

/* ── States ───────────────────────────────────────────── */
.state-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 320px;
    gap: 16px;
}

.state-icon-wrap {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.state-warn {
    @apply bg-amber-100 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400;
}

.state-title {
    font-size: 20px;
    font-weight: 700;
    margin: 0;
    @apply text-slate-800 dark:text-slate-200;
}

.state-text {
    font-size: 14px;
    margin: 0;
    @apply text-slate-500 dark:text-slate-400;
}

.spinner-ring {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 3px solid rgba(99, 102, 241, 0.2);
    border-top-color: #6366f1;
    animation: spin 0.8s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.btn-back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    @apply bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400;
}

/* ── Breadcrumb ───────────────────────────────────────── */
.breadcrumb {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
}

.breadcrumb-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 500;
    text-decoration: none;
    transition: color 0.15s;
    @apply text-indigo-500 dark:text-indigo-400;
}

.breadcrumb-link:hover {
    @apply text-indigo-700 dark:text-indigo-300;
}

.breadcrumb-sep {
    @apply text-slate-300 dark:text-slate-600;
}

.breadcrumb-current {
    font-weight: 600;
    @apply text-slate-700 dark:text-slate-300;
}

/* ── Hero Card ────────────────────────────────────────── */
.hero-card {
    border-radius: 20px;
    overflow: hidden;
    @apply bg-white dark:bg-slate-900/60;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.hero-strip {
    height: 6px;
    width: 100%;
}

.hero-body {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 24px 28px 20px;
    gap: 16px;
    flex-wrap: wrap;
}

.hero-left {
    display: flex;
    align-items: flex-start;
    gap: 20px;
}

.client-avatar {
    width: 72px;
    height: 72px;
    border-radius: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    font-weight: 800;
    color: white;
    flex-shrink: 0;
    letter-spacing: -1px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.client-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.client-code-badge {
    display: inline-block;
    font-size: 11px;
    font-weight: 700;
    padding: 2px 10px;
    border-radius: 6px;
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    letter-spacing: 0.3px;
    @apply text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/10;
}

.client-name {
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.4px;
    margin: 0;
    @apply text-slate-900 dark:text-white;
}

.client-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    font-size: 13px;
    @apply text-slate-500 dark:text-slate-400;
    margin-top: 2px;
}

.meta-item {
    display: inline-flex;
    align-items: center;
    gap: 4px;
}

.meta-icon {
    width: 13px;
    height: 13px;
    opacity: 0.6;
}

.meta-sep {
    @apply text-slate-300 dark:text-slate-600;
}

.badge-row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 8px;
}

.profile-badge {
    font-size: 11px;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 6px;
    text-transform: uppercase;
    letter-spacing: 0.3px;
}

.profile-badge.sm {
    font-size: 10px;
    padding: 2px 8px;
}

/* ── Action Buttons ──────────────────────────────────── */
.hero-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.action-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 16px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.2s;
    border: 1px solid;
    @apply bg-white border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300;
}

.action-btn:hover {
    @apply bg-slate-50 border-slate-300 dark:bg-slate-700;
    transform: translateY(-1px);
}

.action-btn--primary {
    background: linear-gradient(135deg, #6366f1, #8b5cf6) !important;
    color: white !important;
    border-color: transparent !important;
}

.action-btn--primary:hover {
    opacity: 0.9;
}

/* ── KPI Strip ────────────────────────────────────────── */
.kpi-strip {
    display: flex;
    align-items: stretch;
    padding: 0 28px;
    border-top: 1px solid;
    @apply border-slate-100 dark:border-slate-800;
}

.kpi-item {
    flex: 1;
    padding: 16px 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.kpi-value {
    font-size: 18px;
    font-weight: 800;
    letter-spacing: -0.3px;
    @apply text-slate-900 dark:text-white;
    font-feature-settings: 'tnum';
}

.kpi-value.kpi-indigo {
    @apply text-indigo-600 dark:text-indigo-400;
}

.kpi-value.kpi-sm {
    font-size: 14px;
    font-weight: 600;
}

.risk-pill {
    display: inline-block;
    font-size: 13px;
    font-weight: 700;
    padding: 2px 10px;
    border-radius: 6px;
}

.kpi-label {
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-500;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    font-weight: 600;
}

.kpi-divider {
    width: 1px;
    margin: 12px 20px;
    @apply bg-slate-100 dark:bg-slate-800;
}

/* ── Tab Bar ──────────────────────────────────────────── */
.tab-bar {
    display: flex;
    gap: 4px;
    @apply bg-white dark:bg-slate-900/60;
    border-radius: 14px;
    padding: 6px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.tab-btn {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px 18px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    background: transparent;
    transition: all 0.2s;
    @apply text-slate-500 dark:text-slate-400;
}

.tab-btn:hover {
    @apply bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200;
}

.tab-btn.active {
    @apply bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400;
}

.tab-icon {
    width: 15px;
    height: 15px;
}

.tab-count {
    font-size: 10px;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 20px;
    @apply bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300;
}

.tab-btn.active .tab-count {
    @apply bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400;
}

/* ── Tab Transition ───────────────────────────────────── */
.tab-fade-enter-active,
.tab-fade-leave-active {
    transition: all 0.2s ease;
}

.tab-fade-enter-from {
    opacity: 0;
    transform: translateY(6px);
}

.tab-fade-leave-to {
    opacity: 0;
    transform: translateY(-4px);
}

/* ── Tab Pane ─────────────────────────────────────────── */
.tab-pane {
    animation: fadeIn 0.25s ease-out;
}

/* ── Overview Grid ───────────────────────────────────── */
.overview-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
}

@media (max-width: 900px) {
    .overview-grid {
        grid-template-columns: 1fr;
    }
}

/* ── Info Card ────────────────────────────────────────── */
.info-card {
    border-radius: 16px;
    padding: 20px 22px;
    @apply bg-white dark:bg-slate-900/60;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.card-heading {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin: 0 0 16px;
    @apply text-slate-500 dark:text-slate-400;
}

.card-heading-icon {
    width: 14px;
    height: 14px;
    opacity: 0.7;
}

.info-rows {
    display: flex;
    flex-direction: column;
    gap: 1px;
}

.info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid;
    gap: 12px;
    @apply border-slate-100 dark:border-slate-800/60;
}

.info-row:last-child {
    border-bottom: none;
}

.info-key {
    font-size: 12px;
    @apply text-slate-400 dark:text-slate-500;
    white-space: nowrap;
    flex-shrink: 0;
}

.info-val {
    font-size: 13px;
    font-weight: 500;
    text-align: right;
    @apply text-slate-800 dark:text-slate-200;
}

.info-val-code {
    font-size: 12px;
    font-weight: 700;
    font-family: 'JetBrains Mono', monospace;
    @apply text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/10;
    padding: 2px 8px;
    border-radius: 6px;
}

.masked {
    letter-spacing: 1px;
}

/* Risk bar */
.risk-bar-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    justify-content: flex-end;
}

.risk-bar {
    width: 80px;
    height: 6px;
    border-radius: 3px;
    @apply bg-slate-200 dark:bg-slate-700;
    overflow: hidden;
}

.risk-fill {
    height: 100%;
    border-radius: 3px;
    transition: width 0.6s ease;
}

.risk-num {
    font-size: 12px;
    font-weight: 700;
    @apply text-slate-600 dark:text-slate-400;
    white-space: nowrap;
}

/* Tags */
.tags-wrap {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 12px;
}

.tag-chip {
    font-size: 11px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 20px;
    @apply bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300;
}

.notes-box {
    font-size: 13px;
    line-height: 1.6;
    @apply text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40;
    padding: 12px 14px;
    border-radius: 10px;
    border-left: 3px solid #6366f1;
}

.empty-mini {
    font-size: 13px;
    @apply text-slate-400 dark:text-slate-500;
    margin: 0;
    padding: 8px 0;
}

/* ── Portfolio Grid ───────────────────────────────────── */
.portfolio-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
}

.portfolio-card {
    border-radius: 16px;
    padding: 20px;
    @apply bg-white dark:bg-slate-900/60;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: all 0.2s;
}

.portfolio-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(99, 102, 241, 0.08);
}

.port-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
}

.port-asset-badge {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    padding: 3px 10px;
    border-radius: 6px;
    @apply text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/10;
}

.port-gl {
    font-size: 14px;
    font-weight: 800;
    font-feature-settings: 'tnum';
}

.gl-pos {
    @apply text-emerald-600 dark:text-emerald-400;
}

.gl-neg {
    @apply text-red-500 dark:text-red-400;
}

.gl-pct {
    font-size: 11px;
    font-weight: 600;
    opacity: 0.8;
    margin-left: 3px;
}

.port-name {
    font-size: 15px;
    font-weight: 700;
    @apply text-slate-900 dark:text-white;
    margin-bottom: 3px;
}

.port-code {
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-500;
    margin-bottom: 14px;
}

.port-stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    padding: 14px;
    border-radius: 12px;
    @apply bg-slate-50 dark:bg-slate-800/40;
    margin-bottom: 12px;
}

.port-stat {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.ps-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    font-weight: 600;
    @apply text-slate-400 dark:text-slate-500;
}

.ps-val {
    font-size: 13px;
    font-weight: 700;
    font-feature-settings: 'tnum';
    @apply text-slate-700 dark:text-slate-300;
}

.ps-highlight {
    @apply text-indigo-600 dark:text-indigo-400;
}

.port-footer {
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-500;
}

/* ── Comm Feed ────────────────────────────────────────── */
.comm-feed {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.comm-card {
    display: flex;
    gap: 14px;
    padding: 16px 18px;
    border-radius: 14px;
    @apply bg-white dark:bg-slate-900/60;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: all 0.2s;
}

.comm-card:hover {
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.comm-icon-wrap {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.comm-content {
    flex: 1;
    min-width: 0;
}

.comm-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 5px;
}

.comm-subject {
    font-size: 14px;
    font-weight: 600;
    @apply text-slate-800 dark:text-slate-100;
}

.comm-dir-badge {
    font-size: 10px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 6px;
    text-transform: uppercase;
    flex-shrink: 0;
}

.dir-in {
    @apply text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-500/10;
}

.dir-out {
    @apply text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10;
}

.comm-meta-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    flex-wrap: wrap;
    @apply text-slate-400 dark:text-slate-500;
}

.comm-type-tag {
    font-weight: 600;
    @apply text-slate-600 dark:text-slate-300;
}

.comm-sep {
    opacity: 0.5;
}

.comm-body {
    font-size: 13px;
    line-height: 1.5;
    margin: 8px 0 0;
    @apply text-slate-600 dark:text-slate-400;
}

/* ── Tasks Feed ───────────────────────────────────────── */
.tasks-feed {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.task-card-detail {
    display: flex;
    gap: 0;
    border-radius: 14px;
    overflow: hidden;
    @apply bg-white dark:bg-slate-900/60;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: all 0.2s;
}

.task-card-detail:hover {
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.task-card-detail.task-done {
    opacity: 0.6;
}

.task-card-detail.task-overdue {
    @apply bg-red-50/60 dark:bg-red-500/5;
}

.task-pbar {
    width: 4px;
    flex-shrink: 0;
}

.task-body-detail {
    flex: 1;
    padding: 16px 18px;
}

.task-top-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 6px;
}

.task-title-detail {
    font-size: 14px;
    font-weight: 700;
    @apply text-slate-800 dark:text-slate-100;
}

.line-through {
    text-decoration: line-through;
    opacity: 0.6;
}

.task-badges {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
}

.task-status-badge,
.task-priority-badge {
    font-size: 10px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 6px;
    text-transform: uppercase;
    letter-spacing: 0.3px;
}

.task-desc-detail {
    font-size: 13px;
    line-height: 1.5;
    margin: 0 0 10px;
    @apply text-slate-500 dark:text-slate-400;
}

.task-footer-row {
    display: flex;
    align-items: center;
    gap: 8px;
}

.task-due-detail {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    @apply text-slate-400 dark:text-slate-500;
}

.due-overdue {
    @apply text-red-500 dark:text-red-400;
    font-weight: 600;
}
</style>
