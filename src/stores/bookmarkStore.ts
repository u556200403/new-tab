import { defineStore } from 'pinia';
import { ref, toRaw } from 'vue';
import localforage from 'localforage';

export type BookmarkType = 'link' | 'folder';
export type FolderViewMode = 'list' | 'grid' | 'tiles';

export interface BookmarkItem {
  id: string;
  title: string;
  type: BookmarkType;
  url?: string;
  children?: BookmarkItem[];
  color?: string;
}

export const FOLDER_COLORS = [
  'bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-red-500',
  'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-teal-500',
  'bg-cyan-500', 'bg-indigo-500', 'bg-gray-500'
];

export const useBookmarkStore = defineStore('bookmarks', () => {
  const viewMode = ref<'grid' | 'tiles' | 'hidden'>('grid');
  const folderViewMode = ref<FolderViewMode>('list'); // list | grid | tiles
  
  const bookmarks = ref<BookmarkItem[]>([
    {
      id: 'folder-1',
      title: 'Работа',
      type: 'folder',
      color: 'bg-blue-500',
      children: [
        { id: 'link-1', title: 'GitHub', type: 'link', url: 'https://github.com' },
        { id: 'link-2', title: 'Jira', type: 'link', url: 'https://jira.com' },
        { id: 'link-3', title: 'Gmail', type: 'link', url: 'https://gmail.com' },
        { id: 'link-4', title: 'Docs', type: 'link', url: 'https://docs.google.com' },
      ]
    },
    { id: 'link-g', title: 'Google', type: 'link', url: 'https://google.com' },
    { id: 'link-y', title: 'YouTube', type: 'link', url: 'https://youtube.com' },
    { id: 'link-w', title: 'Wikipedia', type: 'link', url: 'https://wikipedia.org' }
  ]);

  const openInNewTab = ref(localStorage.getItem('openInNewTab') !== 'false')

  function setOpenInNewTab(value: boolean) {
    openInNewTab.value = value
    localStorage.setItem('openInNewTab', value.toString())
  }

  async function loadBookmarks() {
    try {
      const saved = await localforage.getItem<BookmarkItem[]>('bookmarks');
      const savedMode = await localforage.getItem<string>('bookmarkViewMode');
      const savedFolderMode = await localforage.getItem<string>('folderViewMode');
      
      if (saved) bookmarks.value = saved;
      else await saveBookmarks();
      
      if (savedMode) viewMode.value = savedMode as 'grid' | 'tiles';
      if (savedFolderMode) folderViewMode.value = savedFolderMode as FolderViewMode;
    } catch (error) {
      console.error('Ошибка загрузки закладок:', error);
    }
  }

  async function saveBookmarks() {
    try {
      await localforage.setItem('bookmarks', toRaw(bookmarks.value));
    } catch (error) {
      console.error('Ошибка сохранения закладок:', error);
    }
  }

  async function setViewMode(mode: 'grid' | 'tiles') {
    viewMode.value = mode;
    await localforage.setItem('bookmarkViewMode', mode);
  }

  async function setFolderViewMode(mode: FolderViewMode) {
    folderViewMode.value = mode;
    await localforage.setItem('folderViewMode', mode);
  }

  async function addBookmark(newItem: BookmarkItem) {
    bookmarks.value.push(newItem);
    await saveBookmarks();
  }

  async function removeBookmark(id: string) {
    const index = bookmarks.value.findIndex(b => b.id === id);
    if (index !== -1) {
      bookmarks.value.splice(index, 1);
      await saveBookmarks();
    }
  }

  async function moveBookmark(fromIndex: number, toIndex: number) {
    const item = bookmarks.value.splice(fromIndex, 1)[0];
    bookmarks.value.splice(toIndex, 0, item);
    await saveBookmarks();
  }

  async function moveFromMainToFolder(mainIndex: number, folderId: string, insertIndex?: number) {
    const item = bookmarks.value[mainIndex];
    if (!item) return;
    
    const folder = bookmarks.value.find(b => b.id === folderId);
    if (!folder || !folder.children) return;
    
    const clone = { ...item, id: `link-${Date.now()}` };
    if (insertIndex !== undefined) folder.children.splice(insertIndex, 0, clone);
    else folder.children.push(clone);
    
    bookmarks.value.splice(mainIndex, 1);
    await saveBookmarks();
  }

  async function moveFromFolderToMain(folderId: string, childIndex: number, mainIndex?: number) {
    const folder = bookmarks.value.find(b => b.id === folderId);
    if (!folder || !folder.children) return;
    
    const item = folder.children[childIndex];
    if (!item) return;
    
    folder.children.splice(childIndex, 1);
    const clone = { ...item, id: `link-${Date.now()}` };
    if (mainIndex !== undefined) bookmarks.value.splice(mainIndex, 0, clone);
    else bookmarks.value.push(clone);
    
    await saveBookmarks();
  }

  async function moveInFolder(folderId: string, fromIndex: number, toIndex: number) {
    const folder = bookmarks.value.find(b => b.id === folderId);
    if (!folder || !folder.children) return;
    
    const item = folder.children.splice(fromIndex, 1)[0];
    folder.children.splice(toIndex, 0, item);
    await saveBookmarks();
  }

  async function removeFromFolder(folderId: string, childId: string) {
    const folder = bookmarks.value.find(b => b.id === folderId);
    if (!folder || !folder.children) return;
    folder.children = folder.children.filter(c => c.id !== childId);
    await saveBookmarks();
  }

  async function setFolderColor(folderId: string, color: string) {
    const folder = bookmarks.value.find(b => b.id === folderId);
    if (folder) {
      folder.color = color;
      await saveBookmarks();
    }
  }

  async function renameFolder(folderId: string, newTitle: string) {
    const folder = bookmarks.value.find(b => b.id === folderId);
    if (folder) {
      folder.title = newTitle;
      await saveBookmarks();
    }
  }

  loadBookmarks();

  async function resetAllSettings() {
  try {
    await Promise.all([
      localforage.removeItem('viewMode'),
      localforage.removeItem('folderViewMode'),
      localforage.removeItem('openInNewTab'),
    ]);

    viewMode.value = 'grid';
    folderViewMode.value = 'grid';
    openInNewTab.value = true;
  } catch (error) {
    console.error('Ошибка сброса настроек закладок:', error);
    throw error;
  }
}

  return {
    bookmarks, viewMode, folderViewMode,
    setViewMode, setFolderViewMode,
    addBookmark, removeBookmark, moveBookmark,
    moveFromMainToFolder, moveFromFolderToMain, moveInFolder,
    removeFromFolder, setFolderColor, renameFolder, saveBookmarks,
    openInNewTab,
    setOpenInNewTab,
    resetAllSettings
  };
});