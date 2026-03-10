<template>
    <div class="placeholder-page">
        <div class="page-header">
            <h1 class="page-h1">Portfolios</h1>
            <p class="page-desc">Asset management & portfolio tracking</p>
        </div>
        <div class="coming-soon">
            <CRMIcons.Portfolio class="coming-icon" aria-hidden="true" />
            <h2>Portfolio Management</h2>
            <p>Fund holdings, NAV tracking, subscription/redemption history, and portfolio rebalancing tools coming
                soon.</p>
        </div>
    </div>
</template>
<script setup lang="ts">
import { CRMIcons } from '~/components/icons/crm-icons'
definePageMeta({ layout: 'default' })
useHead({ title: 'Portfolios — SolutionCRM' })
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
