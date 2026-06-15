<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Общие настройки поиска -->
    <section class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
      <h2 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Общие настройки</h2>
      
      <div class="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div class="flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-600 dark:text-gray-400">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.3-4.3"/>
          </svg>
          <div>
            <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Отображать строку поиска</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              {{ localShowSearchBar ? 'Строка поиска видна на главной странице' : 'Строка поиска скрыта' }}
            </p>
          </div>
        </div>
        
        <button
          @click="toggleSearchBar"
          :class="[
            'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
            localShowSearchBar ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
          ]"
        >
          <span
            :class="[
              'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
              localShowSearchBar ? 'translate-x-6' : 'translate-x-1'
            ]"
          />
        </button>
      </div>
    </section>

    <SearchEngineList
      v-model:engines="searchEngines"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import SearchEngineList from '../sections/SearchEngineList.vue';

interface SearchEngine {
  id: string;
  name: string;
  enabled: boolean;
}

const props = defineProps<{
  showSearchBar: boolean;
  searchEngines: SearchEngine[];
}>();

const emit = defineEmits<{
  (e: 'update:showSearchBar', value: boolean): void;
  (e: 'update:searchEngines', value: SearchEngine[]): void;
}>();

const localShowSearchBar = ref(props.showSearchBar);
const searchEngines = ref<SearchEngine[]>([...props.searchEngines]);

watch(() => props.showSearchBar, val => localShowSearchBar.value = val);
watch(() => props.searchEngines, val => searchEngines.value = [...val], { deep: true });

watch(localShowSearchBar, val => emit('update:showSearchBar', val));
watch(searchEngines, val => emit('update:searchEngines', val), { deep: true });

function toggleSearchBar() {
  localShowSearchBar.value = !localShowSearchBar.value;
}
</script>