<template>
    <div class="tab-pane">
        <div v-if="tasks?.length" class="flex flex-col gap-2.5">
            <div v-for="task in tasks" :key="task.id" 
                 class="flex gap-0 rounded-xl overflow-hidden bg-white dark:bg-slate-900/60 shadow-sm transition-all duration-200 hover:translate-x-1 hover:shadow-md"
                 :class="{ 'opacity-60': task.status === 'Done', 'bg-red-50/60 dark:bg-red-500/5': isTaskOverdue(task) }">
                <div class="w-1 flex-shrink-0" :style="{ background: priorityConfig[task.priority]?.color }"></div>
                <div class="flex-1 p-4">
                    <div class="flex justify-between items-start gap-2.5 mb-1.5">
                        <span class="text-sm font-bold text-slate-800 dark:text-slate-100" 
                              :class="{ 'line-through opacity-60': task.status === 'Done' }">
                            {{ task.title }}
                        </span>
                        <div class="flex gap-1.5 flex-shrink-0">
                            <span class="text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide"
                                  :style="{ color: statusTaskColor(task.status), background: statusTaskBg(task.status) }">
                                {{ task.status }}
                            </span>
                            <span class="text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide"
                                  :style="{ color: priorityConfig[task.priority]?.color, background: priorityConfig[task.priority]?.bgColor }">
                                {{ task.priority }}
                            </span>
                        </div>
                    </div>
                    <p v-if="task.description" class="text-sm leading-relaxed text-slate-500 dark:text-slate-400 mb-2.5 mt-0">
                        {{ task.description }}
                    </p>
                    <div class="flex items-center gap-2">
                        <span class="flex items-center gap-1 text-xs" 
                              :class="{ 'text-red-500 dark:text-red-400 font-semibold': isTaskOverdue(task), 'text-slate-400 dark:text-slate-500': !isTaskOverdue(task) }">
                            <CRMIcons.Calendar class="w-3 h-3" aria-hidden="true" />
                            {{ formatDate(task.dueDate) }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
        <div v-else class="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div class="w-16 h-16 rounded-3xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-300 dark:text-slate-700 mb-4">
                <CRMIcons.Tasks class="w-8 h-8" />
            </div>
            <h3 class="text-base font-bold text-slate-900 dark:text-slate-200 m-0">No active tasks</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">All clear! There are no pending tasks for this client at the moment.</p>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatDate } from '@/shared/utils/formatDate'
import { CRMIcons } from '@/components/common/icons'
import type { Task } from '@/features/tasks/types'

const priorityConfig: Record<string, { color: string; bgColor: string }> = {
    High: { color: '#ef4444', bgColor: '#fef2f2' },
    Medium: { color: '#f59e0b', bgColor: '#fef3c7' },
    Low: { color: '#22c55e', bgColor: '#f0fdf4' },
    Urgent: { color: '#dc2626', bgColor: '#fef2f2' },
}

const statusTaskColor = (status: string) => {
    const colors: Record<string, string> = {
        'Todo': '#6b7280',
        'InProgress': '#3b82f6',
        'Done': '#22c55e',
        'Cancelled': '#ef4444',
    }
    return colors[status] || '#6b7280'
}

const statusTaskBg = (status: string) => {
    const colors: Record<string, string> = {
        'Todo': '#f3f4f6',
        'In Progress': '#dbeafe',
        'Done': '#dcfce7',
        'Cancelled': '#fef2f2',
    }
    return colors[status] || '#f3f4f6'
}

const isTaskOverdue = (task: Task) => {
    if (!task.dueDate || task.status === 'Done') return false
    return new Date(task.dueDate) < new Date()
}

defineProps<{
    tasks: Task[]
}>()
</script>
