<template>
  <div class="task-table-wrap bg-white dark:bg-slate-900/60 rounded-[20px] overflow-hidden shadow-sm transition-all duration-300">
    <!-- ── Toolbar ──────────────────────────────────────── -->
    <div class="table-toolbar flex items-center gap-3 p-4 border-b border-slate-100 dark:border-slate-800/70 flex-wrap bg-slate-50/50 dark:bg-slate-900/30">
      <div class="search-box relative flex items-center group flex-1 min-w-[280px]">
        <CRMIcons.Search class="absolute left-3.5 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" aria-hidden="true" />
        <input 
          v-model="search" 
          type="text" 
          placeholder="Search tasks..."
          class="w-full pl-10 pr-10 py-2.5 bg-white border-slate-200 dark:bg-slate-800/50 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none border focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
          @input="onSearch" 
        />
      </div>

      <div class="filter-group flex items-center gap-2">
        <select v-model="statusFilter" class="select-filter" @change="applyFilters">
          <option value="">All Status</option>
          <option value="Todo">Todo</option>
          <option value="InProgress">In Progress</option>
          <option value="Done">Done</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div class="action-group ml-auto flex items-center gap-4">
        <button class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all">
          <CRMIcons.Add class="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>
    </div>

    <!-- ── Table ────────────────────────────────────────── -->
    <div class="overflow-x-auto relative">
      <table class="w-full border-collapse min-w-[1000px]">
        <thead>
          <tr class="bg-slate-50 dark:bg-slate-900/30 border-b border-slate-200 dark:border-slate-800">
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Task</th>
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Client</th>
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Priority</th>
            <th class="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Due Date</th>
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

          <!-- Empty State -->
          <tr v-else-if="tasks.length === 0">
            <td colspan="6" class="px-4 py-12 text-center text-slate-500 dark:text-slate-400 text-sm">
              No tasks found.
            </td>
          </tr>

          <!-- Data Rows -->
          <tr v-else v-for="task in tasks" :key="task.id" class="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
            <td class="px-4 py-3.5">
              <span 
                @click="toggleStatus(task)"
                class="cursor-pointer transition-transform active:scale-90"
              >
                <CRMIcons.Success v-if="task.status === 'Done'" class="w-5 h-5 text-emerald-500" />
                <div v-else class="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 hover:border-indigo-500 transition-colors" />
              </span>
            </td>
            <td class="px-4 py-3.5">
              <div class="flex flex-col">
                <span class="text-sm font-bold text-slate-900 dark:text-slate-100" :class="{ 'line-through opacity-50': task.status === 'Done' }">{{ task.title }}</span>
                <span class="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{{ task.description }}</span>
              </div>
            </td>
            <td class="px-4 py-3.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              {{ task.clientName || 'General' }}
            </td>
            <td class="px-4 py-3.5">
              <Badge :style="getPriorityStyle(task.priority)" class="text-[10px] uppercase font-bold">{{ task.priority }}</Badge>
            </td>
            <td class="px-4 py-3.5 text-sm font-medium" :class="getDueDateClass(task.dueDate)">
              {{ formatRelative(task.dueDate) }}
            </td>
            <td class="px-4 py-3.5">
              <div class="flex justify-center gap-2">
                <button class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all">
                  <CRMIcons.Edit class="w-4 h-4" />
                </button>
                <button @click="confirmDelete(task.id)" class="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all">
                  <CRMIcons.Delete class="w-4 h-4" />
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
import { useTaskStore } from '../store/taskStore'
import { CRMIcons } from '@/components/common/icons'
import { formatRelative } from '@/shared/utils/formatDate'
import type { Task, TaskPriority } from '../types'

const store = useTaskStore()
const { tasks, loading } = storeToRefs(store)

const search = ref('')
const statusFilter = ref('')

const applyFilters = () => {
  store.fetchTasks({ 
    search: search.value, 
    status: statusFilter.value as any 
  })
}

let debounce: any
const onSearch = () => {
  clearTimeout(debounce)
  debounce = setTimeout(applyFilters, 300)
}

const toggleStatus = (task: Task) => {
  const newStatus = task.status === 'Done' ? 'Todo' : 'Done'
  store.updateTaskStatus(task.id, newStatus)
}

const confirmDelete = (id: string) => {
  if (confirm('Are you sure you want to delete this task?')) {
    store.deleteTask(id)
  }
}

const getPriorityStyle = (priority: TaskPriority) => {
  switch (priority) {
    case 'Urgent': return { background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }
    case 'High': return { background: 'rgba(249, 115, 22, 0.1)', color: '#f97316' }
    case 'Medium': return { background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }
    case 'Low': return { background: 'rgba(100, 116, 139, 0.1)', color: '#64748b' }
  }
}

const getDueDateClass = (date?: string) => {
  if (!date) return 'text-slate-400'
  const d = new Date(date)
  if (d < new Date() && d.toDateString() !== new Date().toDateString()) return 'text-red-500 font-bold'
  return 'text-slate-600 dark:text-slate-400'
}

onMounted(() => {
  store.fetchTasks()
})
</script>

<style scoped>
.select-filter {
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  background-color: white;
  border: 1px solid #e2e8f0; /* slate-200 */
  border-radius: 12px; /* rounded-xl */
  outline: none;
  cursor: pointer;
  transition: all 0.2s;
  color: #475569; /* slate-600 */
}

.dark .select-filter {
  background-color: rgba(30, 41, 59, 0.5); /* dark:bg-slate-800/50 */
  border-color: #334155; /* dark:border-slate-700 */
  color: #cbd5e1; /* dark:text-slate-300 */
}

.select-filter:hover {
  border-color: #6366f1; /* hover:border-indigo-500 */
}
</style>
