import { defineStore } from 'pinia';
import { ref, watch, computed, toRaw } from 'vue';
import localforage from 'localforage';

export const ALL_SEARCH_ENGINES = [
  { id: 'google', name: 'Google', enabled: true, order: 1 },
  { id: 'perplexity', name: 'Perplexity', enabled: true, order: 2 },
  { id: 'chatgpt', name: 'ChatGPT', enabled: true, order: 5 },
  { id: 'duckduckgo', name: 'DuckDuckGo', enabled: true, order: 6 },
  { id: 'yandex', name: 'Яндекс', enabled: false, order: 7 },
  { id: 'wikipedia', name: 'Wikipedia', enabled: false, order: 8 }
];

export const CLOCK_FONTS = [
  'Roboto',
  'Open Sans',
  'Montserrat',
  'Poppins',
  'Inter',
  'Playfair Display',
  'Merriweather',
  'Oswald',
  'Raleway',
  'Lato',
  'Nunito',
  'Ubuntu',
  'PT Sans',
  'PT Serif',
  'Fira Code',
  'JetBrains Mono'
];

export const FONT_WEIGHTS = [
  { value: 'normal', label: 'Обычный' },
  { value: 'bold', label: 'Жирный' },
  { value: 'italic', label: 'Курсив' },
  { value: 'bold-italic', label: 'Жирный курсив' }
];

export const TIME_FORMATS = [
  { value: '24h', label: '24 часа (14:30:45)' },
  { value: '12h', label: '12 часов (2:30:45 PM)' }
];

export const DATE_FORMATS = [
  { value: 'full', label: 'Полный (понедельник, 15 июня 2026 г.)' },
  { value: 'long', label: 'Длинный (15 июня 2026 г.)' },
  { value: 'medium', label: 'Средний (15 июн. 2026 г.)' },
  { value: 'short', label: 'Короткий (15.06.2026)' },
  { value: 'iso', label: 'ISO (2026-06-15)' }
];

export const DEFAULT_SHOW_SEARCH_BAR = true;
export const DEFAULT_SHOW_CLOCK = true;
export const DEFAULT_CLOCK_FONT = 'Roboto';
export const DEFAULT_CLOCK_COLOR = '#ffffff';
export const DEFAULT_TIME_FORMAT = '24h';
export const DEFAULT_DATE_FORMAT = 'full';
export const DEFAULT_OVERLAY_OPACITY = 0;
export const DEFAULT_FONT_WEIGHT = 'normal';
export const DEFAULT_TIME_SIZE = 96; // px
export const DEFAULT_DATE_SIZE = 20; // px

export type SearchEngineConfig = typeof ALL_SEARCH_ENGINES[number];

export function loadGoogleFont(fontName: string): void {
  const linkId = `google-font-${fontName.replace(/\s+/g, '-')}`;
  if (document.getElementById(linkId)) return;
  
  const link = document.createElement('link');
  link.id = linkId;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/\s+/g, '+')}:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&display=swap`;
  document.head.appendChild(link);
}

export const useSettingsStore = defineStore('settings', () => {
  const backgroundImage = ref<string | null>(null);
  const theme = ref<'light' | 'dark' | 'system'>('system');
  const searchEngines = ref<SearchEngineConfig[]>([...ALL_SEARCH_ENGINES]);

  const showClock = ref<boolean>(DEFAULT_SHOW_CLOCK);
  const showSearchBar = ref<boolean>(DEFAULT_SHOW_SEARCH_BAR);

  const clockFontFamily = ref<string>(DEFAULT_CLOCK_FONT);
  const clockColor = ref<string>(DEFAULT_CLOCK_COLOR);
  const showDate = ref<boolean>(true);
  const showSeconds = ref<boolean>(true);
  const timeFormat = ref<'24h' | '12h'>(DEFAULT_TIME_FORMAT);
  const dateFormat = ref<'full' | 'long' | 'medium' | 'short' | 'iso'>(DEFAULT_DATE_FORMAT);
  const overlayOpacity = ref<number>(DEFAULT_OVERLAY_OPACITY);
  const fontWeight = ref<string>(DEFAULT_FONT_WEIGHT);
  const timeSize = ref<number>(DEFAULT_TIME_SIZE);
  const dateSize = ref<number>(DEFAULT_DATE_SIZE);

  async function setShowClock(show: boolean) {
    showClock.value = show;
    await localforage.setItem('showClock', show);
  }

  async function setShowSearchBar(show: boolean) {
    showSearchBar.value = show;
    await localforage.setItem('showSearchBar', show);
  }

  async function loadSettings() {
    try {
      const savedBg = await localforage.getItem<string>('backgroundImage');
      const savedTheme = await localforage.getItem<string>('theme');
      const savedEngines = await localforage.getItem<SearchEngineConfig[]>('searchEngines');
      const savedShowClock = await localforage.getItem<boolean>('showClock');
      const savedShowSearchBar = await localforage.getItem<boolean>('showSearchBar');
      const savedFont = await localforage.getItem<string>('clockFontFamily');
      const savedColor = await localforage.getItem<string>('clockColor');
      const savedShowDate = await localforage.getItem<boolean>('showDate');
      const savedShowSeconds = await localforage.getItem<boolean>('showSeconds');
      const savedTimeFormat = await localforage.getItem<string>('timeFormat');
      const savedDateFormat = await localforage.getItem<string>('dateFormat');
      const savedOverlay = await localforage.getItem<number>('overlayOpacity');
      const savedWeight = await localforage.getItem<string>('fontWeight');
      const savedTimeSize = await localforage.getItem<number>('timeSize');
      const savedDateSize = await localforage.getItem<number>('dateSize');
      
      if (savedBg) backgroundImage.value = savedBg;
      if (savedTheme) theme.value = savedTheme as 'light' | 'dark' | 'system';
      if (savedEngines) searchEngines.value = savedEngines;
      if (savedShowClock !== null) showClock.value = savedShowClock;
      if (savedShowSearchBar !== null) showSearchBar.value = savedShowSearchBar;
      if (savedFont) clockFontFamily.value = savedFont;
      if (savedColor) clockColor.value = savedColor;
      if (savedShowDate !== null) showDate.value = savedShowDate;
      if (savedShowSeconds !== null) showSeconds.value = savedShowSeconds;
      if (savedTimeFormat) timeFormat.value = savedTimeFormat as '24h' | '12h';
      if (savedDateFormat) dateFormat.value = savedDateFormat as 'full' | 'long' | 'medium' | 'short' | 'iso';
      if (savedOverlay !== null) overlayOpacity.value = savedOverlay;
      if (savedWeight) fontWeight.value = savedWeight;
      if (savedTimeSize) timeSize.value = savedTimeSize;
      if (savedDateSize) dateSize.value = savedDateSize;

      loadGoogleFont(clockFontFamily.value);
      applyTheme();
    } catch (error) {
      console.error('Ошибка загрузки настроек:', error);
    }
  }

  async function setBackgroundImage(dataUrl: string | null) {
    backgroundImage.value = dataUrl;
    if (dataUrl) {
      await localforage.setItem('backgroundImage', dataUrl);
    } else {
      await localforage.removeItem('backgroundImage');
    }
  }

  async function setTheme(newTheme: 'light' | 'dark' | 'system') {
    theme.value = newTheme;
    await localforage.setItem('theme', newTheme);
    applyTheme();
  }

  async function toggleSearchEngine(engineId: string, enabled: boolean) {
    const engine = searchEngines.value.find(e => e.id === engineId);
    if (engine) {
      engine.enabled = enabled;
      await localforage.setItem('searchEngines', toRaw(searchEngines.value));
    }
  }

  async function updateSearchEnginesOrder(newOrder: SearchEngineConfig[]) {
    const cleanOrder = JSON.parse(JSON.stringify(newOrder));
    
    searchEngines.value = cleanOrder.map((engine: SearchEngineConfig, index: number) => ({
      ...engine,
      order: index + 1
    }));
    
    await localforage.setItem('searchEngines', toRaw(searchEngines.value));
  }

  async function setClockFontFamily(font: string) {
    clockFontFamily.value = font;
    await localforage.setItem('clockFontFamily', font);
    loadGoogleFont(font);
  }

  async function setClockColor(color: string) {
    clockColor.value = color;
    await localforage.setItem('clockColor', color);
  }

  async function setShowDate(show: boolean) {
    showDate.value = show;
    await localforage.setItem('showDate', show);
  }

  async function setShowSeconds(show: boolean) {
    showSeconds.value = show;
    await localforage.setItem('showSeconds', show);
  }

  async function setTimeFormat(format: '24h' | '12h') {
    timeFormat.value = format;
    await localforage.setItem('timeFormat', format);
  }

  async function setDateFormat(format: 'full' | 'long' | 'medium' | 'short' | 'iso') {
    dateFormat.value = format;
    await localforage.setItem('dateFormat', format);
  }

  async function setOverlayOpacity(opacity: number) {
    overlayOpacity.value = opacity;
    await localforage.setItem('overlayOpacity', opacity);
  }

  async function setFontWeight(weight: string) {
    fontWeight.value = weight;
    await localforage.setItem('fontWeight', weight);
  }

  async function setTimeSize(size: number) {
    timeSize.value = size;
    await localforage.setItem('timeSize', size);
  }

  async function setDateSize(size: number) {
    dateSize.value = size;
    await localforage.setItem('dateSize', size);
  }

  async function applyClockSettings(settings: {
    showClock: boolean;
    fontFamily: string;
    color: string;
    showDate: boolean;
    showSeconds: boolean;
    timeFormat: '24h' | '12h';
    dateFormat: 'full' | 'long' | 'medium' | 'short' | 'iso';
    fontWeight: string;
    timeSize: number;
    dateSize: number;
  }) {
    showClock.value = settings.showClock;
    clockFontFamily.value = settings.fontFamily;
    clockColor.value = settings.color;
    showDate.value = settings.showDate;
    showSeconds.value = settings.showSeconds;
    timeFormat.value = settings.timeFormat;
    dateFormat.value = settings.dateFormat;
    fontWeight.value = settings.fontWeight;
    timeSize.value = settings.timeSize;
    dateSize.value = settings.dateSize;

    await Promise.all([
      localforage.setItem('showClock', settings.showClock),
      localforage.setItem('clockFontFamily', settings.fontFamily),
      localforage.setItem('clockColor', settings.color),
      localforage.setItem('showDate', settings.showDate),
      localforage.setItem('showSeconds', settings.showSeconds),
      localforage.setItem('timeFormat', settings.timeFormat),
      localforage.setItem('dateFormat', settings.dateFormat),
      localforage.setItem('fontWeight', settings.fontWeight),
      localforage.setItem('timeSize', settings.timeSize),
      localforage.setItem('dateSize', settings.dateSize),
    ]);

    loadGoogleFont(settings.fontFamily);
  }

  const enabledEngines = computed(() => {
    return searchEngines.value
      .filter(e => e.enabled)
      .sort((a, b) => a.order - b.order);
  });

  function applyTheme() {
    const html = document.documentElement;
    
    if (theme.value === 'dark') {
      html.classList.add('dark');
    } else if (theme.value === 'light') {
      html.classList.remove('dark');
    } else {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      html.classList.toggle('dark', isDark);
    }
  }

  async function resetAllSettings() {
    try {
      await Promise.all([
        localforage.removeItem('backgroundImage'),
        localforage.removeItem('theme'),
        localforage.removeItem('searchEngines'),
        localforage.removeItem('showClock'),
        localforage.removeItem('showSearchBar'),
        localforage.removeItem('clockFontFamily'),
        localforage.removeItem('clockColor'),
        localforage.removeItem('showDate'),
        localforage.removeItem('showSeconds'),
        localforage.removeItem('timeFormat'),
        localforage.removeItem('dateFormat'),
        localforage.removeItem('overlayOpacity'),
        localforage.removeItem('fontWeight'),
        localforage.removeItem('timeSize'),
        localforage.removeItem('dateSize'),
      ]);

      backgroundImage.value = null;
      theme.value = 'system';
      searchEngines.value = [...ALL_SEARCH_ENGINES];
      
      showClock.value = DEFAULT_SHOW_CLOCK;
      showSearchBar.value = DEFAULT_SHOW_SEARCH_BAR;
      clockFontFamily.value = DEFAULT_CLOCK_FONT;
      clockColor.value = DEFAULT_CLOCK_COLOR;
      showDate.value = true;
      showSeconds.value = true;
      timeFormat.value = DEFAULT_TIME_FORMAT;
      dateFormat.value = DEFAULT_DATE_FORMAT;
      overlayOpacity.value = DEFAULT_OVERLAY_OPACITY;
      fontWeight.value = DEFAULT_FONT_WEIGHT;
      timeSize.value = DEFAULT_TIME_SIZE;
      dateSize.value = DEFAULT_DATE_SIZE;

      applyTheme();
      loadGoogleFont(DEFAULT_CLOCK_FONT);
    } catch (error) {
      console.error('Ошибка сброса настроек:', error);
      throw error;
    }
  }

  loadSettings();
  watch(theme, applyTheme);

  return {
    backgroundImage,
    theme,
    searchEngines,
    enabledEngines,
    setBackgroundImage,
    setTheme,
    toggleSearchEngine,
    updateSearchEnginesOrder,
    loadSettings,
    clockFontFamily,
    clockColor,
    showDate,
    showSeconds,
    timeFormat,
    dateFormat,
    overlayOpacity,
    fontWeight,
    timeSize,
    dateSize,
    setClockFontFamily,
    setClockColor,
    setShowDate,
    setShowSeconds,
    setTimeFormat,
    setDateFormat,
    setOverlayOpacity,
    setFontWeight,
    setTimeSize,
    setDateSize,
    applyClockSettings,
    showClock,
    setShowClock,
    showSearchBar,
    setShowSearchBar,
    resetAllSettings,
  };
});