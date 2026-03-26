<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  CheckboxIndicator,
  CheckboxRoot
} from 'reka-ui'
import { cn } from '~/shared/utils/cn'

const props = withDefaults(defineProps<{
  id?: string
  label?: string
  disabled?: boolean
  error?: string | null
  // ── indeterminate state is handled natively by reka-ui via modelValue or native prop, but we'll accept it explicitly if needed
  indeterminate?: boolean 
  class?: string
}>(), {
  disabled: false,
  indeterminate: false
})

const modelValue = defineModel<boolean | 'indeterminate'>()

const isFocused = ref(false)

// ผูก state เพื่อให้ตอนที่มี error หรือ click ให้โชว์ style แตกต่าง
const wrapperState = computed(() => {
  if (props.disabled) return 'disabled'
  if (props.error) return 'error'
  return 'idle'
})

// คืนค่า classes หลักของกล่อง (box)
const boxClasses = computed(() => {
  const base = "peer h-5 w-5 shrink-0 rounded-[6px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 transition-all duration-200 outline-none flex items-center justify-center cursor-pointer data-[state=checked]:bg-[hsl(var(--brand-accent))] data-[state=checked]:border-[hsl(var(--brand-accent))] data-[state=indeterminate]:bg-[hsl(var(--brand-accent))] data-[state=indeterminate]:border-[hsl(var(--brand-accent))]"
  
  const stateMap: Record<string, string> = {
    idle: "focus-visible:ring-2 focus-visible:ring-[hsl(var(--brand-accent))]/20 hover:border-[hsl(var(--brand-accent))]/50",
    error: "border-error focus-visible:ring-0",
    disabled: "cursor-not-allowed opacity-50 bg-slate-100 dark:bg-slate-800",
  }
  
  return cn(base, stateMap[wrapperState.value])
})

</script>

<template>
  <div :class="cn('flex flex-col gap-1', props.class)">
    <div class="flex items-center gap-3">
      <CheckboxRoot
        v-model:checked="modelValue"
        :id="id"
        :disabled="disabled"
        :class="boxClasses"
        :aria-invalid="!!error"
        :aria-describedby="error ? (id ? `${id}-error` : undefined) : undefined"
      >
        <CheckboxIndicator class="flex items-center justify-center text-white">
          <Icon v-if="modelValue === 'indeterminate' || indeterminate" name="Minus" size="xs" />
          <Icon v-else name="Check" size="xs" />
        </CheckboxIndicator>
      </CheckboxRoot>
      
      <label
        v-if="label"
        :for="id"
        class="text-[14px] font-medium leading-none cursor-pointer text-slate-700 dark:text-slate-200 peer-disabled:cursor-not-allowed peer-disabled:opacity-70 select-none"
        :class="[error && 'text-error']"
      >
        {{ label }}
      </label>
    </div>

    <!-- Error Message -->
    <Transition name="fade-down">
      <span
        v-if="error"
        :id="id ? `${id}-error` : undefined"
        class="text-[12px] font-medium text-error flex items-center gap-1 mt-0.5 ml-1"
        role="alert"
        aria-live="polite"
      >
        <Icon name="XCircle" size="xs" aria-hidden="true" />
        {{ error }}
      </span>
    </Transition>
  </div>
</template>

<style scoped>
.fade-down-enter-active,
.fade-down-leave-active {
  transition: all 0.2s ease;
}
.fade-down-enter-from,
.fade-down-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
