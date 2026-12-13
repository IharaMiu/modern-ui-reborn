import { klona } from 'klona';
import { defineStore } from 'pinia';
import { computed, ref, watchEffect } from 'vue';
import { getHostSillyTavernContext, getHostWindow, saveHostSettingsDebounced } from './host-context.ts';

export const SCRIPT_NAME = '现代化界面';
export const EXTENSION_SETTINGS_KEY = 'modern_ui';

const LEGACY_DEFAULT_LEFT_SIDEBAR_WIDTH = 340;
export const DEFAULT_LEFT_SIDEBAR_WIDTH = 360;
export const LEFT_SIDEBAR_WIDTH_MIN = 320;
export const LEFT_SIDEBAR_WIDTH_MAX = 460;
export const DEFAULT_OVERLAY_PANEL_WIDTH = 960;
export const OVERLAY_PANEL_WIDTH_MIN = 720;
export const DEFAULT_MAIN_CHAT_MIN_WIDTH = 960;
export const DEFAULT_INPUT_BOTTOM_GAP = 15;
export const INPUT_BOTTOM_GAP_MIN = 0;
export const INPUT_BOTTOM_GAP_MAX = 120;
export const DEFAULT_INPUT_SIDE_GAP = 16;
export const INPUT_SIDE_GAP_MIN = 0;
export const INPUT_SIDE_GAP_MAX = 80;

export interface ModernLayoutSettings {
  enabled: boolean;
  desktopTwoColumn: boolean;
  desktopDockedDrawer: boolean;
  leftSidebarWidth: number;
  overlayPanelWidth: number;
  mainChatMaxWidth: number;
  floatingChatInput: boolean;
  singleLineChatInput: boolean;
  inputBottomGap: number;
  inputSideGap: number;
  quickReplyCollapsed: boolean;
  reduceMotion: boolean;
  reduceAdvancedEffects: boolean;
  modernWorldInfoEditor: boolean;
  modernWorldSelect: boolean;
  modernCharacterManagement: boolean;
  modernPersonaManagement: boolean;
  modernPresetEditor: boolean;
  modernExtensionSettings: boolean;
}

function parseBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function parseNumberInRange(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  if (value < min || value > max) {
    return fallback;
  }
  return value;
}

/**
 * 零依赖设置解析器（替代 zod），显著降低扩展包体并保持完全一致的默认值与越界回退语义。
 */
export const ModernLayoutSettings = {
  parse(input: unknown): ModernLayoutSettings {
    const raw = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
    return {
      enabled: parseBool(raw.enabled, true),
      desktopTwoColumn: parseBool(raw.desktopTwoColumn, true),
      desktopDockedDrawer: parseBool(raw.desktopDockedDrawer, false),
      leftSidebarWidth: parseNumberInRange(
        raw.leftSidebarWidth,
        LEFT_SIDEBAR_WIDTH_MIN,
        LEFT_SIDEBAR_WIDTH_MAX,
        DEFAULT_LEFT_SIDEBAR_WIDTH,
      ),
      overlayPanelWidth: parseNumberInRange(
        raw.overlayPanelWidth,
        OVERLAY_PANEL_WIDTH_MIN,
        Number.MAX_SAFE_INTEGER,
        DEFAULT_OVERLAY_PANEL_WIDTH,
      ),
      mainChatMaxWidth: parseNumberInRange(
        raw.mainChatMaxWidth,
        0,
        Number.MAX_SAFE_INTEGER,
        DEFAULT_MAIN_CHAT_MIN_WIDTH,
      ),
      floatingChatInput: parseBool(raw.floatingChatInput, true),
      singleLineChatInput: parseBool(raw.singleLineChatInput, false),
      inputBottomGap: parseNumberInRange(
        raw.inputBottomGap,
        INPUT_BOTTOM_GAP_MIN,
        INPUT_BOTTOM_GAP_MAX,
        DEFAULT_INPUT_BOTTOM_GAP,
      ),
      inputSideGap: parseNumberInRange(
        raw.inputSideGap,
        INPUT_SIDE_GAP_MIN,
        INPUT_SIDE_GAP_MAX,
        DEFAULT_INPUT_SIDE_GAP,
      ),
      quickReplyCollapsed: parseBool(raw.quickReplyCollapsed, false),
      reduceMotion: parseBool(raw.reduceMotion, false),
      reduceAdvancedEffects: parseBool(raw.reduceAdvancedEffects, false),
      modernWorldInfoEditor: parseBool(raw.modernWorldInfoEditor, true),
      modernWorldSelect: parseBool(raw.modernWorldSelect, true),
      modernCharacterManagement: parseBool(raw.modernCharacterManagement, true),
      modernPersonaManagement: parseBool(raw.modernPersonaManagement, true),
      modernPresetEditor: parseBool(raw.modernPresetEditor, false),
      modernExtensionSettings: parseBool(raw.modernExtensionSettings, true),
    };
  },
};

function getExtensionSettings(): Record<string, unknown> {
  const win = getHostWindow();
  if (!win.extension_settings) {
    win.extension_settings = getHostSillyTavernContext().extensionSettings ?? {};
  }
  return win.extension_settings;
}

function clampNumber(value: unknown, min: number, max: number): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return undefined;
  }
  return Math.min(Math.max(value, min), max);
}

export function readSettings(): ModernLayoutSettings {
  const ext_settings = getExtensionSettings();
  const stored = ext_settings[EXTENSION_SETTINGS_KEY];
  const raw_settings: Record<string, unknown> =
    stored && typeof stored === 'object' ? klona(stored as Record<string, unknown>) : {};

  if (raw_settings.desktopTwoColumn === undefined && typeof raw_settings.desktopThreeColumn === 'boolean') {
    raw_settings.desktopTwoColumn = raw_settings.desktopThreeColumn;
  }
  // 旧版默认宽度 340 迁到 360；其余数值统一夹到合法区间，避免越界值被打回默认值。
  if (raw_settings.leftSidebarWidth === LEGACY_DEFAULT_LEFT_SIDEBAR_WIDTH) {
    raw_settings.leftSidebarWidth = DEFAULT_LEFT_SIDEBAR_WIDTH;
  }
  const ranges: Array<[string, number, number]> = [
    ['leftSidebarWidth', LEFT_SIDEBAR_WIDTH_MIN, LEFT_SIDEBAR_WIDTH_MAX],
    ['overlayPanelWidth', OVERLAY_PANEL_WIDTH_MIN, Number.MAX_SAFE_INTEGER],
    ['mainChatMaxWidth', 0, Number.MAX_SAFE_INTEGER],
    ['inputBottomGap', INPUT_BOTTOM_GAP_MIN, INPUT_BOTTOM_GAP_MAX],
    ['inputSideGap', INPUT_SIDE_GAP_MIN, INPUT_SIDE_GAP_MAX],
  ];
  for (const [key, min, max] of ranges) {
    const clamped = clampNumber(raw_settings[key], min, max);
    if (clamped !== undefined) {
      raw_settings[key] = clamped;
    }
  }

  return ModernLayoutSettings.parse(raw_settings);
}

export function persistSettings(settingsToSave: ModernLayoutSettings) {
  const ext_settings = getExtensionSettings();
  const current = ext_settings[EXTENSION_SETTINGS_KEY];
  ext_settings[EXTENSION_SETTINGS_KEY] = {
    ...(typeof current === 'object' && current !== null ? (current as Record<string, unknown>) : {}),
    ...klona(settingsToSave),
  };

  saveHostSettingsDebounced();
}

export const useModernLayoutStore = defineStore(SCRIPT_NAME, () => {
  const win = getHostWindow();
  const settings = ref(readSettings());
  // 初始快照用于跳过“挂载即写回”：宿主还没把 extension_settings 灌进来时，
  // 这里读到的是一份默认值，直接持久化会把用户已存的设置冲掉。
  let last_persisted = JSON.stringify(settings.value);

  const es = win.eventSource ?? getHostSillyTavernContext().eventSource;
  const onSettingsLoaded = () => {
    settings.value = readSettings();
  };
  es?.on?.('settings_loaded', onSettingsLoaded);

  const is_active = computed(() => settings.value.enabled);
  const should_use_two_column = computed(() => is_active.value && settings.value.desktopTwoColumn);

  watchEffect(() => {
    const valid_settings = ModernLayoutSettings.parse(klona(settings.value));
    const serialized = JSON.stringify(valid_settings);
    if (serialized === last_persisted) {
      return;
    }
    last_persisted = serialized;
    persistSettings(valid_settings);
  });

  function resetSettings() {
    settings.value = ModernLayoutSettings.parse({});
  }

  function disableModernLayout() {
    settings.value = { ...settings.value, enabled: false };
  }

  function destroy() {
    if (typeof es?.removeListener === 'function') {
      es.removeListener('settings_loaded', onSettingsLoaded);
    } else if (typeof es?.off === 'function') {
      es.off('settings_loaded', onSettingsLoaded);
    }
  }

  return {
    settings,
    is_active,
    should_use_two_column,
    resetSettings,
    disableModernLayout,
    destroy,
  };
});
