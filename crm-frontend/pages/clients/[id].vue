<template>
    <div>
        <!-- Loading -->
        <div v-if="loading" class="profile-loading">
            <div class="spinner-ring" />
            <p>Loading client profile...</p>
        </div>

        <!-- Error -->
        <div v-else-if="!client" class="profile-error">
            <CRMIcons.Warning class="error-icon-svg" aria-hidden="true" />
            <h2>Client Not Found</h2>
            <NuxtLink to="/clients" class="back-btn">
                <CRMIcons.Back class="w-4 h-4" aria-hidden="true" /> Back to Clients
            </NuxtLink>
        </div>

        <!-- Profile Content -->
        <div v-else class="client-profile">

            <!-- ── Profile Header Card ───────────────────────── -->
            <div class="profile-hero">
                <div class="hero-left">
                    <!-- Avatar -->
                    <div class="client-avatar" :style="{ background: avatarGradient }">
                        {{ initials }}
                    </div>
                    <div class="client-info">
                        <div class="client-code">{{ client.clientCode }}</div>
                        <h1 class="client-name">{{ client.fullName }}</h1>
                        <div class="client-meta">
                            <span class="meta-item">
                                <CRMIcons.Email class="meta-icon" aria-hidden="true" /> {{ client.email }}
                            </span>
                            <span class="meta-item">
                                <CRMIcons.Phone class="meta-icon" aria-hidden="true" /> {{ client.phone }}
                            </span>
                        </div>
                    </div>
                </div>
                <div class="hero-right">
                    <!-- Badges -->
                    <div class="badge-row">
                        <Badge class="profile-badge" :style="segmentStyle">{{ client.segment }}</Badge>
                        <Badge class="profile-badge" :style="statusStyle">{{ client.status }}</Badge>
                        <Badge class="profile-badge" :style="riskStyle">{{ client.riskProfile }}</Badge>
                    </div>
                    <!-- Actions -->
                    <div class="action-row">
                        <Button variant="outline" class="hero-btn--outline" @click="activeTab = 'communications'">
                            <CRMIcons.Chat class="w-4 h-4" aria-hidden="true" /> Log Contact
                        </Button>
                        <Button variant="outline" class="hero-btn--outline" @click="activeTab = 'tasks'">
                            <CRMIcons.Tasks class="w-4 h-4" aria-hidden="true" /> Add Task
                        </Button>
                        <Button as-child class="hero-btn--primary">
                            <NuxtLink :to="`/clients/${client.id}/edit`">
                                <CRMIcons.Edit class="w-4 h-4" aria-hidden="true" /> Edit Profile
                            </NuxtLink>
                        </Button>
                    </div>
                </div>
            </div>

            <!-- ── KPI Strip ──────────────────────────────────── -->
            <div class="kpi-strip">
                <div class="kpi-strip-item">
                    <div class="kpi-strip-value indigo">{{ formatAUM(client.aum) }}</div>
                    <div class="kpi-strip-label">Total AUM</div>
                </div>
                <div class="kpi-divider" />
                <div class="kpi-strip-item">
                    <div class="kpi-strip-value">{{ client.portfolioCount }}</div>
                    <div class="kpi-strip-label">Portfolios</div>
                </div>
                <div class="kpi-divider" />
                <div class="kpi-strip-item">
                    <div class="kpi-strip-value">{{ client.riskScore ?? '—' }}</div>
                    <div class="kpi-strip-label">Risk Score</div>
                </div>
                <div class="kpi-divider" />
                <div class="kpi-strip-item">
                    <div class="kpi-strip-value">{{ client.relationshipManagerName ?? '—' }}</div>
                    <div class="kpi-strip-label">Relationship Manager</div>
                </div>
                <div class="kpi-divider" />
                <div class="kpi-strip-item">
                    <div class="kpi-strip-value">{{ formatRelative(client.lastContactDate) }}</div>
                    <div class="kpi-strip-label">Last Contact</div>
                </div>
            </div>

            <!-- ── Tabs ───────────────────────────────────────── -->
            <div class="profile-tabs">
                <button v-for="tab in tabs" :key="tab.key" class="tab-btn" :class="{ active: activeTab === tab.key }"
                    @click="activeTab = tab.key">
                    <component :is="CRMIcons[tab.iconKey]" class="tab-icon-svg" aria-hidden="true" />
                    {{ tab.label }}
                </button>
            </div>

            <!-- ── Tab Content ────────────────────────────────── -->
            <div class="tab-content">

                <!-- Overview Tab -->
                <div v-if="activeTab === 'overview'" class="tab-overview">
                    <div class="overview-grid">
                        <!-- Personal Info -->
                        <div class="info-card">
                            <h3 class="card-title">Personal Information</h3>
                            <div class="info-rows">
                                <div class="info-row">
                                    <span class="info-key">Full Name</span>
                                    <span class="info-val">{{ client.fullName }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Email</span>
                                    <span class="info-val">{{ client.email }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Phone</span>
                                    <span class="info-val">{{ client.phone }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Gender</span>
                                    <span class="info-val">{{ client.gender ?? '—' }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Date of Birth</span>
                                    <span class="info-val">{{ formatDate(client.dateOfBirth) }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">National ID</span>
                                    <span class="info-val masked">{{ client.nationalId ? '***-**-' +
                                        client.nationalId.slice(-4) : '—' }}</span>
                                </div>
                            </div>
                        </div>

                        <!-- Account Info -->
                        <div class="info-card">
                            <h3 class="card-title">Account Information</h3>
                            <div class="info-rows">
                                <div class="info-row">
                                    <span class="info-key">Client Code</span>
                                    <span class="info-val code">{{ client.clientCode }}</span>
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
                                    <span class="profile-badge sm" :style="riskStyle">{{ client.riskProfile
                                        }}</span>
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
                                <div class="info-row">
                                    <span class="info-key">Member Since</span>
                                    <span class="info-val">{{ formatDate(client.createdAt) }}</span>
                                </div>
                            </div>
                        </div>

                        <!-- Address -->
                        <div class="info-card">
                            <h3 class="card-title">Address</h3>
                            <div class="info-rows" v-if="client.address">
                                <div class="info-row">
                                    <span class="info-key">Street</span>
                                    <span class="info-val">{{ client.address.street ?? '—' }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">District</span>
                                    <span class="info-val">{{ client.address.district ?? '—' }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Province</span>
                                    <span class="info-val">{{ client.address.province ?? '—' }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Postal Code</span>
                                    <span class="info-val">{{ client.address.postalCode ?? '—' }}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-key">Country</span>
                                    <span class="info-val">{{ client.address.country ?? 'Thailand' }}</span>
                                </div>
                            </div>
                            <div v-else class="empty-mini">No address on record</div>
                        </div>

                        <!-- Tags / Notes -->
                        <div class="info-card">
                            <h3 class="card-title">Tags & Notes</h3>
                            <div class="tags-wrap" v-if="client.tags?.length">
                                <span v-for="tag in client.tags" :key="tag" class="tag-chip">{{ tag }}</span>
                            </div>
                            <div v-else class="empty-mini">No tags</div>
                            <div v-if="client.notes" class="notes-box">{{ client.notes }}</div>
                        </div>
                    </div>
                </div>

                <!-- Portfolio Tab -->
                <div v-if="activeTab === 'portfolio'" class="tab-portfolio">
                    <div class="portfolio-cards">
                        <div v-for="p in mockPortfolios" :key="p.id" class="portfolio-card">
                            <div class="port-header">
                                <div>
                                    <div class="port-name">{{ p.fundName }}</div>
                                    <div class="port-code">{{ p.fundCode }} · {{ p.assetClass }}</div>
                                </div>
                                <div class="port-gl" :class="p.gainLoss >= 0 ? 'gl-pos' : 'gl-neg'">
                                    {{ p.gainLoss >= 0 ? '+' : '' }}{{ formatAUM(p.gainLoss) }}
                                    <span>({{ formatPercent(p.gainLossPercent) }})</span>
                                </div>
                            </div>
                            <div class="port-stats">
                                <div class="port-stat">
                                    <span class="ps-label">Units</span>
                                    <span class="ps-val">{{ p.units.toLocaleString('th-TH', {
                                        maximumFractionDigits:
                                            4
                                    }) }}</span>
                                </div>
                                <div class="port-stat">
                                    <span class="ps-label">NAV/Unit</span>
                                    <span class="ps-val">{{ formatCurrency(p.nav) }}</span>
                                </div>
                                <div class="port-stat">
                                    <span class="ps-label">Market Value</span>
                                    <span class="ps-val indigo">{{ formatAUM(p.marketValue) }}</span>
                                </div>
                                <div class="port-stat">
                                    <span class="ps-label">Cost Value</span>
                                    <span class="ps-val">{{ formatAUM(p.costValue) }}</span>
                                </div>
                            </div>
                            <div class="port-footer">Last updated {{ formatRelative(p.lastUpdated) }}</div>
                        </div>
                    </div>
                </div>

                <!-- Communications Tab -->
                <div v-if="activeTab === 'communications'" class="tab-comms">
                    <div class="comm-list">
                        <div v-for="c in mockComms" :key="c.id" class="comm-item">
                            <div class="comm-icon" :style="{ background: commIconBg(c.type) }">
                                <component :is="commIconComponent(c.type)" class="w-4 h-4" aria-hidden="true" />
                            </div>
                            <div class="comm-body">
                                <div class="comm-subject">{{ c.subject }}</div>
                                <div class="comm-meta">
                                    <span class="comm-type">{{ c.type }}</span>
                                    <span>·</span>
                                    <span class="comm-dir" :class="c.direction === 'Inbound' ? 'dir-in' : 'dir-out'">{{
                                        c.direction
                                    }}</span>
                                    <span>·</span>
                                    <span class="comm-time">{{ formatDateTime(c.createdAt) }}</span>
                                    <span>·</span>
                                    <span>{{ c.createdBy }}</span>
                                </div>
                                <div v-if="c.body" class="comm-preview">{{ c.body }}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tasks Tab -->
                <div v-if="activeTab === 'tasks'" class="tab-tasks">
                    <div class="tasks-list">
                        <div v-for="t in mockTasks" :key="t.id" class="task-card">
                            <div class="task-priority-bar" :style="{ background: PRIORITY_CONFIG[t.priority].color }" />
                            <div class="task-main">
                                <div class="task-title">{{ t.title }}</div>
                                <div class="task-desc" v-if="t.description">{{ t.description }}</div>
                            </div>
                            <div class="task-side">
                                <span class="task-status" :style="{ color: statusTaskColor(t.status) }">{{ t.status
                                    }}</span>
                                <span class="task-due" :class="{ overdue: isTaskOverdue(t) }">
                                    <CRMIcons.Calendar class="w-3 h-3" aria-hidden="true" /> {{ formatDate(t.dueDate) }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { SEGMENT_CONFIG, STATUS_CONFIG, RISK_PROFILES, PRIORITY_CONFIG } from '~/constants'
import { formatAUM, formatCurrency, formatPercent } from '~/utils/formatCurrency'
import { formatDate, formatDateTime, formatRelative } from '~/utils/formatDate'
import type { Client, PortfolioSummary, CommunicationLog, Task } from '~/types/client'
import { CRMIcons, type CRMIconKey } from '~/components/icons/crm-icons'

definePageMeta({ layout: 'default' })
useHead({ title: 'Client Profile — SolutionCRM' })
const route = useRoute()

// ── Mock Client Data ─────────────────────────────────────────
const loading = ref(false)

const client = ref<Client>({
    id: route.params.id as string,
    clientCode: 'C-00042',
    firstName: 'สมชาย',
    lastName: 'อยู่ดีมีสุข',
    fullName: 'สมชาย อยู่ดีมีสุข',
    email: 'somchai@example.com',
    phone: '081-234-5678',
    gender: 'Male',
    dateOfBirth: '1975-06-15',
    nationalId: '1234567890123',
    segment: 'HNW',
    status: 'Active',
    riskProfile: 'Moderate',
    riskScore: 42,
    aum: 2_450_000,
    portfolioCount: 3,
    relationshipManagerName: 'RM Team A',
    createdAt: '2021-03-10',
    updatedAt: '2025-03-08',
    lastContactDate: '2025-03-05',
    tags: ['VIP', 'Annual Review Due', 'Digital'],
    notes: 'Client prefers to be contacted via Line. Interested in ESG funds. Planning retirement in 2030.',
    address: {
        street: '123 ถนนสุขุมวิท ซอย 11',
        district: 'คลองเตย',
        province: 'กรุงเทพมหานคร',
        postalCode: '10110',
        country: 'Thailand',
    },
})

// ── Tabs ─────────────────────────────────────────────────────
const tabs: { key: string; label: string; iconKey: CRMIconKey }[] = [
    { key: 'overview', label: 'Overview', iconKey: 'User' },
    { key: 'portfolio', label: 'Portfolio', iconKey: 'PortfolioChart' },
    { key: 'communications', label: 'Communications', iconKey: 'Chat' },
    { key: 'tasks', label: 'Tasks', iconKey: 'Tasks' },
]
const activeTab = ref('overview')

// ── Computed Styles ───────────────────────────────────────────
const initials = computed(() =>
    client.value?.fullName
        .split(' ').slice(0, 2)
        .map(w => w[0]).join('') ?? 'CL'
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

// ── Mock Data ────────────────────────────────────────────────
const mockPortfolios: PortfolioSummary[] = [
    { id: 'p1', name: 'Core Growth', fundCode: 'LTF-001', fundName: 'LTF Growth Fund', units: 12500.5000, nav: 88.50, marketValue: 1_106_250, costValue: 1_000_000, gainLoss: 106_250, gainLossPercent: 10.625, assetClass: 'Equity', lastUpdated: '2025-03-09' },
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

// ── Helpers ───────────────────────────────────────────────────
function commIconComponent(type: string) {
    const map: Record<string, typeof CRMIcons[CRMIconKey]> = {
        Phone: CRMIcons.Phone,
        Email: CRMIcons.Email,
        Meeting: CRMIcons.Meeting,
        Line: CRMIcons.Chat,
        Note: CRMIcons.Note,
    }
    return map[type] ?? CRMIcons.Chat
}

function commIconBg(type: string): string {
    const map: Record<string, string> = { Phone: 'rgba(34,197,94,0.12)', Email: 'rgba(59,130,246,0.12)', Meeting: 'rgba(99,102,241,0.12)', Line: 'rgba(34,197,94,0.12)', Note: 'rgba(245,158,11,0.12)' }
    return map[type] ?? 'rgba(99,102,241,0.12)'
}

function statusTaskColor(status: string): string {
    const m: Record<string, string> = { Todo: '#6b7280', InProgress: '#3b82f6', Done: '#22c55e', Cancelled: '#ef4444' }
    return m[status] ?? '#6b7280'
}

function isTaskOverdue(task: Task): boolean {
    return task.status !== 'Done' && !!task.dueDate && new Date(task.dueDate) < new Date()
}
</script>

<style scoped>
/* ── Loading / Error ─────────────────────────────────────── */
.profile-loading,
.profile-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 300px;
    gap: 16px;
    @apply text-slate-400 dark:text-slate-500;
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

.error-icon-svg {
    width: 40px;
    height: 40px;
    color: #f59e0b;
    stroke-width: 1.5;
}

.profile-error h2 {
    font-size: 20px;
    @apply text-slate-900 dark:text-slate-100;
    margin: 0;
}

.back-btn {
    color: #6366f1;
    text-decoration: none;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
}

.meta-item {
    display: inline-flex;
    align-items: center;
    gap: 4px;
}

.meta-icon {
    width: 14px;
    height: 14px;
    stroke-width: 1.75;
    opacity: 0.6;
}

/* ── Profile Layout ─────────────────────────────────────── */
.client-profile {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

/* ── Hero Card ──────────────────────────────────────────── */
.profile-hero {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
    border: 1px solid;
    border-radius: 16px;
    padding: 24px;
    gap: 20px;
    flex-wrap: wrap;
}

.hero-left {
    display: flex;
    align-items: center;
    gap: 18px;
}

.client-avatar {
    width: 72px;
    height: 72px;
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    font-weight: 800;
    color: white;
    flex-shrink: 0;
    letter-spacing: -1px;
}

.client-code {
    font-size: 11px;
    font-weight: 600;
    color: #6366f1;
    background: rgba(99, 102, 241, 0.1);
    padding: 3px 10px;
    border-radius: 6px;
    display: inline-block;
    margin-bottom: 6px;
    font-family: monospace;
}

.client-name {
    font-size: 22px;
    font-weight: 800;
    @apply text-slate-900 dark:text-slate-100;
    margin: 0 0 6px;
}

.client-meta {
    display: flex;
    gap: 16px;
    font-size: 13px;
    @apply text-slate-400 dark:text-slate-500;
}

.hero-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 12px;
}

.badge-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
}

.action-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
}

/* Badges */
.profile-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 5px 12px;
    border-radius: 20px;
    display: inline-block;
}

.profile-badge.sm {
    padding: 3px 10px;
    font-size: 10px;
}

/* Hero Buttons */
.hero-btn {
    font-size: 13px;
    font-weight: 600;
    padding: 8px 16px;
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.2s;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 5px;
}

.hero-btn--outline {
    @apply bg-white border-slate-200 text-slate-700 dark:bg-slate-900/50 dark:border-slate-800 dark:text-slate-300;
    border: 1px solid;
}

.hero-btn--outline:hover {
    @apply bg-slate-50 dark:bg-white/10;
}

.hero-btn--primary {
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border: none;
    color: white;
}

.hero-btn--primary:hover {
    opacity: 0.9;
    transform: translateY(-1px);
}

/* ── KPI Strip ──────────────────────────────────────────── */
.kpi-strip {
    display: flex;
    @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
    border: 1px solid;
    border-radius: 16px;
    padding: 20px 24px;
    gap: 0;
    flex-wrap: wrap;
}

.kpi-strip-item {
    flex: 1;
    min-width: 120px;
    text-align: center;
}

.kpi-strip-value {
    font-size: 18px;
    font-weight: 800;
    @apply text-slate-900 dark:text-slate-100;
    line-height: 1;
    margin-bottom: 5px;
}

.kpi-strip-value.indigo {
    color: #a5b4fc;
}

.kpi-strip-label {
    font-size: 11px;
    @apply text-slate-500 dark:text-slate-400;
}

.kpi-divider {
    width: 1px;
    @apply bg-slate-200 dark:bg-slate-800;
    margin: 0 12px;
}

/* ── Tabs ────────────────────────────────────────────────── */
.profile-tabs {
    display: flex;
    gap: 4px;
    @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
    border: 1px solid;
    border-radius: 14px;
    padding: 6px;
}

.tab-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 10px 16px;
    border-radius: 10px;
    border: none;
    background: transparent;
    @apply text-slate-400 dark:text-slate-500;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
}

.tab-btn:hover {
    @apply bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300;
}

.tab-btn.active {
    background: rgba(99, 102, 241, 0.2);
    color: #a5b4fc;
    border: 1px solid rgba(99, 102, 241, 0.3);
}

.tab-icon-svg {
    width: 16px;
    height: 16px;
    stroke-width: 1.75;
}

/* ── Tab Content ─────────────────────────────────────────── */
.tab-content {
    min-height: 300px;
}

/* Overview */
.overview-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}

@media (max-width: 900px) {
    .overview-grid {
        grid-template-columns: 1fr;
    }
}

.info-card {
    @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
    border: 1px solid;
    border-radius: 14px;
    padding: 20px;
}

.card-title {
    font-size: 13px;
    font-weight: 700;
    @apply text-slate-600 dark:text-slate-400;
    text-transform: uppercase;
    letter-spacing: 0.7px;
    margin: 0 0 16px;
}

.info-rows {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
}

.info-key {
    font-size: 12.5px;
    @apply text-slate-500 dark:text-slate-400;
    flex-shrink: 0;
}

.info-val {
    font-size: 13px;
    @apply text-slate-700 dark:text-slate-300;
    text-align: right;
}

.info-val.code {
    font-family: monospace;
    color: #6366f1;
    background: rgba(99, 102, 241, 0.1);
    padding: 2px 8px;
    border-radius: 4px;
}

.info-val.masked {
    font-family: monospace;
    letter-spacing: 2px;
}

/* Risk bar */
.risk-bar-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
}

.risk-bar {
    height: 6px;
    width: 100px;
    @apply bg-slate-200 dark:bg-slate-800;
    border-radius: 3px;
    overflow: hidden;
}

.risk-fill {
    height: 100%;
    border-radius: 3px;
    transition: width 0.5s ease;
}

.risk-num {
    font-size: 12px;
    @apply text-slate-500 dark:text-slate-400;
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
    background: rgba(99, 102, 241, 0.1);
    color: #a5b4fc;
    border: 1px solid rgba(99, 102, 241, 0.2);
}

.notes-box {
    font-size: 13px;
    @apply text-slate-600 dark:text-slate-400;
    @apply bg-slate-50 dark:bg-slate-900/30;
    border-radius: 10px;
    padding: 12px 14px;
    line-height: 1.6;
}

.empty-mini {
    font-size: 12px;
    @apply text-slate-400 dark:text-slate-500;
    font-style: italic;
}

/* Portfolio Tab */
.portfolio-cards {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.portfolio-card {
    @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
    border: 1px solid;
    border-radius: 14px;
    padding: 18px 20px;
    transition: border-color 0.2s;
}

.portfolio-card:hover {
    @apply border-slate-300 dark:border-slate-700;
}

.port-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 14px;
}

.port-name {
    font-size: 14px;
    font-weight: 700;
    @apply text-slate-900 dark:text-slate-100;
}

.port-code {
    font-size: 11px;
    @apply text-slate-500 dark:text-slate-400;
    margin-top: 3px;
    font-family: monospace;
}

.port-gl {
    font-size: 14px;
    font-weight: 700;
    text-align: right;
}

.port-gl span {
    font-size: 11px;
    display: block;
}

.gl-pos {
    color: #22c55e;
}

.gl-neg {
    color: #ef4444;
}

.port-stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
    padding-top: 14px;
}


.ps-label {
    font-size: 10px;
    @apply text-slate-400 dark:text-slate-500;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.ps-val {
    font-size: 13px;
    font-weight: 700;
    @apply text-slate-700 dark:text-slate-300;
    display: block;
    margin-top: 3px;
}

.ps-val.indigo {
    color: #a5b4fc;
}

.port-footer {
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-500;
    margin-top: 12px;
}

/* Communications Tab */
.comm-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.comm-item {
    display: flex;
    gap: 14px;
    padding: 14px;
    border-radius: 12px;
    @apply bg-slate-50 border-slate-200 dark:bg-slate-900/30 dark:border-slate-800;
    border: 1px solid;
    transition: background 0.15s;
}

.comm-item:hover {
    @apply bg-slate-100 dark:bg-white/5;
}

.comm-icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
}

.comm-body {
    flex: 1;
}

.comm-subject {
    font-size: 14px;
    font-weight: 600;
    @apply text-slate-700 dark:text-slate-300;
    margin-bottom: 5px;
}

.comm-meta {
    display: flex;
    gap: 6px;
    align-items: center;
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-500;
    flex-wrap: wrap;
}

.comm-type {
    @apply text-slate-500 dark:text-slate-400;
    font-weight: 600;
}

.dir-in {
    color: #22c55e;
}

.dir-out {
    color: #6366f1;
}


.comm-preview {
    margin-top: 8px;
    font-size: 12.5px;
    @apply text-slate-400 dark:text-slate-500;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

/* Tasks Tab */
.tasks-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.task-card {
    display: flex;
    gap: 12px;
    @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
    border: 1px solid;
    border-radius: 12px;
    padding: 16px;
    align-items: flex-start;
    transition: border-color 0.2s;
}

.task-card:hover {
    @apply border-slate-300 dark:border-slate-700;
}

.task-priority-bar {
    width: 3px;
    min-height: 40px;
    border-radius: 99px;
    flex-shrink: 0;
}

.task-main {
    flex: 1;
}

.task-title {
    font-size: 14px;
    font-weight: 600;
    @apply text-slate-700 dark:text-slate-300;
    margin-bottom: 4px;
}

.task-desc {
    font-size: 12px;
    @apply text-slate-400 dark:text-slate-500;
    line-height: 1.5;
}

.task-side {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6px;
    flex-shrink: 0;
}

.task-status {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.task-due {
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-500;
}

.task-due.overdue {
    color: #ef4444;
}
</style>
