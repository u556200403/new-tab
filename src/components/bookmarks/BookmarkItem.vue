<script setup lang="ts">
import { ref, watch } from 'vue';
import { useBookmarkStore } from '../../stores/bookmarkStore';
import type { BookmarkItem } from '../../stores/bookmarkStore';
import { getFavicon, CAPSULE_CLASSES } from './utils/bookmarkUtils';

const props = defineProps<{
  item: BookmarkItem;
  index: number;
  viewMode: 'grid' | 'tiles';
  isSettingsMode: boolean;
  isDragging: boolean;
  showDropIndicator: boolean;
}>();

const emit = defineEmits<{
  dragstart: [index: number];
  dragover: [event: DragEvent, index: number];
  dragleave: [];
  drop: [index: number];
  dragend: [];
  delete: [id: string];
  rename: [item: BookmarkItem, newName: string];
}>();

const store = useBookmarkStore();

const localRenameValue = ref(props.item.title);
const isRenaming = ref(false);

watch(() => props.item.title, (newTitle) => {
  if (!isRenaming.value) localRenameValue.value = newTitle;
});

const startRename = () => {
  if (!props.isSettingsMode) return;
  if (isRenaming.value) {
    saveRename();
  }
  isRenaming.value = true;
  localRenameValue.value = props.item.title;
};

const saveRename = () => {
  const trimmed = localRenameValue.value.trim();
  if (!trimmed) {
    cancelRename();
    return;
  }
  emit('rename', props.item, trimmed);
  isRenaming.value = false;
};

const cancelRename = () => {
  isRenaming.value = false;
  localRenameValue.value = props.item.title;
};

const handleDragStart = () => {
  if (props.isSettingsMode) emit('dragstart', props.index);
};

const handleDragOver = (event: DragEvent) => {
  if (props.isSettingsMode) {
    event.preventDefault();
    emit('dragover', event, props.index);
  }
};

const handleDrop = () => {
  if (props.isSettingsMode) emit('drop', props.index);
};

const favicon = getFavicon(props.item.url);
const target = store.openInNewTab ? '_blank' : '_self';
</script>

<template>
  <div
    :draggable="isSettingsMode"
    @dragstart="handleDragStart"
    @dragover="handleDragOver"
    @dragleave="emit('dragleave')"
    @drop="handleDrop"
    @dragend="emit('dragend')"
    :class="[
      'group relative transition-all duration-200',
      isSettingsMode ? 'cursor-move' : 'cursor-default',
      isDragging ? 'opacity-40 scale-90' : '',
    ]"
  >
    <!-- Режим Grid -->
    <template v-if="viewMode === 'grid'">
      <div class="flex flex-col items-center justify-center gap-2 w-full p-2 h-full">
        <!-- ✅ Обёртка с relative для позиционирования крестика -->
        <div class="relative">
          <a :href="item.url" :target="target" rel="noopener noreferrer" class="block" @click.stop>
            <div :class="['w-12 h-12 rounded-2xl shadow-md flex items-center justify-center p-2 transition-transform', CAPSULE_CLASSES, !isSettingsMode ? 'group-hover:scale-105' : '']">
              <img :src="favicon" :alt="item.title" class="w-full h-full object-contain rounded-xl" />
            </div>
          </a>
          <!-- ✅ Крестик внутри relative обёртки -->
          <button
            v-if="isSettingsMode"
            @click.stop="emit('delete', item.id)"
            class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110 z-10"
            title="Удалить"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div v-if="isRenaming" class="w-full h-4">
          <input
            v-model="localRenameValue"
            @keyup.enter="saveRename"
            @keyup.escape="cancelRename"
            @blur="saveRename"
            class="w-full h-full text-xs text-center bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-blue-500 rounded px-1 focus:outline-none"
            autofocus
          />
        </div>
        <span
          v-else
          @click.stop="isSettingsMode && startRename()"
          :class="['text-xs text-gray-700 dark:text-gray-300 font-medium text-center truncate max-w-[80px] drop-shadow-sm', isSettingsMode ? 'cursor-pointer hover:text-blue-500' : '']"
        >{{ item.title }}</span>
      </div>
    </template>

    <!-- Режим Tiles -->
    <template v-else>
      <div class="relative w-full h-full">
        <a
          :href="item.url"
          :target="target"
          rel="noopener noreferrer"
          :class="['w-full h-full rounded-2xl p-4 shadow-md hover:shadow-lg transition-all duration-200 flex flex-col items-center justify-center gap-3 no-underline', CAPSULE_CLASSES, !isSettingsMode ? 'hover:scale-105' : '']"
          @click.stop
        >
          <img :src="favicon" :alt="item.title" class="w-12 h-12 object-contain rounded-xl" />
          <div v-if="isRenaming" class="w-full h-5">
            <input
              v-model="localRenameValue"
              @keyup.enter="saveRename"
              @keyup.escape="cancelRename"
              @blur="saveRename"
              @click.stop
              class="w-full h-full text-sm text-center bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-blue-500 rounded px-2 focus:outline-none"
              autofocus
            />
          </div>
          <span
            v-else
            @click.stop="isSettingsMode && startRename()"
            @dblclick.stop
            :class="['text-sm font-medium text-gray-800 dark:text-gray-200 text-center', isSettingsMode ? 'cursor-pointer hover:text-blue-500' : '']"
          >{{ item.title }}</span>
        </a>
        <!-- ✅ Крестик внутри relative обёртки -->
        <button
          v-if="isSettingsMode"
          @click.prevent.stop="emit('delete', item.id)"
          class="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110 z-10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
    </template>

    <!-- Индикатор вставки справа -->
    <div
      v-if="showDropIndicator"
      :class="[
        viewMode === 'grid' ? 'absolute -right-1 top-0 bottom-0 w-1' : 'absolute -right-2 top-0 bottom-0 w-1',
        'bg-blue-500 rounded-lg z-10 transition-all duration-200'
      ]"
    ></div>
  </div>
</template>