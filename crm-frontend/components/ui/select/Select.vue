<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectRoot,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SelectViewport
} from 'reka-ui'
import { inputWrapperVariants } from '~/components/ui/input'
import type { InputWrapperVariants } from '~/components/ui/input'
import type { CRMIconKey } from '~/components/common/icons/crm-icons'
import { cn } from '~/shared/utils/cn'

// ── Props ──────────────────────────────────────────────────────────────────
export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

const props = withDefaults(defineProps<{
  id?: string
  options: SelectOption[]
  placeholder?: string
  label?: string
  disabled?: boolean
  required?: boolean
  error?: string | null
  // ── Design System ──────────────────────────────────────────────────────────
  size?: InputWrapperVariants['size']
  class?: string
  // ── Icon Integration ────────────────────────────────────────────────────────
  prefixIcon?: CRMIconKey | (string & {})
}>(), {
  size: 'md',
  disabled: false,
  required: false,
})

// ── v-model ────────────────────────────────────────────────────────────────
const modelValue = defineModel<string>()

// ── Internal State ─────────────────────────────────────────────────────────
const isOpen = ref(false)

// ── Computed ───────────────────────────────────────────────────────────────
const wrapperState = computed<InputWrapperVariants['state']>(() => {
  if (props.disabled) return 'disabled'
  if (props.error) return 'error'
  if (isOpen.value) return 'focused'
  return 'idle'
})

// Icon size ตาม button/input size token
const iconSizeMap: Record<string, string> = { sm: 'xs', md: 'sm', lg: 'sm' }
const iconSize = computed(() => iconSizeMap[props.size ?? 'md'] ?? 'sm')

// สี icon ด้านซ้าย (prefixIcon) อิงตาม state
const prefixIconClass = computed(() => {
  if (props.error) return 'text-error'
  if (isOpen.value) return 'text-[hsl(var(--brand-accent))]'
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

    <!-- Headless Select by Reka UI -->
    <SelectRoot v-model="modelValue" :disabled="disabled" @update:open="v => isOpen = v">
      <!-- Trigger (มีรูปร่างเหมือน Input เด๊ะๆ) -->
      <SelectTrigger
        :id="id"
        :class="cn(inputWrapperVariants({ size, state: wrapperState }), 'w-full text-left outline-none cursor-pointer data-[placeholder]:text-slate-400 dark:data-[placeholder]:text-slate-600 focus:outline-none focus-visible:outline-none')"
        :aria-invalid="!!error"
        :aria-describedby="error ? (id ? `${id}-error` : undefined) : undefined"
      >
        <!-- Prefix Icon -->
        <Icon
          v-if="prefixIcon"
          :name="prefixIcon"
          :size="iconSize"
          :class="['shrink-0 transition-colors duration-150', prefixIconClass]"
          aria-hidden="true"
        />

        <!-- Value / Placeholder -->
        <SelectValue :placeholder="placeholder" class="flex-1 truncate text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500" />

        <!-- Suffix Chevron -->
        <Icon 
          name="ChevronDown" 
          :size="iconSize" 
          class="shrink-0 text-slate-400 transition-transform duration-200" 
          :class="[isOpen && 'rotate-180']" 
        />
      </SelectTrigger>

      <SelectPortal>
        <!-- Dropdown Content -->
        <SelectContent
          class="z-[100] min-w-[var(--reka-select-trigger-width)] overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2"
          position="popper"
          :side-offset="4"
        >
          <SelectViewport class="p-1">
            <!-- Options -->
            <SelectItem
              v-for="option in options"
              :key="option.value"
              :value="option.value"
              :disabled="option.disabled"
              class="relative flex w-full cursor-pointer select-none items-center rounded-lg py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-slate-100 focus:text-slate-900 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 dark:focus:bg-slate-800 dark:focus:text-slate-50 transition-colors"
            >
              <span class="absolute left-2 flex h-3.5 w-3.5 items-center justify-center text-[hsl(var(--brand-accent))]">
                <SelectItemIndicator>
                  <Icon name="Check" size="xs" />
                </SelectItemIndicator>
              </span>
              <SelectItemText>{{ option.label }}</SelectItemText>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>

    <!-- Error Message -->
    <Transition name="fade-down">
      <span
        v-if="error"
        :id="id ? `${id}-error` : undefined"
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
