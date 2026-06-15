<template>
  <section class="bg-red-50/50 dark:bg-red-900/10 rounded-2xl p-6 border border-red-200 dark:border-red-900/30">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-start gap-3">
        <div class="shrink-0 w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-red-600 dark:text-red-400">
            <path d="M3 6h18"/>
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
            <line x1="10" x2="10" y1="11" y2="17"/>
            <line x1="14" x2="14" y1="11" y2="17"/>
          </svg>
        </div>
        <div>
          <h3 class="text-base font-semibold text-red-900 dark:text-red-300">Сбросить все настройки</h3>
          <p class="text-sm text-red-700/80 dark:text-red-400/80 mt-1">
            Вернёт все параметры к значениям по умолчанию. Закладки не будут удалены.
          </p>
        </div>
      </div>
      <button
        @click="confirmReset"
        class="shrink-0 px-5 py-2.5 bg-red-500 hover:bg-red-600 active:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
          <path d="M3 3v5h5"/>
        </svg>
        Сбросить
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  (e: 'reset'): void;
}>();

function confirmReset() {
  const confirmed = window.confirm(
    'Вы уверены, что хотите сбросить все настройки до значений по умолчанию? Это действие нельзя отменить.'
  );
  if (confirmed) {
    emit('reset');
  }
}
</script>