<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useBookmarkStore, FOLDER_COLORS } from '../../../stores/bookmarkStore';
import type { BookmarkItem } from '../../../stores/bookmarkStore';
import { useToast } from '../../../composables/useToast';
import {
  getFavicon,
  getFolderColor,
  getFolderColorStyle,
  CAPSULE_CLASSES,
} from '../utils/bookmarkUtils';

const props = defineProps<{
  show: boolean;
  folder: BookmarkItem | null;
}>();

const emit = defineEmits<{
  close: [];
}>();

const store = useBookmarkStore();
const toast = useToast();

const isFolderEditMode = ref(false);
const customColorHex = ref('');
const folderTitle = ref('');

// Переименование папки
const renamingFolderId = ref<string | null>(null);

// Переименование закладок внутри папки
const renamingBookmarkId = ref<string | null>(null);
const bookmarkRenameValue = ref('');

const dragIndex = ref<number | null>(null);
const dropIndicatorIndex = ref<number | null>(null);
const dragSourceFolderId = ref<string | null>(null);

const currentFolderColor = computed(() => {
  if (!props.folder) return 'bg-blue-500';
  return getFolderColor(props.folder);
});

const currentFolderColorStyle = computed(() => {
  if (!props.folder) return '';
  return getFolderColorStyle(props.folder);
});

watch(() => props.show, (newVal) => {
  if (!newVal) {
    isFolderEditMode.value = false;
    dragIndex.value = null;
    dropIndicatorIndex.value = null;
    customColorHex.value = '';
    folderTitle.value = '';
    renamingFolderId.value = null;
    renamingBookmarkId.value = null;
  } else if (props.folder) {
    folderTitle.value = props.folder.title;
    if (props.folder.color?.startsWith('#')) {
      customColorHex.value = props.folder.color;
    }
  }
});

const setFolderColor = (color: string) => {
  if (!props.folder) return;
  store.setFolderColor(props.folder.id, color);
  customColorHex.value = '';
};

const handleApplyCustomColor = () => {
  if (!props.folder || !customColorHex.value) return;
  
  let hex = customColorHex.value.trim();
  if (!hex.startsWith('#')) hex = '#' + hex;
  hex = hex.toUpperCase();
  
  if (/^#[0-9A-F]{6}$/.test(hex)) {
    store.setFolderColor(props.folder.id, hex);
    toast.success('Цвет папки изменён');
  } else {
    toast.error('Неверный формат HEX. Используйте #RRGGBB (например, #FF5722)');
  }
};

const handleRenameFolder = () => {
  if (!props.folder) return;
  const newTitle = folderTitle.value.trim();
  if (!newTitle || newTitle === props.folder.title) return;
  
  const oldTitle = props.folder.title;
  store.renameFolder(props.folder.id, newTitle);
  toast.success(`Папка переименована: «${oldTitle}» → «${newTitle}»`);
};

// Переименование закладки в папке
const startRenameBookmark = (bookmark: BookmarkItem) => {
  if (!isFolderEditMode.value) return;
  renamingBookmarkId.value = bookmark.id;
  bookmarkRenameValue.value = bookmark.title;
};

const saveRenameBookmark = async (bookmark: BookmarkItem) => {
  if (!props.folder) return;
  
  const newTitle = bookmarkRenameValue.value.trim();
  if (!newTitle) {
    cancelRenameBookmark();
    return;
  }
  
  if (newTitle === bookmark.title) {
    cancelRenameBookmark();
    return;
  }
  
  const child = props.folder.children?.find(c => c.id === bookmark.id);
  if (child) {
    const oldTitle = child.title;
    child.title = newTitle;
    await store.saveBookmarks();
    toast.success(`Закладка переименована: «${oldTitle}» → «${newTitle}»`);
  }
  
  renamingBookmarkId.value = null;
};

const cancelRenameBookmark = () => {
  renamingBookmarkId.value = null;
  bookmarkRenameValue.value = '';
};

const deleteFromFolder = async (childId: string) => {
  if (!props.folder) return;
  if (!confirm('Удалить эту закладку из папки?')) return;
  try {
    const child = props.folder.children?.find(c => c.id === childId);
    const title = child?.title || 'Закладка';
    await store.removeFromFolder(props.folder.id, childId);
    toast.success(`«${title}» удалён из папки`);
  } catch (error) {
    console.error(error);
    toast.error('Не удалось удалить из папки');
  }
};

const moveToMain = async (childIndex: number) => {
  if (!props.folder) return;
  try {
    const child = props.folder.children?.[childIndex];
    const title = child?.title || 'Закладка';
    await store.moveFromFolderToMain(props.folder.id, childIndex);
    toast.info(`«${title}» перенесён на главную`);
  } catch (error) {
    console.error(error);
    toast.error('Не удалось перенести на главную');
  }
};

const addBookmarkToFolder = async () => {
  if (!props.folder) return;
  const url = prompt('Введите URL:');
  if (!url) return;
  const title = prompt('Введите название:');
  if (!title) return;
  try {
    const folder = store.bookmarks.find(b => b.id === props.folder!.id);
    if (folder && folder.children) {
      folder.children.push({ id: `link-${Date.now()}`, title, type: 'link', url });
      await store.saveBookmarks();
      toast.success(`«${title}» добавлен в папку`);
    }
  } catch (error) {
    console.error(error);
    toast.error('Не удалось добавить закладку в папку');
  }
};

const handleDragStart = (index: number) => {
  if (!isFolderEditMode.value) return;
  dragSourceFolderId.value = props.folder?.id || null;
  dragIndex.value = index;
};

const handleDragOver = (event: DragEvent, index: number) => {
  if (!isFolderEditMode.value) return;
  event.preventDefault();
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const isList = store.folderViewMode === 'list';
  const midpoint = isList ? rect.top + rect.height / 2 : rect.left + rect.width / 2;
  const pos = isList ? event.clientY : event.clientX;
  dropIndicatorIndex.value = pos < midpoint ? index : index + 1;
};

const handleDrop = (targetIndex: number) => {
  if (!isFolderEditMode.value || dragIndex.value === null || !props.folder) return;
  if (dragSourceFolderId.value === props.folder.id) {
    const adjustedIndex = dropIndicatorIndex.value ?? targetIndex;
    if (dragIndex.value !== adjustedIndex) {
      store.moveInFolder(props.folder.id, dragIndex.value, adjustedIndex);
      toast.info('Порядок в папке изменён');
    }
  }
  dragIndex.value = null;
  dropIndicatorIndex.value = null;
};

const handleDragEnd = () => {
  dragIndex.value = null;
  dropIndicatorIndex.value = null;
  dragSourceFolderId.value = null;
};

const saveFolderSettings = () => {
  isFolderEditMode.value = false;
  toast.success('Настройки папки сохранены');
};
</script>

<template>
  <Teleport to="body">
    <div v-if="show && folder" class="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none">
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 w-[600px] max-w-[90vw] max-h-[80vh] overflow-y-auto relative pointer-events-auto">
        
        <!-- Шапка -->
        <div class="flex items-center justify-between mb-4 pr-32">
          <h3 class="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
              :style="currentFolderColorStyle"
              :class="currentFolderColor.startsWith('#') ? '' : currentFolderColor.replace('bg-', 'text-')"
            >
              <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>
            </svg>
            <span>{{ folder.title }}</span>
          </h3>
        </div>

        <!-- Кнопки управления -->
        <div class="absolute top-4 right-4 flex items-center gap-2">
          <button v-if="isFolderEditMode" @click="saveFolderSettings" class="px-3 py-1.5 rounded-full bg-green-500 hover:bg-green-600 text-white text-sm font-medium shadow-lg transition-all flex items-center gap-1.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Сохранить
          </button>
          <button @click="isFolderEditMode = !isFolderEditMode" :class="['w-8 h-8 flex items-center justify-center rounded-full transition-all', isFolderEditMode ? 'bg-blue-500 text-white shadow-lg' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600']" title="Режим редактирования">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button @click="emit('close')" class="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-600 dark:text-gray-400"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <!-- Режим LIST -->
        <div v-if="store.folderViewMode === 'list'">
          <div v-if="folder.children && folder.children.length > 0" class="space-y-1">
            <div
              v-for="(child, index) in folder.children" :key="child.id"
              :draggable="isFolderEditMode"
              @dragstart="handleDragStart(index)"
              @dragover="handleDragOver($event, index)"
              @drop="handleDrop(index)"
              @dragend="handleDragEnd"
              :class="[
                'flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 group',
                isFolderEditMode ? 'cursor-move hover:bg-gray-100 dark:hover:bg-gray-700' : 'hover:bg-gray-100 dark:hover:bg-gray-700',
                dragIndex === index && dragSourceFolderId === folder.id ? 'opacity-40 scale-95' : ''
              ]"
            >
              <button v-if="isFolderEditMode" @click="moveToMain(index)" class="w-5 h-5 flex items-center justify-center rounded-full bg-blue-500 hover:bg-blue-600 text-white transition-all hover:scale-110 opacity-0 group-hover:opacity-100 flex-shrink-0" title="Перенести на главную">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
              </button>
              <img :src="getFavicon(child.url)" class="w-5 h-5 flex-shrink-0" />
              
              <!-- Переименование закладки -->
              <template v-if="renamingBookmarkId === child.id">
                <input
                  v-model="bookmarkRenameValue"
                  @keyup.enter="saveRenameBookmark(child)"
                  @keyup.escape="cancelRenameBookmark"
                  @blur="saveRenameBookmark(child)"
                  class="flex-1 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-blue-500 rounded px-2 py-1 focus:outline-none"
                  autofocus
                />
              </template>
              <template v-else>
                <a v-if="!isFolderEditMode" :href="child.url" :target="store.openInNewTab ? '_blank' : '_self'" rel="noopener noreferrer" class="flex-1 text-sm text-gray-700 dark:text-gray-300 hover:text-blue-500 text-left truncate">{{ child.title }}</a>
                <span 
                  v-else 
                  @click="startRenameBookmark(child)"
                  class="flex-1 text-sm text-gray-700 dark:text-gray-300 text-left truncate cursor-pointer hover:text-blue-500"
                >{{ child.title }}</span>
              </template>
              
              <button v-if="isFolderEditMode" @click="deleteFromFolder(child.id)" class="w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div v-if="dropIndicatorIndex === folder.children.length && dragSourceFolderId === folder.id" class="h-0.5 bg-blue-500 rounded-full"></div>
          </div>
          <div v-else class="text-center py-8">
            <p class="text-gray-500 dark:text-gray-400 text-sm mb-4">Папка пуста</p>
            <button v-if="isFolderEditMode" @click="addBookmarkToFolder" class="px-4 py-2 rounded-lg text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white transition flex items-center justify-center gap-2 mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Добавить закладку
            </button>
            <p v-else class="text-xs text-gray-400 dark:text-gray-500">Включите режим редактирования, чтобы добавить закладку</p>
          </div>
        </div>

        <!-- Режим GRID -->
        <div v-else-if="store.folderViewMode === 'grid'">
          <div class="grid grid-cols-6 sm:grid-cols-8 gap-2">
            <div v-if="dropIndicatorIndex === 0 && dragSourceFolderId === folder.id" class="col-span-1 h-12 bg-blue-500 rounded-lg my-2 transition-all duration-200"></div>
            <div
              v-for="(child, index) in folder.children" :key="child.id"
              :draggable="isFolderEditMode"
              @dragstart="handleDragStart(index)"
              @dragover="handleDragOver($event, index)"
              @drop="handleDrop(index)"
              @dragend="handleDragEnd"
              :class="[
                'group relative flex flex-col items-center p-2 rounded-xl transition-all duration-200',
                isFolderEditMode ? 'cursor-move hover:bg-gray-100 dark:hover:bg-gray-700' : 'hover:bg-gray-100 dark:hover:bg-gray-700',
                dragIndex === index && dragSourceFolderId === folder.id ? 'opacity-40 scale-90' : ''
              ]"
            >
              <div class="relative">
                <a v-if="!isFolderEditMode" :href="child.url" :target="store.openInNewTab ? '_blank' : '_self'" rel="noopener noreferrer" class="flex flex-col items-center gap-2">
                  <div :class="['w-12 h-12 rounded-2xl shadow-md flex items-center justify-center p-2 transition-transform group-hover:scale-105', CAPSULE_CLASSES]">
                    <img :src="getFavicon(child.url)" :alt="child.title" class="w-full h-full object-contain" />
                  </div>
                  <span class="text-xs text-gray-700 dark:text-gray-300 font-medium text-center truncate max-w-[80px]">{{ child.title }}</span>
                </a>
                <div v-else class="flex flex-col items-center gap-2">
                  <div :class="['w-12 h-12 rounded-2xl shadow-md flex items-center justify-center p-2', CAPSULE_CLASSES]">
                    <img :src="getFavicon(child.url)" :alt="child.title" class="w-full h-full object-contain" />
                  </div>
                  
                  <!-- Переименование закладки -->
                  <template v-if="renamingBookmarkId === child.id">
                    <input
                      v-model="bookmarkRenameValue"
                      @keyup.enter="saveRenameBookmark(child)"
                      @keyup.escape="cancelRenameBookmark"
                      @blur="saveRenameBookmark(child)"
                      class="w-full text-xs text-center bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-blue-500 rounded px-1 py-0.5 focus:outline-none"
                      autofocus
                    />
                  </template>
                  <span 
                    v-else
                    @click="startRenameBookmark(child)"
                    class="text-xs text-gray-700 dark:text-gray-300 font-medium text-center truncate max-w-[80px] cursor-pointer hover:text-blue-500"
                  >{{ child.title }}</span>
                </div>
                <button v-if="isFolderEditMode" @click="moveToMain(index)" class="absolute -top-1 -left-1 w-5 h-5 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110 z-10" title="Перенести на главную">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                </button>
                <button v-if="isFolderEditMode" @click="deleteFromFolder(child.id)" class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110 z-10">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
              <div v-if="dropIndicatorIndex === index + 1 && dragSourceFolderId === folder.id" class="absolute -right-1 top-0 bottom-0 w-1 bg-blue-500 rounded-lg z-10 transition-all duration-200"></div>
            </div>
            <div v-if="dropIndicatorIndex === (folder.children?.length || 0) && dragSourceFolderId === folder.id" class="col-span-1 h-12 bg-blue-500 rounded-lg my-2 transition-all duration-200"></div>
          </div>
          <div v-if="!folder.children || folder.children.length === 0" class="text-center py-8 col-span-full">
            <p class="text-gray-500 dark:text-gray-400 text-sm mb-4">Папка пуста</p>
            <button v-if="isFolderEditMode" @click="addBookmarkToFolder" class="px-4 py-2 rounded-lg text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white transition flex items-center justify-center gap-2 mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Добавить закладку
            </button>
            <p v-else class="text-xs text-gray-400 dark:text-gray-500">Включите режим редактирования, чтобы добавить закладку</p>
          </div>
        </div>

        <!-- Режим TILES -->
        <div v-else-if="store.folderViewMode === 'tiles'">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div v-if="dropIndicatorIndex === 0 && dragSourceFolderId === folder.id" class="col-span-1 h-24 bg-blue-500 rounded-lg transition-all duration-200"></div>
            <div
              v-for="(child, index) in folder.children" :key="child.id"
              :draggable="isFolderEditMode"
              @dragstart="handleDragStart(index)"
              @dragover="handleDragOver($event, index)"
              @drop="handleDrop(index)"
              @dragend="handleDragEnd"
              :class="[
                'group relative transition-all duration-200',
                isFolderEditMode ? 'cursor-move' : '',
                dragIndex === index && dragSourceFolderId === folder.id ? 'opacity-40 scale-90' : ''
              ]"
            >
              <div :class="['rounded-2xl p-4 shadow-md hover:shadow-lg transition-all duration-200 flex flex-col items-center gap-3 relative', CAPSULE_CLASSES, !isFolderEditMode ? 'hover:scale-105' : '']">
                <a v-if="!isFolderEditMode" :href="child.url" :target="store.openInNewTab ? '_blank' : '_self'" rel="noopener noreferrer" class="flex flex-col items-center w-full">
                  <img :src="getFavicon(child.url)" :alt="child.title" class="w-12 h-12 object-contain" />
                  <span class="text-sm font-medium text-gray-800 dark:text-gray-200 text-center mt-2">{{ child.title }}</span>
                </a>
                <div v-else class="flex flex-col items-center w-full">
                  <img :src="getFavicon(child.url)" :alt="child.title" class="w-12 h-12 object-contain" />
                  
                  <!-- Переименование закладки -->
                  <template v-if="renamingBookmarkId === child.id">
                    <input
                      v-model="bookmarkRenameValue"
                      @keyup.enter="saveRenameBookmark(child)"
                      @keyup.escape="cancelRenameBookmark"
                      @blur="saveRenameBookmark(child)"
                      class="w-full text-sm text-center bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-blue-500 rounded px-2 py-1 focus:outline-none mt-2"
                      autofocus
                    />
                  </template>
                  <span 
                    v-else
                    @click="startRenameBookmark(child)"
                    class="text-sm font-medium text-gray-800 dark:text-gray-200 text-center mt-2 cursor-pointer hover:text-blue-500"
                  >{{ child.title }}</span>
                </div>
                <button v-if="isFolderEditMode" @click="moveToMain(index)" class="absolute top-2 left-2 w-6 h-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110" title="Перенести на главную">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                </button>
                <button v-if="isFolderEditMode" @click="deleteFromFolder(child.id)" class="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
              <div v-if="dropIndicatorIndex === index + 1 && dragSourceFolderId === folder.id" class="absolute -right-2 top-0 bottom-0 w-1 bg-blue-500 rounded-lg z-10 transition-all duration-200"></div>
            </div>
            <div v-if="dropIndicatorIndex === (folder.children?.length || 0) && dragSourceFolderId === folder.id" class="col-span-1 h-24 bg-blue-500 rounded-lg transition-all duration-200"></div>
          </div>
          <div v-if="!folder.children || folder.children.length === 0" class="text-center py-8 col-span-full">
            <p class="text-gray-500 dark:text-gray-400 text-sm mb-4">Папка пуста</p>
            <button v-if="isFolderEditMode" @click="addBookmarkToFolder" class="px-4 py-2 rounded-lg text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white transition flex items-center justify-center gap-2 mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Добавить закладку
            </button>
            <p v-else class="text-xs text-gray-400 dark:text-gray-500">Включите режим редактирования, чтобы добавить закладку</p>
          </div>
        </div>

        <!-- Панель редактирования папки -->
        <div v-if="isFolderEditMode" class="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
          
          <!-- Поле смены названия -->
          <div>
            <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Название папки</label>
            <div class="flex items-center gap-2">
              <input
                v-model="folderTitle"
                @change="handleRenameFolder"
                @keyup.enter="handleRenameFolder"
                type="text"
                placeholder="Введите название"
                class="flex-1 px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                @click="handleRenameFolder"
                :disabled="!folderTitle.trim() || folderTitle.trim() === folder.title"
                class="px-3 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition whitespace-nowrap"
              >
                Переименовать
              </button>
            </div>
          </div>

          <!-- Цвет папки -->
          <div>
            <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Цвет папки</label>
            <div class="flex flex-wrap gap-2 mb-3">
              <button
                v-for="color in FOLDER_COLORS"
                :key="color"
                @click="setFolderColor(color)"
                :class="[
                  'w-8 h-8 rounded-full transition-transform',
                  color,
                  currentFolderColor === color ? 'scale-125 ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-gray-800' : 'hover:scale-110'
                ]"
                :title="color.replace('bg-', '').replace('-500', '')"
              >
                <svg
                  v-if="currentFolderColor === color"
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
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
                class="relative w-8 h-8 overflow-hidden rounded-full border-2 border-gray-300 dark:border-gray-600 cursor-pointer hover:scale-110 transition-transform"
                style="background: conic-gradient(red, yellow, lime, aqua, blue, magenta, red);"
                title="Выбрать свой цвет"
              >
                <input
                  type="color"
                  :value="currentFolderColor.startsWith('#') ? currentFolderColor : '#3b82f6'"
                  @input="setFolderColor(($event.target as HTMLInputElement).value)"
                  class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  title="Выбрать свой цвет"
                />
                <!-- Иконка пипетки в центре -->
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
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
            
            <div class="flex items-center gap-2">
              <input
                v-model="customColorHex"
                @change="handleApplyCustomColor"
                type="text"
                placeholder="#3b82f6"
                class="flex-1 px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
              />
              <button
                @click="handleApplyCustomColor"
                class="px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition"
              >
                Применить
              </button>
            </div>
            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Введите HEX код цвета (например, #FF5722)</p>
          </div>

          <button @click="addBookmarkToFolder" class="w-full px-4 py-2 rounded-lg text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white transition flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Добавить закладку в папку
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>