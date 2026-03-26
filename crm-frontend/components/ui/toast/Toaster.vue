<script setup lang="ts">
import { ToastProvider, ToastViewport } from 'reka-ui'
import { useToast } from '~/composables/useToast'
import Toast from './Toast.vue'

const { toasts, removeToast } = useToast()
</script>

<template>
  <ToastProvider>
    <Toast 
      v-for="toast in toasts" 
      :key="toast.id" 
      :title="toast.title"
      :message="toast.message"
      :severity="toast.severity"
      :duration="toast.duration"
      :dismissible="toast.dismissible"
      :icon="toast.icon as any"
      @update:open="!$event && removeToast(toast.id!)"
    />
    
    <!-- Toast Viewport ensures they stack cleanly in the bottom-right corner -->
    <ToastViewport 
      class="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px] gap-3 focus:outline-none" 
    />
  </ToastProvider>
</template>
