<template>
    <div class="tasks-widget">
        <div class="widget-header">
            <span class="widget-title">Upcoming Tasks</span>
            <NuxtLink to="/tasks" class="view-all">
                View all
                <CRMIcons.NextPage class="inline-icon" aria-hidden="true" />
            </NuxtLink>
        </div>
        <div class="tasks-list">
            <div v-for="task in tasks" :key="task.id" class="task-item"
                :class="{ 'task-overdue': isOverdue(task.dueDate) }">
                <div class="task-priority-dot" :style="{ background: PRIORITY_CONFIG[task.priority].color }" />
                <div class="task-body">
                    <div class="task-title">{{ task.title }}</div>
                    <div class="task-meta">
                        <span class="task-client">{{ task.clientName }}</span>
                        <span class="task-sep">·</span>
                        <span class="task-due" :class="{ 'text-red': isOverdue(task.dueDate) }">
                            {{ formatDate(task.dueDate) }}
                        </span>
                    </div>
                </div>
                <div class="task-badge" :style="{
                    color: PRIORITY_CONFIG[task.priority].color,
                    background: PRIORITY_CONFIG[task.priority].bgColor,
                }">{{ task.priority }}</div>
            </div>
            <div v-if="!tasks.length" class="tasks-empty">
                <CRMIcons.Success class="empty-icon-svg" aria-hidden="true" />
                <span>No upcoming tasks</span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { PRIORITY_CONFIG } from '~/constants'
import { formatDate, isOverdue } from '~/utils/formatDate'
import type { Task } from '~/types/client'
import { CRMIcons } from '~/components/icons/crm-icons'

defineProps<{ tasks: Task[] }>()
</script>

<style scoped>
.tasks-widget {
    @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
    border: 1px solid;
    border-radius: 16px;
    padding: 20px;
}

.widget-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
}

.widget-title {
    font-size: 14px;
    font-weight: 600;
    @apply text-slate-900 dark:text-slate-100;
}

.view-all {
    font-size: 12px;
    @apply text-indigo-600 dark:text-indigo-400;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.2s;
}

.view-all:hover {
    @apply text-indigo-700 dark:text-indigo-300;
}

.tasks-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.task-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border-radius: 10px;
    transition: background 0.15s;
    cursor: pointer;
}

.task-item:hover {
    @apply bg-slate-50 dark:bg-white/5;
}

.task-overdue {
    border-left: 2px solid #ef4444;
    padding-left: 8px;
}

.task-priority-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
}

.task-body {
    flex: 1;
    min-width: 0;
}

.task-title {
    font-size: 13px;
    font-weight: 500;
    @apply text-slate-700 dark:text-slate-300;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.task-meta {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 3px;
}

.task-client {
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-500;
}

.task-sep {
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-600;
}

.task-due {
    font-size: 11px;
    @apply text-slate-400 dark:text-slate-500;
}

.task-due.text-red {
    @apply text-red-600 dark:text-red-400;
}

.task-badge {
    font-size: 10px;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 20px;
    flex-shrink: 0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.tasks-empty {
    text-align: center;
    padding: 24px;
    @apply text-slate-400 dark:text-slate-500;
    font-size: 13px;
}
</style>
