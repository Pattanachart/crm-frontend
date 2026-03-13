<template>
  <div class="tasks-page space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Tasks</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your team duties and follow-ups</p>
      </div>
      
      <button 
        @click="showModal = true"
        class="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-extrabold transition-all shadow-lg shadow-indigo-500/25 active:scale-95"
      >
        <CRMIcons.Add class="w-4 h-4" />
        <span>Create Task</span>
      </button>
    </div>

    <!-- Task Table -->
    <TaskTable />

    <!-- Task Modal -->
    <TaskModal 
      v-model="showModal"
      @save="handleCreate"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TaskTable from '@/features/tasks/components/TaskTable.vue'
import TaskModal from '@/features/tasks/components/TaskModal.vue'
import { CRMIcons } from '@/components/common/icons'
import { useTaskStore } from '@/features/tasks/store/taskStore'

definePageMeta({ layout: 'default' })
useHead({ title: 'Tasks — SolutionCRM' })

const taskStore = useTaskStore()
const showModal = ref(false)

async function handleCreate(formData: any) {
  await taskStore.createTask(formData)
  // Re-fetch tasks to show the new one
  await taskStore.fetchTasks()
}
</script>

<style scoped>
.tasks-page {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
