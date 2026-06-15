<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div 
        v-if="isOpen"
        class="fixed inset-0 z-[9999] bg-white dark:bg-gray-900 flex flex-col"
      >
        <header class="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between shrink-0">
          <div class="flex items-center gap-3">
            <button 
              @click="closeWithoutSaving" 
              class="text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              <span class="text-sm font-medium">Назад</span>
            </button>
          </div>
          
          <nav class="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
            <button 
              @click="activeTab = 'appearance'"
              :class="['px-4 py-1.5 rounded-md text-sm font-medium transition', activeTab === 'appearance' ? 'bg-white dark:bg-gray-700 shadow text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700']"
            >
              Внешний вид
            </button>
            <button 
              @click="activeTab = 'search'"
              :class="['px-4 py-1.5 rounded-md text-sm font-medium transition', activeTab === 'search' ? 'bg-white dark:bg-gray-700 shadow text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700']"
            >
              Поиск
            </button>
            <button 
              @click="activeTab = 'bookmarks'"
              :class="['px-4 py-1.5 rounded-md text-sm font-medium transition', activeTab === 'bookmarks' ? 'bg-white dark:bg-gray-700 shadow text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700']"
            >
              Закладки
            </button>
          </nav>
          
          <button 
            @click="saveSettings"
            class="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            Сохранить
          </button>
        </header>

        <main class="flex-1 overflow-y-auto p-8">
          <div class="max-w-3xl mx-auto space-y-8">
            
            <AppearanceTab
              v-if="activeTab === 'appearance'"
              v-model:background-image="localBackgroundImage"
              v-model:theme="localTheme"
              v-model:overlay-opacity="localOverlayOpacity"
              v-model:show-clock="localShowClock"
              v-model:clock-font-family="localClockFontFamily"
              v-model:clock-color="localClockColor"
              v-model:font-weight="localFontWeight"
              v-model:time-size="localTimeSize"
              v-model:date-size="localDateSize"
              v-model:show-date="localShowDate"
              v-model:show-seconds="localShowSeconds"
              v-model:time-format="localTimeFormat"
              v-model:date-format="localDateFormat"
            />
            
            <SearchTab
              v-if="activeTab === 'search'"
              v-model:show-search-bar="localShowSearchBar"
              v-model:search-engines="localSearchEngines"
            />
            
            <BookmarksTab
              v-if="activeTab === 'bookmarks'"
              v-model:view-mode="localViewMode"
              v-model:folder-view-mode="localFolderViewMode"
              v-model:open-in-new-tab="localOpenInNewTab"
            />

          </div>

          <div class="max-w-3xl mx-auto pt-8 mt-8 border-t border-gray-200 dark:border-gray-800">
            <ResetSettingsSection
              @reset="handleReset"
            />
          </div>
        </main>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useSettingsStore } from '../../../stores/settingsStore';
import { useBookmarkStore } from '../../../stores/bookmarkStore';
import { useToast } from '../../../composables/useToast';
import AppearanceTab from './AppearanceTab.vue';
import SearchTab from './SearchTab.vue';
import BookmarksTab from './BookmarksTab.vue';
import ResetSettingsSection from '../sections/ResetSettingsSection.vue';

interface SearchEngine {
  id: string;
  name: string;
  enabled: boolean;
}

type ViewMode = 'grid' | 'tiles' | 'hidden';
type FolderViewMode = 'list' | 'grid' | 'tiles';
type TimeFormat = '24h' | '12h';
type DateFormat = 'full' | 'long' | 'medium' | 'short' | 'iso';
type Theme = 'light' | 'dark' | 'system';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

const settingsStore = useSettingsStore();
const bookmarkStore = useBookmarkStore();
const toast = useToast();

const isOpen = ref(false);
const activeTab = ref('appearance');

// ✅ Упрощённый watch - только синхронизируем с родителем
watch(() => props.modelValue, (newValue) => {
  isOpen.value = newValue;
  if (newValue) {
    loadSettings();
  }
});

// Локальное состояние
const localBackgroundImage = ref<string | null>(null);
const localTheme = ref<Theme>('system');
const localSearchEngines = ref<SearchEngine[]>([]);
const localOverlayOpacity = ref<number>(0);

const localShowSearchBar = ref<boolean>(true);
const localShowClock = ref<boolean>(true);
const localClockFontFamily = ref<string>('Roboto');
const localClockColor = ref<string>('#ffffff');
const localFontWeight = ref<string>('normal');
const localTimeSize = ref<number>(96);
const localDateSize = ref<number>(20);
const localShowDate = ref<boolean>(true);
const localShowSeconds = ref<boolean>(true);
const localTimeFormat = ref<TimeFormat>('24h');
const localDateFormat = ref<DateFormat>('full');

const localViewMode = ref<ViewMode>('grid');
const localFolderViewMode = ref<FolderViewMode>('list');
const localOpenInNewTab = ref<boolean>(true);

// ✅ Загрузка настроек из store (без установки isOpen)
function loadSettings() {
  localBackgroundImage.value = settingsStore.backgroundImage;
  localTheme.value = settingsStore.theme;
  localSearchEngines.value = JSON.parse(JSON.stringify(settingsStore.searchEngines));
  localOverlayOpacity.value = settingsStore.overlayOpacity;

  localShowSearchBar.value = settingsStore.showSearchBar;
  localShowClock.value = settingsStore.showClock;
  localClockFontFamily.value = settingsStore.clockFontFamily;
  localClockColor.value = settingsStore.clockColor;
  localFontWeight.value = settingsStore.fontWeight;
  localTimeSize.value = settingsStore.timeSize;
  localDateSize.value = settingsStore.dateSize;
  localShowDate.value = settingsStore.showDate;
  localShowSeconds.value = settingsStore.showSeconds;
  localTimeFormat.value = settingsStore.timeFormat;
  localDateFormat.value = settingsStore.dateFormat;
  
  localViewMode.value = bookmarkStore.viewMode;
  localFolderViewMode.value = bookmarkStore.folderViewMode;
  localOpenInNewTab.value = bookmarkStore.openInNewTab;
}

function closeWithoutSaving() {
  isOpen.value = false;
  activeTab.value = 'appearance';
  emit('update:modelValue', false);
}

async function saveSettings() {
  try {
    await settingsStore.applyClockSettings({
      showClock: localShowClock.value, 
      fontFamily: localClockFontFamily.value,
      color: localClockColor.value,
      showDate: localShowDate.value,
      showSeconds: localShowSeconds.value,
      timeFormat: localTimeFormat.value,
      dateFormat: localDateFormat.value,
      fontWeight: localFontWeight.value,
      timeSize: localTimeSize.value,
      dateSize: localDateSize.value
    });
    
    await settingsStore.setShowSearchBar(localShowSearchBar.value);
    await settingsStore.setBackgroundImage(localBackgroundImage.value);
    await settingsStore.setOverlayOpacity(localOverlayOpacity.value);
    await settingsStore.setTheme(localTheme.value);
    
    const cleanEngines = JSON.parse(JSON.stringify(localSearchEngines.value));
    await settingsStore.updateSearchEnginesOrder(cleanEngines);
    
    bookmarkStore.setViewMode(localViewMode.value as 'grid' | 'tiles');
    bookmarkStore.setFolderViewMode(localFolderViewMode.value);
    bookmarkStore.setOpenInNewTab(localOpenInNewTab.value);
    
    toast.success('Настройки сохранены');
    closeWithoutSaving();
  } catch (error) {
    console.error('Ошибка сохранения:', error);
    toast.error('Не удалось сохранить настройки');
  }
}

async function handleReset() {
  try {
    await Promise.all([
      settingsStore.resetAllSettings(),
      bookmarkStore.resetAllSettings(),
    ]);

    loadSettings();
    toast.success('Настройки сброшены');
  } catch (error) {
    console.error('Ошибка сброса:', error);
    toast.error('Не удалось сбросить настройки');
  }
}
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>