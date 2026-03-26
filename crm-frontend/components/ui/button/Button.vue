<script setup lang="ts">
import type { PrimitiveProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import type { ButtonVariants } from "."
import { Primitive } from "reka-ui"
import { cn } from '~/shared/utils/cn'
import { buttonVariants } from "."
import type { CRMIconKey } from '~/components/common/icons/crm-icons'

// ── Props ────────────────────────────────────────────────────────────────────
interface Props extends PrimitiveProps {
  variant?: ButtonVariants["variant"]
  size?: ButtonVariants["size"]
  class?: HTMLAttributes["class"]
  // ── Icon System Integration (Phase 2) ──────────────────────────────────────
  leftIcon?: CRMIconKey | (string & {})   // CRMIcons name (P1) — ซ้ายของ label
  rightIcon?: CRMIconKey | (string & {})  // CRMIcons name (P1) — ขวาของ label
  // ── Loading State ──────────────────────────────────────────────────────────
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  as: "button",
  loading: false,
})

// Icon size ตาม button size token
const iconSizeMap: Record<string, string> = {
  xs: 'xs', sm: 'xs', md: 'sm', lg: 'sm', xl: 'md',
  'icon-xs': 'xs', 'icon-sm': 'xs', 'icon-md': 'sm', 'icon-lg': 'md',
  default: 'sm', icon: 'sm',
}

const resolvedIconSize = computed(() => {
  return iconSizeMap[props.size ?? 'md'] ?? 'sm'
})
</script>

<template>
  <Primitive
    :as="as"
    :as-child="asChild"
    :class="cn(buttonVariants({ variant, size }), props.class)"
    :disabled="loading || undefined"
  >
    <!-- Loading Spinner (แทน leftIcon เมื่อ loading=true) -->
    <Icon
      v-if="loading"
      name="Spinner"
      :size="resolvedIconSize"
      class="animate-spin"
      aria-hidden="true"
    />

    <!-- Left Icon (แสดงเมื่อไม่ loading) -->
    <Icon
      v-else-if="leftIcon"
      :name="leftIcon"
      :size="resolvedIconSize"
      aria-hidden="true"
    />

    <!-- Slot (label / content) -->
    <slot />

    <!-- Right Icon -->
    <Icon
      v-if="rightIcon && !loading"
      :name="rightIcon"
      :size="resolvedIconSize"
      aria-hidden="true"
    />
  </Primitive>
</template>
