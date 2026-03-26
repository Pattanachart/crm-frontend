<script setup lang="ts">
import type { HTMLAttributes, InputHTMLAttributes } from "vue"
import type { InputWrapperVariants } from "."
import { inputWrapperVariants } from "."
import { cn } from '~/shared/utils/cn'
import type { CRMIconKey } from '~/components/common/icons/crm-icons'

// ── Props ─────────────────────────────────────────────────────────────────────
const props = withDefaults(defineProps<{
  // ── HTML Input attributes ───────────────────────────────────────────────────
  id?: string
  type?: InputHTMLAttributes["type"]
  placeholder?: string
  autocomplete?: string
  disabled?: boolean
  required?: boolean
  // ── Design System ───────────────────────────────────────────────────────────
  size?: InputWrapperVariants["size"]
  class?: HTMLAttributes["class"]
  // ── Icon Integration ────────────────────────────────────────────────────────
  prefixIcon?: CRMIconKey | (string & {})   // icon ด้านซ้าย (เช่น Mail, Lock)
  suffixIcon?: CRMIconKey | (string & {})   // icon ด้านขวา (static)
  // ── Validation ─────────────────────────────────────────────────────────────
  error?: string | null                      // ถ้ามี string = แสดง error state
  label?: string                             // label สำหรับ accessibility
}>(), {
  type: 'text',
  size: 'md',
  disabled: false,
  required: false,
})

// ── v-model ───────────────────────────────────────────────────────────────────
const modelValue = defineModel<string>({ default: '' })

// ── Internal State ────────────────────────────────────────────────────────────
const isFocused = ref(false)
const showPassword = ref(false)

// ── Computed ──────────────────────────────────────────────────────────────────
const isPassword = computed(() => props.type === 'password')
const resolvedType = computed(() => {
  if (isPassword.value) return showPassword.value ? 'text' : 'password'
  return props.type
})

const wrapperState = computed<InputWrapperVariants["state"]>(() => {
  if (props.disabled) return 'disabled'
  if (props.error) return 'error'
  if (isFocused.value) return 'focused'
  return 'idle'
})

// Icon size map ตรงกับ Button System
const iconSizeMap: Record<string, string> = { sm: 'xs', md: 'sm', lg: 'sm' }
const iconSize = computed(() => iconSizeMap[props.size ?? 'md'] ?? 'sm')

// prefix icon color: focused → brand-accent, error → error, default → slate
const prefixIconClass = computed(() => {
  if (props.error) return 'text-error'
  if (isFocused.value) return 'text-[hsl(var(--brand-accent))]'
  return 'text-slate-400 dark:text-slate-500'
})
</script>

<template>
  <div :class="cn('flex flex-col gap-1.5', props.class)">
    <!-- Label -->
    <label
      v-if="label"
      :for="id"
      class="text-[13px] font-semibold text-slate-700 dark:text-slate-300"
    >
      {{ label }}
      <span v-if="required" class="text-error ml-0.5">*</span>
    </label>

    <!-- Input Wrapper -->
    <div
      :class="inputWrapperVariants({ size, state: wrapperState })"
      @click="($el as HTMLElement).querySelector('input')?.focus()"
    >
      <!-- Prefix Icon -->
      <Icon
        v-if="prefixIcon"
        :name="prefixIcon"
        :size="iconSize"
        :class="['shrink-0 transition-colors duration-150', prefixIconClass]"
        aria-hidden="true"
      />

      <!-- Native Input -->
      <input
        :id="id"
        v-model="modelValue"
        :type="resolvedType"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :disabled="disabled"
        :required="required"
        :aria-invalid="!!error"
        :aria-describedby="error ? `${id}-error` : undefined"
        class="flex-1 bg-transparent border-none outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 disabled:cursor-not-allowed h-full"
        @focus="isFocused = true"
        @blur="isFocused = false"
      />

      <!-- Password Toggle -->
      <button
        v-if="isPassword"
        type="button"
        class="shrink-0 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors p-0.5 rounded-md"
        :aria-label="showPassword ? 'Hide password' : 'Show password'"
        tabindex="-1"
        @click="showPassword = !showPassword"
      >
        <Icon :name="showPassword ? 'EyeOff' : 'Eye'" :size="iconSize" />
      </button>

      <!-- Suffix Icon (static) -->
      <Icon
        v-else-if="suffixIcon"
        :name="suffixIcon"
        :size="iconSize"
        class="shrink-0 text-slate-400 dark:text-slate-500"
        aria-hidden="true"
      />
    </div>

    <!-- Error Message -->
    <Transition name="fade-down">
      <span
        v-if="error"
        :id="`${id}-error`"
        class="text-[12px] font-medium text-error flex items-center gap-1"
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
