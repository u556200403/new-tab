<template>
  <section class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
    <h2 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Фон и Тема</h2>
    
    <div class="space-y-6">
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Фоновое изображение</label>
        <input 
          ref="fileInput"
          type="file" 
          accept="image/*"
          @change="handleFileSelect"
          class="block w-full text-sm text-gray-700 dark:text-gray-300"
        />
      </div>

      <button 
        v-if="localBackgroundImage"
        @click="removeBackground"
        class="w-full px-4 py-2 text-sm bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-lg transition"
      >
        Удалить фон
      </button>

      <!-- Ползунок затенения -->
      <div v-if="localBackgroundImage">
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Затенение изображения: {{ localOverlayOpacity }}%
        </label>
        <input 
          v-model.number="localOverlayOpacity"
          @input="emitOverlayOpacity"
          type="range"
          min="0"
          max="100"
          step="5"
          class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Затемняет фоновое изображение для лучшей читаемости текста</p>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Цветовая тема</label>
        <div class="grid grid-cols-3 gap-3">
          <button 
            @click="setTheme('light')"
            :class="[
              'p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition',
              localTheme === 'light' 
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                : 'border-gray-200 dark:border-gray-700'
            ]"
          >
            <span class="text-2xl">☀️</span>
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Светлая</span>
          </button>
          <button 
            @click="setTheme('dark')"
            :class="[
              'p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition',
              localTheme === 'dark' 
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                : 'border-gray-200 dark:border-gray-700'
            ]"
          >
            <span class="text-2xl">🌙</span>
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Тёмная</span>
          </button>
          <button 
            @click="setTheme('system')"
            :class="[
              'p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition',
              localTheme === 'system' 
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                : 'border-gray-200 dark:border-gray-700'
            ]"
          >
            <span class="text-2xl">💻</span>
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Системная</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

type Theme = 'light' | 'dark' | 'system';

const props = defineProps<{
  backgroundImage: string | null;
  theme: Theme;
  overlayOpacity: number;
}>();

const emit = defineEmits<{
  (e: 'update:backgroundImage', value: string | null): void;
  (e: 'update:theme', value: Theme): void;
  (e: 'update:overlayOpacity', value: number): void;
}>();

const fileInput = ref<HTMLInputElement | null>(null);

const localBackgroundImage = ref(props.backgroundImage);
const localTheme = ref<Theme>(props.theme);
const localOverlayOpacity = ref(props.overlayOpacity);

watch(() => props.backgroundImage, val => localBackgroundImage.value = val);
watch(() => props.theme, val => localTheme.value = val);
watch(() => props.overlayOpacity, val => localOverlayOpacity.value = val);

function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const result = e.target?.result as string;
    localBackgroundImage.value = result;
    emit('update:backgroundImage', result);
  };
  reader.readAsDataURL(file);
}

function removeBackground() {
  localBackgroundImage.value = null;
  emit('update:backgroundImage', null);
  if (fileInput.value) fileInput.value.value = '';
}


function setTheme(theme: Theme) {
  localTheme.value = theme;
  emit('update:theme', theme);
}

function emitOverlayOpacity() {
  emit('update:overlayOpacity', localOverlayOpacity.value);
}
</script>