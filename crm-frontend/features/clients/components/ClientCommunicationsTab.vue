<template>
    <div class="tab-pane">
        <div v-if="communications?.length" class="flex flex-col gap-2.5">
            <div v-for="c in communications" :key="c.id" 
                 class="flex gap-3.5 p-4 rounded-xl bg-white dark:bg-slate-900/60 shadow-sm transition-all duration-200 hover:translate-x-1 hover:shadow-md">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" :style="{ background: commIconBg(c.type) }">
                    <component :is="commIconComponent(c.type)" class="w-4 h-4" aria-hidden="true" />
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="text-sm font-semibold text-slate-800 dark:text-slate-100">{{ c.subject }}</span>
                        <span class="text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide flex-shrink-0"
                              :class="c.direction === 'Inbound' ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-500/10' : 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10'">
                            {{ c.direction }}
                        </span>
                    </div>
                    <div class="flex items-center gap-1.5 flex-wrap text-xs text-slate-400 dark:text-slate-500">
                        <span class="font-semibold text-slate-600 dark:text-slate-300">{{ c.type }}</span>
                        <span class="opacity-50">·</span>
                        <span>{{ formatDateTime(c.createdAt) }}</span>
                        <span class="opacity-50">·</span>
                        <span>{{ c.createdBy }}</span>
                    </div>
                    <p v-if="c.body" class="text-sm leading-relaxed text-slate-600 dark:text-slate-400 mt-2 mb-0">
                        {{ c.body }}
                    </p>
                </div>
            </div>
        </div>
        <div v-else class="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div class="w-16 h-16 rounded-3xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-300 dark:text-slate-700 mb-4">
                <Icon name="Chat" class="w-8 h-8" />
            </div>
            <h3 class="text-base font-bold text-slate-900 dark:text-slate-200 m-0">No history yet</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">Start logging communications with this client to build a detailed history.</p>
        </div>
    </div>
</template>

<script setup lang="ts"> 
import { CRMIcons, type CRMIconKey } from '@/components/common/icons/crm-icons'

import { computed } from 'vue'
import { formatDateTime } from '@/shared/utils/formatDate'


import type { CommunicationLog } from '@/features/communications/types'

defineProps<{
    communications: CommunicationLog[]
}>()

const commIconBg = (type: string) => {
    const colors: Record<string, string> = {
        'Email': 'linear-gradient(135deg, #3b82f6, #06b6d4)',
        'Phone': 'linear-gradient(135deg, #22c55e, #10b981)',
        'Meeting': 'linear-gradient(135deg, #8b5cf6, #a855f7)',
        'SMS': 'linear-gradient(135deg, #f59e0b, #ef4444)',
        'Letter': 'linear-gradient(135deg, #64748b, #475569)',
    }
    return colors[type] || 'linear-gradient(135deg, #6b7280, #9ca3af)'
}

const commIconComponent = (type: string): any => {
    const icons: Record<string, any> = {
        'Email': CRMIcons.Email,
        'Phone': CRMIcons.Phone,
        'Meeting': CRMIcons.Calendar,
        'SMS': CRMIcons.Chat,
        'Letter': CRMIcons.Note,
        'Line': CRMIcons.Chat,
        'Note': CRMIcons.Note,
    }
    return icons[type] || CRMIcons.Chat
}
</script>
