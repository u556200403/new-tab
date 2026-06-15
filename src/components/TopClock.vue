<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useSettingsStore } from '../stores/settingsStore';

const settingsStore = useSettingsStore();

const currentTime = ref(new Date());
let interval: ReturnType<typeof setInterval>;

const formattedTime = computed(() => {
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    second: settingsStore.showSeconds ? '2-digit' : undefined,
    hour12: settingsStore.timeFormat === '12h'
  };
  return currentTime.value.toLocaleTimeString('ru-RU', options);
});

const formattedDate = computed(() => {
  if (settingsStore.dateFormat === 'iso') {
    const year = currentTime.value.getFullYear();
    const month = String(currentTime.value.getMonth() + 1).padStart(2, '0');
    const day = String(currentTime.value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const dateStyleMap: Record<string, Intl.DateTimeFormatOptions['dateStyle']> = {
    full: 'full',
    long: 'long',
    medium: 'medium',
    short: 'short'
  };

  const options: Intl.DateTimeFormatOptions = {
    dateStyle: dateStyleMap[settingsStore.dateFormat] || 'full'
  };

  return currentTime.value.toLocaleDateString('ru-RU', options);
});

const clockStyle = computed(() => ({
  fontFamily: settingsStore.clockFontFamily || 'Roboto',
  color: settingsStore.clockColor || '#ffffff',
  fontSize: settingsStore.timeSize + 'px',
  fontWeight: settingsStore.fontWeight === 'bold' || settingsStore.fontWeight === 'bold-italic' ? 'bold' : 'normal',
  fontStyle: settingsStore.fontWeight === 'italic' || settingsStore.fontWeight === 'bold-italic' ? 'italic' : 'normal'
}));

const dateStyle = computed(() => ({
  fontFamily: settingsStore.clockFontFamily || 'Roboto',
  color: settingsStore.clockColor || '#ffffff',
  fontSize: settingsStore.dateSize + 'px',
  fontWeight: settingsStore.fontWeight === 'bold' || settingsStore.fontWeight === 'bold-italic' ? 'bold' : 'normal',
  fontStyle: settingsStore.fontWeight === 'italic' || settingsStore.fontWeight === 'bold-italic' ? 'italic' : 'normal',
  opacity: 0.8
}));

onMounted(() => {
  interval = setInterval(() => {
    currentTime.value = new Date();
  }, 1000);
});

onUnmounted(() => {
  clearInterval(interval);
});
</script>

<template>
  <div v-if="settingsStore.showClock" class="text-center mb-8">
    <div 
      class="mb-2 tracking-wider"
      :style="clockStyle"
    >
      {{ formattedTime }}
    </div>
    <div 
      v-if="settingsStore.showDate"
      class="capitalize"
      :style="dateStyle"
    >
      {{ formattedDate }}
    </div>
  </div>
</template>