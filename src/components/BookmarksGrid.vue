<script setup lang="ts">
import { ref } from 'vue';
import { useBookmarkStore } from '../stores/bookmarkStore';
import type { BookmarkItem } from '../stores/bookmarkStore';
import { useToast } from '../composables/useToast';
import { useDragDrop } from './bookmarks/composables/useDragDrop';
import { useModalManager } from './bookmarks/composables/useModalManager';
import { useBookmarkActions } from './bookmarks/composables/useBookmarkActions';
import BookmarkItemComponent from './bookmarks/BookmarkItem.vue';
import FolderItemComponent from './bookmarks/FolderItem.vue';
import BookmarkFormModal from './bookmarks/modals/BookmarkFormModal.vue';
import FolderModal from './bookmarks/modals/FolderModal.vue';
import CreateFolderModal from './bookmarks/modals/CreateFolderModal.vue';

const store = useBookmarkStore();
const toast = useToast();

const {
  dragSource,
  dragSourceFolderId,
  dragIndex,
  dropIndicatorIndex,
  hoveredFolderId,
  resetDragState,
} = useDragDrop();

const {
  isSettingsMode,
  showFolderModal,
  showBookmarkModal,
  showCreateFolderModal,
  currentFolder,
  editingBookmark,
  openFolder,
  closeFolderModal,
  openAddBookmarkModal,
  closeBookmarkModal,
  openCreateFolderModal,
  closeCreateFolderModal,
} = useModalManager();

const {
  deleteBookmark,
  createFolder,
  saveBookmark,
  renameBookmark,
} = useBookmarkActions();

const editingItemId = ref<string | null>(null);

const handleRename = (item: BookmarkItem, newName: string) => {
  renameBookmark(item, newName);
  editingItemId.value = null;
};



const handleMainDragStart = (index: number) => {
  if (!isSettingsMode.value) return;
  dragSource.value = 'main';
  dragSourceFolderId.value = null;
  dragIndex.value = index;
};

const handleMainDragOver = (event: DragEvent, index: number) => {
  if (!isSettingsMode.value) return;
  event.preventDefault();
  const item = store.bookmarks[index];
  if (item?.type === 'folder') {
    hoveredFolderId.value = item.id;
    dropIndicatorIndex.value = null;
    return;
  }
  hoveredFolderId.value = null;
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const midpoint = rect.left + rect.width / 2;
  dropIndicatorIndex.value = event.clientX < midpoint ? index : index + 1;
};

const handleMainDragLeave = (item?: BookmarkItem) => {
  if (item?.type === 'folder' && hoveredFolderId.value === item.id) {
    hoveredFolderId.value = null;
  }
};

const handleMainDrop = (targetIndex: number) => {
  if (!isSettingsMode.value || dragIndex.value === null) return;
  const targetItem = store.bookmarks[targetIndex];

  if (targetItem?.type === 'folder' && dragSource.value === 'main') {
    const movedItem = store.bookmarks[dragIndex.value];
    store.moveFromMainToFolder(dragIndex.value, targetItem.id);
    toast.info(`«${movedItem.title}» перемещён в папку «${targetItem.title}»`);
    resetDragState();
    return;
  }

  if (dragSource.value === 'main') {
    const adjustedIndex = dropIndicatorIndex.value ?? targetIndex;
    if (dragIndex.value !== adjustedIndex) {
      store.moveBookmark(dragIndex.value, adjustedIndex);
      toast.info('Порядок закладок изменён');
    }
  }
  resetDragState();
};

const handleMainDragEnd = () => resetDragState();

const handleSaveBookmark = async (form: { title: string; url: string; icon: string }) => {
  await saveBookmark(form, editingBookmark.value);
  closeBookmarkModal();
};

const saveMainSettings = () => {
  isSettingsMode.value = false;
  editingItemId.value = null;
  toast.success('Настройки главной сохранены');
};

const handleCreateFolder = async (data: { title: string; color: string }) => {
  await createFolder(data.title, data.color);
};
</script>

<template>
  <div class="max-w-5xl mx-auto w-full mt-2 relative">
    <button
      @click="isSettingsMode = !isSettingsMode"
      :class="[
        'absolute -top-2 left-0 z-20 transition-all duration-200',
        isSettingsMode 
          ? 'w-8 h-8 flex items-center justify-center rounded-full bg-blue-500 text-white shadow-lg' 
          : 'w-8 h-8 flex items-center justify-center text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:scale-110'
      ]"
      title="Режим настроек"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    </button>

    <div class="relative p-4 pt-8">
      
      <!-- Режим Grid -->
      <div v-if="store.viewMode === 'grid'">
        <div class="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2">
          <div v-if="dropIndicatorIndex === 0 && dragSource === 'main'" class="col-span-1 h-12 bg-blue-500 rounded-lg my-2 transition-all duration-200"></div>

          <template v-for="(item, index) in store.bookmarks" :key="item.id">
            <BookmarkItemComponent
              v-if="item.type === 'link'"
              :item="item"
              :index="index"
              view-mode="grid"
              :is-settings-mode="isSettingsMode"
              :is-dragging="dragIndex === index && dragSource === 'main'"
              :show-drop-indicator="dropIndicatorIndex === index + 1 && dragSource === 'main'"
              @dragstart="handleMainDragStart"
              @dragover="handleMainDragOver($event, index)"
              @dragleave="handleMainDragLeave(item)"
              @drop="handleMainDrop(index)"
              @dragend="handleMainDragEnd"
              @delete="deleteBookmark"
              @rename="handleRename"
            />
            <FolderItemComponent
              v-else
              :folder="item"
              :index="index"
              view-mode="grid"
              :is-settings-mode="isSettingsMode"
              :is-dragging="dragIndex === index && dragSource === 'main'"
              :is-hovered="hoveredFolderId === item.id"
              :show-drop-indicator="dropIndicatorIndex === index + 1 && dragSource === 'main'"
              @click="openFolder"
              @dragstart="handleMainDragStart"
              @dragover="handleMainDragOver($event, index)"
              @dragleave="handleMainDragLeave(item)"
              @drop="handleMainDrop(index)"
              @dragend="handleMainDragEnd"
              @delete="deleteBookmark"
              @rename="handleRename"
            />
          </template>

          <div v-if="dropIndicatorIndex === store.bookmarks.length && dragSource === 'main'" class="col-span-1 h-12 bg-blue-500 rounded-lg my-2 transition-all duration-200"></div>
        </div>
      </div>

      <!-- Режим Tiles -->
      <div v-else class="space-y-4">
        <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
          <div v-if="dropIndicatorIndex === 0 && dragSource === 'main'" class="col-span-1 h-24 bg-blue-500 rounded-lg transition-all duration-200"></div>

          <template v-for="(item, index) in store.bookmarks" :key="item.id">
            <BookmarkItemComponent
              v-if="item.type === 'link'"
              :item="item"
              :index="index"
              view-mode="tiles"
              :is-settings-mode="isSettingsMode"
              :is-dragging="dragIndex === index && dragSource === 'main'"
              :show-drop-indicator="dropIndicatorIndex === index + 1 && dragSource === 'main'"
              @dragstart="handleMainDragStart"
              @dragover="handleMainDragOver($event, index)"
              @dragleave="handleMainDragLeave(item)"
              @drop="handleMainDrop(index)"
              @dragend="handleMainDragEnd"
              @delete="deleteBookmark"
              @rename="handleRename"
            />
            <FolderItemComponent
              v-else
              :folder="item"
              :index="index"
              view-mode="tiles"
              :is-settings-mode="isSettingsMode"
              :is-dragging="dragIndex === index && dragSource === 'main'"
              :is-hovered="hoveredFolderId === item.id"
              :show-drop-indicator="dropIndicatorIndex === index + 1 && dragSource === 'main'"
              @click="openFolder"
              @dragstart="handleMainDragStart"
              @dragover="handleMainDragOver($event, index)"
              @dragleave="handleMainDragLeave(item)"
              @drop="handleMainDrop(index)"
              @dragend="handleMainDragEnd"
              @delete="deleteBookmark"
              @rename="handleRename"
            />
          </template>

          <div v-if="dropIndicatorIndex === store.bookmarks.length && dragSource === 'main'" class="col-span-1 h-24 bg-blue-500 rounded-lg transition-all duration-200"></div>
        </div>
      </div>

      <div v-if="isSettingsMode" class="flex justify-center items-center gap-3 mt-6 pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
        <button
          @click="saveMainSettings"
          class="px-4 py-2 rounded-lg text-sm font-medium bg-green-500 hover:bg-green-600 text-white transition-all flex items-center gap-2 shadow-md"
          title="Сохранить и выйти из режима настроек"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          Сохранить
        </button>
        <button @click="openAddBookmarkModal" class="px-4 py-2 rounded-lg text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white transition flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Добавить закладку
        </button>
        <button @click="openCreateFolderModal" class="px-4 py-2 rounded-lg text-sm font-medium bg-purple-500 hover:bg-purple-600 text-white transition flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></svg>
          Добавить папку
        </button>
      </div>
    </div>

    <!-- Модалка создания папки -->
    <CreateFolderModal
      :show="showCreateFolderModal"
      @close="closeCreateFolderModal"
      @create="handleCreateFolder"
    />

    <!-- Модалка папки -->
    <FolderModal
      :show="showFolderModal"
      :folder="currentFolder"
      @close="closeFolderModal"
    />

    <!-- Модалка закладки -->
    <BookmarkFormModal
      :show="showBookmarkModal"
      :editing-bookmark="editingBookmark"
      @close="closeBookmarkModal"
      @save="handleSaveBookmark"
    />
  </div>
</template>