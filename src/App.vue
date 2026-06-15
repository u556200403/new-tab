<script setup lang="ts">
import { useSettingsStore } from './stores/settingsStore';
import { useBookmarkStore } from './stores/bookmarkStore'; // ← ДОБАВЬ ЭТУ СТРОКУ

import TopClock from './components/TopClock.vue';
import SearchBar from './components/SearchBar.vue';
import BackgroundSettings from './components/BackgroundSettings.vue';
import BookmarksGrid from './components/BookmarksGrid.vue'; 
import ToastContainer from './components/ToastContainer.vue';

const settingsStore = useSettingsStore();
const bookmarkStore = useBookmarkStore(); 
</script>

<template>
  <div 
    class="fixed inset-0 bg-cover bg-center bg-no-repeat z-0"
    :style="settingsStore.backgroundImage ? { backgroundImage: `url(${settingsStore.backgroundImage})` } : {}"
    :class="{
      'bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900': !settingsStore.backgroundImage
    }"
  ></div>

  <!-- затенение-->
  <div 
    v-if="settingsStore.backgroundImage && settingsStore.overlayOpacity > 0"
    class="fixed inset-0 z-[1] pointer-events-none transition-opacity duration-300"
    :style="{ 
      backgroundColor: 'rgba(0, 0, 0, ' + (settingsStore.overlayOpacity / 100) + ')'
    }"
  ></div>

  <main class="relative min-h-screen w-full p-8 z-10">
    
    <!-- Часы -->
    <TopClock />
    
    <!-- Поиск -->
    <SearchBar v-if="settingsStore.showSearchBar" />

    <!-- Закладки -->
    <BookmarksGrid v-if="bookmarkStore.viewMode !== 'hidden'" />
  </main>

  <Teleport to="body">
    <ToastContainer class="fixed top-4 right-4 z-[9999]" />
    <BackgroundSettings class="fixed bottom-4 right-4 z-[9998]" />
  </Teleport>
</template>