import type { BookmarkItem } from '../../../stores/bookmarkStore';

export const getFavicon = (url?: string): string => {
  if (!url) return 'https://via.placeholder.com/32';
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
  } catch {
    return 'https://via.placeholder.com/32';
  }
};

export const getFolderColor = (folder: BookmarkItem): string => {
  return folder.color || 'bg-blue-500';
};

export const getFolderColorStyle = (folder: BookmarkItem): string => {
  const color = getFolderColor(folder);
  return color.startsWith('#') ? `background-color: ${color};` : '';
};

export const isValidHex = (hex: string): boolean => {
  return /^#[0-9A-F]{6}$/i.test(hex);
};

export const normalizeHex = (hex: string): string => {
  let normalized = hex.trim();
  if (!normalized.startsWith('#')) normalized = '#' + normalized;
  return normalized.toUpperCase();
};

export const CAPSULE_CLASSES = 'bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm';