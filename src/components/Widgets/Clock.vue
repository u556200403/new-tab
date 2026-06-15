<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const time = ref('');

const updateTime = () => {
  time.value = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
};

onMounted(() => {
  updateTime();
  const interval = setInterval(updateTime, 1000);
  onUnmounted(() => clearInterval(interval));
});
</script>

<template>
  <div class="flex flex-col items-center justify-center p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 dark:border-gray-700/50 h-48">
    <h3 class="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">Время</h3>
    <div class="text-5xl font-bold text-gray-800 dark:text-white font-mono">{{ time }}</div>
  </div>
</template>