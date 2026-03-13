<template>
    <div class="tab-pane">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

            <!-- Personal Info -->
            <div class="rounded-2xl p-5 bg-white dark:bg-slate-900/60 shadow-sm">
                <h3 class="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
                    <CRMIcons.User class="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                    Personal Information
                </h3>
                <div class="flex flex-col gap-px">
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Full Name</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">{{ client.fullName }}</span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Email</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">{{ client.email }}</span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Phone</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">{{ client.phone }}</span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Gender</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">{{ client.gender ?? '—' }}</span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Date of Birth</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">{{ formatDate(client.dateOfBirth) }}</span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">National ID</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right tracking-wider">
                            {{ client.nationalId ? '***-**-' + client.nationalId.slice(-4) : '—' }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Account Info -->
            <div class="rounded-2xl p-5 bg-white dark:bg-slate-900/60 shadow-sm">
                <h3 class="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
                    <CRMIcons.RiskProfile class="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                    Account Information
                </h3>
                <div class="flex flex-col gap-px">
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Client Code</span>
                        <span class="text-sm font-bold font-mono text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/10 px-2 py-1 rounded-md text-right">
                            {{ client.clientCode }}
                        </span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Segment</span>
                        <span class="text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide" :style="segmentStyle">
                            {{ client.segment }}
                        </span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Status</span>
                        <span class="text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide" :style="statusStyle">
                            {{ client.status }}
                        </span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Risk Profile</span>
                        <span class="text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide" :style="riskStyle">
                            {{ client.riskProfile }}
                        </span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Risk Score</span>
                        <div class="flex items-center gap-2.5 flex-1 justify-end">
                            <div class="w-20 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                <div class="h-full rounded-full transition-all duration-600 ease-out"
                                     :style="{ width: (client.riskScore ?? 0) + '%', background: riskStyle.color }" />
                            </div>
                            <span class="text-xs font-bold text-slate-600 dark:text-slate-400 whitespace-nowrap">
                                {{ client.riskScore ?? 0 }}/100
                            </span>
                        </div>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Member Since</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">
                            {{ formatDate(client.createdAt) }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Address -->
            <div class="rounded-2xl p-5 bg-white dark:bg-slate-900/60 shadow-sm">
                <h3 class="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
                    <CRMIcons.ArrowRight class="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                    Address
                </h3>
                <div v-if="client.address" class="flex flex-col gap-px">
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Street</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">
                            {{ client.address.street ?? '—' }}
                        </span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">District</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">
                            {{ client.address.district ?? '—' }}
                        </span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Province</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">
                            {{ client.address.province ?? '—' }}
                        </span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3 border-b border-slate-100 dark:border-slate-800/60">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Postal Code</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">
                            {{ client.address.postalCode ?? '—' }}
                        </span>
                    </div>
                    <div class="flex justify-between items-center py-2.5 gap-3">
                        <span class="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex-shrink-0">Country</span>
                        <span class="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">
                            {{ client.address.country ?? 'Thailand' }}
                        </span>
                    </div>
                </div>
                <p v-else class="text-sm text-slate-400 dark:text-slate-500 m-0 py-2">No address on record</p>
            </div>

            <!-- Tags & Notes -->
            <div class="rounded-2xl p-5 bg-white dark:bg-slate-900/60 shadow-sm">
                <h3 class="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
                    <CRMIcons.Note class="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                    Tags &amp; Notes
                </h3>
                <div v-if="client.tags?.length" class="flex flex-wrap gap-1.5 mb-3">
                    <span v-for="tag in client.tags" :key="tag" 
                          class="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {{ tag }}
                    </span>
                </div>
                <p v-else class="text-sm text-slate-400 dark:text-slate-500 m-0 py-2 mb-3">No tags</p>
                <div v-if="client.notes" 
                     class="text-sm leading-relaxed text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border-l-3 border-indigo-500">
                    {{ client.notes }}
                </div>
            </div>

        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Client } from '@/features/clients/types'
import { SEGMENT_CONFIG, RISK_PROFILES } from '@/shared/constants'
import { STATUS_CONFIG } from '@/shared/constants/status'
import { formatDate } from '@/shared/utils/formatDate'
import { CRMIcons } from '@/components/common/icons'

const props = defineProps<{
    client: Client
}>()

const segmentStyle = computed(() => {
    const cfg = SEGMENT_CONFIG[props.client.segment]
    return { color: cfg?.color, background: cfg?.bgColor }
})

const statusStyle = computed(() => {
    const cfg = STATUS_CONFIG[props.client.status]
    return { color: cfg?.color, background: cfg?.bgColor }
})

const riskStyle = computed(() => {
    const cfg = RISK_PROFILES[props.client.riskProfile]
    return { color: cfg?.color, background: cfg?.bgColor }
})
</script>
