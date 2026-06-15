<template>
  <section class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
    <h2 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Поведение ссылок</h2>
    
    <div class="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition bg-white dark:bg-gray-900">
      <div class="flex items-center gap-3">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-600 dark:text-gray-400">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
          <polyline points="15 3 21 3 21 9"></polyline>
          <line x1="10" y1="14" x2="21" y2="3"></line>
        </svg>
        <div>
          <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Открывать в новой вкладке</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            {{ localOpenInNewTab ? 'Закладки будут открываться в новой вкладке' : 'Закладки будут открываться в текущей вкладке' }}
          </p>
        </div>
      </div>
      
      <button
        @click="toggleOpenInNewTab"
        :class="[
          'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
          localOpenInNewTab ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
        ]"
      >
        <span
          :class="[
            'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
            localOpenInNewTab ? 'translate-x-6' : 'translate-x-1'
          ]"
        />
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{
  openInNewTab: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:openInNewTab', value: boolean): void;
}>();

const localOpenInNewTab = ref(props.openInNewTab);

watch(() => props.openInNewTab, (newValue) => {
  localOpenInNewTab.value = newValue;
});

function toggleOpenInNewTab() {
  localOpenInNewTab.value = !localOpenInNewTab.value;
  emit('update:openInNewTab', localOpenInNewTab.value);
}
</script>