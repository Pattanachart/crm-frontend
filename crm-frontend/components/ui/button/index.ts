import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

export { default as Button } from "./Button.vue"

export const buttonVariants = cva(
  // ── Base (ทุก Button ต้องมี) ───────────────────────────────────────────────
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer border border-transparent select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // ── P1: Brand Actions ───────────────────────────────────────────────
        primary:
          "text-white shadow-sm bg-[var(--brand-gradient)] hover:bg-[var(--brand-gradient-hover)] hover:-translate-y-[1px] active:translate-y-0",
        // ── P2: Secondary ───────────────────────────────────────────────────
        secondary:
          "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700",
        // ── P3: Outline ─────────────────────────────────────────────────────
        outline:
          "bg-transparent border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800",
        // ── P4: Ghost ───────────────────────────────────────────────────────
        ghost:
          "bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
        // ── P5: Danger ──────────────────────────────────────────────────────
        danger:
          "bg-error/10 text-error border-error/20 hover:bg-error/20",
      },
      size: {
        // size map ตรงกับ Icon size tokens (xs/sm/md/lg)
        xs: "h-7 px-2.5 text-xs rounded-lg",
        sm: "h-8 px-3 text-xs rounded-lg",
        md: "h-10 px-4 text-sm",          // default
        lg: "h-11 px-5 text-base",
        xl: "h-12 px-6 text-base",
        // icon-only variants
        "icon-xs": "size-7 rounded-lg p-0",
        "icon-sm": "size-8 rounded-lg p-0",
        "icon-md": "size-10 p-0",
        "icon-lg": "size-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
)

export type ButtonVariants = VariantProps<typeof buttonVariants>
