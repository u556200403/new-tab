<template>
  <section class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
    <h2 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Стиль отображения на главной</h2>
    <div class="grid grid-cols-3 gap-4">
      <button 
        @click="selectMode('grid')"
        :class="['p-6 rounded-xl border-2 flex flex-col items-center gap-3 transition', localViewMode === 'grid' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700']"
      >
        <div class="flex gap-1">
          <div class="w-6 h-6 bg-gray-300 dark:bg-gray-600 rounded-lg"></div>
          <div class="w-6 h-6 bg-gray-300 dark:bg-gray-600 rounded-lg"></div>
          <div class="w-6 h-6 bg-gray-300 dark:bg-gray-600 rounded-lg"></div>
        </div>
        <span class="font-medium text-gray-700 dark:text-gray-300">Значки</span>
        <span class="text-xs text-gray-500 text-center">Компактные иконки<br/>в капсулах</span>
      </button>
      <button 
        @click="selectMode('tiles')"
        :class="['p-6 rounded-xl border-2 flex flex-col items-center gap-3 transition', localViewMode === 'tiles' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700']"
      >
        <div class="flex gap-2">
          <div class="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-xl"></div>
          <div class="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-xl"></div>
        </div>
        <span class="font-medium text-gray-700 dark:text-gray-300">Yandex</span>
        <span class="text-xs text-gray-500 text-center">Крупные плитки<br/>с папками</span>
      </button>
      <button 
        @click="selectMode('hidden')"
        :class="['p-6 rounded-xl border-2 flex flex-col items-center gap-3 transition', localViewMode === 'hidden' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700']"
      >
        <div class="flex items-center justify-center w-12 h-12">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400 dark:text-gray-500">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
            <line x1="1" x2="23" y1="1" y2="23"/>
          </svg>
        </div>
        <span class="font-medium text-gray-700 dark:text-gray-300">Скрыть</span>
        <span class="text-xs text-gray-500 text-center">Не показывать<br/>закладки</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

type ViewMode = 'grid' | 'tiles' | 'hidden';

const props = defineProps<{
  viewMode: ViewMode;
}>();

const emit = defineEmits<{
  (e: 'update:viewMode', value: ViewMode): void;
}>();

const localViewMode = ref<ViewMode>(props.viewMode);

watch(() => props.viewMode, (newValue) => {
  localViewMode.value = newValue;
});

function selectMode(mode: ViewMode) {
  localViewMode.value = mode;
  emit('update:viewMode', mode);
}
</script>