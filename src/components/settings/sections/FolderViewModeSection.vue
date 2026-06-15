<template>
  <section class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
    <h2 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Стиль отображения в папках</h2>
    <div class="grid grid-cols-3 gap-4">
      <button 
        @click="selectMode('list')"
        :class="['p-6 rounded-xl border-2 flex flex-col items-center gap-3 transition', localFolderViewMode === 'list' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700']"
      >
        <div class="flex flex-col gap-1 w-full">
          <div class="h-2 bg-gray-300 dark:bg-gray-600 rounded"></div>
          <div class="h-2 bg-gray-300 dark:bg-gray-600 rounded"></div>
          <div class="h-2 bg-gray-300 dark:bg-gray-600 rounded w-2/3"></div>
        </div>
        <span class="font-medium text-gray-700 dark:text-gray-300">По строкам</span>
        <span class="text-xs text-gray-500 text-center">Список ссылок</span>
      </button>
      <button 
        @click="selectMode('grid')"
        :class="['p-6 rounded-xl border-2 flex flex-col items-center gap-3 transition', localFolderViewMode === 'grid' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700']"
      >
        <div class="grid grid-cols-3 gap-1">
          <div class="w-4 h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
          <div class="w-4 h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
          <div class="w-4 h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
          <div class="w-4 h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
          <div class="w-4 h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
          <div class="w-4 h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
        </div>
        <span class="font-medium text-gray-700 dark:text-gray-300">Chrome</span>
        <span class="text-xs text-gray-500 text-center">Компактные иконки</span>
      </button>
      <button 
        @click="selectMode('tiles')"
        :class="['p-6 rounded-xl border-2 flex flex-col items-center gap-3 transition', localFolderViewMode === 'tiles' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700']"
      >
        <div class="grid grid-cols-2 gap-1">
          <div class="w-6 h-6 bg-gray-300 dark:bg-gray-600 rounded-lg"></div>
          <div class="w-6 h-6 bg-gray-300 dark:bg-gray-600 rounded-lg"></div>
        </div>
        <span class="font-medium text-gray-700 dark:text-gray-300">Yandex</span>
        <span class="text-xs text-gray-500 text-center">Крупные плитки</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

type FolderViewMode = 'list' | 'grid' | 'tiles';

const props = defineProps<{
  folderViewMode: FolderViewMode;
}>();

const emit = defineEmits<{
  (e: 'update:folderViewMode', value: FolderViewMode): void;
}>();

const localFolderViewMode = ref<FolderViewMode>(props.folderViewMode);

watch(() => props.folderViewMode, (newValue) => {
  localFolderViewMode.value = newValue;
});

function selectMode(mode: FolderViewMode) {
  localFolderViewMode.value = mode;
  emit('update:folderViewMode', mode);
}
</script>