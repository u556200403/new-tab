import { ref } from 'vue';

export type DragSource = 'main' | 'folder' | null;

export function useDragDrop() {
  const dragSource = ref<DragSource>(null);
  const dragSourceFolderId = ref<string | null>(null);
  const dragIndex = ref<number | null>(null);
  const dropIndicatorIndex = ref<number | null>(null);
  const hoveredFolderId = ref<string | null>(null);

  const resetDragState = () => {
    dragSource.value = null;
    dragSourceFolderId.value = null;
    dragIndex.value = null;
    dropIndicatorIndex.value = null;
    hoveredFolderId.value = null;
  };

  return {
    dragSource,
    dragSourceFolderId,
    dragIndex,
    dropIndicatorIndex,
    hoveredFolderId,
    resetDragState,
  };
}