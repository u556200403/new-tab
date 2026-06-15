<template>
  <div class="toast-container">
    <TransitionGroup name="toast-slide">
      <div 
        v-for="toast in toasts" 
        :key="toast.id" 
        class="toast" 
        :class="toast.type"
      >
        <div class="toast-icon">
          <!-- TODO SVG -->
          <span v-if="toast.type === 'success'">✅</span>
          <span v-if="toast.type === 'error'">❌</span>
          <span v-if="toast.type === 'info'">ℹ️</span>
        </div>
        <div class="toast-message">{{ toast.message }}</div>
        <button class="toast-close" @click="removeToast(toast.id)">×</button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useToastStore } from '../stores/toastStore'

const toastStore = useToastStore()
const toasts = computed(() => toastStore.toasts)
const removeToast = toastStore.removeToast
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none; 
  z-index: 10001
}

.toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  background: white;
  min-width: 280px;
  max-width: 400px;
  border-left: 4px solid transparent;
  animation: slideIn 0.3s ease-out;
}

.toast.success { border-left-color: #10b981; background: #ecfdf5; color: #065f46; }
.toast.error { border-left-color: #ef4444; background: #fef2f2; color: #991b1b; }
.toast.info { border-left-color: #3b82f6; background: #eff6ff; color: #1e40af; }

.toast-message {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
}

.toast-close {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  opacity: 0.6;
  padding: 0 4px;
}
.toast-close:hover { opacity: 1; }


.toast-slide-enter-active,
.toast-slide-leave-active {
  transition: all 0.3s ease;
}
.toast-slide-enter-from {
  opacity: 0;
  transform: translateX(50px);
}
.toast-slide-leave-to {
  opacity: 0;
  transform: translateX(50px);
}
</style>