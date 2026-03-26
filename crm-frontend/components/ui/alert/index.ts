import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

export { default as Alert } from "./Alert.vue"
export { default as AlertDescription } from "./AlertDescription.vue"
export { default as AlertTitle } from "./AlertTitle.vue"

export const alertVariants = cva(
  // ── Base ──────────────────────────────────────────────────────────────────
  "relative w-full rounded-xl border p-4 flex items-start gap-3 transition-all",
  {
    variants: {
      // severity = Semantic Mapping (Business Logic → Token → Class)
      severity: {
        error:       "bg-error/10 border-error/20 text-error",
        warning:     "bg-warning/10 border-warning/20 text-warning",
        info:        "bg-info/10 border-info/20 text-info",
        success:     "bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400",
      },
    },
    defaultVariants: {
      severity: "info",
    },
  },
)

export type AlertVariants = VariantProps<typeof alertVariants>
