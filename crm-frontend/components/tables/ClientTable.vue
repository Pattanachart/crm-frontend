<template>
    <div class="client-table-wrap">
        <!-- ── Toolbar ──────────────────────────────────────── -->
        <div class="table-toolbar">
            <!-- Search -->
            <div class="search-box">
                <CRMIcons.Search class="search-icon-svg" aria-hidden="true" />
                <input v-model="globalFilter" type="text" placeholder="Search by name, email, code..."
                    class="search-input" @input="onSearch" />
                <button v-if="globalFilter" class="clear-btn" @click="clearSearch">
                    <CRMIcons.Close class="w-3 h-3" aria-hidden="true" />
                </button>
            </div>

            <!-- Filters -->
            <div class="filter-group">
                <select v-model="segmentFilter" class="select-filter" @change="applyFilters">
                    <option value="">All Segments</option>
                    <option value="Retail">Retail</option>
                    <option value="HNW">HNW</option>
                    <option value="UHNW">UHNW</option>
                    <option value="Institutional">Institutional</option>
                </select>

                <select v-model="statusFilter" class="select-filter" @change="applyFilters">
                    <option value="">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Prospect">Prospect</option>
                    <option value="Suspended">Suspended</option>
                </select>

                <select v-model="riskFilter" class="select-filter" @change="applyFilters">
                    <option value="">All Risk</option>
                    <option value="Conservative">Conservative</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Growth">Growth</option>
                    <option value="Aggressive">Aggressive</option>
                </select>
            </div>

            <!-- Actions -->
            <div class="action-group">
                <span class="result-count">{{ tableData.length }} clients</span>
                <NuxtLink to="/clients/create" class="btn-primary">+ New Client</NuxtLink>
            </div>
        </div>

        <!-- ── Table ────────────────────────────────────────── -->
        <div class="table-container">
            <table class="crm-table">
                <thead>
                    <tr>
                        <th v-for="header in table.getFlatHeaders()" :key="header.id"
                            :style="{ width: header.getSize() + 'px' }"
                            :class="{ sortable: header.column.getCanSort() }"
                            @click="header.column.getToggleSortingHandler()?.($event)">
                            <div class="th-content">
                                <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
                                <span v-if="isMounted && header.column.getCanSort()" class="sort-icon">
                                    <CRMIcons.SortAsc v-if="header.column.getIsSorted() === 'asc'" class="w-3 h-3" />
                                    <CRMIcons.SortDesc v-else-if="header.column.getIsSorted() === 'desc'"
                                        class="w-3 h-3" />
                                    <CRMIcons.Sort v-else class="w-3 h-3" />
                                </span>
                            </div>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Loading Rows -->
                    <template v-if="loading">
                        <tr v-for="i in 8" :key="i" class="skeleton-row">
                            <td v-for="j in columns.length" :key="j">
                                <div class="skeleton-bar" style="width: 70%" />
                            </td>
                        </tr>
                    </template>
                    <!-- Data Rows -->
                    <template v-else>
                        <tr v-for="row in table.getRowModel().rows" :key="row.id"
                            class="data-row" @click="navigateToClient(row.original.id)">
                            <td v-for="cell in row.getVisibleCells()" :key="cell.id"
                                :style="{ width: `${cell.column.getSize()}px` }">
                                <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
                            </td>
                        </tr>
                        <!-- Empty State -->
                        <tr v-if="tableData.length === 0">
                            <td :colspan="columns.length" class="empty-state">
                                <div class="empty-content">
                                    <CRMIcons.Clients class="empty-icon-svg" aria-hidden="true" />
                                    <p>No clients found</p>
                                    <span>Try adjusting your search or filters</span>
                                </div>
                            </td>
                        </tr>
                    </template>
                </tbody>
            </table>
        </div>

        <!-- ── Pagination ────────────────────────────────────── -->
        <div class="pagination" v-if="pageCount > 0">
            <div class="page-info">
                Page {{ currentPage }} of {{ pageCount }}
                ({{ total }} total)
            </div>
            <div class="page-controls">
                <button class="page-btn" @click="goToPage(1)" :disabled="currentPage === 1">«</button>
                <button class="page-btn" @click="goToPage(currentPage - 1)" :disabled="currentPage === 1">‹</button>

                <button v-for="p in visiblePages" :key="p" class="page-btn" :class="{ active: p === currentPage }"
                    @click="typeof p === 'number' && goToPage(p)">{{ p }}</button>

                <button class="page-btn" @click="goToPage(currentPage + 1)"
                    :disabled="currentPage === pageCount">›</button>
                <button class="page-btn" @click="goToPage(pageCount)" :disabled="currentPage === pageCount">»</button>
            </div>
            <div class="page-size">
                <select v-model.number="pageSize" class="select-filter" @change="changePageSize">
                    <option :value="10">10 / page</option>
                    <option :value="20">20 / page</option>
                    <option :value="50">50 / page</option>
                    <option :value="100">100 / page</option>
                </select>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import {
    useVueTable,
    getCoreRowModel,
    getSortedRowModel,
    createColumnHelper,
    FlexRender,
} from '@tanstack/vue-table'
import type { SortingState } from '@tanstack/vue-table'
import { SEGMENT_CONFIG, RISK_PROFILES } from '@/shared/constants'
import { STATUS_CONFIG } from '@/shared/constants/status'
import { formatAUM } from '@/shared/utils/formatCurrency'
import { formatRelative } from '@/shared/utils/formatDate'
import type { ClientListItem } from '@/features/clients/types'
import { CRMIcons } from '@/components/icons/crm-icons'
import { useClientStore } from '@/features/clients/store/clientStore'

// Resolve Nuxt components for use in h() function
const Badge = resolveComponent('Badge')
const ClientOnly = resolveComponent('ClientOnly')

// ── Store ──────────────────────────────────────────────────
const clientStore = useClientStore()
const {
    clients: tableData,
    loading,
    total,
    totalPages: pageCount,
    page: currentPage,
    filters
} = storeToRefs(clientStore)

// ── Local Filters (Sync with Store) ────────────────────────
const globalFilter = ref('')
const segmentFilter = ref('')
const statusFilter = ref('')
const riskFilter = ref('')
const sorting = ref<SortingState>([{ id: 'aum', desc: true }])
const pageSize = ref(20)

// ── Lifecycle ──────────────────────────────────────────────
const isMounted = ref(false)
onMounted(() => {
    isMounted.value = true
    fetchData()
})

// ── Actions ────────────────────────────────────────────────
const router = useRouter()

async function fetchData(targetPage?: number) {
    await clientStore.fetchClients({
        search: globalFilter.value,
        segment: segmentFilter.value,
        status: statusFilter.value,
        riskProfile: riskFilter.value,
        page: targetPage ?? currentPage.value,
        limit: pageSize.value,
        sortBy: sorting.value[0]?.id || 'createdAt',
        sortOrder: sorting.value[0]?.desc ? 'desc' : 'asc'
    })
}

function navigateToClient(id: string) {
    router.push(`/clients/${id}`)
}

let searchDebounce: ReturnType<typeof setTimeout>
function onSearch() {
    clearTimeout(searchDebounce)
    searchDebounce = setTimeout(() => {
        fetchData(1) // Reset to page 1 on search
    }, 350)
}

function clearSearch() {
    globalFilter.value = ''
    fetchData(1) // Reset to page 1
}

function applyFilters() {
    fetchData(1) // Reset to page 1
}

async function goToPage(p: number) {
    const targetPage = Math.max(1, Math.min(p, pageCount.value))
    await fetchData(targetPage)
}

function changePageSize() {
    fetchData(1) // Reset to page 1
}

// ── Columns ────────────────────────────────────────────────
const ch = createColumnHelper<ClientListItem>()

const columns = [
    ch.accessor('clientCode', {
        header: 'Code',
        size: 90,
        cell: info => h('span', { class: 'code-cell' }, info.getValue()),
    }),
    ch.accessor('fullName', {
        header: 'Client',
        size: 200,
        cell: info => h('div', { class: 'name-cell' }, [
            h('div', { class: 'name-primary' }, info.getValue()),
            h('div', { class: 'name-email' }, info.row.original.email),
        ]),
    }),
    ch.accessor('segment', {
        header: 'Segment',
        size: 110,
        cell: info => {
            const seg = info.getValue()
            const cfg = SEGMENT_CONFIG[seg]
            return h(Badge, {
                class: 'badge-cell',
                style: { color: cfg.color, background: cfg.bgColor },
            }, () => seg)
        },
    }),
    ch.accessor('status', {
        header: 'Status',
        size: 100,
        cell: info => {
            const s = info.getValue()
            const cfg = STATUS_CONFIG[s]
            return h(Badge, {
                class: 'badge-cell',
                style: { color: cfg.color, background: cfg.bgColor },
            }, () => s)
        },
    }),
    ch.accessor('riskProfile', {
        header: 'Risk',
        size: 120,
        cell: info => {
            const r = info.getValue()
            const cfg = RISK_PROFILES[r]
            return h(Badge, {
                class: 'badge-cell',
                style: { color: cfg.color, background: cfg.bgColor },
            }, () => r)
        },
    }),
    ch.accessor('aum', {
        header: 'AUM',
        size: 130,
        cell: info => h(ClientOnly, null, {
            default: () => h('span', { class: 'aum-cell' }, formatAUM(info.getValue())),
            fallback: () => h('span', { class: 'aum-cell' }, '...')
        }),
    }),
    ch.accessor('portfolioCount', {
        header: 'Portfolios',
        size: 90,
        cell: info => h('span', { class: 'center-cell' }, info.getValue()),
    }),
    ch.accessor('lastContactDate', {
        header: 'Last Contact',
        size: 120,
        cell: info => h(ClientOnly, null, {
            default: () => h('span', { class: 'date-cell' }, formatRelative(info.getValue())),
            fallback: () => h('span', { class: 'date-cell' }, '...')
        }),
    }),
    ch.display({
        id: 'actions',
        header: '',
        size: 60,
        cell: (info) => h('div', { class: 'row-actions' }, [
            h('button', {
                class: 'row-btn',
                title: 'View profile',
                onClick: (e: MouseEvent) => { e.stopPropagation(); router.push(`/clients/${info.row.original.id}`) },
            }, [h(CRMIcons.Next, { class: 'w-4 h-4', 'aria-hidden': 'true' })]),
        ]),
    }),
]

// ── TanStack Table ─────────────────────────────────────────
const table = useVueTable({
    get data() { return tableData.value },
    columns,
    state: { get sorting() { return sorting.value } },
    onSortingChange: (updater) => {
        sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater
        fetchData() // Re-fetch on sort
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
})

// ── Visible page buttons ───────────────────────────────────
const visiblePages = computed(() => {
    const pages: (number | '...')[] = []
    const pc = pageCount.value
    const cp = currentPage.value
    if (pc <= 7) {
        for (let i = 1; i <= pc; i++) pages.push(i)
    } else {
        pages.push(1)
        if (cp > 3) pages.push('...')
        for (let i = Math.max(2, cp - 1); i <= Math.min(pc - 1, cp + 1); i++) pages.push(i)
        if (cp < pc - 2) pages.push('...')
        pages.push(pc)
    }
    return pages
})
</script>


<style scoped>
/* ── Wrap ─────────────────────────────────────────────────── */
.client-table-wrap {
    display: flex;
    flex-direction: column;
    gap: 0;
    @apply bg-white dark:bg-slate-900/60;
    border: none;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* ── Toolbar ─────────────────────────────────────────────── */
.table-toolbar {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 18px;
    @apply border-b border-slate-100 dark:border-slate-800/70;
    border-bottom-width: 1px;
    flex-wrap: wrap;
    @apply bg-slate-50/50 dark:bg-slate-900/30;
}

.search-box {
    display: flex;
    align-items: center;
    gap: 8px;
    @apply bg-white border-slate-200 dark:bg-slate-800/50 dark:border-slate-700;
    border: 1px solid;
    border-radius: 10px;
    padding: 8px 12px;
    width: 260px;
    transition: all 0.2s;
}

.search-box:focus-within {
    @apply border-indigo-400 dark:border-indigo-500;
}

.search-icon {
    font-size: 12px;
    @apply text-slate-400 dark:text-slate-500;
}

.search-input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    @apply text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500;
    font-size: 13px;
}

.search-input::placeholder {
    @apply text-slate-400 dark:text-slate-500;
}

.clear-btn {
    background: none;
    border: none;
    @apply text-slate-400 dark:text-slate-500;
    cursor: pointer;
    font-size: 12px;
    padding: 0;
}

.clear-btn:hover {
    @apply text-slate-600 dark:text-slate-300;
}

.filter-group,
.action-group {
    display: flex;
    align-items: center;
    gap: 8px;
}

.action-group {
    margin-left: auto;
}

.select-filter {
    @apply bg-white border-slate-200 text-slate-700 dark:bg-slate-800/50 dark:border-slate-700 dark:text-slate-300;
    border: 1px solid;
    font-size: 12px;
    padding: 8px 12px;
    border-radius: 10px;
    outline: none;
    cursor: pointer;
    transition: border-color 0.2s;
}

.select-filter:hover {
    @apply border-indigo-400 dark:border-indigo-500;
}

.result-count {
    font-size: 12px;
    @apply text-slate-500 dark:text-slate-400;
}

.btn-primary {
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: white;
    font-size: 13px;
    font-weight: 600;
    padding: 8px 16px;
    border-radius: 10px;
    text-decoration: none;
    transition: opacity 0.2s, transform 0.2s;
}

.btn-primary:hover {
    opacity: 0.9;
    transform: translateY(-1px);
}

/* ── Table ───────────────────────────────────────────────── */
.table-container {
    overflow-x: auto;
    min-height: 200px;
}

.crm-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
    min-width: 900px;
}

.crm-table thead tr {
    @apply bg-slate-50 dark:bg-slate-900/30;
    @apply border-b border-slate-200 dark:border-slate-800;
    border-bottom-width: 1px;
}

.crm-table th {
    padding: 12px 14px;
    text-align: left;
    @apply text-slate-600 dark:text-slate-400;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.7px;
    white-space: nowrap;
}

.crm-table th.sortable {
    cursor: pointer;
    user-select: none;
}

.crm-table th.sortable:hover {
    @apply text-slate-800 dark:text-slate-200;
}

.th-content {
    display: flex;
    align-items: center;
    gap: 4px;
}

.sort-icon {
    @apply text-slate-400 dark:text-slate-500;
    font-size: 10px;
}

/* Rows */
.data-row {
    @apply border-b border-slate-100 dark:border-slate-800/60;
    border-bottom-width: 1px;
    cursor: pointer;
    transition: all 0.15s;
}

.data-row:hover {
    @apply bg-indigo-50/60 dark:bg-indigo-950/20;
}

.data-row:hover .name-primary {
    @apply text-indigo-600 dark:text-indigo-400;
}

.data-row:last-child {
    border-bottom: none;
}

.crm-table td {
    padding: 12px 14px;
    vertical-align: middle;
}

/* Cell styles */
.code-cell {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    @apply text-indigo-600 dark:text-indigo-400;
    @apply bg-indigo-50 dark:bg-indigo-900/30;
    padding: 3px 8px;
    border-radius: 6px;
}

.name-cell {
    line-height: 1.3;
}

.name-primary {
    font-size: 13px;
    font-weight: 500;
    @apply text-slate-900 dark:text-slate-100;
}

.name-email {
    font-size: 11px;
    @apply text-slate-500 dark:text-slate-400;
    margin-top: 2px;
}

.badge-cell {
    font-size: 11px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 20px;
    display: inline-block;
}

.aum-cell {
    font-size: 13px;
    font-weight: 700;
    @apply text-indigo-600 dark:text-indigo-400;
    font-feature-settings: 'tnum';
}

.center-cell {
    text-align: center;
    @apply text-slate-700 dark:text-slate-300;
    display: block;
}

.date-cell {
    font-size: 12px;
    @apply text-slate-600 dark:text-slate-400;
}

/* Actions */
.row-actions {
    display: flex;
    justify-content: center;
}

.row-btn {
    @apply bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    transition: all 0.2s;
}

.row-btn:hover {
    @apply bg-indigo-100 border-indigo-300 text-indigo-600 dark:bg-indigo-900/30 dark:border-indigo-700 dark:text-indigo-400;
}

/* Skeleton */
.skeleton-row td {
    padding: 16px 14px;
}

.skeleton-bar {
    height: 12px;
    @apply bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800;
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 6px;
}

@keyframes shimmer {
    0% {
        background-position: 200% 0;
    }

    100% {
        background-position: -200% 0;
    }
}

/* Empty state */
.empty-state {
    text-align: center;
}

.empty-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 48px 0;
}

.empty-icon {
    font-size: 36px;
    opacity: 0.3;
}

.empty-content p {
    font-size: 15px;
    font-weight: 700;
    @apply text-slate-700 dark:text-slate-300;
    margin: 0;
}

.empty-content span {
    font-size: 12px;
    @apply text-slate-400 dark:text-slate-500;
}

/* ── Pagination ──────────────────────────────────────────── */
.pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 18px;
    @apply border-t border-slate-100 dark:border-slate-800/70;
    border-top-width: 1px;
    flex-wrap: wrap;
    gap: 8px;
    @apply bg-slate-50/50 dark:bg-slate-900/30;
}

.page-info {
    font-size: 12px;
    @apply text-slate-500 dark:text-slate-400;
}

.page-controls {
    display: flex;
    gap: 4px;
    align-items: center;
}

.page-btn {
    @apply bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
}

.page-btn:hover:not(:disabled) {
    @apply bg-indigo-100 border-indigo-300 text-indigo-600 dark:bg-indigo-900/30 dark:border-indigo-700 dark:text-indigo-400;
}

.page-btn.active {
    @apply bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500;
}

.page-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
}
</style>
