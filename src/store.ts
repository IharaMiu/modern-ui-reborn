import { klona } from 'klona';
import { defineStore } from 'pinia';
import { computed, ref, watchEffect } from 'vue';
import { z } from 'zod';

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

export type ModernLayoutSettings = z.infer<typeof ModernLayoutSettings>;
export const ModernLayoutSettings = z
  .object({
    enabled: z.boolean().default(true).catch(true),
    desktopTwoColumn: z.boolean().default(true).catch(true),
    desktopDockedDrawer: z.boolean().default(false).catch(false),
    leftSidebarWidth: z
      .number()
      .min(LEFT_SIDEBAR_WIDTH_MIN)
      .max(LEFT_SIDEBAR_WIDTH_MAX)
      .default(DEFAULT_LEFT_SIDEBAR_WIDTH)
      .catch(DEFAULT_LEFT_SIDEBAR_WIDTH),
    overlayPanelWidth: z
      .number()
      .min(OVERLAY_PANEL_WIDTH_MIN)
      .default(DEFAULT_OVERLAY_PANEL_WIDTH)
      .catch(DEFAULT_OVERLAY_PANEL_WIDTH),
    mainChatMaxWidth: z
      .number()
      .min(0)
      .default(DEFAULT_MAIN_CHAT_MIN_WIDTH)
      .catch(DEFAULT_MAIN_CHAT_MIN_WIDTH),
    floatingChatInput: z.boolean().default(true).catch(true),
    singleLineChatInput: z.boolean().default(false).catch(false),
    inputBottomGap: z
      .number()
      .min(INPUT_BOTTOM_GAP_MIN)
      .max(INPUT_BOTTOM_GAP_MAX)
      .default(DEFAULT_INPUT_BOTTOM_GAP)
      .catch(DEFAULT_INPUT_BOTTOM_GAP),
    inputSideGap: z
      .number()
      .min(INPUT_SIDE_GAP_MIN)
      .max(INPUT_SIDE_GAP_MAX)
      .default(DEFAULT_INPUT_SIDE_GAP)
      .catch(DEFAULT_INPUT_SIDE_GAP),
    quickReplyCollapsed: z.boolean().default(false).catch(false),
    reduceMotion: z.boolean().default(false).catch(false),
    reduceAdvancedEffects: z.boolean().default(false).catch(false),
    modernWorldInfoEditor: z.boolean().default(true).catch(true),
    modernWorldSelect: z.boolean().default(true).catch(true),
    modernCharacterManagement: z.boolean().default(true).catch(true),
    modernPersonaManagement: z.boolean().default(true).catch(true),
    modernPresetEditor: z.boolean().default(false).catch(false),
    modernExtensionSettings: z.boolean().default(true).catch(true),
  })
  .default({});

function getWindowObject(): any {
  return typeof window !== 'undefined' ? window : globalThis;
}

function getSillyTavernContext() {
  return getWindowObject().SillyTavern?.getContext?.() || {};
}

function getExtensionSettings(): Record<string, any> {
  const win = getWindowObject();
  if (!win.extension_settings) {
    win.extension_settings = getSillyTavernContext().extensionSettings ?? {};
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
  const raw_settings: Record<string, any> =
    stored && typeof stored === 'object' ? klona(stored) : {};

  if (raw_settings.desktopTwoColumn === undefined && typeof raw_settings.desktopThreeColumn === 'boolean') {
    raw_settings.desktopTwoColumn = raw_settings.desktopThreeColumn;
  }
  // 旧版默认宽度 340 迁到 360；其余数值统一夹到合法区间，避免越界值被 zod 打回默认值。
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
    ...(typeof current === 'object' && current !== null ? current : {}),
    ...klona(settingsToSave),
  };

  const win = getWindowObject();
  const context = getSillyTavernContext();
  if (typeof win.saveSettingsDebounced === 'function') {
    win.saveSettingsDebounced();
  } else if (typeof context.saveSettingsDebounced === 'function') {
    context.saveSettingsDebounced();
  }
}

export const useModernLayoutStore = defineStore(SCRIPT_NAME, () => {
  const win = getWindowObject();
  const settings = ref(readSettings());
  // 初始快照用于跳过“挂载即写回”：宿主还没把 extension_settings 灌进来时，
  // 这里读到的是一份默认值，直接持久化会把用户已存的设置冲掉。
  let last_persisted = JSON.stringify(settings.value);

  const es = win.eventSource ?? win.SillyTavern?.getContext?.()?.eventSource;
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
