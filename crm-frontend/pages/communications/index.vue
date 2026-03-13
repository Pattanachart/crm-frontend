<template>
  <div class="communications-page space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Communications</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Track all client interactions and history</p>
      </div>
      
      <button 
        @click="showModal = true"
        class="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-extrabold transition-all shadow-lg shadow-indigo-500/25 active:scale-95"
      >
        <CRMIcons.Add class="w-4 h-4" />
        <span>Log Interaction</span>
      </button>
    </div>

    <!-- Communication Table -->
    <CommunicationTable />

    <!-- Communication Modal -->
    <CommunicationModal 
      v-model="showModal"
      @save="handleLog"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CommunicationTable from '@/features/communications/components/CommunicationTable.vue'
import CommunicationModal from '@/features/communications/components/CommunicationModal.vue'
import { CRMIcons } from '@/components/common/icons'
import { useCommunicationStore } from '@/features/communications/store/communicationsStore'

definePageMeta({ layout: 'default' })
useHead({ title: 'Communications — SolutionCRM' })

const commStore = useCommunicationStore()
const showModal = ref(false)

async function handleLog(formData: any) {
  await commStore.addLog(formData)
  // Re-fetch logs
  await commStore.fetchLogs()
}
</script>

<style scoped>
.communications-page {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
