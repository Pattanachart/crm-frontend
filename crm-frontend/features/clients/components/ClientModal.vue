<template>
  <Transition name="modal">
    <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[24px] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
        <!-- Header -->
        <div class="px-6 py-5 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
          <div>
            <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">Add New Client</h3>
            <p class="text-xs text-slate-500 font-medium mt-0.5">Register a new client into the CRM system</p>
          </div>
          <button @click="close" class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            <CRMIcons.Close class="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <!-- Body (Scrollable) -->
        <div class="p-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          
          <!-- Basic Info Section -->
          <div class="space-y-4">
            <h4 class="text-[10px] font-extrabold text-indigo-500 uppercase tracking-[0.2em]">Basic Information</h4>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-[11px] font-bold text-slate-400">First Name</label>
                <input v-model="form.firstName" type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium" placeholder="e.g. John" />
              </div>
              <div class="space-y-1.5">
                <label class="text-[11px] font-bold text-slate-400">Last Name</label>
                <input v-model="form.lastName" type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium" placeholder="e.g. Doe" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-[11px] font-bold text-slate-400">Email Address</label>
                <input v-model="form.email" type="email" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium" placeholder="john.doe@example.com" />
              </div>
              <div class="space-y-1.5">
                <label class="text-[11px] font-bold text-slate-400">Phone Number</label>
                <input v-model="form.phone" type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium" placeholder="08x-xxx-xxxx" />
              </div>
            </div>
          </div>

          <!-- Classification Section -->
          <div class="space-y-4">
            <h4 class="text-[10px] font-extrabold text-emerald-500 uppercase tracking-[0.2em]">Classification & Risk</h4>
            <div class="grid grid-cols-3 gap-4">
              <div class="space-y-1.5">
                <label class="text-[11px] font-bold text-slate-400">Segment</label>
                <select v-model="form.segment" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-bold">
                  <option value="Retail">Retail</option>
                  <option value="HNW">HNW</option>
                  <option value="UHNW">UHNW</option>
                  <option value="Institutional">Institutional</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="text-[11px] font-bold text-slate-400">Risk Profile</label>
                <select v-model="form.riskProfile" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-bold">
                  <option value="Conservative">Conservative</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Aggressive">Aggressive</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="text-[11px] font-bold text-slate-400">Status</label>
                <select v-model="form.status" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-bold">
                  <option value="Active">Active</option>
                  <option value="Prospect">Prospect</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          <!-- RM Selection -->
          <div class="space-y-4">
            <h4 class="text-[10px] font-extrabold text-amber-500 uppercase tracking-[0.2em]">Relationship Manager</h4>
            <div class="space-y-1.5">
              <label class="text-[11px] font-bold text-slate-400">Assign RM</label>
              <select v-model="form.relationshipManagerName" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-none ring-1 ring-slate-100 dark:ring-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-bold">
                <option value="RM Team A">RM Team A</option>
                <option value="RM Team B">RM Team B</option>
                <option value="Specialist Team">Specialist Team</option>
              </select>
            </div>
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
            class="px-8 py-2.5 rounded-xl text-sm font-extrabold bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 disabled:opacity-50 transition-all flex items-center gap-2"
          >
            <span v-if="saving" class="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
            Register Client
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { CRMIcons } from '@/components/common/icons'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits(['update:modelValue', 'save'])

const saving = ref(false)
const form = ref({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  segment: 'Retail',
  riskProfile: 'Moderate',
  status: 'Prospect',
  relationshipManagerName: 'RM Team A'
})

watch(() => props.modelValue, (val) => {
  if (val) {
    form.value = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      segment: 'Retail',
      riskProfile: 'Moderate',
      status: 'Prospect',
      relationshipManagerName: 'RM Team A'
    }
  }
})

const isValid = computed(() => form.value.firstName.trim() && form.value.lastName.trim() && form.value.email.trim())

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

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
/* Standard CSS fallback or just rely on utility classes in template */
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #e2e8f0; /* slate-200 */
  border-radius: 9999px;
}
.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #1e293b; /* slate-800 */
}
</style>
