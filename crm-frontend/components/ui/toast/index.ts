import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

export { default as Toast } from "./Toast.vue"
export { default as Toaster } from "./Toaster.vue"

export const toastVariants = cva(
  "group pointer-events-auto relative flex w-full items-start gap-4 overflow-hidden rounded-xl border p-4 shadow-xl transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--reka-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--reka-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
  {
    variants: {
      severity: {
        error:       "bg-error/10 border-error/20 text-error focus-within:ring-error",
        warning:     "bg-warning/10 border-warning/20 text-warning focus-within:ring-warning",
        info:        "bg-info/10 border-info/20 text-info focus-within:ring-info",
        success:     "bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400 focus-within:ring-green-500",
        default:     "bg-white border-slate-200 text-slate-900 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100",
      },
    },
    defaultVariants: {
      severity: "default",
    },
  },
)

export type ToastVariants = VariantProps<typeof toastVariants>
