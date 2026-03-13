<template>
    <div class="rounded-3xl overflow-hidden bg-white dark:bg-slate-900/60 shadow-sm">
        <div class="h-1.5 w-full" :style="{ background: avatarGradient }"></div>
        <div class="flex justify-between items-start p-7 pb-5 gap-4 flex-wrap">
            <div class="flex items-start gap-5">
                <div class="w-18 h-18 rounded-2xl flex items-center justify-center text-2xl font-black text-white flex-shrink-0 -tracking-2 shadow-xl"
                    :style="{ background: avatarGradient }">
                    {{ initials }}
                </div>
                <div class="flex flex-col gap-1">
                    <div class="inline-block text-xs font-bold px-2.5 py-0.5 rounded-md font-mono tracking-wide text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/10">
                        {{ client.clientCode }}
                    </div>
                    <h1 class="text-2xl font-black -tracking-1 m-0 text-slate-900 dark:text-white">{{ client.fullName }}</h1>
                    <div class="flex items-center gap-1.5 flex-wrap text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        <span class="inline-flex items-center gap-1">
                            <CRMIcons.Email class="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                            {{ client.email }}
                        </span>
                        <span class="text-slate-300 dark:text-slate-600">·</span>
                        <span class="inline-flex items-center gap-1">
                            <CRMIcons.Phone class="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                            {{ client.phone }}
                        </span>
                    </div>
                    <div class="flex gap-1.5 flex-wrap mt-2">
                        <span class="text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide" :style="segmentStyle">{{ client.segment }}</span>
                        <span class="text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide" :style="statusStyle">{{ client.status }}</span>
                        <span class="text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide" :style="riskStyle">{{ client.riskProfile }}</span>
                    </div>
                </div>
            </div>

            <div class="flex items-center gap-2 flex-wrap">
                <button
                    class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 border border-slate-200 bg-white text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-50 hover:border-slate-300 dark:hover:bg-slate-700 hover:-translate-y-0.5 shadow-sm"
                    @click="$emit('openContactModal')">
                    <CRMIcons.Chat class="w-4 h-4" aria-hidden="true" />
                    Log Contact
                </button>
                <button
                    class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 border border-slate-200 bg-white text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-50 hover:border-slate-300 dark:hover:bg-slate-700 hover:-translate-y-0.5 shadow-sm"
                    @click="$emit('openTaskModal')">
                    <CRMIcons.Tasks class="w-4 h-4" aria-hidden="true" />
                    Add Task
                </button>

                <NuxtLink :to="`/clients/${client.id}/edit`"
                    class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 decoration-none border-none text-white bg-gradient-to-br from-indigo-500 to-purple-500 hover:opacity-90 hover:-translate-y-0.5 shadow-md hover:shadow-lg">
                    <CRMIcons.Edit class="w-4 h-4" aria-hidden="true" />
                    Edit Profile
                </NuxtLink>
            </div>
        </div>

        <div class="flex items-stretch px-7 border-t border-slate-100 dark:border-slate-800">
            <div class="flex-1 py-4 flex flex-col gap-1">
                <div class="text-lg font-black -tracking-1 text-indigo-600 dark:text-indigo-400 tabular-nums">{{ formatAUM(client.aum) }}</div>
                <div class="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-semibold">Total AUM</div>
            </div>
            <div class="w-px my-3 mx-5 bg-slate-100 dark:bg-slate-800" />
            <div class="flex-1 py-4 flex flex-col gap-1">
                <div class="text-lg font-black text-slate-900 dark:text-white">{{ client.portfolioCount }}</div>
                <div class="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-semibold">Portfolios</div>
            </div>
            <div class="w-px my-3 mx-5 bg-slate-100 dark:bg-slate-800" />
            <div class="flex-1 py-4 flex flex-col gap-1">
                <div class="text-lg font-black text-slate-900 dark:text-white tabular-nums">
                    <span class="inline-block text-sm font-bold px-2.5 py-0.5 rounded-md" :style="{ background: riskStyle.background, color: riskStyle.color }">
                        {{ client.riskScore ?? '—' }}/100
                    </span>
                </div>
                <div class="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-semibold">Risk Score</div>
            </div>
            <div class="w-px my-3 mx-5 bg-slate-100 dark:bg-slate-800" />
            <div class="flex-1 py-4 flex flex-col gap-1">
                <div class="text-sm font-semibold text-slate-900 dark:text-white">{{ client.relationshipManagerName ?? '—' }}</div>
                <div class="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-semibold">Relationship Manager</div>
            </div>
            <div class="w-px my-3 mx-5 bg-slate-100 dark:bg-slate-800" />
            <div class="flex-1 py-4 flex flex-col gap-1">
                <div class="text-sm font-semibold text-slate-900 dark:text-white">{{ formatRelative(client.lastContactDate) }}</div>
                <div class="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-semibold">Last Contact</div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Client } from '@/features/clients/types'
import { SEGMENT_CONFIG, RISK_PROFILES } from '@/shared/constants'
import { STATUS_CONFIG } from '@/shared/constants/status'
import { formatAUM } from '@/shared/utils/formatCurrency'
import { formatRelative } from '@/shared/utils/formatDate'
import { CRMIcons } from '@/components/common/icons'

// 1. กำหนด Props
const props = defineProps<{
    client: Client
}>()

// 2. กำหนด Emit สำหรับส่งให้ Parent เปลี่ยน Tab
defineEmits<{
    (e: 'changeTab', tab: string): void
    (e: 'openTaskModal'): void
    (e: 'openContactModal'): void
}>()

// 3. ย้าย Logic ที่เกี่ยวกับ Hero มาไว้ที่นี่ทั้งหมด
const initials = computed(() =>
    props.client?.fullName.split(' ').slice(0, 2).map(w => w[0]).join('') ?? 'CL'
)

const AVATAR_GRADIENTS = [
    'linear-gradient(135deg,#6366f1,#8b5cf6)',
    'linear-gradient(135deg,#3b82f6,#06b6d4)',
    'linear-gradient(135deg,#22c55e,#10b981)',
    'linear-gradient(135deg,#f59e0b,#ef4444)',
]

const avatarGradient = computed(() => {
    const idx = (props.client?.id?.charCodeAt(0) ?? 0) % AVATAR_GRADIENTS.length
    return AVATAR_GRADIENTS[idx]
})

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
