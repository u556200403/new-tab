import { defineStore } from 'pinia'
import { ref } from 'vue'

interface Toast {
  id: number
  message: string
  type: 'success' | 'error' | 'info'
  timer?: ReturnType<typeof setTimeout>
}

export const useToastStore = defineStore('toast', () => {
  const toasts = ref<Toast[]>([])
  let idCounter = 0

  function addToast(message: string, type: 'success' | 'error' | 'info' = 'info', duration = 3000) {
    const id = idCounter++
    const toast: Toast = { id, message, type }
    
    toasts.value.push(toast)

    if (duration > 0) {
      toast.timer = setTimeout(() => {
        removeToast(id)
      }, duration)
    }

    return id
  }

  function removeToast(id: number) {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index !== -1) {
      if (toasts.value[index].timer) {
        clearTimeout(toasts.value[index].timer)
      }
      toasts.value.splice(index, 1)
    }
  }

  const success = (msg: string, duration?: number) => addToast(msg, 'success', duration)
  const error = (msg: string, duration?: number) => addToast(msg, 'error', duration)
  const info = (msg: string, duration?: number) => addToast(msg, 'info', duration)

  return { toasts, addToast, removeToast, success, error, info }
})