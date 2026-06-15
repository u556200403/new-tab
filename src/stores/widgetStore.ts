import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { WidgetConfig, WidgetType } from '../types/widgets';

export const useWidgetStore = defineStore('widgets', () => {
  // Начальное состояние с базовыми виджетами
  const widgets = ref<WidgetConfig[]>([
    {
      id: 'w-notes',
      type: 'notes',
      title: 'Заметки',
      isVisible: true,
      order: 2,
      settings: { content: 'Добро пожаловать на вашу новую стартовую страницу!' }
    },
    {
      id: 'w-bookmarks',
      type: 'bookmarks',
      title: 'Закладки',
      isVisible: true,
      order: 3,
      settings: { items: [] }
    }
  ]);

  // Получаем только видимые виджеты, отсортированные по порядку
  const activeWidgets = computed(() => {
    return widgets.value
      .filter(w => w.isVisible)
      .sort((a, b) => a.order - b.order);
  });

  // Действия (Actions)
  function toggleVisibility(id: string) {
    const widget = widgets.value.find(w => w.id === id);
    if (widget) widget.isVisible = !widget.isVisible;
  }

  function updateSettings(id: string, newSettings: Record<string, any>) {
    const widget = widgets.value.find(w => w.id === id);
    if (widget) {
      widget.settings = { ...widget.settings, ...newSettings };
    }
  }

  function addWidget(type: WidgetType, title: string) {
    const newWidget: WidgetConfig = {
      id: `w-${type}-${Date.now()}`,
      type,
      title,
      isVisible: true,
      order: widgets.value.length + 1,
      settings: {}
    };
    widgets.value.push(newWidget);
  }

  function removeWidget(id: string) {
    widgets.value = widgets.value.filter(w => w.id !== id);
  }

  return {
    widgets,
    activeWidgets,
    toggleVisibility,
    updateSettings,
    addWidget,
    removeWidget
  };
});