<template>
  <div class="comm-table-wrap bg-white dark:bg-slate-900/60 rounded-[20px] overflow-hidden shadow-sm transition-all duration-300">
    <!-- ── Toolbar ──────────────────────────────────────── -->
    <div class="table-toolbar flex items-center gap-3 p-4 border-b border-slate-100 dark:border-slate-800/70 flex-wrap bg-slate-50/50 dark:bg-slate-900/30">
      <div class="search-box relative flex items-center group flex-1 min-w-[280px]">
        <Icon name="Search" class="absolute left-3.5 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" aria-hidden="true" />
        <input 
          v-model="search" 
          type="text" 
          placeholder="Search interactions..."
          class="w-full pl-10 pr-10 py-2.5 bg-white border-slate-200 dark:bg-slate-800/50 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none border focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
          @input="onSearch" 
        />
      </div>

      <div class="filter-group flex items-center gap-2">
        <select v-model="typeFilter" class="select-filter" @change="applyFilters">
          <option value="">All Types</option>
          <option value="Phone">Phone</option>
          <option value="Email">Email</option>
          <option value="Meeting">Meeting</option>
          <option value="Line">Line</option>
          <option value="Note">Note</option>
        </select>
      </div>

      <div class="action-group ml-auto flex items-center gap-4">
        <button class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all">
          <Icon name="Add" class="w-4 h-4" />
          <span>Log Interaction</span>
        </button>
      </div>
    </div>

    <!-- ── Table ────────────────────────────────────────── -->
    <div class="overflow-x-auto relative">
      <table class="w-full border-collapse min-w-[900px]">
        <thead>
          <tr class="bg-slate-50 dark:bg-slate-900/30 border-b border-slate-200 dark:border-slate-800">
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Type</th>
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Subject</th>
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Client</th>
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Date</th>
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Logged By</th>
            <th class="px-4 py-3.5 text-center text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody>
          <!-- Loading State -->
          <tr v-if="loading" v-for="i in 5" :key="i">
            <td colspan="6" class="px-4 py-8">
              <div class="h-4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-full"></div>
            </td>
          </tr>

          <!-- Data Rows -->
          <tr v-else v-for="log in logs" :key="log.id" class="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
            <td class="px-4 py-3.5">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-lg flex items-center justify-center" :style="getTypeStyle(log.type)">
                  <Icon :name="(log.type in CRMIcons ? log.type : 'Note') as CRMIconKey" class="w-4 h-4" />
                </div>
                <span class="text-xs font-bold text-slate-700 dark:text-slate-300">{{ log.type }}</span>
              </div>
            </td>
            <td class="px-4 py-3.5">
              <div class="flex flex-col">
                <span class="text-sm font-bold text-slate-900 dark:text-slate-100">{{ log.subject }}</span>
                <span class="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{{ log.body }}</span>
              </div>
            </td>
            <td class="px-4 py-3.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              {{ log.clientName || 'General' }}
            </td>
            <td class="px-4 py-3.5 text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
              {{ formatRelative(log.createdAt) }}
            </td>
            <td class="px-4 py-3.5 text-sm font-medium text-slate-600 dark:text-slate-400">
              {{ log.createdBy }}
            </td>
            <td class="px-4 py-3.5">
              <div class="flex justify-center gap-2">
                <button class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all">
                  <Icon name="View" class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts"> 
import { CRMIcons, type CRMIconKey } from '@/components/common/icons/crm-icons'

import { useCommunicationStore } from '../store/communicationsStore'

import { formatRelative } from '@/shared/utils/formatDate'
import type { CommunicationType } from '../types'

const store = useCommunicationStore()
const { logs, loading } = storeToRefs(store)

const search = ref('')
const typeFilter = ref('')

const applyFilters = () => {
  store.fetchLogs({ 
    search: search.value, 
    type: typeFilter.value as any 
  })
}

let debounce: any
const onSearch = () => {
  clearTimeout(debounce)
  debounce = setTimeout(applyFilters, 300)
}

const getTypeStyle = (type: string) => {
  switch (type) {
    case 'Email': return { background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }
    case 'Phone': return { background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }
    case 'Meeting': return { background: 'rgba(249, 115, 22, 0.1)', color: '#f97316' }
    case 'Line': return { background: 'rgba(6, 182, 212, 0.1)', color: '#06b6d4' }
    default: return { background: 'rgba(100, 116, 139, 0.1)', color: '#64748b' }
  }
}

onMounted(() => {
  store.fetchLogs()
})
</script>

<style scoped>
.select-filter {
  padding: 8px 12px;
  font-size: 12px;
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

.select-filter:hover {
  border-color: #6366f1;
}
</style>
