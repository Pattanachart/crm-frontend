<script setup lang="ts">
import { computed } from 'vue'
import { ToastClose, ToastDescription, ToastRoot, ToastTitle } from 'reka-ui'
import type { ToastVariants } from '.'
import { toastVariants } from '.'
import { cn } from '~/shared/utils/cn'
import type { CRMIconKey } from '~/components/common/icons/crm-icons'

const props = withDefaults(defineProps<{
  title?: string
  message: string
  severity?: ToastVariants['severity']
  duration?: number
  dismissible?: boolean
  icon?: CRMIconKey | string
  class?: string
}>(), {
  severity: "default",
  duration: 3000,
  dismissible: true
})

// Semantic mapping for icons based on severity
const severityIconMap: Record<string, CRMIconKey> = {
  error:   'Error',
  warning: 'Warning',
  info:    'Bell',
  success: 'Success',
  default: 'Bell',
}

const resolvedIcon = computed<CRMIconKey>(
  () => (props.icon as CRMIconKey) ?? severityIconMap[props.severity ?? 'default']
)
</script>

<template>
  <ToastRoot
    :duration="duration"
    :class="cn(toastVariants({ severity }), props.class)"
  >
    <!-- Icon Indicator -->
    <div class="mt-0.5 shrink-0 opacity-80 flex items-center justify-center">
      <Icon :name="resolvedIcon" size="sm" aria-hidden="true" />
    </div>

    <!-- Content Area -->
    <div class="grid gap-1 flex-1 pr-6">
      <ToastTitle v-if="title" class="text-[14px] font-bold tracking-tight">
        {{ title }}
      </ToastTitle>
      <ToastDescription class="text-[12px] font-medium opacity-90 leading-relaxed max-w-[90%]">
        {{ message }}
      </ToastDescription>
    </div>

    <!-- Close button -->
    <ToastClose
      v-if="dismissible"
      class="absolute right-2 top-2 rounded-md p-1 opacity-50 transition-opacity hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2"
      aria-label="Close"
    >
      <Icon name="Close" size="xs" />
    </ToastClose>
  </ToastRoot>
</template>
