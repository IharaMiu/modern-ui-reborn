import { getHostDocument, getHostStorage, getHostWindow, type HostMomentLike, type HostSillyTavernContext } from './host-context';
import { SCRIPT_NAME } from './store';

export const RECENT_CHAT_LIMIT = 15;

export type RecentChat = {
  file_name: string;
  chat_name?: string;
  file_size?: string;
  chat_items?: number;
  mes?: string;
  last_mes?: string;
  avatar?: string;
  char_thumbnail?: string;
  char_name?: string;
  date_short?: string;
  date_long?: string;
  group?: string;
  is_group?: boolean;
  pinned?: boolean;
};

export type ActiveEntityKey = string | number | object | null | undefined;

export type HostNavigationBridge = {
  openGroupById: (group_id: string) => Promise<boolean>;
  setActiveCharacter: (entity_or_key?: ActiveEntityKey) => void;
  setActiveGroup: (entity_or_key?: ActiveEntityKey) => void;
};

type HostMainModule = {
  selectCharacterById: typeof SillyTavern.selectCharacterById;
  isGenerating: () => boolean;
  isChatSaving: boolean;
  setActiveCharacter: HostNavigationBridge['setActiveCharacter'];
  setActiveGroup: HostNavigationBridge['setActiveGroup'];
};

type HostGroupModule = {
  openGroupChat: typeof SillyTavern.openGroupChat;
  openGroupById: HostNavigationBridge['openGroupById'];
};

export function getContext(): HostSillyTavernContext {
  const host_win = getHostWindow();
  const st = host_win.SillyTavern ?? (typeof SillyTavern !== 'undefined' ? (SillyTavern as unknown as HostSillyTavernContext) : undefined);
  let ctx: HostSillyTavernContext | undefined;
  if (typeof st?.getContext === 'function') {
    try {
      ctx = (st.getContext as () => HostSillyTavernContext)();
    } catch {
      ctx = undefined;
    }
  }
  if (!ctx || typeof ctx !== 'object') {
    ctx = (st ?? host_win) as HostSillyTavernContext;
  }
  if (!Array.isArray(ctx.characters)) {
    ctx.characters = getCharacterList();
  }
  if (!Array.isArray(ctx.groups)) {
    ctx.groups = getGroupList();
  }
  if (ctx.characterId === undefined) {
    ctx.characterId = (host_win.this_chid ?? host_win.characterId) as string | number | null | undefined;
  }
  if (ctx.groupId === undefined) {
    ctx.groupId = (host_win.selected_group ?? host_win.groupId) as string | number | null | undefined;
  }
  if (typeof ctx.getCurrentChatId !== 'function') {
    ctx.getCurrentChatId = () => {
      const fn = host_win.getCurrentChatId as (() => string | undefined) | undefined;
      return fn?.() ?? (host_win.selected_and_active_chat as string | undefined);
    };
  }
  return ctx;
}

export function createHostNavigationBridge(): { get: () => Promise<HostNavigationBridge>; destroy: () => void } {
  let bridge_promise: Promise<HostNavigationBridge> | undefined;
  let destroyed = false;

  const loadBridge = async (): Promise<HostNavigationBridge> => {
    const host_window = getHostWindow() as unknown as Window & { Function: FunctionConstructor };
    const host_base_url = getHostDocument().baseURI || host_window.location.href;
    const main_module_url = new URL('script.js', host_base_url).href;
    const group_module_url = new URL('scripts/group-chats.js', host_base_url).href;
    const HostFunction = host_window.Function;
    const importModules = HostFunction(
      'mainModuleUrl',
      'groupModuleUrl',
      'return Promise.all([import(mainModuleUrl), import(groupModuleUrl)]);',
    ) as (mainModuleUrl: string, groupModuleUrl: string) => Promise<[unknown, unknown]>;
    const [main_unknown, group_unknown] = await importModules(main_module_url, group_module_url);
    const main = main_unknown as Partial<HostMainModule>;
    const group = group_unknown as Partial<HostGroupModule>;

    if (
      typeof main.selectCharacterById !== 'function' ||
      typeof main.isGenerating !== 'function' ||
      typeof main.isChatSaving !== 'boolean' ||
      typeof main.setActiveCharacter !== 'function' ||
      typeof main.setActiveGroup !== 'function' ||
      typeof group.openGroupChat !== 'function' ||
      typeof group.openGroupById !== 'function'
    ) {
      throw new Error('当前 SillyTavern 缺少最近聊天所需的导航能力。');
    }

    if (destroyed) {
      throw new DOMException('导航桥已销毁。', 'AbortError');
    }

    const isGenerating = main.isGenerating;
    const setActiveCharacter = main.setActiveCharacter;
    const setActiveGroup = main.setActiveGroup;
    const openGroupById = group.openGroupById;
    const assertCanNavigate = () => {
      if (main.isChatSaving) {
        throw new Error('聊天仍在保存，请稍后再切换。');
      }
      if (isGenerating()) {
        throw new Error('正在生成回复，当前不能切换聊天。');
      }
    };

    return {
      openGroupById: async group_id => {
        assertCanNavigate();
        return openGroupById(group_id);
      },
      setActiveCharacter: entity_or_key => {
        assertCanNavigate();
        setActiveCharacter(entity_or_key);
      },
      setActiveGroup: entity_or_key => {
        assertCanNavigate();
        setActiveGroup(entity_or_key);
      },
    };
  };

  return {
    get: () => {
      if (destroyed) {
        return Promise.reject(new DOMException('导航桥已销毁。', 'AbortError'));
      }
      bridge_promise ??= loadBridge().catch(error => {
        bridge_promise = undefined;
        throw error;
      });
      return bridge_promise;
    },
    destroy: () => {
      destroyed = true;
      bridge_promise = undefined;
    },
  };
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function getPinnedChats(): Array<Pick<RecentChat, 'group' | 'avatar' | 'file_name'>> {
  const host_win = getHostWindow();
  const context = host_win.SillyTavern?.getContext?.();
  const storage = (host_win.SillyTavern?.accountStorage ??
    context?.accountStorage ??
    host_win.accountStorage ??
    getHostStorage()) as { getItem?: (key: string) => string | null } | null | undefined;
  const raw_value = storage?.getItem?.('pinnedChats');
  if (typeof raw_value !== 'string') {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw_value);
    if (!parsed || typeof parsed !== 'object') {
      return [];
    }
    return Object.values(parsed).filter((value): value is Pick<RecentChat, 'group' | 'avatar' | 'file_name'> => {
      if (!value || typeof value !== 'object') {
        return false;
      }
      const item = value as Record<string, unknown>;
      return typeof item.file_name === 'string';
    });
  } catch (error) {
    console.warn(`[${SCRIPT_NAME}] 读取最近聊天置顶状态失败。`, error);
    return [];
  }
}

export function getCharacterList(): Array<Record<string, unknown>> {
  const host_win = getHostWindow();
  const st = host_win.SillyTavern;
  const context = st?.getContext?.();
  if (Array.isArray(context?.characters)) return context.characters;
  if (Array.isArray(host_win.characters)) return host_win.characters;
  if (Array.isArray(st?.characters)) return st.characters as Array<Record<string, unknown>>;
  return [];
}

export function getGroupList(): Array<Record<string, unknown>> {
  const host_win = getHostWindow();
  const st = host_win.SillyTavern;
  const context = st?.getContext?.();
  if (Array.isArray(context?.groups)) return context.groups;
  if (Array.isArray(host_win.groups)) return host_win.groups;
  if (Array.isArray(st?.groups)) return st.groups as Array<Record<string, unknown>>;
  return [];
}

export function findCharacterByAvatar(avatar: string | undefined): Record<string, unknown> | undefined {
  if (!avatar) {
    return undefined;
  }
  return getCharacterList().find(character => character?.avatar === avatar);
}

export function findGroupById(group_id: string | undefined): Record<string, unknown> | undefined {
  if (!group_id) {
    return undefined;
  }
  return getGroupList().find(group => group?.id === group_id);
}

export function safeTimestampToMoment(timestamp: string | number | undefined): HostMomentLike | undefined {
  if (!timestamp) return undefined;
  const host_win = getHostWindow();
  const context = host_win.SillyTavern?.getContext?.();
  const fn = host_win.SillyTavern?.timestampToMoment ?? context?.timestampToMoment;
  if (typeof fn === 'function') {
    try {
      return fn(timestamp);
    } catch (error) {
      console.warn('[现代化界面] timestampToMoment 调用失败，尝试回退到 moment。', error);
    }
  }
  const momentFn = host_win.moment;
  if (typeof momentFn === 'function') {
    try {
      return momentFn(timestamp);
    } catch (error) {
      console.warn('[现代化界面] moment 解析时间戳失败。', error);
    }
  }
  return undefined;
}

export function safeGetThumbnailUrl(type: string, url: string | undefined): string {
  if (!url) return 'img/groupchat.png';
  const host_win = getHostWindow();
  const context = host_win.SillyTavern?.getContext?.();
  const fn = host_win.SillyTavern?.getThumbnailUrl ?? context?.getThumbnailUrl ?? host_win.getThumbnailUrl;
  if (typeof fn === 'function') {
    try {
      return fn(type, url);
    } catch (error) {
      console.warn('[现代化界面] getThumbnailUrl 调用失败，使用回退路径。', error);
    }
  }
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) {
    return url;
  }
  return `/characters/${encodeURIComponent(url)}`;
}

export function formatRecentChat(raw_chat: RecentChat): RecentChat | undefined {
  const character = findCharacterByAvatar(raw_chat.avatar);
  const group = findGroupById(raw_chat.group);
  if (!character && !group) {
    return undefined;
  }

  const chat_name = raw_chat.chat_name ?? raw_chat.file_name.replace(/\.jsonl$/i, '');
  const moment = safeTimestampToMoment(raw_chat.last_mes);
  let date_short = '';
  let date_long = '';
  if (moment?.format) {
    try {
      date_short = moment.format('l');
      date_long = moment.format('LL LT');
    } catch (error) {
      console.warn('[现代化界面] moment 格式化日期失败。', error);
    }
  } else if (raw_chat.last_mes) {
    try {
      const d = new Date(raw_chat.last_mes);
      if (!isNaN(d.getTime())) {
        date_short = d.toLocaleDateString();
        date_long = d.toLocaleString();
      }
    } catch (error) {
      console.warn('[现代化界面] 原生 Date 格式化日期失败。', error);
    }
  }

  return {
    ...raw_chat,
    chat_name,
    char_name: String(character?.name ?? group?.name ?? ''),
    char_thumbnail: character
      ? safeGetThumbnailUrl('avatar', typeof character.avatar === 'string' ? character.avatar : undefined)
      : 'img/groupchat.png',
    date_short,
    date_long,
    is_group: !!group,
    avatar: raw_chat.avatar ?? '',
    group: raw_chat.group ?? '',
    pinned: Boolean(raw_chat.pinned),
    mes: raw_chat.mes ?? '',
    chat_items: raw_chat.chat_items ?? 0,
    file_size: raw_chat.file_size ?? '',
    last_mes: raw_chat.last_mes ?? '',
  };
}

export function getSTRequestHeaders(): Record<string, string> {
  const host_win = getHostWindow();
  const context = host_win.SillyTavern?.getContext?.();
  const stGetHeaders = host_win.SillyTavern?.getRequestHeaders as (() => Record<string, string>) | undefined;
  if (typeof stGetHeaders === 'function') {
    return stGetHeaders();
  }
  if (typeof context?.getRequestHeaders === 'function') {
    return context.getRequestHeaders();
  }
  if (typeof host_win.getRequestHeaders === 'function') {
    return host_win.getRequestHeaders();
  }
  return {
    'Content-Type': 'application/json',
    'X-CSRF-Token': typeof host_win.token === 'string' ? host_win.token : '',
  };
}

export async function fetchRecentChats(signal: AbortSignal): Promise<RecentChat[]> {
  const response = await fetch('/api/chats/recent', {
    method: 'POST',
    headers: getSTRequestHeaders(),
    body: JSON.stringify({ max: RECENT_CHAT_LIMIT, pinned: getPinnedChats() }),
    cache: 'no-cache',
    signal,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .map(chat => formatRecentChat(chat as RecentChat))
    .filter((chat): chat is RecentChat => chat !== undefined)
    .slice(0, RECENT_CHAT_LIMIT);
}

export function normalizeChatId(value: string | undefined): string {
  return (value ?? '').replace(/\.jsonl$/i, '');
}

export async function characterChatExists(avatar: string, target_chat_id: string): Promise<boolean> {
  const response = await fetch('/api/characters/chats', {
    method: 'POST',
    headers: getSTRequestHeaders(),
    body: JSON.stringify({ avatar_url: avatar, simple: true }),
    cache: 'no-cache',
  });
  if (!response.ok) {
    throw new Error(`读取角色聊天列表失败（HTTP ${response.status}）`);
  }

  const data: unknown = await response.json();
  if (!data || typeof data !== 'object') {
    return false;
  }
  const items = Array.isArray(data) ? data : Object.values(data);
  return items.some(item => {
    if (!item || typeof item !== 'object') {
      return false;
    }
    const record = item as Record<string, unknown>;
    const file_id = typeof record.file_id === 'string' ? record.file_id : undefined;
    const file_name = typeof record.file_name === 'string' ? record.file_name : undefined;
    return normalizeChatId(file_id ?? file_name) === target_chat_id;
  });
}

export function isCurrentChat(chat: RecentChat): boolean {
  const context = getContext();
  const target_chat_id = normalizeChatId(chat.chat_name ?? chat.file_name);
  if (!target_chat_id || normalizeChatId(context.getCurrentChatId?.()) !== target_chat_id) {
    return false;
  }

  if (chat.is_group && chat.group) {
    return String(context.groupId ?? '') === chat.group;
  }
  if (!chat.avatar || context.groupId) {
    return false;
  }
  const characters = Array.isArray(context.characters) ? context.characters : getCharacterList();
  const character_id = characters.findIndex(character => character?.avatar === chat.avatar);
  return character_id !== -1 && String(context.characterId) === String(character_id);
}
