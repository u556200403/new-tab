<script setup lang="ts">
import { ref, watch } from 'vue';
import { FOLDER_COLORS } from '../../../stores/bookmarkStore';
import { isValidHex, normalizeHex } from '../utils/bookmarkUtils';

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  close: [];
  create: [data: { title: string; color: string }];
}>();

const folderName = ref('');
const selectedColor = ref('bg-blue-500');
const customColorHex = ref('');

watch(() => props.show, (newVal) => {
  if (newVal) {
    folderName.value = '';
    selectedColor.value = 'bg-blue-500';
    customColorHex.value = '';
  }
});

const handleColorSelect = (color: string) => {
  selectedColor.value = color;
  customColorHex.value = '';
};

const handleCustomColorApply = () => {
  if (!customColorHex.value) return;
  const normalized = normalizeHex(customColorHex.value);
  if (isValidHex(normalized)) {
    selectedColor.value = normalized;
  }
};

const handleCreate = () => {
  if (!folderName.value.trim()) return;
  emit('create', {
    title: folderName.value.trim(),
    color: selectedColor.value,
  });
  emit('close');
};

const getColorClass = (color: string): string => {
  return color.startsWith('#') ? '' : color;
};

const getColorStyle = (color: string): string => {
  return color.startsWith('#') ? `background-color: ${color};` : '';
};
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
      @click="emit('close')"
    >
      <div
        class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 w-96 max-w-[90vw] relative"
        @click.stop
      >
        <button
          @click="emit('close')"
          class="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="text-gray-600 dark:text-gray-400"
          >
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-6">
          Создать папку
        </h3>

        <div class="space-y-5">
          <!-- Название -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Название папки
            </label>
            <input
              v-model="folderName"
              type="text"
              placeholder="Например: Работа"
              class="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              @keyup.enter="handleCreate"
              autofocus
            />
          </div>

          <!-- Выбор цвета -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Цвет папки
            </label>

            <!-- Пресеты цвета -->
            <div class="flex flex-wrap gap-2 mb-3">
              <button
                v-for="color in FOLDER_COLORS"
                :key="color"
                @click="handleColorSelect(color)"
                :class="[
                  'w-10 h-10 rounded-full transition-all',
                  getColorClass(color),
                  selectedColor === color
                    ? 'scale-125 ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-gray-800'
                    : 'hover:scale-110'
                ]"
                :style="getColorStyle(color)"
                :title="color.replace('bg-', '').replace('-500', '')"
              >
                <svg
                  v-if="selectedColor === color"
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="mx-auto"
                >
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </button>

              <!-- Радужный круг для кастомного цвета -->
              <div
                class="relative w-10 h-10 overflow-hidden rounded-full border-2 border-gray-300 dark:border-gray-600 cursor-pointer hover:scale-110 transition-transform"
                style="background: conic-gradient(red, yellow, lime, aqua, blue, magenta, red);"
                title="Выбрать свой цвет"
              >
                <input
                  type="color"
                  :value="selectedColor.startsWith('#') ? selectedColor : '#3b82f6'"
                  @input="handleColorSelect(($event.target as HTMLInputElement).value)"
                  class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  title="Выбрать свой цвет"
                />
                <!-- Иконка пипетки в центре -->
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="absolute inset-0 m-auto pointer-events-none drop-shadow-md"
                >
                  <path d="m 12,2 -2,4 4,2 2,-4 z"/>
                  <path d="M 14.5,9.5 9,15 7,17 9,19 11,17 16.5,11.5 Z"/>
                </svg>
              </div>
            </div>

            <!-- HEX input -->
            <div class="flex items-center gap-2">
              <input
                v-model="customColorHex"
                @change="handleCustomColorApply"
                type="text"
                placeholder="#FF5722"
                class="flex-1 px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
              />
              <button
                @click="handleCustomColorApply"
                class="px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition"
              >
                Применить
              </button>
            </div>
            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Введите HEX код или выберите цвет выше
            </p>
          </div>

          <!-- Превью -->
          <div class="flex items-center justify-center py-3">
            <div
              :class="[
                'w-16 h-16 rounded-2xl shadow-lg flex items-center justify-center transition-all',
                getColorClass(selectedColor)
              ]"
              :style="getColorStyle(selectedColor)"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>
              </svg>
            </div>
          </div>

          <!-- Кнопки -->
          <div class="flex gap-3 pt-2">
            <button
              @click="emit('close')"
              class="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
            >
              Отмена
            </button>
            <button
              @click="handleCreate"
              :disabled="!folderName.trim()"
              class="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white transition"
            >
              Создать
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>