<template>
  <section class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
    <h2 class="text-lg font-bold text-gray-800 dark:text-white mb-4">Часы</h2>

    <!-- Показывать часы -->
    <div class="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 mb-6">
      <div class="flex items-center gap-3">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-600 dark:text-gray-400">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
        <div>
          <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Отображать часы на главной</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            {{ localShowClock ? 'Часы и дата видны' : 'Часы и дата скрыты' }}
          </p>
        </div>
      </div>
      
      <button
        @click="toggleClock"
        :class="[
          'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
          localShowClock ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
        ]"
      >
        <span
          :class="[
            'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
            localShowClock ? 'translate-x-6' : 'translate-x-1'
          ]"
        />
      </button>
    </div>

    <!-- Живое превью -->
    <template v-if="localShowClock">
      <div 
        class="relative p-6 rounded-xl border border-gray-700 mb-3 overflow-hidden"
        :style="previewBackgroundStyle"
      >
        <p class="text-xs mb-3 relative z-10" :class="previewTextColor">Предпросмотр:</p>
        <div 
          class="mb-2 relative z-10 tracking-wider"
          :style="previewTimeStyle"
        >
          {{ previewTime }}
        </div>
        <div 
          v-if="localShowDate"
          class="capitalize relative z-10"
          :style="previewDateStyle"
        >
          {{ previewDate }}
        </div>
      </div>
    </template>
    <div v-else class="p-6 mb-3 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 text-center">
      <p class="text-sm text-gray-500 dark:text-gray-400">
        ⏱️ Часы не будут отображаться на главной странице
      </p>
    </div>
    
    <div v-if="localShowClock" class="space-y-6">
      <!-- Выбор шрифта -->
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Шрифт</label>
        <select 
          v-model="localClockFontFamily"
          @change="emitFontFamily"
          class="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        >
          <option v-for="font in CLOCK_FONTS" :key="font" :value="font" :style="{ fontFamily: font }">
            {{ font }}
          </option>
        </select>
      </div>

      <!-- Стиль шрифта -->
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Стиль шрифта</label>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button 
            v-for="weight in FONT_WEIGHTS" 
            :key="weight.value"
            @click="setFontWeight(weight.value)"
            :class="[
              'p-3 rounded-xl border-2 transition text-sm',
              localFontWeight === weight.value 
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' 
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300'
            ]"
            :style="{ 
              fontFamily: localClockFontFamily,
              fontWeight: weight.value === 'bold' || weight.value === 'bold-italic' ? 'bold' : 'normal',
              fontStyle: weight.value === 'italic' || weight.value === 'bold-italic' ? 'italic' : 'normal'
            }"
          >
            {{ weight.label }}
          </button>
        </div>
      </div>

      <!-- Выбор цвета -->
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Цвет текста</label>
        <div class="flex items-center gap-4">
          <input 
            v-model="localClockColor"
            @input="emitClockColor"
            type="color"
            class="w-14 h-14 rounded-lg border-2 border-gray-300 dark:border-gray-600 cursor-pointer"
          />
          <div class="flex-1">
            <input 
              v-model="localClockColor"
              @input="emitClockColor"
              type="text"
              placeholder="#ffffff"
              class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm"
            />
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">HEX формат (например: #ffffff)</p>
          </div>
        </div>
      </div>

      <!-- Размер шрифта времени -->
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Размер времени: {{ localTimeSize }}px
        </label>
        <input 
          v-model.number="localTimeSize"
          @change="emitTimeSize"
          type="range"
          min="48"
          max="192"
          step="4"
          class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
      </div>

      <!-- Формат времени -->
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Формат времени</label>
        <select 
          v-model="localTimeFormat"
          @change="emitTimeFormat"
          class="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        >
          <option v-for="format in TIME_FORMATS" :key="format.value" :value="format.value">
            {{ format.label }}
          </option>
        </select>
      </div>

      <!-- Показывать секунды -->
      <div class="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div class="flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-600 dark:text-gray-400">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <div>
            <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Показывать секунды</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              {{ localShowSeconds ? 'Секунды отображаются' : 'Секунды скрыты' }}
            </p>
          </div>
        </div>
        
        <button
          @click="toggleSeconds"
          :class="[
            'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
            localShowSeconds ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
          ]"
        >
          <span
            :class="[
              'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
              localShowSeconds ? 'translate-x-6' : 'translate-x-1'
            ]"
          />
        </button>
      </div>

      <!-- Показывать дату -->
      <div class="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div class="flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-600 dark:text-gray-400">
            <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
            <line x1="16" x2="16" y1="2" y2="6"/>
            <line x1="8" x2="8" y1="2" y2="6"/>
            <line x1="3" x2="21" y1="10" y2="10"/>
          </svg>
          <div>
            <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Показывать дату</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              {{ localShowDate ? 'Дата будет отображаться под временем' : 'Дата скрыта' }}
            </p>
          </div>
        </div>
        
        <button
          @click="toggleDate"
          :class="[
            'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
            localShowDate ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
          ]"
        >
          <span
            :class="[
              'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
              localShowDate ? 'translate-x-6' : 'translate-x-1'
            ]"
          />
        </button>
      </div>

      <!-- Формат даты -->
      <div v-if="localShowDate">
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Формат даты</label>
        <select 
          v-model="localDateFormat"
          @change="emitDateFormat"
          class="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        >
          <option v-for="format in DATE_FORMATS" :key="format.value" :value="format.value">
            {{ format.label }}
          </option>
        </select>
      </div>

      <!-- Размер шрифта даты -->
      <div v-if="localShowDate">
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Размер даты: {{ localDateSize }}px
        </label>
        <input 
          v-model.number="localDateSize"
          @change="emitDateSize"
          type="range"
          min="12"
          max="48"
          step="2"
          class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { CLOCK_FONTS, FONT_WEIGHTS, TIME_FORMATS, DATE_FORMATS } from '../../../stores/settingsStore';

const props = defineProps<{
  showClock: boolean;
  clockFontFamily: string;
  clockColor: string;
  fontWeight: string;
  timeSize: number;
  dateSize: number;
  showDate: boolean;
  showSeconds: boolean;
  timeFormat: '24h' | '12h';
  dateFormat: 'full' | 'long' | 'medium' | 'short' | 'iso';
  theme: 'light' | 'dark' | 'system';
  backgroundImage: string | null;
  overlayOpacity: number;
}>();

const emit = defineEmits<{
  (e: 'update:showClock', value: boolean): void;
  (e: 'update:clockFontFamily', value: string): void;
  (e: 'update:clockColor', value: string): void;
  (e: 'update:fontWeight', value: string): void;
  (e: 'update:timeSize', value: number): void;
  (e: 'update:dateSize', value: number): void;
  (e: 'update:showDate', value: boolean): void;
  (e: 'update:showSeconds', value: boolean): void;
  (e: 'update:timeFormat', value: '24h' | '12h'): void;
  (e: 'update:dateFormat', value: 'full' | 'long' | 'medium' | 'short' | 'iso'): void;
}>();

const localShowClock = ref(props.showClock);
const localClockFontFamily = ref(props.clockFontFamily);
const localClockColor = ref(props.clockColor);
const localFontWeight = ref(props.fontWeight);
const localTimeSize = ref(props.timeSize);
const localDateSize = ref(props.dateSize);
const localShowDate = ref(props.showDate);
const localShowSeconds = ref(props.showSeconds);
const localTimeFormat = ref(props.timeFormat);
const localDateFormat = ref(props.dateFormat);

function toggleClock() {
  localShowClock.value = !localShowClock.value;
  emit('update:showClock', localShowClock.value);
}

function toggleSeconds() {
  localShowSeconds.value = !localShowSeconds.value;
  emit('update:showSeconds', localShowSeconds.value);
}

function toggleDate() {
  localShowDate.value = !localShowDate.value;
  emit('update:showDate', localShowDate.value);
}

function emitFontFamily() {
  emit('update:clockFontFamily', localClockFontFamily.value);
}

function emitClockColor() {
  emit('update:clockColor', localClockColor.value);
}

function setFontWeight(weight: string) {
  localFontWeight.value = weight;
  emit('update:fontWeight', weight);
}

function emitTimeSize() {
  emit('update:timeSize', localTimeSize.value);
}

function emitTimeFormat() {
  emit('update:timeFormat', localTimeFormat.value);
}

function emitDateFormat() {
  emit('update:dateFormat', localDateFormat.value);
}

function emitDateSize() {
  emit('update:dateSize', localDateSize.value);
}

// Живое превью времени
const previewTime = computed(() => {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    second: localShowSeconds.value ? '2-digit' : undefined,
    hour12: localTimeFormat.value === '12h'
  };
  return now.toLocaleTimeString('ru-RU', options);
});

// Живое превью даты
const previewDate = computed(() => {
  const now = new Date();
  
  if (localDateFormat.value === 'iso') {
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const dateStyleMap: Record<string, Intl.DateTimeFormatOptions['dateStyle']> = {
    full: 'full',
    long: 'long',
    medium: 'medium',
    short: 'short'
  };

  const options: Intl.DateTimeFormatOptions = {
    dateStyle: dateStyleMap[localDateFormat.value] || 'full'
  };

  return now.toLocaleDateString('ru-RU', options);
});

// Стиль фона превью
const previewBackgroundStyle = computed(() => {
  const isDark = props.theme === 'dark' || 
    (props.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  if (props.backgroundImage) {
    const overlayColor = `rgba(0, 0, 0, ${props.overlayOpacity / 100})`;
    return {
      backgroundImage: `linear-gradient(${overlayColor}, ${overlayColor}), url(${props.backgroundImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      position: 'relative' as const
    };
  } else {
    return isDark 
      ? { background: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)' }
      : { background: 'linear-gradient(135deg, #dbeafe 0%, #fce7f3 100%)' };
  }
});

// Цвет текста для метки "Предпросмотр"
const previewTextColor = computed(() => {
  const isDark = props.theme === 'dark' || 
    (props.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  return props.backgroundImage 
    ? 'text-white/70' 
    : (isDark ? 'text-gray-400' : 'text-gray-500');
});

const previewTimeStyle = computed(() => ({
  fontFamily: localClockFontFamily.value,
  color: localClockColor.value,
  fontSize: localTimeSize.value + 'px',
  fontWeight: localFontWeight.value === 'bold' || localFontWeight.value === 'bold-italic' ? 'bold' : 'normal',
  fontStyle: localFontWeight.value === 'italic' || localFontWeight.value === 'bold-italic' ? 'italic' : 'normal',
  lineHeight: '1.1'
}));

const previewDateStyle = computed(() => ({
  fontFamily: localClockFontFamily.value,
  color: localClockColor.value,
  fontSize: localDateSize.value + 'px',
  fontWeight: localFontWeight.value === 'bold' || localFontWeight.value === 'bold-italic' ? 'bold' : 'normal',
  fontStyle: localFontWeight.value === 'italic' || localFontWeight.value === 'bold-italic' ? 'italic' : 'normal',
  opacity: 0.8
}));

// Обновляем превью каждую секунду
let previewInterval: ReturnType<typeof setInterval>;
watch(localShowClock, (newValue) => {
  if (newValue) {
    previewInterval = setInterval(() => {
      // триггерим обновление
    }, 1000);
  } else {
    clearInterval(previewInterval);
  }
}, { immediate: true });
</script>