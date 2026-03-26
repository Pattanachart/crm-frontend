import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

export { default as Badge } from "./Badge.vue"

export const badgeVariants = cva(
  "inline-flex gap-1 items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider transition-colors select-none border border-transparent",
  {
    variants: {
      severity: {
        default: "",
        error: "",
        warning: "",
        info: "",
        success: "",
      },
      variant: {
        soft: "",
        solid: "",
        outline: "",
      },
    },
    compoundVariants: [
      // ── Soft (Muted backgrounds, colored text) ──
      { variant: "soft", severity: "default", class: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
      { variant: "soft", severity: "error", class: "bg-error/10 text-error" },
      { variant: "soft", severity: "warning", class: "bg-warning/10 text-warning" },
      { variant: "soft", severity: "info", class: "bg-info/10 text-info" },
      { variant: "soft", severity: "success", class: "bg-green-500/10 text-green-600 dark:text-green-400" },
      
      // ── Solid (Solid colored background, white text) ──
      { variant: "solid", severity: "default", class: "bg-slate-500 text-white" },
      { variant: "solid", severity: "error", class: "bg-error text-white" },
      { variant: "solid", severity: "warning", class: "bg-warning text-white" },
      { variant: "solid", severity: "info", class: "bg-info text-white" },
      { variant: "solid", severity: "success", class: "bg-green-500 text-white" },
      
      // ── Outline (Transparent bg, colored border and text) ──
      { variant: "outline", severity: "default", class: "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300" },
      { variant: "outline", severity: "error", class: "border-error/30 text-error" },
      { variant: "outline", severity: "warning", class: "border-warning/30 text-warning" },
      { variant: "outline", severity: "info", class: "border-info/30 text-info" },
      { variant: "outline", severity: "success", class: "border-green-500/30 text-green-600 dark:text-green-400" },
    ],
    defaultVariants: {
      severity: "default",
      variant: "soft",
    },
  },
)

export type BadgeVariants = VariantProps<typeof badgeVariants>
