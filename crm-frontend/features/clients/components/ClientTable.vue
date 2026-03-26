<template>
  <div class="client-table-wrap bg-white dark:bg-slate-900/60 rounded-[20px] overflow-hidden shadow-sm transition-all duration-300">
    
    <!-- ── Toolbar ──────────────────────────────────────── -->
    <div class="table-toolbar flex items-center gap-3 p-4 border-b border-slate-100 dark:border-slate-800/70 flex-wrap bg-slate-50/50 dark:bg-slate-900/30">
      
      <!-- Search Input -->
      <div class="search-box relative flex items-center group flex-1 min-w-[280px]">
        <Icon name="Search" class="absolute left-3.5 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" aria-hidden="true" />
        <input 
          v-model="globalFilter" 
          type="text" 
          placeholder="Search name, email, or ID..."
          class="w-full pl-10 pr-10 py-2.5 bg-white border-slate-200 dark:bg-slate-800/50 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none border focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
          @input="onSearch" 
        />
        <button 
          v-if="globalFilter" 
          class="absolute right-3 p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-600 transition-colors" 
          @click="clearSearch"
        >
          <Icon name="Close" class="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <!-- Filter Controls -->
      <div class="filter-group flex items-center gap-2">
        <select v-model="segmentFilter" @change="applyFilters" class="px-3 py-2 text-xs font-bold leading-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none cursor-pointer hover:border-indigo-500 transition-all text-slate-600 dark:text-slate-300">
          <option value="">All Segments</option>
          <option v-for="(cfg, key) in SEGMENT_CONFIG" :key="key" :value="key">{{ key }}</option>
        </select>

        <select v-model="statusFilter" @change="applyFilters" class="px-3 py-2 text-xs font-bold leading-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none cursor-pointer hover:border-indigo-500 transition-all text-slate-600 dark:text-slate-300">
          <option value="">All Status</option>
          <option v-for="(cfg, key) in STATUS_CONFIG" :key="key" :value="key">{{ key }}</option>
        </select>

        <select v-model="riskFilter" @change="applyFilters" class="px-3 py-2 text-xs font-bold leading-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none cursor-pointer hover:border-indigo-500 transition-all text-slate-600 dark:text-slate-300">
          <option value="">All Risk</option>
          <option v-for="(cfg, key) in RISK_PROFILES" :key="key" :value="key">{{ key }}</option>
        </select>
      </div>

      <!-- Action Area -->
      <div class="action-group ml-auto flex items-center gap-4">
        <span class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{{ total }} Clients</span>
        <NuxtLink to="/clients/create" class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all decoration-none">
          <Icon name="Plus" class="w-4 h-4" />
          <span>New Client</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="mx-4 mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/50 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
      <div class="w-8 h-8 rounded-full bg-red-100 dark:bg-red-800/40 flex items-center justify-center text-red-600 dark:text-red-400">
        <Icon name="Close" class="w-4 h-4" />
      </div>
      <div class="flex-1">
        <p class="text-xs font-bold text-red-800 dark:text-red-300">Data Fetching Error</p>
        <p class="text-[11px] text-red-600/80 dark:text-red-400/80">{{ error }}</p>
      </div>
      <button @click="fetchData()" class="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold rounded-lg transition-colors">
        Retry
      </button>
    </div>

    <!-- ── Table ────────────────────────────────────────── -->
    <div class="overflow-x-auto relative">
      <table class="w-full border-collapse min-w-[1000px]">
        <thead>
          <tr class="bg-slate-50 dark:bg-slate-900/30 border-b border-slate-200 dark:border-slate-800">
            <th 
              v-for="header in table.getFlatHeaders()" 
              :key="header.id"
              :style="{ width: header.getSize() + 'px' }"
              class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.08em] whitespace-nowrap"
              :class="{ 'cursor-pointer select-none hover:text-slate-900 dark:hover:text-slate-200': header.column.getCanSort() }"
              @click="header.column.getToggleSortingHandler()?.($event)"
            >
              <div class="flex items-center gap-2">
                <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
                <span v-if="header.column.getCanSort()" class="text-slate-400 dark:text-slate-600 transition-colors">
                  <Icon name="SortAsc" v-if="header.column.getIsSorted() === 'asc'" class="w-3.5 h-3.5 text-indigo-500" />
                  <Icon name="SortDesc" v-else-if="header.column.getIsSorted() === 'desc'" class="w-3.5 h-3.5 text-indigo-500" />
                  <Icon name="Sort" v-else class="w-3.5 h-3.5 opacity-40 group-hover:opacity-100" />
                </span>
              </div>
            </th>
          </tr>
        </thead>
        
        <tbody class="relative">
          <!-- Loading Overlay -->
          <tr v-if="loading" v-for="i in 10" :key="'skeleton-' + i" class="border-b border-slate-100 dark:border-slate-800/60">
            <td v-for="j in columns.length" :key="j" class="px-4 py-4">
              <div class="h-4 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" :style="{ width: Math.random() * 40 + 40 + '%' }" />
            </td>
          </tr>

          <!-- Empty State -->
          <tr v-else-if="(tableData?.length ?? 0) === 0">
            <td :colspan="columns.length" class="py-24 text-center">
              <div class="flex flex-col items-center gap-4 max-w-sm mx-auto">
                <div class="w-16 h-16 rounded-3xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-300 dark:text-slate-700">
                  <Icon name="Clients" class="w-8 h-8" />
                </div>
                <div class="space-y-1">
                  <p class="text-base font-bold text-slate-900 dark:text-slate-200">No clients found</p>
                  <p class="text-sm text-slate-500 dark:text-slate-400">Refine your search or try changing the filters to see results.</p>
                </div>
                <button @click="resetFilters" class="mt-2 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline">Reset all filters</button>
              </div>
            </td>
          </tr>

          <!-- Data Rows -->
          <tr 
            v-else 
            v-for="row in table.getRowModel().rows" 
            :key="row.id"
            class="group border-b border-slate-100 dark:border-slate-800/60 hover:bg-indigo-50/40 dark:hover:bg-indigo-900/10 cursor-pointer transition-all duration-150"
            @click="navigateToClient(row.original.id)"
          >
            <td 
              v-for="cell in row.getVisibleCells()" 
              :key="cell.id"
              class="px-4 py-3.5 align-middle"
              :style="{ width: `${cell.column.getSize()}px` }"
            >
              <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ── Pagination ────────────────────────────────────── -->
    <div class="pagination flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-800/70" v-if="pageCount > 0">
      <div class="flex items-center gap-3 text-xs font-bold text-slate-500 dark:text-slate-400">
        <span class="px-2.5 py-1 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700 text-slate-900 dark:text-slate-100">
          Page {{ currentPage }} / {{ pageCount }}
        </span>
        <span>Showing {{ total }} total results</span>
      </div>

      <div class="flex items-center gap-1.5">
        <!-- Navigation Buttons -->
        <button 
          @click="goToPage(1)" 
          :disabled="currentPage === 1"
          class="w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:border-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <Icon name="ChevronsLeft" class="w-4 h-4" />
        </button>
        <button 
          @click="goToPage(currentPage - 1)" 
          :disabled="currentPage === 1"
          class="w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:border-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <Icon name="ChevronLeft" class="w-4 h-4" />
        </button>

        <template v-for="(p, i) in visiblePages" :key="i">
          <span v-if="p === '...'" class="px-2 text-slate-400">...</span>
          <button 
            v-else 
            class="w-9 h-9 flex items-center justify-center rounded-xl text-xs font-bold transition-all"
            :class="p === currentPage 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 active:scale-95' 
              : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:text-indigo-400'"
            @click="goToPage(p as number)"
          >
            {{ p }}
          </button>
        </template>

        <button 
          @click="goToPage(currentPage + 1)" 
          :disabled="currentPage === pageCount"
          class="w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:border-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <Icon name="ChevronRight" class="w-4 h-4" />
        </button>
        <button 
          @click="goToPage(pageCount)" 
          :disabled="currentPage === pageCount"
          class="w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:border-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <Icon name="ChevronsRight" class="w-4 h-4" />
        </button>
      </div>

      <div class="flex items-center gap-2">
        <span class="text-[11px] font-bold text-slate-400 uppercase">Per page</span>
        <select v-model.number="pageSize" class="px-2 py-1.5 text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none cursor-pointer focus:border-indigo-500 transition-colors" @change="changePageSize">
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
          <option :value="100">100</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts"> 
import { CRMIcons, type CRMIconKey } from '@/components/common/icons/crm-icons'

import {
  useVueTable,
  getCoreRowModel,
  getSortedRowModel,
  createColumnHelper,
  FlexRender,
} from '@tanstack/vue-table'
import type { SortingState } from '@tanstack/vue-table'
import { useDebounceFn } from '@vueuse/core'
import { SEGMENT_CONFIG, RISK_PROFILES } from '@/shared/constants'
import { STATUS_CONFIG } from '@/shared/constants/status'
import { formatAUM } from '@/shared/utils/formatCurrency'
import { formatRelative } from '@/shared/utils/formatDate'
import type { ClientListItem } from '@/features/clients/types'

import { useClientStore } from '@/features/clients/store/clientStore'

// Components
const Badge = resolveComponent('Badge')

// ── Store ──────────────────────────────────────────────────
const clientStore = useClientStore()
const {
  clients: tableData,
  loading,
  total,
  totalPages: pageCount,
  page: currentPage,
  error,
} = storeToRefs(clientStore)

// ── Filters & State ────────────────────────────────────────
const globalFilter = ref('')
const segmentFilter = ref('')
const statusFilter = ref('')
const riskFilter = ref('')
const sorting = ref<SortingState>([{ id: 'aum', desc: true }])
const pageSize = ref(20)

onMounted(() => {
  refreshTable()
})

// ── Actions ────────────────────────────────────────────────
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

/**
 * Global helper to refresh table data with optional page reset
 */
async function refreshTable(page = 1) {
  await fetchData(page)
}

function navigateToClient(id: string) {
  navigateTo(`/clients/${id}`)
}

function resetFilters() {
  globalFilter.value = ''
  segmentFilter.value = ''
  statusFilter.value = ''
  riskFilter.value = ''
  refreshTable(1)
}

// Debounced search using VueUse
const debouncedSearch = useDebounceFn(() => {
  refreshTable(1)
}, 350)

function onSearch() {
  debouncedSearch()
}

function clearSearch() {
  globalFilter.value = ''
  refreshTable(1)
}

function applyFilters() {
  refreshTable(1)
}

async function goToPage(p: number) {
  const targetPage = Math.max(1, Math.min(p, pageCount.value))
  await refreshTable(targetPage)
}

function changePageSize() {
  clientStore.clearCache() // Clear cache to ensure fresh data for new page size
  refreshTable(1)
}

// ── Columns Definition ─────────────────────────────────────
const ch = createColumnHelper<ClientListItem>()

const columns = [
  ch.accessor('clientCode', {
    header: 'Code',
    size: 100,
    cell: info => h('span', { 
      class: 'px-2 py-1 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-mono text-[11px] font-bold rounded-lg border border-indigo-100 dark:border-indigo-500/20' 
    }, info.getValue()),
  }),
  ch.accessor('fullName', {
    header: 'Client / Account',
    size: 240,
    cell: info => h('div', { class: 'flex flex-col' }, [
      h('div', { class: 'text-[14px] font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors' }, info.getValue()),
      h('div', { class: 'text-[11px] font-medium text-slate-500 dark:text-slate-400' }, info.row.original.email),
    ]),
  }),
  ch.accessor('segment', {
    header: 'Segment',
    size: 120,
    cell: info => {
      const seg = info.getValue()
      const cfg = SEGMENT_CONFIG[seg]
      return h(Badge, {
        class: 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full',
        style: { color: cfg.color, background: cfg.bgColor },
      }, () => seg)
    },
  }),
  ch.accessor('status', {
    header: 'Status',
    size: 110,
    cell: info => {
      const s = info.getValue()
      const cfg = STATUS_CONFIG[s]
      return h(Badge, {
        class: 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full',
        style: { color: cfg.color, background: cfg.bgColor },
      }, () => s)
    },
  }),
  ch.accessor('riskProfile', {
    header: 'Risk Profile',
    size: 130,
    cell: info => {
      const r = info.getValue()
      const cfg = RISK_PROFILES[r]
      return h(Badge, {
        class: 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full',
        style: { color: cfg.color, background: cfg.bgColor },
      }, () => r)
    },
  }),
  ch.accessor('aum', {
    header: 'AUM (THB)',
    size: 140,
    cell: info => h('span', { class: 'text-[14px] font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums' }, formatAUM(info.getValue())),
  }),
  ch.accessor('portfolioCount', {
    header: 'PF',
    size: 60,
    cell: info => h('span', { class: 'text-xs font-bold text-slate-700 dark:text-slate-300' }, info.getValue()),
  }),
  ch.accessor('lastContactDate', {
    header: 'Last Interaction',
    size: 140,
    cell: info => h('span', { class: 'text-[12px] font-medium text-slate-500 dark:text-slate-400' }, formatRelative(info.getValue())),
  }),
  ch.display({
    id: 'actions',
    header: '',
    size: 60,
    cell: (info) => h('div', { class: 'flex justify-center' }, [
      h('button', {
        class: 'p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all border border-transparent hover:border-indigo-200 dark:hover:border-indigo-500/30',
        title: 'View profile',
        onClick: (e: MouseEvent) => { e.stopPropagation(); navigateToClient(info.row.original.id) },
      }, [h(CRMIcons.Next, { class: 'w-4 h-4' })]),
    ]),
  }),
]

// ── TanStack Table ─────────────────────────────────────────
// Optimization: use computed for data to prevent expensive recalculations
const tableDataRows = computed(() => tableData.value)

const table = useVueTable({
  get data() { return tableDataRows.value },
  columns,
  state: { get sorting() { return sorting.value } },
  onSortingChange: (updater) => {
    sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater
    // Debounce sorting API calls
    debouncedSorting()
  },
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  manualPagination: true,
  manualFiltering: true,
  manualSorting: true,
})

const debouncedSorting = useDebounceFn(() => {
  refreshTable(1)
}, 150)

// ── Visible pages logic ───────────────────────────────────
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
/* Custom Scrollbar for the table */
.overflow-x-auto::-webkit-scrollbar {
  height: 8px;
}
.overflow-x-auto::-webkit-scrollbar-track {
  @apply bg-slate-50 dark:bg-slate-900;
}
.overflow-x-auto::-webkit-scrollbar-thumb {
  @apply bg-slate-200 dark:bg-slate-800 rounded-full;
}
.overflow-x-auto::-webkit-scrollbar-thumb:hover {
  @apply bg-slate-300 dark:bg-slate-700;
}
</style>
