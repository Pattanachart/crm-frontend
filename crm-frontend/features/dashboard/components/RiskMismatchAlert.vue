<template>
    <Alert v-if="mismatchCount > 0" variant="destructive" class="risk-alert">
        <CRMIcons.RiskProfile class="w-4 h-4" aria-hidden="true" />
        <AlertTitle class="alert-title">Risk Mismatch Detected</AlertTitle>
        <AlertDescription class="alert-desc">
            <span>
                {{ mismatchCount }} client{{ mismatchCount > 1 ? 's' : '' }}
                {{ mismatchCount > 1 ? 'have' : 'has' }} portfolio risks exceeding their defined risk profile.
            </span>
            <Button variant="outline" size="sm" class="review-btn" @click="emit('review')">
                <CRMIcons.View class="w-3 h-3" aria-hidden="true" />
                Review Portfolios
            </Button>
        </AlertDescription>
    </Alert>
</template>

<script setup lang="ts">
import { CRMIcons } from '@/components/icons/crm-icons'

defineProps<{ mismatchCount: number }>()
const emit = defineEmits<{ review: [] }>()
</script>

<style scoped>
.risk-alert {
    @apply border-red-200 bg-red-50 dark:border-red-800/30 dark:bg-red-950/30;
    border-radius: 12px;
}

.alert-title {
    @apply text-red-800 dark:text-red-200;
    font-weight: 600;
}

.alert-desc {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    @apply text-slate-600 dark:text-slate-300;
    font-size: 13px;
}

.review-btn {
    @apply bg-transparent border-red-200 text-red-700 dark:border-red-800/30 dark:text-red-300;
    font-size: 12px;
    height: 28px;
    padding: 0 10px;
    display: flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
    flex-shrink: 0;
}

.review-btn:hover {
    @apply bg-red-100 dark:bg-red-900/20;
}
</style>
