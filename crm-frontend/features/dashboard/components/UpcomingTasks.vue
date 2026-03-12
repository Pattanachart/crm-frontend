<template>
    <div class="tasks-widget">
        <!-- Header -->
        <div class="widget-header">
            <div class="header-left">
                <h3 class="widget-title">Upcoming Tasks</h3>
                <span class="task-count" v-if="tasks.length">{{ tasks.length }} tasks</span>
            </div>
            <NuxtLink to="/tasks" class="view-all">
                View all
                <CRMIcons.ChevronRight class="view-all-icon" aria-hidden="true" />
            </NuxtLink>
        </div>

        <!-- Task cards -->
        <div class="tasks-list" v-if="tasks.length">
            <div v-for="(task, index) in tasks" :key="task.id" class="task-card"
                :class="{ 'task-overdue': isOverdue(task.dueDate) }" :style="{ animationDelay: `${index * 60}ms` }">
                <!-- Priority indicator bar -->
                <div class="priority-bar" :style="{ background: PRIORITY_CONFIG[task.priority]?.color || '#6b7280' }" />

                <div class="task-content">
                    <!-- Top row: title + badge -->
                    <div class="task-top">
                        <span class="task-title">{{ task.title }}</span>
                        <span class="task-badge" :style="{
                            color: PRIORITY_CONFIG[task.priority]?.color || '#6b7280',
                            background: PRIORITY_CONFIG[task.priority]?.bgColor || '#f3f4f6',
                        }">
                            {{ task.priority }}
                        </span>
                    </div>

                    <!-- Bottom row: client + date -->
                    <div class="task-bottom">
                        <div class="task-client">
                            <CRMIcons.User class="client-icon" aria-hidden="true" />
                            <span>{{ task.clientName }}</span>
                        </div>
                        <div class="task-date" :class="{ 'date-overdue': isOverdue(task.dueDate) }">
                            <CRMIcons.Calendar class="date-icon" aria-hidden="true" />
                            <span>{{ formatDate(task.dueDate) }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Empty state -->
        <div v-else class="tasks-empty">
            <div class="empty-icon-wrap">
                <CRMIcons.Success class="empty-check" aria-hidden="true" />
            </div>
            <p class="empty-title">All caught up!</p>
            <p class="empty-desc">No upcoming tasks at the moment</p>
        </div>
    </div>
</template>

<script setup lang="ts">
import { PRIORITY_CONFIG } from '@/shared/constants/status'
import { formatDate, isOverdue } from '@/shared/utils/formatDate'
import type { Task } from '@/features/clients/types'
import { CRMIcons } from '@/components/icons/crm-icons'

defineProps<{ tasks: readonly Task[] }>()
</script>

<style scoped>
/* ── Widget Container ─────────────────────────────────── */
.tasks-widget {
    @apply bg-white dark:bg-slate-900/50;
    border: none;
    border-radius: 16px;
    padding: 20px;
    height: 100%;
    display: flex;
    flex-direction: column;
}

/* ── Header ───────────────────────────────────────────── */
.widget-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
}

.header-left {
    display: flex;
    align-items: baseline;
    gap: 8px;
}

.widget-title {
    font-size: 15px;
    font-weight: 700;
    margin: 0;
    @apply text-slate-900 dark:text-white;
}

.task-count {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 20px;
    @apply text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/10;
}

.view-all {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font-size: 12px;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.2s;
    @apply text-indigo-500 dark:text-indigo-400;
}

.view-all:hover {
    gap: 5px;
    @apply text-indigo-700 dark:text-indigo-300;
}

.view-all-icon {
    width: 14px;
    height: 14px;
    transition: transform 0.2s;
}

.view-all:hover .view-all-icon {
    transform: translateX(2px);
}

/* ── Task List ────────────────────────────────────────── */
.tasks-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
}

/* ── Task Card ────────────────────────────────────────── */
.task-card {
    display: flex;
    gap: 0;
    border-radius: 12px;
    overflow: hidden;
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    cursor: pointer;
    animation: fadeSlideIn 0.35s ease-out both;
    @apply bg-slate-50/70 dark:bg-slate-800/40;
}

.task-card:hover {
    transform: translateX(4px);
    @apply bg-slate-100 dark:bg-slate-800/70;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

@keyframes fadeSlideIn {
    from {
        opacity: 0;
        transform: translateX(-8px);
    }

    to {
        opacity: 1;
        transform: translateX(0);
    }
}

/* ── Priority Bar ─────────────────────────────────────── */
.priority-bar {
    width: 4px;
    flex-shrink: 0;
    border-radius: 4px 0 0 4px;
}

/* ── Task Content ─────────────────────────────────────── */
.task-content {
    flex: 1;
    padding: 12px 14px;
    min-width: 0;
}

.task-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
}

.task-title {
    font-size: 13px;
    font-weight: 600;
    line-height: 1.3;
    @apply text-slate-800 dark:text-slate-200;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.task-badge {
    font-size: 9px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 6px;
    flex-shrink: 0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    line-height: 1.4;
}

/* ── Bottom row ───────────────────────────────────────── */
.task-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 6px;
}

.task-client {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    min-width: 0;
    @apply text-slate-500 dark:text-slate-400;
}

.task-client span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.client-icon {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    opacity: 0.6;
}

.task-date {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    white-space: nowrap;
    flex-shrink: 0;
    @apply text-slate-400 dark:text-slate-500;
}

.date-icon {
    width: 11px;
    height: 11px;
    opacity: 0.5;
}

.date-overdue {
    @apply text-red-500 dark:text-red-400;
    font-weight: 600;
}

.date-overdue .date-icon {
    opacity: 0.8;
}

/* ── Overdue card ─────────────────────────────────────── */
.task-overdue {
    @apply bg-red-50/50 dark:bg-red-500/5;
}

.task-overdue:hover {
    @apply bg-red-50 dark:bg-red-500/10;
}

/* ── Empty State ──────────────────────────────────────── */
.tasks-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 32px 16px;
    gap: 6px;
}

.empty-icon-wrap {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 4px;
    @apply bg-emerald-50 dark:bg-emerald-500/10;
}

.empty-check {
    width: 22px;
    height: 22px;
    @apply text-emerald-500 dark:text-emerald-400;
}

.empty-title {
    font-size: 14px;
    font-weight: 600;
    margin: 0;
    @apply text-slate-700 dark:text-slate-300;
}

.empty-desc {
    font-size: 12px;
    margin: 0;
    @apply text-slate-400 dark:text-slate-500;
}
</style>
