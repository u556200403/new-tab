import { useBookmarkStore } from '../../../stores/bookmarkStore';
import type { BookmarkItem } from '../../../stores/bookmarkStore';
import { useToast } from '../../../composables/useToast';
import { isValidHex, normalizeHex } from '../utils/bookmarkUtils';

export function useBookmarkActions() {
  const store = useBookmarkStore();
  const toast = useToast();

  const deleteBookmark = async (id: string) => {
    if (!confirm('Удалить эту закладку?')) return;
    try {
      const item = store.bookmarks.find(b => b.id === id);
      const title = item?.title || 'Закладка';
      await store.removeBookmark(id);
      toast.success(`«${title}» удалён`);
    } catch (error) {
      console.error(error);
      toast.error('Не удалось удалить закладку');
    }
  };

  const createFolder = async (title: string, color: string) => {
    try {
      await store.addBookmark({
        id: `folder-${Date.now()}`,
        title,
        type: 'folder',
        color,
        children: [],
      });
      toast.success(`Папка «${title}» создана`);
    } catch (error) {
      console.error(error);
      toast.error('Не удалось создать папку');
    }
  };

  const saveBookmark = async (
    form: { title: string; url: string; icon: string },
    editing: BookmarkItem | null
  ) => {
    if (!form.url || !form.title) return;
    try {
      const newBookmark: BookmarkItem = {
        id: editing?.id || `link-${Date.now()}`,
        title: form.title,
        type: 'link',
        url: form.url,
      };

      if (editing) {
        const index = store.bookmarks.findIndex(b => b.id === editing.id);
        if (index !== -1) {
          store.bookmarks[index] = newBookmark;
          await store.saveBookmarks();
          toast.success(`Закладка «${newBookmark.title}» обновлена`);
        }
      } else {
        await store.addBookmark(newBookmark);
        toast.success(`Закладка «${newBookmark.title}» добавлена`);
      }
    } catch (error) {
      console.error(error);
      toast.error('Не удалось сохранить закладку');
    }
  };

  const renameBookmark = async (item: BookmarkItem, newName: string) => {
    const oldTitle = item.title;
    if (oldTitle === newName) return;

    try {
      if (item.type === 'folder') {
        await store.renameFolder(item.id, newName);
      } else {
        item.title = newName;
        await store.saveBookmarks();
      }
      toast.success(`Переименовано: «${oldTitle}» → «${newName}»`);
    } catch (error) {
      console.error(error);
      toast.error('Не удалось переименовать');
    }
  };

  const applyCustomColor = (folderId: string, hexValue: string): string | null => {
    if (!hexValue) return null;
    const hex = normalizeHex(hexValue);
    if (isValidHex(hex)) {
      store.setFolderColor(folderId, hex);
      return hex;
    }
    toast.error('Неверный формат HEX. Используйте #RRGGBB (например, #FF5722)');
    return null;
  };

  return {
    deleteBookmark,
    createFolder,
    saveBookmark,
    renameBookmark,
    applyCustomColor,
  };
}