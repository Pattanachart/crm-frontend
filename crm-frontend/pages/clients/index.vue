<template>
  <div class="clients-page">

    <!-- ── Page Header ─────────────────────────────────── -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-h1 text-slate-900 dark:text-white">Clients</h1>
        <p class="page-desc text-slate-500 dark:text-slate-400">Manage and monitor your client portfolio</p>
      </div>
      <div class="header-right flex items-center gap-4">
        <!-- Quick stats -->
        <div class="stat-chips bg-white border-slate-200 dark:bg-slate-900/60 dark:border-slate-800 hidden md:flex">
          <div class="stat-chip">
            <span class="stat-dot dot-total bg-slate-400 dark:bg-slate-500" />
            <span class="stat-value text-slate-900 dark:text-white">{{ (stats?.total ?? 0).toLocaleString() }}</span>
            <span class="stat-label text-slate-500 dark:text-slate-400">Total</span>
          </div>
          <div class="stat-divider bg-slate-200 dark:bg-slate-700" />
          <div class="stat-chip">
            <span class="stat-dot dot-active bg-emerald-500" />
            <span class="stat-value stat-value--green text-emerald-600 dark:text-emerald-400">{{ (stats?.active ?? 0).toLocaleString() }}</span>
            <span class="stat-label text-slate-500 dark:text-slate-400">Active</span>
          </div>
          <div class="stat-divider bg-slate-200 dark:bg-slate-700" />
          <div class="stat-chip">
            <span class="stat-dot dot-prospect bg-blue-400" />
            <span class="stat-value stat-value--blue text-blue-600 dark:text-blue-400">{{ (stats?.prospect ?? 0).toLocaleString() }}</span>
            <span class="stat-label text-slate-500 dark:text-slate-400">Prospects</span>
          </div>
        </div>

        <button 
          @click="showModal = true"
          class="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-extrabold transition-all shadow-lg shadow-indigo-500/25 active:scale-95"
        >
          <CRMIcons.Add class="w-4 h-4" />
          <span>Add Client</span>
        </button>
      </div>
    </div>

    <!-- ── Client Table ───────────────────────────────── -->
    <ClientOnly>
      <ClientTable />
      <template #fallback>
        <div class="table-loading-skeleton">
          Loading clients...
        </div>
      </template>
    </ClientOnly>

    <!-- Client Modal -->
    <ClientModal 
      v-model="showModal"
      @save="handleCreate"
    />

  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useClientStore } from '@/features/clients/store/clientStore'
import ClientModal from '@/features/clients/components/ClientModal.vue'
import { CRMIcons } from '@/components/common/icons'

definePageMeta({ 
  layout: 'default',
  skeleton: 'ClientRouteSkeleton',
  loading: true
})
useHead({ title: 'Clients — SolutionCRM' })

const store = useClientStore()
const { stats } = storeToRefs(store)
const showModal = ref(false)

onMounted(() => {
  store.fetchClientStats()
})

async function handleCreate(formData: any) {
  try {
    await store.createClient(formData)
    await store.fetchClientStats()
    await store.fetchClients()
  } catch (err) {
    console.error('Failed to create client:', err)
  }
}
</script>

<style scoped>
.clients-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  animation: fadeIn 0.35s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ── Page Header ───────────────────────────────────────── */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.header-left {
  display: flex;
  flex-direction: column;
}

.page-h1 {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.5px;
  margin: 0;
}

.page-desc {
  font-size: 13px;
  margin: 5px 0 0;
}

/* ── Stat Chips ────────────────────────────────────────── */
.stat-chips {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 8px 16px;
  border-radius: 14px;
  border: 1px solid;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.stat-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
}

.stat-chip:first-child {
  padding-left: 0;
}

.stat-chip:last-child {
  padding-right: 0;
}

.stat-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.stat-value {
  font-size: 15px;
  font-weight: 800;
  line-height: 1;
  font-feature-settings: 'tnum';
}

.stat-label {
  font-size: 11px;
}

.stat-divider {
  width: 1px;
  height: 24px;
}
</style>
