export type WidgetType = 'clock' | 'weather' | 'notes' | 'bookmarks' | 'streams' | 'rss';

export interface WidgetConfig {
  id: string;          
  type: WidgetType;    
  title: string;       
  isVisible: boolean;  
  order: number;       
  settings: Record<string, any>; 
}

// SETTINGS ПРИМЕР
// Clock: { format: '24h', showSeconds: true }
// Notes: { content: 'Текст заметки...' }
// RSS: { feeds: ['url1', 'url2'], maxItems: 5 }