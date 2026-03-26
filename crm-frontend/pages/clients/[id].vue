<template>
    <div class="profile-page">

        <!-- ── Loading ─────────────────────────────────────── -->
        <div v-if="loading" class="flex flex-col items-center justify-center h-[320px] gap-4">
            <div class="w-10 h-10 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
            <p class="text-sm text-slate-500 dark:text-slate-400">Loading client profile...</p>
        </div>

        <!-- ── Not Found ───────────────────────────────────── -->
        <div v-else-if="!client" class="flex flex-col items-center justify-center h-[320px] gap-4">
            <div class="w-14 h-14 rounded-xl bg-amber-100 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400 flex items-center justify-center">
                <Icon name="Warning" class="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 class="text-2xl font-bold m-0 text-slate-800 dark:text-slate-200">Client Not Found</h2>
            <NuxtLink to="/clients" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors decoration-none">
                <Icon name="Back" class="w-4 h-4" aria-hidden="true" />
                Back to Clients
            </NuxtLink>
        </div>

        <!-- ── Profile Content ─────────────────────────────── -->
        <template v-else>

            <!-- Back nav -->
            <div class="flex items-center gap-2 text-sm">
                <NuxtLink to="/clients" class="inline-flex items-center gap-2 font-medium text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 decoration-none transition-colors">
                    <Icon name="Back" class="w-3.5 h-3.5" aria-hidden="true" />
                    Clients
                </NuxtLink>
                <span class="text-slate-300 dark:text-slate-600">/</span>
                <span class="font-semibold text-slate-700 dark:text-slate-300">{{ client.fullName }}</span>
            </div>

            <!-- ── Hero ──────────────────────────────────────── -->
            <ClientHero 
                :client="client" 
                @change-tab="activeTab = $event"
                @open-task-modal="showTaskModal = true"
                @open-contact-modal="showCommModal = true"
            />

            <!-- ── Tabs ───────────────────────────────────────── -->
            <ClientTabs v-model="activeTab" :tabs="tabs" />

            <!-- ── Tab Content ──────────────────────────────── -->
            <Transition name="tab-fade" mode="out-in">
                <!-- Overview Tab -->
                <ClientOverviewTab v-if="activeTab === 'overview'" :client="client" />
                
                <!-- Portfolio Tab -->
                <ClientPortfolioTab v-else-if="activeTab === 'portfolio'" :portfolios="(portfolios as any)" />

                <!-- Communications Tab -->
                <ClientCommunicationsTab v-else-if="activeTab === 'communications'" :communications="(communications as any)" />

                <!-- Tasks Tab -->
                <ClientTasksTab v-else-if="activeTab === 'tasks'" :tasks="(tasks as any)" />
            </Transition>

            <!-- Modals -->
            <TaskModal 
                v-model="showTaskModal" 
                :client-id="clientId"
                @save="handleTaskSave"
            />

            <CommunicationModal 
                v-model="showCommModal" 
                :client-id="clientId"
                @save="handleCommSave"
            />
        </template>
    </div>
</template>

<script setup lang="ts">
import { useClientStore } from '@/features/clients/store/clientStore'
import { useTaskStore } from '@/features/tasks/store/taskStore'
import { useCommunicationStore } from '@/features/communications/store/communicationsStore'
import { usePortfolioStore } from '@/features/portfolios/store/portfolioStore'
import type { CRMIconKey } from '@/components/common/icons/crm-icons'

import ClientHero from '@/features/clients/components/ClientHero.vue'
import ClientTabs from '@/features/clients/components/ClientTabs.vue'
import ClientOverviewTab from '@/features/clients/components/ClientOverviewTab.vue'
import ClientPortfolioTab from '@/features/clients/components/ClientPortfolioTab.vue'
import ClientCommunicationsTab from '@/features/clients/components/ClientCommunicationsTab.vue'
import ClientTasksTab from '@/features/clients/components/ClientTasksTab.vue'
import TaskModal from '@/features/tasks/components/TaskModal.vue'
import CommunicationModal from '@/features/communications/components/CommunicationModal.vue'

definePageMeta({ layout: 'default' })
const route = useRoute()
const clientStore = useClientStore()
const taskStore = useTaskStore()
const commStore = useCommunicationStore()
const portfolioStore = usePortfolioStore()

useHead({ title: 'Client Profile — SolutionCRM' })

// ── State ────────────────────────────────────────────────
const activeTab = ref('overview')
const clientId = computed(() => (route.params as { id: string }).id)
const showTaskModal = ref(false)
const showCommModal = ref(false)

// ── Sync with Store ──────────────────────────────────────
const { selectedClient: client, loadingDetail: loading } = storeToRefs(clientStore)
const { tasks } = storeToRefs(taskStore)
const { logs: communications } = storeToRefs(commStore)
const { portfolios } = storeToRefs(portfolioStore)

onMounted(() => {
    if (clientId.value) {
        clientStore.fetchClientDetail(clientId.value)
        // Fetch specific sub-data for this client from their respective stores
        taskStore.fetchTasks({ clientId: clientId.value })
        commStore.fetchLogs({ clientId: clientId.value })
        portfolioStore.fetchClientPortfolios(clientId.value)
    }
})

const tabs = computed(() => [
    { key: 'overview', label: 'Overview', iconKey: 'User' as CRMIconKey },
    { key: 'portfolio', label: 'Portfolio', iconKey: 'PortfolioChart' as CRMIconKey, count: portfolios.value.length },
    { key: 'communications', label: 'Communications', iconKey: 'Chat' as CRMIconKey, count: communications.value.length },
    { key: 'tasks', label: 'Tasks', iconKey: 'Tasks' as CRMIconKey, count: tasks.value.length },
])

async function handleTaskSave(formData: any) {
    await taskStore.createTask(formData)
    await taskStore.fetchTasks({ clientId: clientId.value })
    activeTab.value = 'tasks'
}

async function handleCommSave(formData: any) {
    await commStore.addLog(formData)
    await commStore.fetchLogs({ clientId: clientId.value })
    activeTab.value = 'communications'
}
</script>

<style scoped>
.profile-page {
    display: flex;
    flex-direction: column;
    gap: 16px;
    animation: fadeIn 0.35s ease-out;
    max-width: 1400px;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(8px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* ── Tab Transition ───────────────────────────────────── */
.tab-fade-enter-active,
.tab-fade-leave-active {
    transition: all 0.2s ease;
}

.tab-fade-enter-from {
    opacity: 0;
    transform: translateY(6px);
}

.tab-fade-leave-to {
    opacity: 0;
    transform: translateY(-4px);
}
</style>
