<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { BadgeVariants } from "."
import { cn } from '~/shared/utils/cn'
import { badgeVariants } from "."
import type { CRMIconKey } from '~/components/common/icons/crm-icons'

const props = withDefaults(defineProps<{
  severity?: BadgeVariants["severity"]
  variant?: BadgeVariants["variant"]
  icon?: CRMIconKey | (string & {})
  class?: HTMLAttributes["class"]
}>(), {
  severity: "default",
  variant: "soft"
})
</script>

<template>
  <div :class="cn(badgeVariants({ severity, variant }), props.class)">
    <Icon v-if="icon" :name="icon" size="xs" class="shrink-0 -ml-0.5" aria-hidden="true" />
    <slot />
  </div>
</template>
