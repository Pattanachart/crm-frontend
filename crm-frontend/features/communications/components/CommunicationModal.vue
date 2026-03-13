<template>
  <Transition name="modal">
    <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[24px] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
        <!-- Header -->
        <div class="px-6 py-5 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
          <div>
            <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">Log Interaction</h3>
            <p class="text-xs text-slate-500 font-medium mt-0.5">Record a new communication with the client</p>
          </div>
          <button @click="close" class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            <CRMIcons.Close class="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <!-- Body -->
        <div class="p-6 space-y-5">
          <!-- Type & Direction -->
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Type</label>
              <select 
                v-model="form.type"
                class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-bold"
              >
                <option value="Email">Email</option>
                <option value="Phone">Phone Call</option>
                <option value="Meeting">Meeting</option>
                <option value="Line">Line / Chat</option>
                <option value="Note">Internal Note</option>
              </select>
            </div>
            <div class="space-y-1.5">
              <label class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Direction</label>
              <select 
                v-model="form.direction"
                class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-bold"
              >
                <option value="Outbound">Outbound (We called)</option>
                <option value="Inbound">Inbound (Client called)</option>
              </select>
            </div>
          </div>

          <!-- Subject -->
          <div class="space-y-1.5">
            <label class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Subject</label>
            <input 
              v-model="form.subject" 
              type="text" 
              placeholder="e.g., Q1 Portfolio Strategy Review"
              class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium"
            />
          </div>

          <!-- Body -->
          <div class="space-y-1.5">
            <label class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Conversation Highlights</label>
            <textarea 
              v-model="form.body" 
              rows="4"
              placeholder="What did you discuss? Any follow-up needed?"
              class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium resize-none"
            ></textarea>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-5 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-50 dark:border-slate-800 flex items-center justify-end gap-3">
          <button @click="close" class="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            Cancel
          </button>
          <button 
            @click="save" 
            :disabled="!isValid || saving"
            class="px-6 py-2.5 rounded-xl text-sm font-extrabold bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:shadow-none transition-all flex items-center gap-2"
          >
            <span v-if="saving" class="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
            Log Interaction
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { CRMIcons } from '@/components/common/icons'
import type { CommunicationType, CommunicationDirection } from '../types'

const props = defineProps<{
  modelValue: boolean
  clientId?: string
}>()

const emit = defineEmits(['update:modelValue', 'save'])

const saving = ref(false)
const form = ref({
  type: 'Phone' as CommunicationType,
  direction: 'Outbound' as CommunicationDirection,
  subject: '',
  body: '',
  clientId: props.clientId || ''
})

watch(() => props.modelValue, (val) => {
  if (val) {
    form.value = {
      type: 'Phone',
      direction: 'Outbound',
      subject: '',
      body: '',
      clientId: props.clientId || ''
    }
  }
})

const isValid = computed(() => form.value.subject.trim().length > 0)

function close() {
  emit('update:modelValue', false)
}

async function save() {
  if (!isValid.value) return
  saving.value = true
  try {
    emit('save', { ...form.value })
    close()
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.modal-enter-active, .modal-leave-active {
  transition: opacity 0.3s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.modal-enter-from, .modal-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(10px);
}
</style>
