<template>
    <div class="analytics-page">
        <!-- Page Header -->
        <div class="page-header">
            <div>
                <h1 class="page-h1">Analytics</h1>
                <p class="page-desc">Business intelligence & reporting dashboard</p>
            </div>
        </div>

        <!-- Coming Soon -->
        <div class="coming-soon">
            <CRMIcons.Analytics class="coming-icon" aria-hidden="true" />
            <h2>Analytics Dashboard</h2>
            <p>Advanced reporting, AUM trends, client segmentation insights, and portfolio performance analysis are
                coming soon.</p>
            <NuxtLink to="/" class="back-link">
                <CRMIcons.Back class="w-4 h-4" aria-hidden="true" />
                Back to Dashboard
            </NuxtLink>
        </div>
    </div>
</template>

<script setup lang="ts">
import { CRMIcons } from '~/components/icons/crm-icons'
definePageMeta({ layout: 'default' })
useHead({ title: 'Analytics — SolutionCRM' })
</script>

<style scoped>
.analytics-page {
    display: flex;
    flex-direction: column;
    gap: 24px;
}

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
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
    margin: 4px 0 0;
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

.back-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    @apply text-indigo-600 dark:text-indigo-400;
    font-size: 14px;
    font-weight: 500;
    margin-top: 8px;
    transition: color 0.2s;
}

.back-link:hover {
    @apply text-indigo-700 dark:text-indigo-300;
}
</style>
