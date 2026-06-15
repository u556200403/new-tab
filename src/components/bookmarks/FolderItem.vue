<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useBookmarkStore } from '../../stores/bookmarkStore';
import type { BookmarkItem } from '../../stores/bookmarkStore';

const props = defineProps<{
  folder: BookmarkItem;
  index: number;
  viewMode: 'grid' | 'tiles';
  isSettingsMode: boolean;
  isDragging: boolean;
  isHovered: boolean;
  showDropIndicator: boolean;
}>();

const emit = defineEmits<{
  click: [folder: BookmarkItem];
  dragstart: [index: number];
  dragover: [event: DragEvent, index: number];
  dragleave: [];
  drop: [index: number];
  dragend: [];
  delete: [id: string];
  rename: [folder: BookmarkItem, newName: string];
}>();

const store = useBookmarkStore();

const localRenameValue = ref(props.folder.title);
const isRenaming = ref(false);

const actualFolder = computed(() => {
  const found = store.bookmarks.find(b => b.id === props.folder.id);
  return found || props.folder;
});

const colorClass = computed(() => {
  const color = actualFolder.value.color || 'bg-blue-500';
  return color.startsWith('#') ? '' : color;
});

const colorStyle = computed(() => {
  const color = actualFolder.value.color || '';
  return color.startsWith('#') ? { backgroundColor: color } : {};
});

watch(() => actualFolder.value.title, (newTitle) => {
  if (!isRenaming.value) localRenameValue.value = newTitle;
});

const startRename = () => {
  if (!props.isSettingsMode) return;
  if (isRenaming.value) {
    saveRename();
  }
  isRenaming.value = true;
  localRenameValue.value = actualFolder.value.title;
};

const saveRename = () => {
  const trimmed = localRenameValue.value.trim();
  if (!trimmed) {
    cancelRename();
    return;
  }
  emit('rename', actualFolder.value, trimmed);
  isRenaming.value = false;
};

const cancelRename = () => {
  isRenaming.value = false;
  localRenameValue.value = actualFolder.value.title;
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
      isHovered ? 'ring-4 ring-blue-400 scale-105' : '',
    ]"
  >
    <!-- Режим Grid -->
    <template v-if="viewMode === 'grid'">
      <div class="flex flex-col items-center justify-center gap-2 w-full p-2 h-full">
        <div class="relative">
          <div @click="!isSettingsMode && emit('click', folder)" class="flex flex-col items-center">
            <div
              :class="['w-12 h-12 rounded-2xl shadow-md flex items-center justify-center transition-all duration-200', colorClass, isHovered ? 'scale-110 ring-4 ring-blue-300' : (!isSettingsMode ? 'group-hover:scale-105' : '')]"
              :style="colorStyle"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
            </div>
          </div>
      
          <button
            v-if="isSettingsMode"
            @click="emit('delete', folder.id)"
            class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110 z-10"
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
        >{{ actualFolder.title }}</span>
      </div>
    </template>

    <!-- Режим Tiles -->
    <template v-else>
      <div class="relative w-full h-full">
        <div
          @click="!isSettingsMode && emit('click', folder)"
          :class="['w-full h-full rounded-2xl p-4 shadow-md hover:shadow-lg transition-all duration-200 flex flex-col items-center justify-center gap-3', colorClass, !isSettingsMode ? 'hover:scale-105' : '']"
          :style="colorStyle"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
          <span v-if="isRenaming" class="w-full h-5">
            <input
              v-model="localRenameValue"
              @keyup.enter="saveRename"
              @keyup.escape="cancelRename"
              @blur="saveRename"
              class="w-full h-full text-sm text-center bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-white rounded px-2 focus:outline-none"
              autofocus
            />
          </span>
          <span
            v-else
            @click.stop="isSettingsMode && startRename()"
            :class="['text-sm font-medium text-white text-center', isSettingsMode ? 'cursor-pointer hover:text-blue-200' : '']"
          >{{ actualFolder.title }}</span>
        </div>
        <!-- ✅ Крестик внутри relative обёртки -->
        <button
          v-if="isSettingsMode"
          @click="emit('delete', folder.id)"
          class="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110 z-10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
    </template>

    <!-- Индикатор вставки -->
    <div
      v-if="showDropIndicator"
      :class="[
        viewMode === 'grid' ? 'absolute -right-1 top-0 bottom-0 w-1' : 'absolute -right-2 top-0 bottom-0 w-1',
        'bg-blue-500 rounded-lg z-10 transition-all duration-200'
      ]"
    ></div>
  </div>
</template>