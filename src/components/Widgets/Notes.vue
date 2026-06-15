<script setup lang="ts">
import { computed } from 'vue';
import { useWidgetStore } from '../../stores/widgetStore'; 

const props = defineProps<{ config: any }>();
const store = useWidgetStore();

const content = computed({
  get: () => props.config.settings.content || '',
  set: (val) => store.updateSettings(props.config.id, { content: val })
});
</script>

<template>
  <div class="flex flex-col p-6 bg-white rounded-2xl border border-gray-200 h-64">
    <h3 class="text-gray-700 font-semibold mb-3">
      📝 {{ config.title }}
    </h3>
    <textarea 
      v-model="content"
      class="flex-1 w-full bg-transparent border-none resize-none focus:outline-none text-gray-700 placeholder-gray-400"
      placeholder="Напишите что-нибудь..."
    ></textarea>
  </div>
</template>