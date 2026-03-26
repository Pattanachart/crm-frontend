<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { Icon as Iconify } from '@iconify/vue'
import { CRMIcons, type CRMIconKey } from './crm-icons'

// Prevents Vue from double-binding attributes to the root element since we manually v-bind="resolvedAttrs"
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  name?: CRMIconKey | (string & {})
  icon?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {})
}>()

const attrs = useAttrs()

// 1. Completely eliminate class duplication
const { class: className, ...restAttrs } = attrs

// 2. Safe string validation to prevent parsing empty or whitespace-only inputs
const hasValidName = computed(() => {
  return typeof props.name === 'string' && props.name.trim() !== ''
})

const iconComponent = computed(() => {
  return hasValidName.value && CRMIcons[props.name as CRMIconKey]
    ? CRMIcons[props.name as CRMIconKey]
    : null
})

// 3. Design Tokens for sizing (Enterprise standard)
const sizeMap: Record<string, string> = {
  xs: 'w-3 h-3',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
  xl: 'w-8 h-8'
}
const resolvedSizeClass = computed(() => {
  if (!props.size) return sizeMap.md // default
  return sizeMap[props.size] || props.size // allow arbitrary classes as fallback
})

// 4. Accessibility Injection (A11y Enterprise Standard)
const resolvedAttrs = computed(() => ({
  role: 'img',
  'aria-hidden': restAttrs['aria-label'] ? undefined : true,
  ...restAttrs
}))

// Dev-only Warning for missing icons (Architect level debug experience)
if (import.meta.dev && !iconComponent.value && !props.icon) {
  console.warn(`[Icon System] Missing or invalid icon: "${props.name || props.icon}"`)
}
</script>

<template>
  <!-- Priority 1: CRMIcons (Lucide as Main System) -->
  <component
    v-if="iconComponent"
    :is="iconComponent"
    v-bind="resolvedAttrs"
    :class="[resolvedSizeClass, className]"
  />

  <!-- Priority 2: Iconify (Fallback / Extended) -->
  <Iconify
    v-else-if="props.icon"
    :icon="props.icon"
    v-bind="resolvedAttrs"
    :class="[resolvedSizeClass, className]"
  />

  <!-- Fallback (Graceful Error State) -->
  <Iconify
    v-else
    icon="lucide:help-circle"
    v-bind="resolvedAttrs"
    :class="[resolvedSizeClass, 'opacity-50', className]"
    title="Icon missing"
  />
</template>
