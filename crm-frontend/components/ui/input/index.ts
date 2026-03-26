import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

export { default as Input } from "./Input.vue"

// ── Wrapper variants (container ที่ครอบ input) ───────────────────────────────
export const inputWrapperVariants = cva(
  // Base
  "flex items-center gap-2.5 px-3.5 rounded-xl border transition-all duration-200 bg-slate-50 dark:bg-slate-900",
  {
    variants: {
      size: {
        sm: "h-8 text-xs",
        md: "h-10 text-sm",   // default
        lg: "h-12 text-base",
      },
      state: {
        idle:     "border-slate-200 dark:border-slate-800",
        focused:  "border-[hsl(var(--brand-accent))] ring-2 ring-[hsl(var(--brand-accent))]/20 bg-white dark:bg-slate-950 dark:border-[hsl(var(--brand-accent))]",
        error:    "border-error ring-2 ring-error/20",
        disabled: "opacity-60 cursor-not-allowed bg-slate-100 dark:bg-slate-800",
      },
    },
    defaultVariants: {
      size: "md",
      state: "idle",
    },
  },
)

export type InputWrapperVariants = VariantProps<typeof inputWrapperVariants>
