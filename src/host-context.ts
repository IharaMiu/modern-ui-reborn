export interface HostToastr {
  info?: (message: string, title?: string) => void;
  success?: (message: string, title?: string) => void;
  warning?: (message: string, title?: string) => void;
  error?: (message: string, title?: string) => void;
}

export interface HostEventSource {
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  off?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
  emit?: (event: string, ...args: unknown[]) => unknown;
}

export interface HostMomentLike {
  format?: (pattern: string) => string;
}

export interface HostSillyTavernContext {
  extensionSettings?: Record<string, unknown>;
  saveSettingsDebounced?: () => void;
  eventSource?: HostEventSource;
  characters?: Array<Record<string, unknown>>;
  groups?: Array<Record<string, unknown>>;
  groupId?: string | number | null;
  characterId?: string | number | null;
  chatId?: string | null;
  getCurrentChatId?: () => string | undefined;
  getRequestHeaders?: () => Record<string, string>;
  getThumbnailUrl?: (type: string, url: string) => string;
  timestampToMoment?: (timestamp: string | number) => HostMomentLike | undefined;
  openCharacterChat?: (fileName: string) => Promise<void>;
  openGroupChat?: (groupId: string, fileName: string) => Promise<void>;
  selectCharacterById?: (id: string | number) => Promise<void>;
  [key: string]: unknown;
}

export interface HostSillyTavern {
  getContext?: () => HostSillyTavernContext;
  getThumbnailUrl?: (type: string, url: string) => string;
  timestampToMoment?: (timestamp: string | number) => HostMomentLike | undefined;
  [key: string]: unknown;
}

export interface HostExtensionWindow extends Window {
  SillyTavern?: HostSillyTavern;
  extension_settings?: {
    modern_ui?: Record<string, unknown>;
    [key: string]: unknown;
  };
  saveSettingsDebounced?: () => void;
  eventSource?: HostEventSource;
  toastr?: HostToastr;
  moment?: (timestamp: string | number) => HostMomentLike | undefined;
  getRequestHeaders?: () => Record<string, string>;
  getThumbnailUrl?: (type: string, url: string) => string;
  characters?: Array<Record<string, unknown>>;
  groups?: Array<Record<string, unknown>>;
  [key: string]: unknown;
}

export function getHostDocument(): Document {
  return document;
}

export function getHostWindow(): HostExtensionWindow & typeof globalThis {
  return (typeof window !== 'undefined' ? window : globalThis) as unknown as HostExtensionWindow & typeof globalThis;
}

export function getHostSillyTavernContext(): HostSillyTavernContext {
  return getHostWindow().SillyTavern?.getContext?.() ?? {};
}

export function getHostModernUiSettings(): Record<string, unknown> | undefined {
  return getHostWindow().extension_settings?.modern_ui;
}

export function saveHostSettingsDebounced(): void {
  const win = getHostWindow();
  if (typeof win.saveSettingsDebounced === 'function') {
    win.saveSettingsDebounced();
    return;
  }
  const ctx = getHostSillyTavernContext();
  if (typeof ctx.saveSettingsDebounced === 'function') {
    ctx.saveSettingsDebounced();
  }
}

export function getHostStorage(): Storage | null {
  try {
    return getHostWindow().localStorage ?? null;
  } catch {
    return null;
  }
}
