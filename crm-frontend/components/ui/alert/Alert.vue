<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { AlertVariants } from "."
import { cn } from '~/shared/utils/cn'
import { alertVariants } from "."
import type { CRMIconKey } from '~/components/common/icons/crm-icons'

// ── Props ─────────────────────────────────────────────────────────────────────
const props = defineProps<{
  class?: HTMLAttributes["class"]
  // severity = Semantic intent (ส่งเป็น "ความหมาย" ไม่ใช่ "สี")
  severity?: AlertVariants["severity"]
  // ── Optional: custom icon override ─────────────────────────────────────────
  icon?: CRMIconKey | (string & {})
  // ── Dismiss ─────────────────────────────────────────────────────────────────
  dismissible?: boolean
}>()

const emit = defineEmits<{ dismiss: [] }>()

// map severity → CRMIcons key (P1 only)
const severityIconMap: Record<string, CRMIconKey> = {
  error:   'Error',
  warning: 'Warning',
  info:    'Bell',
  success: 'Success',
}

const resolvedIcon = computed<CRMIconKey>(
  () => (props.icon as CRMIconKey) ?? severityIconMap[props.severity ?? 'info']
)
</script>

<template>
  <div
    :class="cn(alertVariants({ severity }), props.class)"
    role="alert"
  >
    <!-- Severity Icon -->
    <Icon
      :name="resolvedIcon"
      size="sm"
      aria-hidden="true"
      class="mt-0.5 shrink-0"
    />

    <!-- Content Slot -->
    <div class="flex-1 min-w-0">
      <slot />
    </div>

    <!-- Dismiss Button -->
    <button
      v-if="dismissible"
      type="button"
      class="ml-auto shrink-0 opacity-60 hover:opacity-100 transition-opacity rounded-md p-0.5 -mt-0.5"
      :aria-label="'Dismiss'"
      @click="emit('dismiss')"
    >
      <Icon name="Close" size="sm" />
    </button>
  </div>
</template>
