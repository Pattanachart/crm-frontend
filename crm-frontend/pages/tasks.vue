<template>
    <div class="placeholder-page">
        <div class="page-header">
            <h1 class="page-h1">Tasks</h1>
            <p class="page-desc">Advisor task management & follow-up tracking</p>
        </div>
        <div class="coming-soon">
            <CRMIcons.Tasks class="coming-icon" aria-hidden="true" />
            <h2>Task Management</h2>
            <p>KYC renewals, follow-up reminders, compliance tasks, and team workload management coming soon.</p>
        </div>
    </div>
</template>
<script setup lang="ts">
import { CRMIcons } from '~/components/icons/crm-icons'
definePageMeta({ layout: 'default' })
useHead({ title: 'Tasks — SolutionCRM' })
</script>
<style scoped>
.placeholder-page {
    display: flex;
    flex-direction: column;
    gap: 24px;
}

.page-header {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.page-h1 {
    font-size: 24px;
    font-weight: 800;
    @apply text-slate-900 dark:text-slate-100;
    margin: 0;
    letter-spacing: -0.3px;
}

.page-desc {
    font-size: 13px;
    @apply text-slate-500 dark:text-slate-400;
    margin: 0;
}

.coming-soon {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    padding: 80px 24px;
    @apply bg-white border-slate-200 dark:bg-slate-900/50 dark:border-slate-800;
    border: 1px solid;
    border-radius: 20px;
    text-align: center;
}

.coming-icon {
    width: 56px;
    height: 56px;
    @apply text-indigo-500 dark:text-indigo-400;
    opacity: 0.6;
    stroke-width: 1.25;
}

.coming-soon h2 {
    font-size: 22px;
    font-weight: 700;
    @apply text-slate-900 dark:text-slate-100;
    margin: 0;
}

.coming-soon p {
    font-size: 14px;
    @apply text-slate-500 dark:text-slate-400;
    max-width: 480px;
    line-height: 1.6;
    margin: 0;
}
</style>
