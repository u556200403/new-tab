<script setup lang="ts">
import { ref, watch } from 'vue';
import type { BookmarkItem } from '../../../stores/bookmarkStore';
import { getFavicon } from '../utils/bookmarkUtils';

const props = defineProps<{
  show: boolean;
  editingBookmark: BookmarkItem | null;
}>();

const emit = defineEmits<{
  close: [];
  save: [data: { title: string; url: string; icon: string }];
}>();

const form = ref({ title: '', url: '', icon: '' });

watch(() => props.show, (newVal) => {
  if (newVal) {
    if (props.editingBookmark) {
      form.value = {
        title: props.editingBookmark.title,
        url: props.editingBookmark.url || '',
        icon: '',
      };
    } else {
      form.value = { title: '', url: '', icon: '' };
    }
  }
});

const handleIconUrlChange = () => {
  if (!form.value.icon && form.value.url) {
    form.value.icon = getFavicon(form.value.url);
  }
};

const handleSave = () => {
  if (!form.value.url || !form.value.title) return;
  emit('save', { ...form.value });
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
        <button @click="emit('close')" class="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-600 dark:text-gray-400"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>

        <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-6">
          {{ editingBookmark ? 'Редактировать закладку' : 'Добавить закладку' }}
        </h3>

        <div class="space-y-4">
          <div class="flex justify-center">
            <div class="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center p-2">
              <img v-if="form.icon || form.url" :src="form.icon || getFavicon(form.url)" class="w-full h-full object-contain" />
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">URL</label>
            <input v-model="form.url" @input="handleIconUrlChange" type="url" placeholder="https://example.com" class="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Название</label>
            <input v-model="form.title" type="text" placeholder="Название закладки" class="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Иконка <span class="text-xs text-gray-500 font-normal">(необязательно, автозагрузка)</span>
            </label>
            <input v-model="form.icon" type="url" placeholder="https://example.com/icon.png" class="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div class="flex gap-3 pt-2">
            <button @click="emit('close')" class="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition">
              Отмена
            </button>
            <button
              @click="handleSave"
              :disabled="!form.url || !form.title"
              class="flex-1 px-4 py-2 rounded-lg text-sm font-medium bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white transition"
            >
              {{ editingBookmark ? 'Сохранить' : 'Добавить' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>