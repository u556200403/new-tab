import { ref, watch } from 'vue';
import type { BookmarkItem } from '../../../stores/bookmarkStore';
import { getFavicon } from '../utils/bookmarkUtils';

export function useModalManager() {
  const isSettingsMode = ref(false);
  const showFolderModal = ref(false);
  const showBookmarkModal = ref(false);
  const currentFolder = ref<BookmarkItem | null>(null);
  const editingBookmark = ref<BookmarkItem | null>(null);
  const bookmarkForm = ref({ title: '', url: '', icon: '' });
  const customColorHex = ref('');

  watch(() => currentFolder.value?.color, (newColor) => {
    if (newColor && newColor.startsWith('#')) {
      customColorHex.value = newColor.toUpperCase();
    }
  }, { immediate: true });

  const openFolder = (folder: BookmarkItem) => {
    if (isSettingsMode.value) return;
    currentFolder.value = folder;
    showFolderModal.value = true;
  };

  const closeFolderModal = () => {
    showFolderModal.value = false;
    currentFolder.value = null;
  };

  const openAddBookmarkModal = () => {
    editingBookmark.value = null;
    bookmarkForm.value = { title: '', url: '', icon: '' };
    showBookmarkModal.value = true;
  };

  const closeBookmarkModal = () => {
    showBookmarkModal.value = false;
    editingBookmark.value = null;
  };

  const handleIconUrlChange = () => {
    if (!bookmarkForm.value.icon && bookmarkForm.value.url) {
      bookmarkForm.value.icon = getFavicon(bookmarkForm.value.url);
    }
  };

  const showCreateFolderModal = ref(false);

  const openCreateFolderModal = () => {
    showCreateFolderModal.value = true;
  };

  const closeCreateFolderModal = () => {
    showCreateFolderModal.value = false;
  };

  return {
    isSettingsMode,
    showFolderModal,
    showBookmarkModal,
    currentFolder,
    editingBookmark,
    bookmarkForm,
    customColorHex,
    openFolder,
    closeFolderModal,
    openAddBookmarkModal,
    closeBookmarkModal,
    handleIconUrlChange,
    showCreateFolderModal,
    openCreateFolderModal,
    closeCreateFolderModal,
  };
}