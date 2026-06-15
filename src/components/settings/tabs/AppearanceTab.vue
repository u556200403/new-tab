<template>
  <div class="space-y-8 animate-fade-in">
    <BackgroundThemeSection
      v-model:background-image="backgroundImage"
      v-model:theme="theme"
      v-model:overlay-opacity="overlayOpacity"
    />
    
    <ClockSettingsSection
      v-model:show-clock="showClock"
      v-model:clock-font-family="clockFontFamily"
      v-model:clock-color="clockColor"
      v-model:font-weight="fontWeight"
      v-model:time-size="timeSize"
      v-model:date-size="dateSize"
      v-model:show-date="showDate"
      v-model:show-seconds="showSeconds"
      v-model:time-format="timeFormat"
      v-model:date-format="dateFormat"
      :theme="theme"
      :background-image="backgroundImage"
      :overlay-opacity="overlayOpacity"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import BackgroundThemeSection from '../sections/BackgroundThemeSection.vue';
import ClockSettingsSection from '../sections/ClockSettingsSection.vue';

const props = defineProps<{
  backgroundImage: string | null;
  theme: 'light' | 'dark' | 'system';
  overlayOpacity: number;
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
}>();

const emit = defineEmits<{
  (e: 'update:backgroundImage', value: string | null): void;
  (e: 'update:theme', value: 'light' | 'dark' | 'system'): void;
  (e: 'update:overlayOpacity', value: number): void;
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

const backgroundImage = ref(props.backgroundImage);
const theme = ref(props.theme);
const overlayOpacity = ref(props.overlayOpacity);
const showClock = ref(props.showClock);
const clockFontFamily = ref(props.clockFontFamily);
const clockColor = ref(props.clockColor);
const fontWeight = ref(props.fontWeight);
const timeSize = ref(props.timeSize);
const dateSize = ref(props.dateSize);
const showDate = ref(props.showDate);
const showSeconds = ref(props.showSeconds);
const timeFormat = ref(props.timeFormat);
const dateFormat = ref(props.dateFormat);

// Синхронизация с пропсами
watch(() => props.backgroundImage, val => backgroundImage.value = val);
watch(() => props.theme, val => theme.value = val);
watch(() => props.overlayOpacity, val => overlayOpacity.value = val);
watch(() => props.showClock, val => showClock.value = val);
watch(() => props.clockFontFamily, val => clockFontFamily.value = val);
watch(() => props.clockColor, val => clockColor.value = val);
watch(() => props.fontWeight, val => fontWeight.value = val);
watch(() => props.timeSize, val => timeSize.value = val);
watch(() => props.dateSize, val => dateSize.value = val);
watch(() => props.showDate, val => showDate.value = val);
watch(() => props.showSeconds, val => showSeconds.value = val);
watch(() => props.timeFormat, val => timeFormat.value = val);
watch(() => props.dateFormat, val => dateFormat.value = val);

// Эмит изменений
watch(backgroundImage, val => emit('update:backgroundImage', val));
watch(theme, val => emit('update:theme', val));
watch(overlayOpacity, val => emit('update:overlayOpacity', val));
watch(showClock, val => emit('update:showClock', val));
watch(clockFontFamily, val => emit('update:clockFontFamily', val));
watch(clockColor, val => emit('update:clockColor', val));
watch(fontWeight, val => emit('update:fontWeight', val));
watch(timeSize, val => emit('update:timeSize', val));
watch(dateSize, val => emit('update:dateSize', val));
watch(showDate, val => emit('update:showDate', val));
watch(showSeconds, val => emit('update:showSeconds', val));
watch(timeFormat, val => emit('update:timeFormat', val));
watch(dateFormat, val => emit('update:dateFormat', val));
</script>