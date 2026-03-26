import { ref } from 'vue'
import type { CRMIconKey } from '~/components/common/icons/crm-icons'

export type ToastSeverity = 'default' | 'error' | 'warning' | 'info' | 'success'

export interface ToastOptions {
  id?: string
  title?: string
  message: string
  severity?: ToastSeverity
  duration?: number
  dismissible?: boolean
  icon?: CRMIconKey | string
}

const toasts = ref<ToastOptions[]>([])

export const useToast = () => {
  const showToast = (options: Omit<ToastOptions, 'id'>) => {
    const id = `toast-${Math.random().toString(36).substring(2, 9)}`
    
    // Default duration is 3000ms unless explicitly set
    const toastData: ToastOptions = {
      id,
      duration: 3000,
      dismissible: true,
      severity: 'default',
      ...options
    }
    
    toasts.value.push(toastData)

    // Remove logic handled by generic reactive cleanup if not relying fully on Reka UI
    return id
  }

  const removeToast = (id: string) => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  return {
    toasts,
    showToast,
    removeToast
  }
}
