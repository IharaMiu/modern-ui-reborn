import { watch } from 'vue';

import { getHostDocument, getHostWindow } from './host-context';
import { trackHostPointerDrag } from './pointer-drag';
import { trackCodeMirrorDeletion } from './code-mirror-deletion';
import { hasNewerPresetEdits, savePresetAndCheck } from './native-save-feedback';
import {
  applySingleSelectConstraint,
  assignToGroup,
  buildPromptList,
  buildPromptListSignature,
  cleanupGroups,
  createGroup,
  ensurePromptGroups,
  findGroupOf,
  getDescendantGroupIds,
  getExclusiveSiblings,
  getGroupPromptIds,
  getPromptGroups,
  insertOrderEntries,
  moveOrderEntries,
  moveOrderEntriesOneStep,
  removeGroup,
  reparentGroup,
  type GroupRow,
  type HostPrompt,
  type ListRow,
  type PromptGroupData,
  type PromptGroupSettings,
  type PromptOrderEntry,
  type PromptRow,
} from './preset-prompt-model';
import type { useModernLayoutStore } from './store';

type Store = ReturnType<typeof useModernLayoutStore>;

export type HostPromptManager = {
  activeCharacter: { id?: unknown; name?: string } | null;
  configuration: { prefix: string; promptOrder?: { strategy?: string; dummyId?: unknown } };
  serviceSettings: PromptGroupSettings & {
    prompts: HostPrompt[];
    prompt_order?: Array<{ character_id: unknown; order: PromptOrderEntry[] }>;
    [key: string]: unknown;
  };
  tokenUsage?: number;
  tokenHandler?: { getCounts?: () => Record<string, number | null | undefined> };
  getPromptOrderForCharacter(character: unknown): PromptOrderEntry[];
  removePromptOrderForCharacter(character: unknown): void;
  addPromptOrderForCharacter(character: unknown, order: PromptOrderEntry[]): void;
  getPromptById(identifier: string): HostPrompt | null;
  addPrompt(prompt: Partial<HostPrompt>, identifier: string): void;
  isPromptDeletionAllowed(prompt: HostPrompt): boolean;
  isPromptEditAllowed(prompt: HostPrompt): boolean;
  isPromptToggleAllowed(prompt: HostPrompt): boolean;
  loadPromptIntoEditForm(prompt: HostPrompt): void;
  updatePromptWithPromptEditForm(prompt: HostPrompt): void;
  updateQuickEdit?(identifier: string, prompt: HostPrompt): void;
  saveServiceSettings(): unknown;
  render(afterTryGenerate?: boolean): unknown;
  getUuidv4?(): string;
  messages?: { hasItemWithIdentifier(identifier: string): boolean; getItemByIdentifier(identifier: string): unknown } | null;
  loadMessagesIntoInspectForm?(messages: unknown): void;
  clearInspectForm?(): void;
  handleImport?(event?: Event): unknown;
  handleFullExport?(event?: Event): unknown;
  handleCharacterReset?(event?: Event): unknown;
};

export type PresetEditorHost = {
  getPromptManager(): HostPromptManager | null;
  getPreset?(): unknown;
  savePreset?(name: string, data: unknown): Promise<unknown>;
  /** 导入到的模块实例与页面不同源时为 true：只接管 DOM，禁止一切数据写入。 */
  detached?: boolean;
  detachedReason?: string;
};

export type PresetEditorOptions = {
  loadHost?: () => Promise<PresetEditorHost>;
  checkDirty?: () => boolean | null;
};

type PresetTab = 'params' | 'prompts' | 'advanced';

type EditorView = 'edit' | 'preview';

type MovedNode = {
  marker: Comment;
  node: HTMLElement;
  originalDisplay?: { value: string; priority: string };
};

type DropTarget = {
  anchorId: string;
  placement: 'before' | 'after';
  groupId: string | null;
};

const PANEL_CLASS = 'th-modern-preset-enabled';
const PANEL_TAB_ATTRIBUTE = 'data-th-preset-tab';
const PROMPT_SECTION_CLASS = 'th-modern-preset-pm-section';
const NARROW_CLASS = 'th-modern-pm-narrow';
const DETAIL_OPEN_CLASS = 'th-modern-pm-detail-open';
const TAB_STORAGE_KEY = 'th-modern-preset-tab';
const LIST_WIDTH_STORAGE_KEY = 'th-modern-preset-list-width';
const LIST_MIN_WIDTH = 180;
const EDITOR_MIN_WIDTH = 260;
const RESIZER_WIDTH = 10;
const RESIZER_KEY_STEP = 24;
const COLLAPSED_STORAGE_PREFIX = 'th-modern-preset-collapsed:';
const PRESET_RECOVERY_KEY = 'th-modern-preset-recovery';
const QUICK_EDIT_PROMPTS = ['main', 'nsfw', 'jailbreak'];
const EDITOR_APPLY_DELAY = 400;
const DIRTY_CHECK_DELAY = 800;
const DIRTY_POLL_INTERVAL = 5000;
const NARROW_WIDTH = 800;
const DRAG_THRESHOLD = 4;
const AUTO_SCROLL_EDGE = 48;
/** 缩进以「层级 × 步长」表达（--th-modern-pm-indent-level × --th-modern-pm-indent-step），折叠动画与键盘折叠共用同一套变量。 */
const INDENT_STEP_REM = 1;
const LONG_PRESS_DELAY = 450;
const LONG_PRESS_TOLERANCE = 8;
const MULTISELECT_CLASS = 'is-multiselect';
const pendingPresetSaves = new Set<string>();

const ROLE_LABELS: Record<string, string> = { system: '系统', user: '用户', assistant: 'AI' };

/** 触发时机兜底列表；宿主 <select multiple> 存在时以其 option 为准。 */
const DEFAULT_INJECTION_TRIGGERS = ['normal', 'continue', 'regenerate', 'swipe', 'quiet'];
const TRIGGER_LABELS: Record<string, string> = {
  normal: '正常',
  continue: '继续',
  regenerate: '重新生成',
  swipe: '滑动',
  quiet: '静默',
};

function normalizeTriggers(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item.length > 0) : [];
}

/** 只读模式（模块身份自检失败）下拦截写操作并提示原因。 */
function denyMutation(editor: unknown): boolean {
  const state = editor as { dataDetached?: boolean; detachedReason?: string; window?: Window } | null;
  if (!state?.dataDetached) return false;
  (state.window as any)?.toastr?.warning?.(
    `只读模式：${state.detachedReason || '未能确认与宿主提示词模块同源'}，修改不会写入宿主。`,
  );
  return true;
}

/** 兼容 Map / 数组 / 字典三种 promptSources 结构，取出某个条目的来源名称。 */
function readPromptSource(sources: unknown, identifier: string): string {
  const pick = (value: unknown): string => {
    if (typeof value === 'string') return value.trim();
    if (value && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      for (const key of ['source', 'name', 'label', 'extension', 'title']) {
        const candidate = record[key];
        if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
      }
    }
    return '';
  };

  try {
    if (!sources || typeof sources !== 'object') return '';
    const container = sources as { get?: unknown };
    if (typeof container.get === 'function') return pick((container.get as (key: string) => unknown)(identifier));
    if (Array.isArray(sources)) {
      for (const item of sources) {
        if (item && typeof item === 'object' && (item as Record<string, unknown>).identifier === identifier) return pick(item);
      }
      return '';
    }
    return pick((sources as Record<string, unknown>)[identifier]);
  } catch {
    return '';
  }
}

const TABS: Array<{ id: PresetTab; label: string }> = [
  { id: 'params', label: '参数' },
  { id: 'prompts', label: '提示词' },
  { id: 'advanced', label: '高级' },
];

const ICON_MAP: Record<string, string> = {
  'bi-arrow-clockwise': 'fa-solid fa-rotate',
  'bi-arrow-counterclockwise': 'fa-solid fa-arrow-rotate-left',
  'bi-arrow-left': 'fa-solid fa-arrow-left',
  'bi-box-arrow-in-down': 'fa-solid fa-file-import',
  'bi-box-arrow-right': 'fa-solid fa-arrow-right-from-bracket',
  'bi-box-arrow-up': 'fa-solid fa-file-export',
  'bi-check2-square': 'fa-solid fa-square-check',
  'bi-check-all': 'fa-solid fa-check-double',
  'bi-check-lg': 'fa-solid fa-check',
  'bi-chevron-down': 'fa-solid fa-chevron-down',
  'bi-chevron-right': 'fa-solid fa-chevron-right',
  'bi-files': 'fa-solid fa-copy',
  'bi-folder': 'fa-solid fa-folder',
  'bi-folder2-open': 'fa-solid fa-folder-open',
  'bi-folder-plus': 'fa-solid fa-folder-plus',
  'bi-folder-x': 'fa-solid fa-folder-minus',
  'bi-grip-vertical': 'fa-solid fa-grip-vertical',
  'bi-pin-angle-fill': 'fa-solid fa-thumbtack',
  'bi-plus-lg': 'fa-solid fa-plus',
  'bi-search': 'fa-solid fa-magnifying-glass',
  'bi-three-dots': 'fa-solid fa-ellipsis',
  'bi-toggle-off': 'fa-solid fa-toggle-off',
  'bi-toggle-on': 'fa-solid fa-toggle-on',
  'bi-trash3': 'fa-solid fa-trash-can',
  'bi-x-lg': 'fa-solid fa-xmark',
};

function getIconClass(name: string): string {
  return ICON_MAP[name] ?? (name.startsWith('fa-') ? name : `fa-solid ${name}`);
}

function readStorage(key: string): string | null {
  try {
    return getHostWindow().localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    const storage = getHostWindow().localStorage;
    if (value === null) {
      storage.removeItem(key);
    } else {
      storage.setItem(key, value);
    }
  } catch {
    /* 隐私模式或禁用站点数据时只保留本次会话的状态。 */
  }
}

function makeElement<K extends keyof HTMLElementTagNameMap>(
  document: Document,
  tag: K,
  className = '',
  text = '',
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function makeIconButton(document: Document, className: string, title: string, icon: string): HTMLButtonElement {
  const button = makeElement(document, 'button', `th-modern-pm-icon-button ${className}`.trim());
  button.type = 'button';
  button.title = title;
  button.setAttribute('aria-label', title);
  button.append(makeElement(document, 'i', getIconClass(icon)));
  return button;
}

function makeSwitch(document: Document, checked: boolean | 'mixed', title: string): HTMLButtonElement {
  const toggle = makeElement(document, 'button', 'th-modern-pm-toggle');
  toggle.type = 'button';
  toggle.setAttribute('role', 'switch');
  // role=switch 只接受 true/false；半开状态用 data-mixed 交给 CSS 表现。
  toggle.setAttribute('aria-checked', checked === 'mixed' ? 'false' : String(checked));
  toggle.toggleAttribute('data-mixed', checked === 'mixed');
  toggle.setAttribute('aria-label', checked === 'mixed' ? `${title}（部分开启）` : title);
  toggle.title = title;
  return toggle;
}

function moveNode(node: HTMLElement, target: HTMLElement): MovedNode {
  const originalDisplay = node.style
    ? {
        value: node.style.getPropertyValue('display'),
        priority: node.style.getPropertyPriority('display'),
      }
    : undefined;
  const marker = node.ownerDocument.createComment('th-modern-preset');
  node.before(marker);
  target.append(node);
  return { marker, node, originalDisplay };
}

function restoreMovedNode(move: MovedNode | undefined, fallback?: (node: HTMLElement) => void): void {
  if (!move) return;
  if (move.marker.parentNode) {
    move.marker.parentNode.insertBefore(move.node, move.marker);
  } else if (fallback) {
    fallback(move.node);
  }
  move.marker.remove();
}

function restoreInlineDisplay(
  node: HTMLElement | null | undefined,
  original?: { value: string; priority: string },
): void {
  if (!node?.style) return;
  if (original && original.value) {
    node.style.setProperty('display', original.value, original.priority);
  } else {
    node.style.removeProperty('display');
  }
}

function getPromptName(prompt: HostPrompt | null, identifier: string): string {
  return prompt?.name?.trim() || identifier;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * FNV-1a 指纹：脏检查只需要「和上次比一样不一样」，
 * 把整份预设拼成 JSON 字符串再比较会在长预设上反复分配几 MB 临时对象。
 */
function hashSnapshot(parts: string[]): string {
  let hash = 0x811c9dc5;
  for (const part of parts) {
    for (let index = 0; index < part.length; index += 1) {
      hash ^= part.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193);
    }
    // 字段分隔，避免 "ab"+"c" 与 "a"+"bc" 撞成同一个指纹。
    hash = Math.imul(hash ^ 0x1f, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/**
 * 页面实际加载的模块 URL（可能带 ?v= 版本参数或被 asset 协议改写）。
 * 用它 import 才能命中 ESM 同 URL 单例，拿回宿主那个活对象。
 */
function findLoadedModuleUrl(hostWindow: Window, fileName: string): string | null {
  try {
    const entries = hostWindow.performance?.getEntriesByType?.('resource') ?? [];
    const suffix = `/scripts/${fileName}`;
    for (const entry of entries) {
      const name = (entry as PerformanceResourceTiming).name;
      if (typeof name !== 'string') continue;
      const path = name.split('?')[0].split('#')[0];
      if (path.endsWith(suffix)) return name;
    }
  } catch {
    /* 性能条目不可用时退回默认 URL */
  }
  return null;
}

/**
 * 一次性自检：import 回来的 promptManager 必须与页面正在使用的那个同源。
 * 不同源时写入的是一份幽灵 serviceSettings，生成时完全不受影响，必须降级。
 */
function verifyPromptManagerIdentity(
  pm: HostPromptManager | null,
  hostWindow: Window,
  document: Document,
): string | null {
  if (!pm) return null;

  try {
    const globalPm = (hostWindow as any).promptManager;
    if (globalPm && globalPm !== pm) {
      return '导入的提示词模块实例与页面全局 promptManager 不是同一个对象';
    }

    const prefix = pm.configuration?.prefix ?? 'completion_';
    const container = typeof document?.getElementById === 'function' ? document.getElementById(`${prefix}prompt_manager`) : null;
    const rows = container ? container.querySelectorAll('li').length : 0;
    if (rows > 0) {
      let prompts = 0;
      try {
        prompts = pm.serviceSettings?.prompts?.length ?? 0;
      } catch {
        return '导入的提示词模块读取条目数据时抛错，判定为不同源实例';
      }
      if (prompts === 0) {
        return `页面已渲染 ${rows} 行条目，但导入的模块条目数据为空`;
      }
      // 排序读空很常见（未选角色 / 空角色），只有确实存在活动角色时才算证据，
      // 否则会把正常模块误降级成只读。
      if (pm.activeCharacter) {
        try {
          const order = pm.getPromptOrderForCharacter(pm.activeCharacter);
          if (Array.isArray(order) && order.length === 0) {
            return `页面已渲染 ${rows} 行条目，但导入的模块排序数据为空`;
          }
        } catch {
          /* 个别分支对空角色不友好，读取失败不作判定 */
        }
      }
    }
  } catch {
    /* 探测手段不可用时不判定为不同源，避免误降级 */
  }
  return null;
}

async function loadDefaultHost(): Promise<PresetEditorHost> {
  const hostWindow = getHostWindow() as Window & { Function: FunctionConstructor };
  const hostDocument = getHostDocument();
  const base = hostDocument.baseURI || hostWindow.location.href;
  const url = findLoadedModuleUrl(hostWindow, 'openai.js') ?? new URL('scripts/openai.js', base).href;
  try {
    const importModule = hostWindow.Function('url', 'return import(url);') as (url: string) => Promise<unknown>;
    const module = (await importModule(url)) as { promptManager?: HostPromptManager | null; getChatCompletionPreset?: () => unknown };
    const presetManagerUrl = findLoadedModuleUrl(hostWindow, 'preset-manager.js') ?? new URL('scripts/preset-manager.js', base).href;
    let presetManager: { getPresetManager?: (api: string) => {
      savePreset?: (name: string, data: unknown, options: { skipUpdate: boolean }) => Promise<unknown>;
      getPresetList?: () => { presets: unknown[]; preset_names: Record<string, number> };
    } | null } = {};
    try {
      presetManager = await importModule(presetManagerUrl) as typeof presetManager;
    } catch (error) {
      console.warn('[现代化预设] 无法加载宿主预设保存接口：', presetManagerUrl, error);
    }
    const detachedReason = verifyPromptManagerIdentity(module.promptManager ?? null, hostWindow, hostDocument);
    if (detachedReason) {
      console.warn('[现代化预设] 提示词模块身份自检失败，已降级为只读模式：', detachedReason, url);
    }
    return {
      getPromptManager: () => module.promptManager ?? (hostWindow as any).promptManager ?? null,
      getPreset: module.getChatCompletionPreset,
      detached: Boolean(detachedReason),
      detachedReason: detachedReason ?? undefined,
      savePreset: detachedReason ? undefined : presetManager.getPresetManager && (async (name, data) => {
        const manager = presetManager.getPresetManager?.('openai');
        if (!manager?.savePreset || !manager.getPresetList) throw new Error('宿主未提供预设保存接口');
        // 宿主默认会重新应用已保存的预设，覆盖等待期间的编辑或切换。
        await manager.savePreset(name, data, { skipUpdate: true });
        const { presets, preset_names } = manager.getPresetList();
        if (Object.hasOwn(preset_names, name)) presets[preset_names[name]] = data;
      }),
    };
  } catch (error) {
    console.warn('[现代化预设] 无法加载宿主提示词接口：', url, error);
    return { getPromptManager: () => (hostWindow as any).promptManager ?? null };
  }
}

export class PresetEditor {
  private readonly document = getHostDocument();
  private readonly window = getHostWindow();
  private readonly customCheckDirty?: () => boolean | null;
  private host?: PresetEditorHost;
  private hostLoading = false;
  private scheduledSync = 0;

  private panel?: HTMLElement;
  private toolbar?: HTMLElement;
  private presetsMove?: MovedNode;
  private pinMove?: MovedNode;
  private readonly tabButtons = new Map<PresetTab, HTMLButtonElement>();
  private dirtyBadge?: HTMLElement;
  private saveButton?: HTMLButtonElement;
  private promptSection?: HTMLElement;

  private shell?: HTMLElement;
  private body?: HTMLElement;
  private resizer?: HTMLElement;
  private list?: HTMLElement;
  private dropLine?: HTMLElement;
  private editorHeader?: HTMLElement;
  private editorExtra?: HTMLElement;
  private editorBody?: HTMLElement;
  private editorPlaceholder?: HTMLElement;
  private editAreaMove?: MovedNode;
  private inspectMove?: MovedNode;
  private multiButton?: HTMLButtonElement;
  private batchBar?: HTMLElement;
  private batchCount?: HTMLElement;
  private tokenTotal?: HTMLElement;
  private resizeObserver?: ResizeObserver;

  private isSwitchingPreset = false;
  private presetSwitchTimer = 0;
  /** 宿主模块身份自检失败：只接管 DOM，禁止任何数据写入。 */
  private dataDetached = false;
  private detachedReason = '';
  private detachedNotice?: HTMLElement;
  private sourceCacheKey = '';
  private sourceCacheText = '';
  private readonly observer: MutationObserver;
  private observedPanel?: HTMLElement;
  private observedSettings?: HTMLElement;
  private observedContainer?: HTMLElement;

  private tab: PresetTab;
  private search = '';
  private onlyEnabled = false;
  private unusedOpen = false;
  private selected = new Set<string>();
  private activeId: string | null = null;
  private activeGroupId: string | null = null;
  private anchorId: string | null = null;
  private editingId: string | null = null;
  /** 表单载入时的条目对象；切换预设后同 id 会换成新对象，需要重新载入。 */
  private editingPrompt: HostPrompt | null = null;
  private detailOpen = false;
  private collapsed = new Map<string, boolean>();
  private collapsedKey = '';
  private rows: ListRow[] = [];
  private visibleRows: ListRow[] = [];
  private renderedRows = new Map<ListRow, HTMLElement>();
  private promptContents: HostPrompt['content'][] = [];
  private unusedSection?: HTMLElement;
  private editorHeaderSignature = '';
  private groups: PromptGroupData[] = [];
  private orderMap = new Map<string, PromptOrderEntry>();
  /** 列表渲染输入签名；没变化时 sync 不重建 DOM。 */
  private listSignature = '';
  private suppressEditorEvents = false;
  private applyTimer = 0;
  private dirtyTimer = 0;
  private dirtyInterval = 0;
  private dirty: boolean | null = null;
  // 本地编辑在宿主确认保存或切换预设前不能被快照轮询清除。
  private localDirty = false;
  private editRevision = 0;
  private stopSaveFeedback?: () => void;
  private presetSelectCleanup?: () => void;
  private editorApplyPending = false;
  private stopDrag?: () => void;
  private stopResize?: () => void;
  private listWidthPx: number | null = null;
  private autoScrollFrame = 0;
  private multiSelect = false;
  private longPress?: { timer: number; x: number; y: number; pointerId: number };
  private suppressNextClick = false;
  private editorView: EditorView = 'edit';
  /** 当前预览所用的消息对象；没变时不重绘，保留已展开的消息。 */
  private previewSource: unknown = undefined;

  /** 基准干净快照，用于零误报判断未保存修改。 */
  private lastCleanSnapshot = '';
  private baselineStale = false;
  private boundHostEvents: Array<{ event: string; handler: (...args: any[]) => void }> = [];
  private destroyed = false;

  constructor(
    private readonly store: Store,
    private readonly options: PresetEditorOptions = {},
  ) {
    this.customCheckDirty = options.checkDirty;
    const stored = readStorage(TAB_STORAGE_KEY);
    this.tab = TABS.some(tab => tab.id === stored) ? (stored as PresetTab) : 'params';
    const storedWidth = Number(readStorage(LIST_WIDTH_STORAGE_KEY));
    if (Number.isFinite(storedWidth) && storedWidth >= LIST_MIN_WIDTH) {
      this.listWidthPx = Math.round(storedWidth);
    }
    const HostMutationObserver = (this.window as Window & { MutationObserver: typeof MutationObserver })
      .MutationObserver;
    this.observer = new HostMutationObserver(mutations => {
      const panel = this.observedPanel;
      const isOpen = panel?.classList.contains('openDrawer');
      if (this.dirtyInterval && !isOpen) this.stopDirtyPolling();
      if (isOpen && mutations.some(mutation => mutation.target === panel && !mutation.oldValue?.split(/\s+/).includes('openDrawer'))) {
        this.sync();
        return;
      }
      if (!isOpen) {
        // 抽屉关闭时忽略 #completion_prompt_manager 内部重绘（例如聊天发消息/重算 Token），
        // 仅标记签名失效，等用户打开抽屉时再一次性渲染。
        const touchedPanelOrSettings = mutations.some(
          mutation => mutation.target === panel || mutation.target === this.observedSettings,
        );
        if (!touchedPanelOrSettings) {
          this.listSignature = '';
          return;
        }
      }
      this.scheduleSync();
    });
    this.bindHostEventListeners();
  }

  readonly scheduleSync = (delay = 120): void => {
    if (this.destroyed || this.isInternalCommitting) return;
    if (this.scheduledSync) {
      this.window.clearTimeout(this.scheduledSync);
      this.scheduledSync = 0;
    }
    this.scheduledSync = this.window.setTimeout(() => {
      this.scheduledSync = 0;
      if (!this.isInternalCommitting) this.sync();
    }, delay);
  };

  destroy(): void {
    this.destroyed = true;
    if (this.scheduledSync) {
      this.window.clearTimeout(this.scheduledSync);
      this.scheduledSync = 0;
    }
    if (this.presetSwitchTimer) {
      this.window.clearTimeout(this.presetSwitchTimer);
      this.presetSwitchTimer = 0;
    }
    this.unbindHostEventListeners();
    this.observer.disconnect();
    this.observedPanel = undefined;
    this.observedSettings = undefined;
    this.observedContainer = undefined;
    this.teardown();
  }

  private get promptManager(): HostPromptManager | null {
    return this.host?.getPromptManager() ?? null;
  }


  private bindHostEventListeners(): void {
    const eventSource = this.hostEventSource;
    if (!eventSource || typeof eventSource.on !== 'function') return;

    const onPresetBefore = () => {
      if (!this.flushEditorApply()) {
        // 写回失败时只把草稿留到本机，不再弹 prompt 打断切换流程。
        const prefix = this.promptManager?.configuration?.prefix ?? 'completion_';
        const field = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_prompt`) as HTMLTextAreaElement | null;
        if (field) {
          let savedRecovery = false;
          try {
            this.window.localStorage.setItem(PRESET_RECOVERY_KEY, field.value);
            savedRecovery = true;
          } catch (error) {
            console.warn('[现代化界面] 保存预设恢复草稿到 localStorage 失败。', error);
            try {
              this.window.localStorage.removeItem(PRESET_RECOVERY_KEY);
              this.window.localStorage.setItem(PRESET_RECOVERY_KEY, field.value);
              savedRecovery = true;
            } catch {
              /* 隐私模式或存储配额不足，无法持久化草稿 */
            }
          }
          const message = savedRecovery
            ? '切换前内容写回失败，草稿已保存在本机浏览器（键名 th-modern-preset-recovery）。'
            : '切换前内容写回失败，且浏览器本地存储不可用，请手动备份当前编辑内容。';
          (this.window as any).toastr?.error?.(message);
        }
        this.editorApplyPending = false;
      }
      this.cancelSaveFeedback();
      this.isSwitchingPreset = true;
      this.activeId = null;
      this.activeGroupId = null;
      this.anchorId = null;
      this.selected.clear();
      this.editingId = null;
      this.editingPrompt = null;
      if (this.presetSwitchTimer) this.window.clearTimeout(this.presetSwitchTimer);
      this.presetSwitchTimer = this.window.setTimeout(() => {
        this.isSwitchingPreset = false;
        this.presetSwitchTimer = 0;
        this.shell?.classList.remove('is-loading-preset');
        this.listSignature = '';
        if (this.panel?.classList.contains('openDrawer')) {
          this.scheduleSync(0);
        }
      }, 1500);
      if (this.shell) {
        this.shell.classList.add('is-loading-preset');
      }
    };

    const scheduleHostRefresh = (resetBaseline: boolean, clearEditingPrompt = false) => {
      try {
        if (clearEditingPrompt) this.editingPrompt = null;
        if (resetBaseline) this.baselineStale = true;
        this.listSignature = '';
        // 抽屉关闭时跳过全量快照哈希和列表 DOM 重建，避免切聊天/切预设在后台卡顿。
        if (!this.panel?.classList.contains('openDrawer')) {
          return;
        }
        // 合并宿主连续派发的双事件（如 oai_preset_changed_after + preset_changed / chatLoaded + chat_id_changed）。
        this.scheduleSync(16);
      } catch (error) {
        console.error('[现代化预设] 预设切换刷新异常：', error);
      }
    };

    const onPresetChanged = () => {
      this.isSwitchingPreset = false;
      this.editRevision++;
      if (this.presetSwitchTimer) this.window.clearTimeout(this.presetSwitchTimer);
      this.presetSwitchTimer = 0;
      if (this.shell) {
        this.shell.classList.remove('is-loading-preset');
      }
      this.activeId = null;
      this.activeGroupId = null;
      this.anchorId = null;
      this.selected.clear();
      this.editingId = null;
      this.editingPrompt = null;
      scheduleHostRefresh(true);
    };

    const onImportReady = () => {
      scheduleHostRefresh(true, true);
    };

    const onChatChanged = () => {
      scheduleHostRefresh(!this.localDirty);
    };

    const events: Array<[string, (...args: any[]) => void]> = [
      ['oai_preset_changed_before', onPresetBefore],
      ['oai_preset_changed_after', onPresetChanged],
      ['preset_changed', onPresetChanged],
      ['oai_preset_import_ready', onImportReady],
      ['main_api_changed', () => this.sync()],
      ['chatLoaded', onChatChanged],
      ['chat_id_changed', onChatChanged],
    ];

    for (const [event, handler] of events) {
      eventSource.on(event, handler);
      this.boundHostEvents.push({ event, handler });
    }
  }

  private unbindHostEventListeners(): void {
    const eventSource = this.hostEventSource;
    if (!eventSource || typeof eventSource.removeListener !== 'function') return;

    for (const { event, handler } of this.boundHostEvents) {
      try {
        eventSource.removeListener(event, handler);
      } catch {
        /* 忽略宿主可能解绑失败 */
      }
    }
    this.boundHostEvents = [];
  }

  private get hostEventSource() {
    const win = this.window as any;
    return win.eventSource ?? win.SillyTavern?.getContext?.()?.eventSource;
  }

  private isChatCompletionApi(): boolean {
    const mainApiSelect = this.document.getElementById('main_api') as HTMLSelectElement | null;
    if (mainApiSelect?.value) {
      return mainApiSelect.value === 'openai';
    }
    const win = this.window as any;
    return (win.SillyTavern?.getContext?.()?.mainApi || win.main_api) === 'openai';
  }

  private sync(): void {
    if (!this.store.is_active || !this.store.settings.modernPresetEditor) {
      this.observe(undefined, undefined, undefined);
      this.teardown();
      return;
    }

    if (!this.host) {
      this.ensureHost();
      return;
    }

    const panel = this.document.getElementById('left-nav-panel') ?? undefined;
    const settings = this.document.getElementById('openai_settings') ?? undefined;
    const container = this.document.getElementById('completion_prompt_manager') ?? undefined;
    this.observe(panel, settings, container);

    const presetsBlock = this.document.getElementById('respective-presets-block');
    const pm = this.promptManager;
    const isChatCompletion = this.isChatCompletionApi();
    if (!isChatCompletion) {
      this.teardown();
      return;
    }

    if (!panel || !presetsBlock || !settings || !container || !pm) {
      return;
    }

    const isPanelOpen = panel.classList.contains('openDrawer');

    this.panel = panel;
    panel.classList.toggle(PANEL_CLASS, true);
    this.ensurePanelPin(panel);
    this.ensureToolbar(presetsBlock);
    this.ensurePromptShell(container);
    this.applyTab();

    if (isPanelOpen) {
      if (this.baselineStale) {
        this.baselineStale = false;
        this.resetCleanBaseline();
      }
      this.loadCollapsed();
      this.groups = getPromptGroups(pm.serviceSettings);
      const nextSignature = this.buildListSignature();
      if (nextSignature !== this.listSignature ||
        (this.search && pm.serviceSettings.prompts.some((prompt, index) => prompt.content !== this.promptContents[index]))) {
        this.renderList(nextSignature);
      } else {
        this.syncEditor();
      }
      this.ensureDirtyPolling();
    } else {
      this.stopDirtyPolling();
    }
  }

  private ensureHost(): void {
    if (this.hostLoading) return;
    this.hostLoading = true;
    (this.options.loadHost ?? loadDefaultHost)()
      .then(host => {
        if (this.destroyed) return;
        this.host = host;
        this.dataDetached = Boolean(host.detached);
        this.detachedReason = host.detachedReason ?? '';
        if (this.dataDetached) {
          (this.window as any).toastr?.warning?.(
            `预设编辑器已进入只读模式：${this.detachedReason || '未能确认与宿主提示词模块同源'}。修改不会生效，请使用原生界面或刷新页面。`,
          );
        }
        this.resetCleanBaseline();
        this.scheduleSync();
      })
      .catch(error => {
        console.warn('[现代化界面] 预设界面无法读取酒馆提示词管理器，已保留原生界面。', error);
      })
      .finally(() => {
        this.hostLoading = false;
      });
  }

  private observe(
    panel: HTMLElement | undefined,
    settings: HTMLElement | undefined,
    container: HTMLElement | undefined,
  ): void {
    if (
      panel === this.observedPanel &&
      settings === this.observedSettings &&
      container === this.observedContainer
    ) {
      return;
    }
    this.observer.disconnect();
    this.observedPanel = panel;
    this.observedSettings = settings;
    this.observedContainer = container;
    if (panel) {
      this.observer.observe(panel, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    }
    if (settings) {
      this.observer.observe(settings, { attributes: true, attributeFilter: ['style'] });
    }
    if (container) {
      // 原生每次改动都会重绘这个容器，借此得知数据变化；不监听 characterData，避免 Token/计数文字更新造成抖动。
      this.observer.observe(container, { childList: true, subtree: true });
    }
  }

  private teardown(): void {
    this.cancelSaveFeedback();
    this.flushEditorApply();
    this.presetSelectCleanup?.();
    this.presetSelectCleanup = undefined;
    this.stopDrag?.();
    this.stopDrag = undefined;
    this.stopResize?.();
    this.stopResize = undefined;
    this.stopDirtyPolling();
    if (this.presetSwitchTimer) this.window.clearTimeout(this.presetSwitchTimer);
    this.presetSwitchTimer = 0;
    this.isSwitchingPreset = false;
    this.dirtyTimer = 0;
    this.dirtyInterval = 0;
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;

    this.cancelLongPress();
    const editAreaMove = this.editAreaMove;
    const inspectMove = this.inspectMove;
    restoreMovedNode(editAreaMove, node => {
      const popup = this.document.getElementById('completion_prompt_manager_popup');
      if (popup) popup.append(node);
    });
    this.editAreaMove = undefined;

    restoreMovedNode(inspectMove, node => {
      const popup = this.document.getElementById('completion_prompt_manager_popup');
      if (popup) popup.prepend(node);
    });
    this.inspectMove = undefined;
    this.resetRestoredPopupForms(editAreaMove, inspectMove);
    this.previewSource = undefined;

    // 绝对安全归位：确保 respective-presets-block 必定回到原生 ai_response_configuration 顶部
    const presetsBlock = this.presetsMove?.node ?? this.document.getElementById('respective-presets-block');
    restoreMovedNode(this.presetsMove, node => {
      const container = this.document.getElementById('ai_response_configuration');
      if (container) container.prepend(node);
    });
    this.presetsMove = undefined;

    if (presetsBlock && (this.toolbar?.contains(presetsBlock) || !presetsBlock.parentNode)) {
      const container = this.document.getElementById('ai_response_configuration');
      if (container) container.prepend(presetsBlock);
    }

    // 绝对安全归位：确保固定按钮回到原生父节点
    const pinNode = this.pinMove?.node ?? this.document.getElementById('lm_button_panel_pin_div');
    restoreMovedNode(this.pinMove, node => {
      const parent = this.document.getElementById('lm_button_panel_pin_div_parent') ?? this.document.getElementById('left-nav-panel');
      if (parent) parent.prepend(node);
    });
    this.pinMove = undefined;

    if (pinNode && (pinNode.parentElement?.classList.contains('th-modern-drawer-actions') || !pinNode.parentNode)) {
      const parent = this.document.getElementById('lm_button_panel_pin_div_parent') ?? this.document.getElementById('left-nav-panel');
      if (parent) parent.prepend(pinNode);
    }

    this.toolbar?.remove();
    this.toolbar = undefined;
    this.tabButtons.clear();
    this.shell?.remove();
    this.shell = undefined;
    this.body = undefined;
    this.resizer = undefined;
    this.list = undefined;
    this.unusedSection = undefined;
    this.renderedRows.clear();
    this.promptContents = [];
    this.editingId = null;
    this.editingPrompt = null;
    this.promptSection?.classList.remove(PROMPT_SECTION_CLASS);
    this.promptSection = undefined;
    this.panel?.classList.remove(PANEL_CLASS);
    this.panel?.removeAttribute(PANEL_TAB_ATTRIBUTE);
    this.panel = undefined;
  }

  private resetRestoredPopupForms(editAreaMove?: MovedNode, inspectMove?: MovedNode): void {
    const prefix = this.promptManager?.configuration?.prefix ?? 'completion_';
    const editArea = editAreaMove?.node ?? this.document.getElementById(`${prefix}prompt_manager_popup_edit`);
    if (editArea) {
      restoreInlineDisplay(editArea, editAreaMove?.originalDisplay);
      if ('inert' in editArea) {
        editArea.inert = false;
      }
      const forbidBlock =
        editArea.querySelector?.<HTMLElement>('[id$="prompt_manager_forbid_overrides_block"]') ??
        this.document.getElementById(`${prefix}prompt_manager_forbid_overrides_block`);
      if (forbidBlock?.style) {
        forbidBlock.style.removeProperty('display');
        forbidBlock.style.removeProperty('width');
        forbidBlock.style.removeProperty('flex');
      }
      const forbidInput =
        editArea.querySelector?.<HTMLElement>('[id$="prompt_manager_popup_entry_form_forbid_overrides"]') ??
        this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_forbid_overrides`);
      if (forbidInput?.style) {
        forbidInput.style.removeProperty('width');
        forbidInput.style.removeProperty('height');
        forbidInput.style.removeProperty('min-width');
        forbidInput.style.removeProperty('max-width');
        forbidInput.style.removeProperty('flex');
        forbidInput.style.removeProperty('transform');
      }
      const promptField = (editArea.querySelector?.<HTMLTextAreaElement>('textarea[id$="prompt_manager_popup_entry_form_prompt"]') ??
        this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_prompt`)) as HTMLTextAreaElement | null;
      if (promptField) {
        promptField.disabled = false;
      }
    }

    const inspectArea = inspectMove?.node ?? this.document.getElementById(`${prefix}prompt_manager_popup_inspect`);
    if (inspectArea) {
      restoreInlineDisplay(inspectArea, inspectMove?.originalDisplay);
    }
  }

  /* ---------- 顶部工具栏与标签页 ---------- */

  /** 面板固定按钮原本单独占一行，并入标题栏操作区。 */
  private ensurePanelPin(panel: HTMLElement): void {
    const pin = this.document.getElementById('lm_button_panel_pin_div');
    const actions = panel.querySelector<HTMLElement>(':scope > .th-modern-drawer-titlebar .th-modern-drawer-actions');
    if (this.pinMove && this.pinMove.marker.parentNode && this.pinMove.node === pin && pin?.parentElement === actions) return;
    restoreMovedNode(this.pinMove);
    this.pinMove = undefined;
    if (pin && actions) {
      const marker = this.document.createComment('th-modern-preset-pin');
      pin.before(marker);
      actions.prepend(pin);
      this.pinMove = { marker, node: pin };
    }
  }

  private ensureToolbar(presetsBlock: HTMLElement): void {
    if (this.toolbar?.isConnected && presetsBlock.parentElement === this.toolbar) return;

    const container = this.document.getElementById('ai_response_configuration');
    restoreMovedNode(this.presetsMove, node => {
      if (container) container.prepend(node);
    });
    this.presetsMove = undefined;

    if (this.toolbar && this.toolbar.contains(presetsBlock)) {
      if (container) container.prepend(presetsBlock);
    }
    this.toolbar?.remove();
    const toolbar = makeElement(this.document, 'div', 'th-modern-preset-toolbar');
    presetsBlock.before(toolbar);
    this.presetsMove = moveNode(presetsBlock, toolbar);

    // 监听预设下拉框选择改变，第一时间进入加载保护状态
    this.presetSelectCleanup?.();
    {
      let previousPreset = presetsBlock.querySelector<HTMLSelectElement>('#settings_preset_openai')?.value ?? '';
      const onPresetSelectChange = (event: Event) => {
        const presetSelect = event.target as HTMLSelectElement;
        if (!presetSelect.matches('#settings_preset_openai')) return;
        if (!this.flushEditorApply()) {
          event.stopImmediatePropagation();
          presetSelect.value = previousPreset;
          return;
        }
        previousPreset = presetSelect.value;
        this.isSwitchingPreset = true;
        this.activeId = null;
        this.activeGroupId = null;
        this.anchorId = null;
        this.selected.clear();
        this.editingId = null;
        this.editingPrompt = null;
        if (this.presetSwitchTimer) this.window.clearTimeout(this.presetSwitchTimer);
        this.presetSwitchTimer = this.window.setTimeout(() => {
          this.isSwitchingPreset = false;
          this.presetSwitchTimer = 0;
          this.shell?.classList.remove('is-loading-preset');
          this.listSignature = '';
          if (this.panel?.classList.contains('openDrawer')) {
            this.scheduleSync(0);
          }
        }, 1500);
        if (this.shell) {
          this.shell.classList.add('is-loading-preset');
        }
      };
      presetsBlock.addEventListener('change', onPresetSelectChange, true);
      this.presetSelectCleanup = () => presetsBlock.removeEventListener('change', onPresetSelectChange, true);
    }

    const tabsRow = makeElement(this.document, 'div', 'th-modern-preset-tabs');
    const tabList = makeElement(this.document, 'div', 'th-modern-preset-tablist');
    tabList.setAttribute('role', 'tablist');
    this.tabButtons.clear();
    for (const tab of TABS) {
      const button = makeElement(this.document, 'button', 'th-modern-preset-tab');
      button.type = 'button';
      button.setAttribute('role', 'tab');
      button.dataset.tab = tab.id;
      button.append(makeElement(this.document, 'span', '', tab.label));
      if (tab.id === 'prompts') {
        button.append(makeElement(this.document, 'span', 'th-modern-preset-tab-count'));
      }
      button.addEventListener('click', () => this.setTab(tab.id));
      tabList.append(button);
      this.tabButtons.set(tab.id, button);
    }

    const status = makeElement(this.document, 'div', 'th-modern-preset-status');
    this.dirtyBadge = makeElement(this.document, 'span', 'th-modern-preset-dirty');
    this.saveButton = makeElement(this.document, 'button', 'th-modern-preset-save menu_button', '保存预设');
    this.saveButton.type = 'button';
    this.saveButton.addEventListener('click', async () => {
      if (denyMutation(this)) return;
      // CodeMirror 的最新内容可能尚未触发 input，保存前必须主动写回。
      if (this.editingId && this.editorView === 'edit' && !this.applyEditor()) {
        (this.window as any).toastr?.error?.('条目内容未能写回，未发起预设保存，请查看控制台错误');
        return;
      }
      if (!this.flushEditorApply()) return;
      const getPresetName = () => (this.document.getElementById('settings_preset_openai') as HTMLSelectElement | null)?.selectedOptions[0]?.textContent;
      const preset = getPresetName();
      const host = this.host;
      const presetData = host?.getPreset?.();
      const toastr = (this.window as any).toastr;
      if (!preset?.trim() || !presetData || !host?.savePreset) {
        toastr?.error?.('宿主预设保存接口不可用，请使用原生保存按钮。');
        return;
      }
      if (pendingPresetSaves.has(preset)) {
        toastr?.info?.('此预设的上一次保存仍在等待宿主响应，请稍后再试。');
        return;
      }
      this.cancelSaveFeedback();
      const snapshot = this.takeSnapshot();
      const revision = this.editRevision;
      let active = true;
      const isCurrent = () => active && getPresetName() === preset;
      this.stopSaveFeedback = () => { active = false; };
      this.saveButton!.disabled = true;
      this.saveButton!.textContent = '保存中…';
      // shortcut: 宿主保存不能取消，等待请求结束后才能安全地重试同一预设。
      pendingPresetSaves.add(preset);
      try {
        const saved = await savePresetAndCheck(async () => {
          try {
            await host.savePreset!(preset, presetData);
          } finally {
            pendingPresetSaves.delete(preset);
          }
        }, isCurrent);
        if (saved && snapshot) {
          this.lastCleanSnapshot = snapshot;
          this.localDirty = hasNewerPresetEdits(revision, this.editRevision);
          this.runDirtyCheck();
          toastr?.success?.('预设已更新');
        }
      } catch (error) {
        console.error('[现代化预设] 保存失败', error);
        if (isCurrent()) {
          toastr?.error?.(error?.name === 'TimeoutError' ? '等待保存结果超时。可继续编辑，宿主响应后可再次保存。' : '预设保存失败，请重试。');
        }
      } finally {
        if (active) this.cancelSaveFeedback();
      }
    });
    status.append(this.dirtyBadge, this.saveButton);
    tabsRow.append(tabList, status);
    toolbar.append(tabsRow);
    this.toolbar = toolbar;
    this.renderDirty();
  }

  private cancelSaveFeedback(): void {
    this.stopSaveFeedback?.();
    this.stopSaveFeedback = undefined;
    if (this.saveButton) {
      this.saveButton.disabled = false;
      this.saveButton.textContent = '保存预设';
    }
  }

  private setTab(tab: PresetTab): void {
    if (this.tab === tab) return;
    if (!this.flushEditorApply()) return;
    this.tab = tab;
    writeStorage(TAB_STORAGE_KEY, tab);
    this.applyTab();
    if (tab === 'prompts') {
      this.activeId = null;
      this.activeGroupId = null;
      this.anchorId = null;
      this.clearSelection();
      this.updateNarrow();
    }
    this.panel?.querySelector('.scrollableInner')?.scrollTo({ top: 0 });
  }

  private applyTab(): void {
    this.panel?.setAttribute(PANEL_TAB_ATTRIBUTE, this.tab);
    for (const [id, button] of this.tabButtons) {
      const active = id === this.tab;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', String(active));
    }
  }

  /* ---------- 未保存快照对比与提示 ---------- */

  private getActiveCharacterTarget(): { id: unknown } | undefined {
    const pm = this.promptManager;
    if (!pm) return undefined;
    if (pm.activeCharacter && pm.getPromptOrderForCharacter(pm.activeCharacter)?.length) {
      return pm.activeCharacter as { id: unknown };
    }
    const dummyId = pm.configuration?.promptOrder?.dummyId;
    if (dummyId !== undefined && pm.getPromptOrderForCharacter({ id: dummyId })?.length) {
      return { id: dummyId };
    }
    if (Array.isArray(pm.serviceSettings?.prompt_order) && pm.serviceSettings.prompt_order.length > 0) {
      const valid = pm.serviceSettings.prompt_order.find(p => Array.isArray(p?.order) && p.order.length > 0);
      if (valid && valid.character_id !== undefined) {
        return { id: valid.character_id };
      }
    }
    return (pm.activeCharacter as { id: unknown }) ?? (dummyId !== undefined ? { id: dummyId } : undefined);
  }

  private takeSnapshot(): string {
    const pm = this.promptManager;
    if (!pm) return '';
    try {
      // 逐字段喂给指纹函数，避免先把整份预设拼成一个几 MB 的 JSON 字符串。
      const parts: string[] = [];
      for (const entry of this.getOrder()) {
        parts.push(entry.identifier, entry.enabled ? '1' : '0');
      }
      const sortedPrompts = [...(pm.serviceSettings.prompts || [])].sort((a, b) =>
        String(a.identifier).localeCompare(String(b.identifier)),
      );
      for (const prompt of sortedPrompts) {
        parts.push(
          prompt.identifier,
          prompt.name || '',
          prompt.role || 'system',
          prompt.content || '',
          prompt.system_prompt ? '1' : '0',
          prompt.marker ? '1' : '0',
          String(prompt.injection_position ?? 0),
          String(prompt.injection_depth ?? 0),
        );
      }
      const sortedGroups = [...(getPromptGroups(pm.serviceSettings) || [])].sort((a, b) =>
        String(a.id).localeCompare(String(b.id)),
      );
      for (const group of sortedGroups) {
        parts.push(
          group.id,
          group.name,
          [...(group.identifiers || [])].sort().join('\u0001'),
          group.parentId || '',
          group.single_select ? '1' : '0',
        );
      }

      // 预设本体只取「非条目」字段：条目与排序上面已经逐项算过了，
      // 把整份 serviceSettings（含全部正文）再序列化一遍纯属重复。
      const preset = (this.host?.getPreset?.() ?? pm.serviceSettings) as Record<string, unknown> | undefined;
      if (preset && typeof preset === 'object') {
        const { prompts: _prompts, prompt_order: _prompt_order, ...rest } = preset;
        parts.push(JSON.stringify(rest));
      }

      return hashSnapshot(parts);
    } catch {
      return '';
    }
  }

  public resetCleanBaseline(): void {
    this.cancelSaveFeedback();
    this.lastCleanSnapshot = this.takeSnapshot();
    this.localDirty = false;
    this.dirty = this.lastCleanSnapshot ? false : null;
    this.renderDirty();
  }

  private checkDirtyState(): boolean | null {
    if (this.customCheckDirty) {
      return this.customCheckDirty();
    }
    const current = this.takeSnapshot();
    if (!current || !this.lastCleanSnapshot) return null;
    return current !== this.lastCleanSnapshot;
  }

  private stopDirtyPolling(): void {
    if (this.dirtyInterval) {
      this.window.clearInterval(this.dirtyInterval);
      this.dirtyInterval = 0;
    }
    if (this.dirtyTimer) {
      this.window.clearTimeout(this.dirtyTimer);
      this.dirtyTimer = 0;
    }
  }

  private ensureDirtyPolling(): void {
    if (this.dirtyInterval) return;
    this.dirtyInterval = this.window.setInterval(() => {
      if (!this.panel?.classList.contains('openDrawer')) {
        this.stopDirtyPolling();
        return;
      }
      // 页面在后台隐藏或星仪引擎标记流式输出期间跳过脏检查，减少移动端与流式帧预算的无效唤醒。
      if (this.document.hidden || this.document.documentElement?.classList.contains('st-oce-streaming')) return;
      // 只有宿主数据真的变了才重建列表；否则每次心跳都跑一遍完整 sync 纯属空转。
      const hostChanged = !this.localDirty && !this.applyTimer && this.checkDirtyState() === true;
      this.runDirtyCheck();
      if (hostChanged) this.scheduleSync();
    }, DIRTY_POLL_INTERVAL);
    this.scheduleDirtyCheck();
  }

  readonly scheduleDirtyCheck = (delay = DIRTY_CHECK_DELAY): void => {
    if (!this.toolbar) return;
    this.window.clearTimeout(this.dirtyTimer);
    this.dirtyTimer = this.window.setTimeout(() => {
      this.dirtyTimer = 0;
      this.runDirtyCheck();
    }, delay);
  };

  private runDirtyCheck(): void {
    // 防抖期间表单可能尚未写回，不能用旧快照把状态误判为已保存。
    const dirty = this.localDirty || this.applyTimer ? true : this.checkDirtyState();
    if (dirty === this.dirty) return;
    this.dirty = dirty;
    this.renderDirty();
  }

  private renderDirty(): void {
    if (!this.dirtyBadge || !this.saveButton) return;
    const dirty = this.dirty === true;
    this.dirtyBadge.textContent = dirty ? '未保存的修改' : this.dirty === false ? '已保存' : '';
    this.dirtyBadge.classList.toggle('is-dirty', dirty);
    this.saveButton.classList.toggle('is-dirty', dirty);
  }

  /* ---------- 提示词页骨架 ---------- */

  private ensurePromptShell(container: HTMLElement): void {
    const section = this.findPromptSection(container);
    if (section !== this.promptSection) {
      this.promptSection?.classList.remove(PROMPT_SECTION_CLASS);
      this.promptSection = section ?? undefined;
      this.promptSection?.classList.add(PROMPT_SECTION_CLASS);
    }

    if (this.shell?.isConnected) {
      if (this.shell.previousElementSibling !== container) {
        container.after(this.shell);
      }
      return;
    }

    const shell = makeElement(this.document, 'div', 'th-modern-pm');
    container.after(shell);
    this.shell = shell;
    this.listSignature = '';
    shell.append(this.buildPromptToolbar(), this.buildBatchBar());
    if (this.dataDetached) {
      const notice = makeElement(this.document, 'div', 'th-modern-pm-detached-notice');
      notice.setAttribute('role', 'status');
      notice.textContent = `只读模式：${this.detachedReason || '未能确认与宿主提示词模块同源'}。这里只能查看，改动不会写入宿主。`;
      shell.append(notice);
      this.detachedNotice = notice;
      shell.classList.add('is-detached');
    }

    const body = makeElement(this.document, 'div', 'th-modern-pm-body');
    this.body = body;
    const list = makeElement(this.document, 'div', 'th-modern-pm-list');
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-multiselectable', 'true');
    list.tabIndex = 0;
    list.style.setProperty('--th-modern-pm-indent-step', `${INDENT_STEP_REM}rem`);
    list.addEventListener('click', this.handleListClick);
    list.addEventListener('pointerdown', this.handleListPointerDown);
    list.addEventListener('pointerdown', this.handleLongPressStart);
    list.addEventListener('pointermove', this.handleLongPressMove);
    list.addEventListener('pointerup', this.cancelLongPress);
    list.addEventListener('pointercancel', this.cancelLongPress);
    list.addEventListener('contextmenu', this.handleListContextMenu);
    list.addEventListener('keydown', this.handleListKeyDown);
    this.dropLine = makeElement(this.document, 'div', 'th-modern-pm-drop-line');
    this.list = list;

    const resizer = makeElement(this.document, 'div', 'th-modern-pm-resizer');
    resizer.setAttribute('role', 'separator');
    resizer.setAttribute('aria-orientation', 'vertical');
    resizer.setAttribute('aria-label', '拖动调整提示词列表与编辑区宽度（双击重置）');
    resizer.title = '拖动调整宽度（双击重置）';
    resizer.tabIndex = 0;
    resizer.addEventListener('pointerdown', this.handleResizerPointerDown);
    resizer.addEventListener('dblclick', this.handleResizerDoubleClick);
    resizer.addEventListener('keydown', this.handleResizerKeyDown);
    this.resizer = resizer;

    const editor = makeElement(this.document, 'section', 'th-modern-pm-editor');
    this.editorHeader = makeElement(this.document, 'div', 'th-modern-pm-editor-header');
    this.editorHeaderSignature = '';
    this.editorExtra = makeElement(this.document, 'div', 'th-modern-pm-editor-extra');
    this.editorBody = makeElement(this.document, 'div', 'th-modern-pm-editor-body');
    // 增强编辑器可能阻止事件冒泡，捕获阶段仍能检测到用户输入。
    this.editorBody.addEventListener('input', this.handleEditorInput, true);
    this.editorBody.addEventListener('change', this.handleEditorInput, true);
    this.editorBody.addEventListener('keydown', this.handleEditorKeyDown, true);
    this.editorBody.addEventListener('focusout', this.flushEditorApplyOnFocusOut, true);
    this.editorBody.addEventListener('click', this.handleEditorClick, true);
    this.editorPlaceholder = makeElement(this.document, 'div', 'th-modern-pm-editor-placeholder');
    editor.append(this.editorHeader, this.editorExtra, this.editorBody, this.editorPlaceholder);

    body.append(list, resizer, editor);
    shell.append(body);
    shell.classList.toggle(MULTISELECT_CLASS, this.multiSelect);
    this.applyListWidth();

    this.editingId = null;
    this.editingPrompt = null;
    const ResizeObserverCtor = (this.window as Window & { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
    this.resizeObserver?.disconnect();
    this.resizeObserver = ResizeObserverCtor ? new ResizeObserverCtor(() => this.updateNarrow()) : undefined;
    this.resizeObserver?.observe(shell);
    this.updateNarrow();
  }

  private findPromptSection(container: HTMLElement): HTMLElement | null {
    let node: HTMLElement | null = container;
    while (node?.parentElement && node.parentElement.id !== 'openai_settings') {
      node = node.parentElement;
    }
    return node?.parentElement ? node : null;
  }

  private updateNarrow(): void {
    if (!this.shell) return;
    const width = this.shell.getBoundingClientRect().width;
    const narrow = width > 0 && width < NARROW_WIDTH;
    this.shell.classList.toggle(NARROW_CLASS, narrow);
    this.shell.classList.toggle(DETAIL_OPEN_CLASS, narrow && this.detailOpen);
    // 宽屏把 ⋯ 里的次要动作摊平显示，窄屏才折叠成弹层。
    for (const details of this.shell.querySelectorAll<HTMLDetailsElement>('.th-modern-pm-editor-more')) {
      details.open = !narrow;
    }
    this.applyListWidth();
  }

  private clampListWidth(width: number, containerWidth?: number): number {
    const total = containerWidth ?? this.body?.getBoundingClientRect().width ?? 0;
    const max = total > LIST_MIN_WIDTH + EDITOR_MIN_WIDTH + RESIZER_WIDTH
      ? total - EDITOR_MIN_WIDTH - RESIZER_WIDTH
      : Math.max(LIST_MIN_WIDTH, width);
    return Math.round(Math.min(max, Math.max(LIST_MIN_WIDTH, width)));
  }

  private applyListWidth(containerWidth?: number): void {
    if (!this.body) return;
    if (this.listWidthPx === null) {
      this.body.style.removeProperty('--th-modern-pm-list-width');
      return;
    }
    const clamped = this.clampListWidth(this.listWidthPx, containerWidth);
    this.body.style.setProperty('--th-modern-pm-list-width', `${clamped}px`);
  }

  private readonly handleResizerPointerDown = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (!this.body || !this.list || !this.resizer) return;
    event.preventDefault();
    this.stopResize?.();
    const startX = event.clientX;
    const startWidth = this.list.getBoundingClientRect().width;
    const bodyWidth = this.body.getBoundingClientRect().width;
    this.body.classList.add('is-resizing');
    this.stopResize = trackHostPointerDrag({
      target: this.resizer,
      event,
      cursor: 'col-resize',
      onMove: moveEvent => {
        const nextWidth = this.clampListWidth(startWidth + (moveEvent.clientX - startX), bodyWidth);
        this.listWidthPx = nextWidth;
        this.applyListWidth(bodyWidth);
      },
      onStop: () => {
        this.body?.classList.remove('is-resizing');
        this.stopResize = undefined;
        if (this.listWidthPx !== null) {
          writeStorage(LIST_WIDTH_STORAGE_KEY, String(this.listWidthPx));
        }
      },
    });
  };

  private readonly handleResizerDoubleClick = (): void => {
    this.listWidthPx = null;
    this.applyListWidth();
    writeStorage(LIST_WIDTH_STORAGE_KEY, null);
  };

  private readonly handleResizerKeyDown = (event: KeyboardEvent): void => {
    if (!this.list || !this.body) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const current = this.listWidthPx ?? this.list.getBoundingClientRect().width;
      const delta = event.key === 'ArrowLeft' ? -RESIZER_KEY_STEP : RESIZER_KEY_STEP;
      this.listWidthPx = this.clampListWidth(current + delta);
      this.applyListWidth();
      writeStorage(LIST_WIDTH_STORAGE_KEY, String(this.listWidthPx));
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.handleResizerDoubleClick();
    }
  };

  private buildPromptToolbar(): HTMLElement {
    const toolbar = makeElement(this.document, 'div', 'th-modern-pm-toolbar');

    const searchBox = makeElement(this.document, 'label', 'th-modern-pm-search');
    searchBox.append(makeElement(this.document, 'i', getIconClass('bi-search')));
    const search = makeElement(this.document, 'input', 'text_pole');
    search.type = 'search';
    search.placeholder = '搜索条目名称或内容';
    search.value = this.search;
    search.addEventListener('input', () => {
      const query = search.value.trim().toLowerCase();
      if (query === this.search) return;
      this.search = query;
      this.renderFilteredRows();
    });
    searchBox.append(search);

    const onlyEnabled = makeElement(this.document, 'button', 'th-modern-pm-chip', '仅显示启用');
    onlyEnabled.type = 'button';
    onlyEnabled.setAttribute('aria-pressed', String(this.onlyEnabled));
    onlyEnabled.addEventListener('click', () => {
      this.onlyEnabled = !this.onlyEnabled;
      onlyEnabled.setAttribute('aria-pressed', String(this.onlyEnabled));
      this.renderFilteredRows();
    });

    const multi = makeElement(this.document, 'button', 'th-modern-pm-chip th-modern-pm-multi');
    multi.type = 'button';
    multi.title = '多选模式：单击条目即可勾选，手机上也可以长按条目进入';
    multi.append(makeElement(this.document, 'i', getIconClass('bi-check2-square')), makeElement(this.document, 'span', '', '多选'));
    multi.setAttribute('aria-pressed', String(this.multiSelect));
    multi.addEventListener('click', () => this.setMultiSelect(!this.multiSelect));
    this.multiButton = multi;

    this.tokenTotal = makeElement(this.document, 'span', 'th-modern-pm-token-total');

    const add = makeElement(this.document, 'button', 'th-modern-pm-add menu_button');
    add.type = 'button';
    add.append(makeElement(this.document, 'i', getIconClass('bi-plus-lg')), makeElement(this.document, 'span', '', '新增'));
    add.title = '在选中条目下方新增条目';
    add.addEventListener('click', () => this.addPromptEntry());

    const more = makeElement(this.document, 'details', 'th-modern-pm-more');
    const summary = makeElement(this.document, 'summary', 'th-modern-pm-icon-button');
    summary.title = '更多操作';
    summary.setAttribute('aria-label', '更多操作');
    summary.append(makeElement(this.document, 'i', getIconClass('bi-three-dots')));
    const menu = makeElement(this.document, 'div', 'th-modern-pm-menu');
    const menuItems: Array<[string, string, () => void]> = [
      ['bi-box-arrow-in-down', '导入条目', () => { if (!denyMutation(this)) this.promptManager?.handleImport?.(); }],
      ['bi-box-arrow-up', '导出条目', () => { if (!denyMutation(this)) this.promptManager?.handleFullExport?.(); }],
      ['bi-arrow-counterclockwise', '重置当前角色的排序', () => { if (!denyMutation(this)) this.promptManager?.handleCharacterReset?.(); }],
    ];
    for (const [icon, label, action] of menuItems) {
      const item = makeElement(this.document, 'button', 'th-modern-pm-menu-item');
      item.type = 'button';
      item.append(makeElement(this.document, 'i', getIconClass(icon)), makeElement(this.document, 'span', '', label));
      item.addEventListener('click', () => {
        more.open = false;
        action();
      });
      menu.append(item);
    }
    more.append(summary, menu);

    toolbar.append(searchBox, onlyEnabled, multi, this.tokenTotal, add, more);
    return toolbar;
  }

  private buildBatchBar(): HTMLElement {
    const bar = makeElement(this.document, 'div', 'th-modern-pm-batch');
    bar.hidden = true;
    this.batchCount = makeElement(this.document, 'span', 'th-modern-pm-batch-count');
    const actions: Array<[string, string, () => void]> = [
      ['bi-toggle-on', '开启', () => this.setEnabled([...this.selected], true)],
      ['bi-toggle-off', '关闭', () => this.setEnabled([...this.selected], false)],
      ['bi-folder-plus', '建组', () => void this.createGroupFromSelection()],
      ['bi-files', '复制', () => this.copyEntries([...this.selected])],
      ['bi-trash3', '删除', () => void this.deleteEntries([...this.selected])],
      ['bi-check-all', '全选', () => this.selectAllVisible()],
      ['bi-x-lg', '完成', () => this.clearSelection()],
    ];
    bar.append(this.batchCount);
    for (const [icon, label, action] of actions) {
      const button = makeElement(this.document, 'button', 'th-modern-pm-batch-button');
      button.type = 'button';
      button.append(makeElement(this.document, 'i', getIconClass(icon)), makeElement(this.document, 'span', '', label));
      button.addEventListener('click', action);
      bar.append(button);
    }
    this.batchBar = bar;
    return bar;
  }

  /* ---------- 列表渲染 ---------- */

  private getOrder(): PromptOrderEntry[] {
    const pm = this.promptManager;
    if (!pm) return [];
    const active = this.getActiveCharacterTarget();
    let order = pm.getPromptOrderForCharacter(active);
    if ((!order || !order.length) && Array.isArray(pm.serviceSettings?.prompt_order) && pm.serviceSettings.prompt_order.length > 0) {
      const firstValid = pm.serviceSettings.prompt_order.find(p => Array.isArray(p?.order) && p.order.length > 0);
      if (firstValid?.order) {
        order = firstValid.order;
      }
    }
    return order ?? [];
  }

  private getPrompt(identifier: string): HostPrompt | null {
    return this.promptManager?.getPromptById(identifier) ?? null;
  }

  private getGroup(groupId: string | null): PromptGroupData | undefined {
    return groupId ? this.groups.find(group => group.id === groupId) : undefined;
  }

  private loadCollapsed(): void {
    const presetName =
      this.document.querySelector<HTMLSelectElement>('#settings_preset_openai')?.selectedOptions[0]?.textContent ?? '';
    const key = `${COLLAPSED_STORAGE_PREFIX}${presetName}`;
    if (key === this.collapsedKey) return;
    this.collapsedKey = key;
    this.collapsed = new Map();
    try {
      const parsed = JSON.parse(readStorage(key) ?? '{}') as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        for (const [id, value] of Object.entries(parsed)) {
          if (typeof value === 'boolean') this.collapsed.set(id, value);
        }
      }
    } catch {
      /* 损坏的本地状态直接忽略。 */
    }
  }

  private isCollapsed(group: PromptGroupData): boolean {
    return this.collapsed.get(group.id) ?? !!group.collapsed;
  }

  private toggleCollapsed(groupId: string): void {
    const group = this.getGroup(groupId);
    if (!group) return;
    this.collapsed.set(groupId, !this.isCollapsed(group));
    writeStorage(this.collapsedKey, JSON.stringify(Object.fromEntries(this.collapsed)));
    this.renderList();
  }

  private matchesFilter(row: PromptRow): boolean {
    if (this.onlyEnabled && !row.enabled) return false;
    if (!this.search) return true;
    const name = getPromptName(row.prompt, row.identifier).toLowerCase();
    return name.includes(this.search) || (row.prompt?.content ?? '').toLowerCase().includes(this.search);
  }

  private computeVisibleRows(): ListRow[] {
    if (this.search || this.onlyEnabled) {
      // 筛选时忽略折叠，并保留命中条目所在的各级组标题。
      const groupIds = new Set<string>();
      const prompts = new Set<PromptRow>();
      for (const row of this.rows) {
        if (row.kind === 'prompt' && this.matchesFilter(row)) {
          prompts.add(row);
          row.ancestors.forEach(id => groupIds.add(id));
        }
      }
      return this.rows.filter(row => (row.kind === 'group' ? groupIds.has(row.group.id) : prompts.has(row)));
    }
    const collapsed = new Set(this.groups.filter(group => this.isCollapsed(group)).map(group => group.id));
    return this.rows.filter(row => !row.ancestors.some(id => collapsed.has(id)));
  }

  private buildListSignature(): string {
    const pm = this.promptManager;
    if (!pm) return '';
    return buildPromptListSignature(
      this.getOrder(), this.groups, pm.serviceSettings.prompts || [],
      pm.tokenHandler?.getCounts?.() ?? {}, pm.tokenUsage,
      this.collapsed, '', false,
    );
  }

  private renderList(precomputedSignature?: string): void {
    const pm = this.promptManager;
    const list = this.list;
    if (!pm || !list) return;

    this.loadCollapsed();
    const order = this.getOrder();
    this.orderMap = new Map(order.map(entry => [entry.identifier, entry]));
    this.groups = getPromptGroups(pm.serviceSettings);
    const prompts = new Map<string, HostPrompt>();
    this.promptContents = [];
    for (const prompt of pm.serviceSettings.prompts) {
      if (!prompts.has(prompt.identifier)) prompts.set(prompt.identifier, prompt);
      this.promptContents.push(prompt.content);
    }
    this.rows = buildPromptList(order, this.groups, identifier => prompts.get(identifier) ?? null);

    const known = new Set(order.map(entry => entry.identifier));
    for (const identifier of [...this.selected]) {
      if (!known.has(identifier)) this.selected.delete(identifier);
    }
    if (this.activeId && !known.has(this.activeId) && !this.getPrompt(this.activeId)) this.activeId = null;
    if (this.activeGroupId && !this.getGroup(this.activeGroupId)) this.activeGroupId = null;

    const counts = pm.tokenHandler?.getCounts?.() ?? {};
    // 只要有一个条目算出了 Token，就为所有行保留 Token 列，保证标签对齐。
    list.classList.toggle('has-tokens', order.some(entry => typeof counts[entry.identifier] === 'number'));
    const scrollTop = list.scrollTop;
    this.renderedRows.clear();
    this.unusedSection = this.createUnusedSection(pm, known);
    list.replaceChildren(this.unusedSection, ...(this.dropLine ? [this.dropLine] : []));
    this.renderFilteredRows(true);
    list.scrollTop = scrollTop;

    const countLabel = this.tabButtons.get('prompts')?.querySelector('.th-modern-preset-tab-count');
    if (countLabel) countLabel.textContent = String(order.length);
    if (this.tokenTotal) this.tokenTotal.textContent = pm.tokenUsage ? `总 Token：${pm.tokenUsage}` : '';
    this.renderBatchBar();
    this.syncEditor();
    this.listSignature = precomputedSignature ?? this.buildListSignature();
  }

  private buildGroupStates(): Map<string, { enabled: number; total: number }> {
    const states = new Map<string, { enabled: number; total: number }>();
    for (const group of this.groups) {
      states.set(group.id, { enabled: 0, total: 0 });
    }
    for (const row of this.rows) {
      if (row.kind !== 'prompt') continue;
      for (const ancestorId of row.ancestors) {
        const stat = states.get(ancestorId);
        if (!stat) continue;
        stat.total += 1;
        if (row.enabled) stat.enabled += 1;
      }
    }
    return states;
  }

  private renderFilteredRows(preserveScrollManagedByCaller = false): void {
    const { list, promptManager: pm, unusedSection } = this;
    if (!list || !pm || !unusedSection) return;

    const scrollTop = preserveScrollManagedByCaller ? 0 : list.scrollTop;
    this.visibleRows = this.computeVisibleRows();
    const visible = new Set(this.visibleRows);
    for (const [row, element] of this.renderedRows) {
      if (visible.has(row)) continue;
      element.remove();
      this.renderedRows.delete(row);
    }
    const empty = list.querySelector(':scope > .th-modern-pm-empty');
    if (!this.visibleRows.length) {
      if (!empty) list.insertBefore(makeElement(this.document, 'div', 'th-modern-pm-empty',
        this.rows.length ? '没有符合条件的条目' : '列表里还没有条目'), unusedSection);
      return;
    }
    empty?.remove();
    const counts = pm.tokenHandler?.getCounts?.() ?? {};
    const groupStates = this.groups.length ? this.buildGroupStates() : undefined;
    const pending = this.document.createDocumentFragment();
    for (const row of this.visibleRows) {
      const existing = this.renderedRows.get(row);
      if (existing) {
        if (pending.firstChild) list.insertBefore(pending, existing);
        continue;
      }
      const element = row.kind === 'group'
        ? this.createGroupRow(row, groupStates?.get(row.group.id))
        : this.createPromptRow(pm, row, counts[row.identifier]);
      this.renderedRows.set(row, element);
      pending.append(element);
    }
    if (pending.firstChild) list.insertBefore(pending, unusedSection);
    if (!preserveScrollManagedByCaller) {
      list.scrollTop = scrollTop;
    }
  }

  private getGroupState(group: PromptGroupData): { enabled: number; total: number } {
    const ids = getGroupPromptIds(this.groups, group.id);
    const enabled = ids.filter(id => this.orderMap.get(id)?.enabled).length;
    return { enabled, total: ids.length };
  }

  private createGroupRow(row: GroupRow, precomputedState?: { enabled: number; total: number }): HTMLElement {
    const { group } = row;
    const collapsed = this.isCollapsed(group);
    const state = precomputedState ?? this.getGroupState(group);
    const element = makeElement(this.document, 'div', 'th-modern-pm-row is-group-header');
    element.tabIndex = 0;
    element.setAttribute('role', 'option');
    element.dataset.groupId = group.id;
    element.style.setProperty('--th-modern-pm-indent-level', String(row.depth));
    element.classList.toggle('is-active', group.id === this.activeGroupId);
    element.classList.toggle('is-disabled', state.enabled === 0);
    element.classList.toggle('is-continued', row.continued);

    const handle = makeElement(this.document, 'span', 'th-modern-pm-handle');
    handle.title = '拖动整组';
    handle.append(makeElement(this.document, 'i', getIconClass('bi-grip-vertical')));
    const chevron = makeIconButton(
      this.document,
      'th-modern-pm-collapse',
      collapsed ? '展开分组' : '折叠分组',
      collapsed ? 'bi-chevron-right' : 'bi-chevron-down',
    );
    chevron.setAttribute('aria-expanded', String(!collapsed));
    chevron.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleCollapsed(group.id);
    });

    const main = makeElement(this.document, 'span', 'th-modern-pm-main');
    main.append(
      makeElement(this.document, 'i', `th-modern-pm-kind ${getIconClass(collapsed ? 'bi-folder' : 'bi-folder2-open')}`),
      makeElement(this.document, 'span', 'th-modern-pm-name', group.name || '未命名分组'),
      makeElement(this.document, 'span', 'th-modern-pm-group-count', `${state.enabled}/${state.total}`),
    );
    if (group.single_select) main.append(makeElement(this.document, 'span', 'th-modern-pm-badge is-mode', '单选'));
    if (row.continued) main.append(makeElement(this.document, 'span', 'th-modern-pm-badge', '续'));

    const checked = group.single_select
      ? state.enabled > 0
      : state.enabled === state.total
        ? true
        : state.enabled
          ? 'mixed'
          : false;
    const toggle = makeSwitch(
      this.document,
      checked,
      group.single_select ? '单选组：有选项开启时点击全部关闭，否则开启第一项' : '开启或关闭组内全部条目',
    );
    toggle.disabled = !state.total;
    const triggerGroupToggle = (e: Event) => {
      e.stopPropagation();
      e.preventDefault();
      this.toggleGroup(group.id);
    };
    toggle.addEventListener('click', triggerGroupToggle);

    const ids = getGroupPromptIds(this.groups, group.id);
    const allSelected = ids.length > 0 && ids.every(id => this.selected.has(id));
    element.classList.toggle('is-selected', this.multiSelect && allSelected);
    element.setAttribute('aria-selected', String(this.multiSelect && allSelected));
    element.append(handle, this.createCheck(allSelected), chevron, main, toggle);

    return element;
  }

  private createPromptRow(pm: HostPromptManager, row: PromptRow, tokens: number | null | undefined): HTMLElement {
    const { identifier, prompt } = row;
    const element = makeElement(this.document, 'div', 'th-modern-pm-row');
    element.tabIndex = 0;
    element.dataset.id = identifier;
    element.style.setProperty('--th-modern-pm-indent-level', String(row.depth));
    element.setAttribute('role', 'option');
    element.setAttribute('aria-selected', String(this.selected.has(identifier)));
    element.classList.toggle('is-disabled', !row.enabled);
    element.classList.toggle('is-active', identifier === this.activeId && !this.activeGroupId);
    element.classList.toggle('is-selected', this.selected.has(identifier));
    element.classList.toggle('is-marker', !!prompt?.marker);
    element.classList.toggle('is-grouped', row.depth > 0);
    element.classList.toggle('is-missing', !prompt);

    const handle = makeElement(this.document, 'span', 'th-modern-pm-handle');
    handle.title = '拖动排序；选中多项后可一起拖动';
    handle.append(makeElement(this.document, 'i', getIconClass('bi-grip-vertical')));
    element.append(handle, this.createCheck(this.selected.has(identifier)));

    if (prompt?.marker) {
      const icon = makeElement(this.document, 'i', `th-modern-pm-kind ${getIconClass('bi-pin-angle-fill')}`);
      icon.title = '占位条目：内容由酒馆在生成时填入';
      element.append(icon);
    }

    const main = makeElement(this.document, 'span', 'th-modern-pm-main');
    main.append(makeElement(this.document, 'span', 'th-modern-pm-name', getPromptName(prompt, identifier)));
    element.append(main);

    const badges = makeElement(this.document, 'span', 'th-modern-pm-badges');
    if (prompt && !prompt.marker && prompt.role) {
      badges.append(
        makeElement(this.document, 'span', `th-modern-pm-badge is-role-${prompt.role}`, ROLE_LABELS[prompt.role] ?? prompt.role),
      );
    }
    if (prompt?.injection_position === 1) {
      badges.append(makeElement(this.document, 'span', 'th-modern-pm-badge is-depth', `@${prompt.injection_depth ?? 4}`));
    }
    const triggers = normalizeTriggers(prompt?.injection_trigger);
    if (triggers.length) {
      const badge = makeElement(this.document, 'span', 'th-modern-pm-badge is-trigger', `⟳ ${triggers.length}`);
      badge.title = `触发时机：${triggers.map(value => TRIGGER_LABELS[value] ?? value).join(' / ')}`;
      badges.append(badge);
    }
    if (!prompt) badges.append(makeElement(this.document, 'span', 'th-modern-pm-badge is-warning', '缺失'));
    element.append(badges);

    element.append(makeElement(this.document, 'span', 'th-modern-pm-tokens', typeof tokens === 'number' ? String(tokens) : ''));

    const actions = makeElement(this.document, 'span', 'th-modern-pm-actions');
    if (prompt && !prompt.marker) {
      const copyBtn = makeIconButton(this.document, 'th-modern-pm-copy', '复制条目', 'bi-files');
      copyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.copyEntries([identifier]);
      });
      actions.append(copyBtn);
    }
    if (prompt) {
      const deletable = pm.isPromptDeletionAllowed(prompt);
      const deleteBtn = makeIconButton(
        this.document,
        'th-modern-pm-delete',
        deletable ? '删除条目' : '移出列表（内置条目不能删除）',
        deletable ? 'bi-trash3' : 'bi-box-arrow-right',
      );
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        void this.deleteEntries([identifier]);
      });
      actions.append(deleteBtn);
    }
    element.append(actions);

    const toggle = makeSwitch(this.document, row.enabled, row.enabled ? '已启用，点击关闭' : '已关闭，点击启用');
    toggle.disabled = !prompt || !pm.isPromptToggleAllowed(prompt);
    const triggerToggle = (e: Event) => {
      e.stopPropagation();
      e.preventDefault();
      this.toggleEntry(identifier);
    };
    toggle.addEventListener('click', triggerToggle);
    element.append(toggle);

    return element;
  }

  private createUnusedSection(pm: HostPromptManager, used: ReadonlySet<string>): HTMLElement {
    const prompts = pm.serviceSettings.prompts.filter(prompt => prompt && !used.has(prompt.identifier));
    const details = makeElement(this.document, 'details', 'th-modern-pm-unused');
    details.open = this.unusedOpen;
    details.hidden = !prompts.length;
    details.addEventListener('toggle', () => {
      this.unusedOpen = details.open;
    });
    details.append(makeElement(this.document, 'summary', '', `未加入列表的条目（${prompts.length}）`));
    for (const prompt of prompts) {
      const item = makeElement(this.document, 'div', 'th-modern-pm-unused-item');
      item.append(makeElement(this.document, 'span', 'th-modern-pm-name', getPromptName(prompt, prompt.identifier)));
      const add = makeElement(this.document, 'button', 'th-modern-pm-unused-add menu_button', '加入');
      add.type = 'button';
      add.title = '加入到选中条目下方';
      add.addEventListener('click', () => this.attachEntry(prompt.identifier));
      item.append(add);
      details.append(item);
    }
    return details;
  }

  private renderBatchBar(): void {
    if (!this.batchBar || !this.batchCount) return;
    this.batchBar.hidden = this.multiSelect ? false : this.selected.size < 2;
    this.batchCount.textContent = `已选 ${this.selected.size} 项`;
  }

  /* ---------- 列表交互 ---------- */

  private handleGroupRowClick(groupId: string, event?: Event): void {
    if (this.multiSelect) {
      this.toggleGroupSelection(groupId);
    } else {
      if (!this.flushEditorApply()) return;
      this.activeGroupId = groupId;
      this.selected.clear();
      this.openDetail();
      this.renderList();
    }
  }

  private handlePromptRowClick(identifier: string, event?: MouseEvent | PointerEvent | KeyboardEvent): void {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    try {
      if (event && event.shiftKey && this.anchorId) {
        const visible = this.visibleRows.flatMap(row => (row.kind === 'prompt' ? [row.identifier] : []));
        const from = visible.indexOf(this.anchorId);
        const to = visible.indexOf(identifier);
        if (from !== -1 && to !== -1) {
          this.selected = new Set(visible.slice(Math.min(from, to), Math.max(from, to) + 1));
        }
      } else if (event && (this.multiSelect || event.ctrlKey || event.metaKey)) {
        if (this.selected.has(identifier) && (this.multiSelect || this.selected.size > 1)) {
          this.selected.delete(identifier);
        } else {
          this.selected.add(identifier);
        }
        this.anchorId = identifier;
        this.activeId = identifier;
        this.activeGroupId = null;
        this.openDetail();
      } else {
        this.select(identifier);
      }
      this.updateActiveRowStyles();
      this.syncEditor();
    } catch (error) {
      console.error('[现代化预设] 提示词条目点选异常：', error);
    }
  }

  private readonly handleListClick = (event: MouseEvent): void => {
    const target = event.target as Element | null;
    const element = target?.closest<HTMLElement>('.th-modern-pm-row');
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    if (!element || target?.closest('.th-modern-pm-handle')) return;

    try {
      const groupId = element.dataset.groupId;
      if (groupId) {
        if (target?.closest('.th-modern-pm-toggle')) {
          this.toggleGroup(groupId);
        } else if (target?.closest('.th-modern-pm-collapse')) {
          this.toggleCollapsed(groupId);
        } else {
          this.handleGroupRowClick(groupId, event);
        }
        return;
      }

      const identifier = element.dataset.id;
      if (!identifier) return;
      if (target?.closest('.th-modern-pm-toggle')) {
        this.toggleEntry(identifier);
        return;
      }
      if (target?.closest('.th-modern-pm-copy')) {
        this.copyEntries(this.selected.has(identifier) ? [...this.selected] : [identifier]);
        return;
      }
      if (target?.closest('.th-modern-pm-delete')) {
        void this.deleteEntries(this.selected.has(identifier) ? [...this.selected] : [identifier]);
        return;
      }

      this.handlePromptRowClick(identifier, event);
    } catch (error) {
      console.error('[现代化预设] 提示词条目点击处理异常：', error);
    }
  };

  private updateActiveRowStyles(): void {
    if (!this.list) return;
    const rows = this.list.querySelectorAll<HTMLElement>('.th-modern-pm-row');
    for (const row of rows) {
      const id = row.dataset.id;
      const groupId = row.dataset.groupId;
      if (id) {
        row.classList.toggle('is-active', id === this.activeId && !this.activeGroupId);
        row.classList.toggle('is-selected', this.selected.has(id));
        row.setAttribute('aria-selected', String(this.selected.has(id)));
      } else if (groupId) {
        row.classList.toggle('is-active', groupId === this.activeGroupId);
      }
    }
    this.renderBatchBar();
  }

  private readonly handleListKeyDown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement;
    if (target === this.list || target.classList.contains('th-modern-pm-row')) {
      const rows = [...(this.list?.querySelectorAll<HTMLElement>('.th-modern-pm-row') ?? [])];
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        const index = rows.indexOf(target);
        const next = index < 0 ? rows[0] : rows[index + (event.key === 'ArrowUp' ? -1 : 1)];
        next?.focus();
        event.preventDefault();
        return;
      }
      if (target !== this.list && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        const id = target.dataset.id;
        const group = target.dataset.groupId;
        if (id) this.handlePromptRowClick(id, event);
        else if (group) this.handleGroupRowClick(group, event);
        if (group) [...(this.list?.querySelectorAll<HTMLElement>('.th-modern-pm-row') ?? [])]
          .find(row => row.dataset.groupId === group)?.focus();
        return;
      }
    }
    if (event.key === 'Escape' && (this.multiSelect || this.selected.size > 1)) {
      event.preventDefault();
      this.clearSelection();
    }
  };

  private clearSelection(): void {
    this.multiSelect = false;
    this.selected = new Set(this.activeId && !this.activeGroupId ? [this.activeId] : []);
    this.applyMultiSelectState();
    this.renderList();
  }

  private setMultiSelect(enabled: boolean): void {
    if (!enabled) {
      this.clearSelection();
      return;
    }
    this.multiSelect = true;
    this.applyMultiSelectState();
    this.renderList();
  }

  private applyMultiSelectState(): void {
    this.shell?.classList.toggle(MULTISELECT_CLASS, this.multiSelect);
    this.multiButton?.setAttribute('aria-pressed', String(this.multiSelect));
  }

  private selectAllVisible(): void {
    const visible = this.visibleRows.flatMap(row => (row.kind === 'prompt' ? [row.identifier] : []));
    const allSelected = visible.length > 0 && visible.every(id => this.selected.has(id));
    this.selected = allSelected ? new Set() : new Set(visible);
    this.multiSelect = true;
    this.applyMultiSelectState();
    this.renderList();
  }

  private toggleGroupSelection(groupId: string): void {
    const ids = getGroupPromptIds(this.groups, groupId);
    const allSelected = ids.every(id => this.selected.has(id));
    for (const id of ids) {
      if (allSelected) {
        this.selected.delete(id);
      } else {
        this.selected.add(id);
      }
    }
    this.renderList();
  }

  private createCheck(checked: boolean): HTMLElement {
    const check = makeElement(this.document, 'span', 'th-modern-pm-check');
    check.setAttribute('aria-hidden', 'true');
    if (checked) check.append(makeElement(this.document, 'i', getIconClass('bi-check-lg')));
    return check;
  }

  private readonly handleLongPressStart = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse' || event.button !== 0) return;
    const target = event.target as Element | null;
    const row = target?.closest<HTMLElement>('.th-modern-pm-row');
    if (!row || target?.closest('.th-modern-pm-handle, .th-modern-pm-toggle, button')) return;
    this.cancelLongPress();
    const timer = this.window.setTimeout(() => {
      this.longPress = undefined;
      this.suppressNextClick = true;
      this.multiSelect = true;
      if (row.dataset.groupId) {
        this.toggleGroupSelection(row.dataset.groupId);
      } else if (row.dataset.id) {
        this.selected.add(row.dataset.id);
        this.anchorId = row.dataset.id;
      }
      this.applyMultiSelectState();
      this.renderList();
      (this.window.navigator as Navigator & { vibrate?: (pattern: number) => boolean }).vibrate?.(15);
    }, LONG_PRESS_DELAY);
    this.longPress = { timer, x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  };

  private readonly handleLongPressMove = (event: PointerEvent): void => {
    const press = this.longPress;
    if (!press || press.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > LONG_PRESS_TOLERANCE) this.cancelLongPress();
  };

  private readonly cancelLongPress = (): void => {
    if (!this.longPress) return;
    this.window.clearTimeout(this.longPress.timer);
    this.longPress = undefined;
  };

  private readonly handleListContextMenu = (event: MouseEvent): void => {
    if (this.longPress || this.suppressNextClick) event.preventDefault();
  };

  private openDetail(): void {
    this.detailOpen = true;
    this.updateNarrow();
  }

  private select(identifier: string): void {
    if (!this.flushEditorApply()) return;
    this.activeId = identifier;
    this.activeGroupId = null;
    this.anchorId = identifier;
    this.selected = new Set([identifier]);
    this.openDetail();
  }

  /* ---------- 写回原生数据 ---------- */

  private isInternalCommitting = false;

  private commit(refreshList = true, refreshNative = true): void {
    const pm = this.promptManager;
    if (!pm) return;
    if (denyMutation(this)) return;
    this.isInternalCommitting = true;
    try {
      Promise.resolve(pm.saveServiceSettings()).catch(error => console.error('[现代化界面] 保存提示词设置失败', error));
      if (refreshNative) {
        pm.render(false);
      }
      if (refreshList) {
        this.renderList();
      }
      // 本地修改必定未保存；不再为每次操作序列化整份预设计算脏状态。
      this.localDirty = true;
      this.editRevision++;
      this.dirty = true;
      this.renderDirty();
    } finally {
      this.window.setTimeout(() => {
        this.isInternalCommitting = false;
      }, 150);
    }
  }

  private replaceOrder(order: PromptOrderEntry[]): void {
    const pm = this.promptManager;
    if (!pm) return;
    const active = this.getActiveCharacterTarget();
    if (active) {
      pm.removePromptOrderForCharacter(active);
      pm.addPromptOrderForCharacter(active, order);
    }
  }

  private addMoveButtons(actions: HTMLElement, identifiers: readonly string[]): void {
    for (const [direction, label, icon] of [[-1, '上移', 'fa-solid fa-arrow-up'], [1, '下移', 'fa-solid fa-arrow-down']] as const) {
      const button = makeIconButton(this.document, '', label, icon);
      button.dataset.moveDirection = String(direction);
      button.disabled = !moveOrderEntriesOneStep(this.getOrder(), new Set(identifiers), direction);
      button.addEventListener('click', () => {
        if (!this.flushEditorApply()) return;
        const order = moveOrderEntriesOneStep(this.getOrder(), new Set(identifiers), direction);
        if (!order) return;
        this.replaceOrder(order);
        this.commit();
        const replacement = this.editorHeader?.querySelector<HTMLButtonElement>(`[data-move-direction="${direction}"]`);
        if (replacement && !replacement.disabled) replacement.focus();
        else this.editorHeader?.querySelector<HTMLButtonElement>('[data-move-direction]:not(:disabled)')?.focus();
      });
      actions.append(button);
    }
  }

  private cleanupGroupData(): void {
    const pm = this.promptManager;
    if (!pm) return;
    const groups = getPromptGroups(pm.serviceSettings);
    if (!groups.length) return;
    cleanupGroups(ensurePromptGroups(pm.serviceSettings), new Set(this.getOrder().map(entry => entry.identifier)));
  }

  private resetTokenCount(identifier: string): void {
    const counts = this.promptManager?.tokenHandler?.getCounts?.();
    if (counts) counts[identifier] = null;
  }

  private toggleEntry(identifier: string): void {
    if (denyMutation(this)) return;
    const entry = this.getOrder().find(item => item.identifier === identifier);
    if (entry) {
      const nextEnabled = !entry.enabled;
      // 0ms 实时视觉响应：列表行
      const row = this.list?.querySelector<HTMLElement>(`.th-modern-pm-row[data-id="${identifier}"]`);
      if (row) {
        row.classList.toggle('is-disabled', !nextEnabled);
        const toggleBtn = row.querySelector<HTMLButtonElement>('.th-modern-pm-toggle');
        if (toggleBtn) {
          toggleBtn.setAttribute('aria-checked', String(nextEnabled));
          toggleBtn.title = nextEnabled ? '已启用，点击关闭' : '已关闭，点击启用';
          toggleBtn.setAttribute('aria-label', toggleBtn.title);
        }
      }
      // 0ms 实时视觉响应：编辑器头部开关
      const headerToggle = this.editorHeader?.querySelector<HTMLButtonElement>('.th-modern-pm-toggle');
      if (headerToggle && this.editingId === identifier) {
        headerToggle.setAttribute('aria-checked', String(nextEnabled));
        headerToggle.title = nextEnabled ? '提示词条目状态：已启用（点击关闭）' : '提示词条目状态：已关闭（点击启用）';
        headerToggle.setAttribute('aria-label', headerToggle.title);
      }
      this.setEnabled([identifier], nextEnabled);
    }
  }

  private setEnabled(identifiers: string[], enabled: boolean): void {
    const pm = this.promptManager;
    if (!pm) return;
    if (denyMutation(this)) return;
    const order = this.getOrder();
    let changed = false;
    for (const identifier of identifiers) {
      const entry = order.find(item => item.identifier === identifier);
      const prompt = this.getPrompt(identifier);
      if (!entry || !prompt || !pm.isPromptToggleAllowed(prompt) || entry.enabled === enabled) continue;
      entry.enabled = enabled;
      this.resetTokenCount(identifier);
      changed = true;
      if (!enabled) continue;
      for (const sibling of getExclusiveSiblings(this.groups, identifier)) {
        const siblingEntry = order.find(item => item.identifier === sibling);
        if (siblingEntry?.enabled) {
          siblingEntry.enabled = false;
          this.resetTokenCount(sibling);
        }
      }
    }
    if (changed) this.commit();
  }

  private toggleGroup(groupId: string): void {
    const group = this.getGroup(groupId);
    if (!group) return;
    const order = this.getOrder();
    if (group.single_select) {
      const enabled = group.identifiers.filter(id => order.find(entry => entry.identifier === id)?.enabled);
      if (enabled.length) {
        this.setEnabled(enabled, false);
      } else {
        const first = order.find(entry => group.identifiers.includes(entry.identifier));
        if (first) this.setEnabled([first.identifier], true);
      }
      return;
    }
    const ids = getGroupPromptIds(this.groups, groupId);
    const allEnabled = ids.every(id => order.find(entry => entry.identifier === id)?.enabled);
    this.setEnabled(ids, !allEnabled);
  }

  private createIdentifier(): string {
    const hostCrypto = (this.window as Window & { crypto?: Crypto }).crypto;
    return (
      this.promptManager?.getUuidv4?.() ??
      hostCrypto?.randomUUID?.() ??
      `th-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
    );
  }

  private insertNear(entries: PromptOrderEntry[], anchorId: string | null): void {
    const pm = this.promptManager;
    if (!pm) return;
    this.replaceOrder(insertOrderEntries(this.getOrder(), entries, anchorId));
    const group = anchorId ? findGroupOf(this.groups, anchorId) : null;
    if (group) {
      assignToGroup(
        ensurePromptGroups(pm.serviceSettings),
        entries.map(entry => entry.identifier),
        group.id,
      );
    }
  }

  private getInsertAnchor(): string | null {
    if (this.activeGroupId) {
      const ids = getGroupPromptIds(this.groups, this.activeGroupId);
      return [...this.getOrder()].reverse().find(entry => ids.includes(entry.identifier))?.identifier ?? null;
    }
    return this.activeId;
  }

  private addPromptEntry(): void {
    const pm = this.promptManager;
    if (!pm) return;
    if (denyMutation(this)) return;
    if (!this.flushEditorApply()) return;
    const identifier = this.createIdentifier();
    pm.addPrompt(
      {
        name: '新条目',
        role: 'system',
        content: '',
        system_prompt: false,
        marker: false,
        injection_position: 0,
        injection_depth: 4,
        injection_order: 100,
        injection_trigger: [],
        forbid_overrides: false,
      },
      identifier,
    );
    this.insertNear([{ identifier, enabled: false }], this.getInsertAnchor());
    this.select(identifier);
    this.commit();
    this.focusEditorName();
  }

  private attachEntry(identifier: string): void {
    if (denyMutation(this)) return;
    if (this.getOrder().some(entry => entry.identifier === identifier)) return;
    this.insertNear([{ identifier, enabled: false }], this.getInsertAnchor());
    this.select(identifier);
    this.commit();
  }

  private copyEntries(identifiers: string[]): void {
    const pm = this.promptManager;
    if (!pm) return;
    if (denyMutation(this)) return;
    if (!this.flushEditorApply()) return;
    const sources = this.getOrder().filter(entry => identifiers.includes(entry.identifier));
    let lastCopy: string | null = null;
    for (const source of sources) {
      const prompt = this.getPrompt(source.identifier);
      if (!prompt || prompt.marker) continue;
      const identifier = this.createIdentifier();
      const copy = JSON.parse(JSON.stringify(prompt)) as HostPrompt;
      pm.serviceSettings.prompts.push({
        ...copy,
        identifier,
        name: `${getPromptName(prompt, source.identifier)} 副本`,
        system_prompt: false,
        marker: false,
      });
      this.insertNear([{ identifier, enabled: source.enabled }], source.identifier);
      lastCopy = identifier;
    }
    if (!lastCopy) return;
    this.select(lastCopy);
    this.commit();
    (this.window as any).toastr?.success?.(`已创建 ${sources.length} 个条目副本`);
  }

  private getSillyTavernPopupContext(): {
    callGenericPopup?: (text: any, type: any, defaultValue?: any, options?: any) => Promise<any>;
    POPUP_TYPE?: any;
    POPUP_RESULT?: any;
  } {
    const win = this.window as any;
    const context = win.SillyTavern?.getContext?.() ?? {};
    const callGenericPopup =
      context.callGenericPopup ??
      win.callGenericPopup ??
      win.Popup?.callGenericPopup ??
      win.SillyTavern?.callGenericPopup;
    const POPUP_TYPE =
      context.POPUP_TYPE ??
      win.POPUP_TYPE ??
      win.SillyTavern?.POPUP_TYPE ??
      { TEXT: 0, CONFIRM: 1, INPUT: 2, FORM: 3 };
    const POPUP_RESULT =
      context.POPUP_RESULT ??
      win.POPUP_RESULT ??
      win.SillyTavern?.POPUP_RESULT ??
      { AFFIRMATIVE: 1, NEGATIVE: 0, CANCELLED: -1 };
    return { callGenericPopup, POPUP_TYPE, POPUP_RESULT };
  }

  private async confirm(message: string): Promise<boolean> {
    const { callGenericPopup, POPUP_TYPE, POPUP_RESULT } = this.getSillyTavernPopupContext();
    try {
      if (typeof callGenericPopup === 'function' && POPUP_TYPE?.CONFIRM !== undefined) {
        const result = await callGenericPopup(message, POPUP_TYPE.CONFIRM);
        return result === true || result === 1 || result === POPUP_RESULT?.AFFIRMATIVE;
      }
      return this.window.confirm(message);
    } catch (error) {
      console.warn('[现代化预设] 确认弹窗异常：', error);
      try {
        return this.window.confirm(message);
      } catch {
        return false;
      }
    }
  }

  private captureOperationContext(): () => boolean {
    const pm = this.promptManager;
    const settings = pm?.serviceSettings;
    const targetId = this.getActiveCharacterTarget()?.id;
    const snapshot = this.takeSnapshot();
    const revision = this.editRevision;
    const preset = this.document.querySelector<HTMLSelectElement>('#settings_preset_openai')?.value;
    return () => {
      if (this.destroyed || !this.store.is_active || !this.store.settings.modernPresetEditor) return false;
      const unchanged = !this.isSwitchingPreset && this.isChatCompletionApi() && this.promptManager === pm &&
        pm?.serviceSettings === settings && this.getActiveCharacterTarget()?.id === targetId &&
        this.editRevision === revision && Boolean(snapshot) &&
        this.document.querySelector<HTMLSelectElement>('#settings_preset_openai')?.value === preset &&
        this.takeSnapshot() === snapshot;
      if (!unchanged) (this.window as any).toastr?.warning?.('预设内容或编辑对象已变更，请重新操作。');
      return unchanged;
    };
  }

  private async deleteEntries(identifiers: string[]): Promise<void> {
    const pm = this.promptManager;
    if (!pm || !identifiers.length) return;
    if (denyMutation(this)) return;
    if (!this.flushEditorApply()) return;
    const prompts = identifiers.map(identifier => this.getPrompt(identifier));
    const removable = identifiers.filter((_, index) => {
      const prompt = prompts[index];
      return !prompt || pm.isPromptDeletionAllowed(prompt);
    });
    const detachOnly = identifiers.filter(identifier => !removable.includes(identifier));

    const names = identifiers.slice(0, 3).map((identifier, index) => getPromptName(prompts[index], identifier));
    const subject =
      identifiers.length === 1
        ? `「${names[0]}」`
        : `${names.join('、')}${identifiers.length > 3 ? ' 等' : ''} ${identifiers.length} 个条目`;
    const note = detachOnly.length
      ? `\n其中 ${detachOnly.length} 个是酒馆内置条目，只会移出列表，可在列表底部重新加入。`
      : '';
    const isCurrent = this.captureOperationContext();
    if (!(await this.confirm(`确定要删除${subject}吗？${note}`)) || !isCurrent()) return;

    const removeSet = new Set(removable);
    const detachSet = new Set(detachOnly);
    const currentOrder = this.getOrder();
    const visible = this.rows.flatMap(row => (row.kind === 'prompt' ? [row.identifier] : []));
    for (const entry of pm.serviceSettings.prompt_order ?? []) {
      const isCurrentOrderSlot = entry.order === currentOrder;
      for (let index = entry.order.length - 1; index >= 0; index -= 1) {
        const id = entry.order[index].identifier;
        if (removeSet.has(id) || (isCurrentOrderSlot && detachSet.has(id))) entry.order.splice(index, 1);
      }
    }
    for (let index = pm.serviceSettings.prompts.length - 1; index >= 0; index -= 1) {
      if (removeSet.has(pm.serviceSettings.prompts[index]?.identifier)) pm.serviceSettings.prompts.splice(index, 1);
    }
    this.cleanupGroupData();

    if (this.activeId && (removeSet.has(this.activeId) || detachSet.has(this.activeId))) {
      const remaining = new Set(this.getOrder().map(entry => entry.identifier));
      const start = visible.indexOf(this.activeId);
      this.activeId =
        visible.slice(start + 1).find(id => remaining.has(id)) ??
        visible
          .slice(0, start)
          .reverse()
          .find(id => remaining.has(id)) ??
        null;
    }
    this.selected = new Set(this.activeId ? [this.activeId] : []);
    this.anchorId = this.activeId;
    this.commit();
    (this.window as any).toastr?.success?.(`已删除条目`);
  }

  /* ---------- 分组 ---------- */

  private async askGroupName(defaultName = ''): Promise<string | null> {
    const { callGenericPopup, POPUP_TYPE } = this.getSillyTavernPopupContext();
    try {
      if (typeof callGenericPopup === 'function' && POPUP_TYPE?.INPUT !== undefined) {
        const result = await callGenericPopup('新建分组', POPUP_TYPE.INPUT, defaultName, { okButton: '创建', cancelButton: '取消' });
        if (typeof result === 'string' && result.trim()) return result.trim();
        return null;
      }
      const promptResult = this.window.prompt('请输入分组名称：', defaultName);
      return promptResult && promptResult.trim() ? promptResult.trim() : null;
    } catch (error) {
      console.warn('[现代化预设] 打开分组输入框失败：', error);
      return null;
    }
  }

  private async createGroupFromSelection(identifiers = [...this.selected]): Promise<void> {
    const pm = this.promptManager;
    if (!pm || !identifiers.length) return;
    if (denyMutation(this)) return;
    if (!this.flushEditorApply()) return;
    const isCurrent = this.captureOperationContext();
    const name = await this.askGroupName();
    if (!name || !isCurrent()) return;

    const order = this.getOrder();
    const chosen = new Set(identifiers);
    const firstIndex = order.findIndex(entry => chosen.has(entry.identifier));
    if (firstIndex === -1) return;
    const moved = order.filter(entry => chosen.has(entry.identifier));
    const rest = order.filter(entry => !chosen.has(entry.identifier));
    const insertAt = order.slice(0, firstIndex).filter(entry => !chosen.has(entry.identifier)).length;
    this.replaceOrder([...rest.slice(0, insertAt), ...moved, ...rest.slice(insertAt)]);

    const groups = ensurePromptGroups(pm.serviceSettings);
    const owners = new Set(moved.map(entry => findGroupOf(groups, entry.identifier)?.id ?? null));
    const parentId = owners.size === 1 ? [...owners][0] : null;
    const group = createGroup(groups, {
      id: `grp_${this.createIdentifier()}`,
      name,
      identifiers: moved.map(entry => entry.identifier),
      parentId,
    });
    this.cleanupGroupData();
    this.activeGroupId = group.id;
    this.selected.clear();
    this.commit();
    (this.window as any).toastr?.success?.(`已创建分组「${name}」`);
  }

  private updateGroup(groupId: string, update: (group: PromptGroupData) => void): void {
    const group = this.getGroup(groupId);
    if (!group) return;
    if (denyMutation(this)) return;
    update(group);
    this.commit();
  }

  private async dissolveGroup(groupId: string): Promise<void> {
    const pm = this.promptManager;
    const group = this.getGroup(groupId);
    if (!pm || !group) return;
    if (denyMutation(this)) return;
    const isCurrent = this.captureOperationContext();
    if (!(await this.confirm(`解散分组「${group.name}」？组内条目会保留，只是不再归组。`)) || !isCurrent()) return;
    removeGroup(ensurePromptGroups(pm.serviceSettings), groupId);
    this.cleanupGroupData();
    this.activeGroupId = null;
    this.activeId = group.identifiers[0] ?? this.activeId;
    this.commit();
  }

  /* ---------- 拖拽排序 ---------- */

  private readonly handleListPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    if (this.dataDetached) return;
    const handle = (event.target as Element | null)?.closest<HTMLElement>('.th-modern-pm-handle');
    const row = handle?.closest<HTMLElement>('.th-modern-pm-row');
    if (!handle || !row || !this.list) return;
    event.preventDefault();

    const movingGroupId = row.dataset.groupId ?? null;
    const identifier = row.dataset.id;
    let moving: Set<string>;
    let movingGroups = new Set<string>();
    if (movingGroupId) {
      moving = new Set(getGroupPromptIds(this.groups, movingGroupId));
      movingGroups = new Set([movingGroupId, ...getDescendantGroupIds(this.groups, movingGroupId)]);
    } else if (identifier) {
      moving = this.selected.has(identifier) ? new Set(this.selected) : new Set([identifier]);
    } else {
      return;
    }
    if (!moving.size) return;

    const startY = event.clientY;
    let started = false;
    let drop: DropTarget | null = null;
    let pointerY = event.clientY;
    const ghost = makeElement(
      this.document,
      'div',
      'th-modern-pm-drag-ghost',
      movingGroupId ? `移动分组（${moving.size} 项）` : `移动 ${moving.size} 项`,
    );
    const isMovingRow = (element: HTMLElement) =>
      element.dataset.groupId ? movingGroups.has(element.dataset.groupId) : moving.has(element.dataset.id ?? '');

    const autoScroll = () => {
      this.autoScrollFrame = 0;
      if (!started || !this.list) return;
      const rect = this.list.getBoundingClientRect();
      let delta = 0;
      if (pointerY < rect.top + AUTO_SCROLL_EDGE) delta = -Math.ceil((rect.top + AUTO_SCROLL_EDGE - pointerY) / 3);
      if (pointerY > rect.bottom - AUTO_SCROLL_EDGE) delta = Math.ceil((pointerY - rect.bottom + AUTO_SCROLL_EDGE) / 3);
      if (delta) {
        this.list.scrollTop += delta;
        drop = this.updateDropTarget(pointerY, isMovingRow, moving, movingGroups);
        this.autoScrollFrame = this.window.requestAnimationFrame(autoScroll);
      }
    };

    this.stopDrag?.();
    this.stopDrag = trackHostPointerDrag({
      target: handle,
      event,
      cursor: 'grabbing',
      onMove: next => {
        pointerY = next.clientY;
        if (!started) {
          if (Math.abs(next.clientY - startY) < DRAG_THRESHOLD) return;
          if (!this.flushEditorApply()) return;
          started = true;
          this.document.body.append(ghost);
          this.list?.querySelectorAll<HTMLElement>('.th-modern-pm-row').forEach(item => {
            item.classList.toggle('is-dragging', isMovingRow(item));
          });
        }
        ghost.style.transform = `translate(${next.clientX + 14}px, ${next.clientY + 10}px)`;
        drop = this.updateDropTarget(next.clientY, isMovingRow, moving, movingGroups);
        if (!this.autoScrollFrame) this.autoScrollFrame = this.window.requestAnimationFrame(autoScroll);
      },
      onStop: () => {
        this.stopDrag = undefined;
        if (this.autoScrollFrame) {
          this.window.cancelAnimationFrame(this.autoScrollFrame);
          this.autoScrollFrame = 0;
        }
        ghost.remove();
        this.dropLine?.classList.remove('is-visible');
        this.list?.querySelectorAll('.is-dragging').forEach(item => item.classList.remove('is-dragging'));
        if (started && drop) this.applyDrop(drop, moving, movingGroupId);
      },
    });
  };

  private applyDrop(drop: DropTarget, moving: ReadonlySet<string>, movingGroupId: string | null): void {
    const pm = this.promptManager;
    if (!pm) return;
    if (denyMutation(this)) return;
    const order = this.getOrder();
    const nextOrder = moveOrderEntries(order, moving, drop.anchorId, drop.placement);
    let groupChanged = false;
    if (movingGroupId) {
      const group = this.getGroup(movingGroupId);
      if ((group?.parentId ?? null) !== drop.groupId) {
        if (!reparentGroup(ensurePromptGroups(pm.serviceSettings), movingGroupId, drop.groupId)) return;
        groupChanged = true;
      }
    } else {
      const changed = [...moving].some(id => (findGroupOf(this.groups, id)?.id ?? null) !== drop.groupId);
      if (changed && (drop.groupId || this.groups.length)) {
        const ids = (nextOrder ?? order).filter(entry => moving.has(entry.identifier)).map(entry => entry.identifier);
        assignToGroup(ensurePromptGroups(pm.serviceSettings), ids, drop.groupId);
        groupChanged = true;
      }
    }
    if (!nextOrder && !groupChanged) return;
    if (nextOrder) this.replaceOrder(nextOrder);
    this.cleanupGroupData();
    this.commit();
  }

  private updateDropTarget(
    clientY: number,
    isMovingRow: (element: HTMLElement) => boolean,
    moving: ReadonlySet<string>,
    movingGroups: ReadonlySet<string>,
  ): DropTarget | null {
    const list = this.list;
    const line = this.dropLine;
    if (!list || !line) return null;
    const elements = [...list.querySelectorAll<HTMLElement>('.th-modern-pm-row')].filter(element => !isMovingRow(element));
    if (!elements.length) return null;

    let target = elements[elements.length - 1];
    let placement: 'before' | 'after' = 'after';
    for (const element of elements) {
      const rect = element.getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) {
        target = element;
        placement = 'before';
        break;
      }
    }

    const order = this.getOrder();
    const firstOutside = (ids: readonly string[], fromEnd = false) => {
      const entries = fromEnd ? [...order].reverse() : order;
      return entries.find(entry => ids.includes(entry.identifier) && !moving.has(entry.identifier))?.identifier ?? null;
    };

    let result: DropTarget | null = null;
    const groupId = target.dataset.groupId;
    if (groupId) {
      const group = this.getGroup(groupId);
      if (!group) return null;
      const ids = getGroupPromptIds(this.groups, groupId);
      const parentId = group.parentId ?? null;
      if (placement === 'before') {
        const anchor = firstOutside(ids);
        result = anchor ? { anchorId: anchor, placement: 'before', groupId: parentId } : null;
      } else if (this.isCollapsed(group)) {
        const anchor = firstOutside(ids, true);
        result = anchor ? { anchorId: anchor, placement: 'after', groupId: parentId } : null;
      } else {
        const anchor = firstOutside(ids);
        result = anchor ? { anchorId: anchor, placement: 'before', groupId } : null;
      }
      if (result?.groupId && movingGroups.has(result.groupId)) result = null;
    } else {
      const identifier = target.dataset.id ?? '';
      result = { anchorId: identifier, placement, groupId: findGroupOf(this.groups, identifier)?.id ?? null };
    }

    if (!result) {
      line.classList.remove('is-visible');
      return null;
    }
    line.style.top = `${placement === 'before' ? target.offsetTop - 1 : target.offsetTop + target.offsetHeight - 1}px`;
    line.classList.add('is-visible');
    return result;
  }

  /* ---------- 右侧编辑 ---------- */

  private getEditArea(): HTMLElement | null {
    const prefix = this.promptManager?.configuration.prefix ?? 'completion_';
    return this.document.getElementById(`${prefix}prompt_manager_popup_edit`);
  }

  private syncEditor(): void {
    if (!this.editorBody) return;
    if (this.activeGroupId) {
      if (!this.flushEditorApply()) return;
      this.editingId = null;
      this.editingPrompt = null;
      this.renderGroupEditor(this.activeGroupId);
      return;
    }
    const identifier = this.activeId;
    if (!identifier) {
      if (!this.flushEditorApply()) return;
      this.editingId = null;
      this.editingPrompt = null;
      if (this.detailOpen) {
        this.detailOpen = false;
        this.updateNarrow();
      }
      this.editorBody.hidden = true;
      this.setPlaceholder('选择提示词条目以查看内容');
      this.renderPromptEditorHeader();
      return;
    }
    const prompt = this.getPrompt(identifier);
    const editArea = this.getEditArea();
    const isEditAreaDetached = editArea ? editArea.parentElement !== this.editorBody : false;
    const isEditAreaHidden = editArea ? (editArea.style.display === 'none' || isEditAreaDetached) : false;

    try {
      if (
        identifier !== this.editingId ||
        prompt !== this.editingPrompt ||
        (prompt && this.isEditable(prompt) && isEditAreaHidden)
      ) {
        if (!this.flushEditorApply()) return;
        this.editingId = identifier;
        this.editingPrompt = prompt;
        this.loadPromptEditor();
      } else if (prompt && (this.editorView === 'preview' || !this.isEditable(prompt))) {
        this.renderPreview();
      }
      this.renderPromptEditorHeader();
    } catch (error) {
      console.error('[现代化预设] 同步编辑器区域异常：', error);
    }
  }

  private getInspectArea(): HTMLElement | null {
    const prefix = this.promptManager?.configuration.prefix ?? 'completion_';
    return this.document.getElementById(`${prefix}prompt_manager_popup_inspect`);
  }

  private showEditArea(visible: boolean, placeholder = ''): void {
    const editArea = this.getEditArea();
    const inspectArea = this.getInspectArea();
    if (editArea) {
      editArea.style.setProperty('display', visible ? 'flex' : 'none', 'important');
    }
    if (inspectArea && this.inspectMove) inspectArea.style.display = 'none';
    this.previewSource = undefined;
    if (this.editorBody) this.editorBody.hidden = !visible;
    this.setPlaceholder(visible ? '' : placeholder);
  }

  private setPlaceholder(text: string): void {
    if (!this.editorPlaceholder) return;
    this.editorPlaceholder.hidden = !text;
    this.editorPlaceholder.textContent = text;
  }

  private isEditable(prompt: HostPrompt | null): prompt is HostPrompt {
    return !!prompt && !!this.promptManager?.isPromptEditAllowed(prompt);
  }

  private renderPreview(force = false): void {
    const pm = this.promptManager;
    const identifier = this.editingId;
    const inspectArea = this.getInspectArea();
    if (!pm || !identifier || !this.editorBody) return;
    if (inspectArea) {
      if (!this.inspectMove) {
        this.inspectMove = moveNode(inspectArea, this.editorBody);
      } else if (inspectArea.parentElement !== this.editorBody) {
        this.editorBody.append(inspectArea);
      }
    }

    const editArea = this.getEditArea();
    if (editArea) editArea.style.display = 'none';
    const messages = pm.messages?.hasItemWithIdentifier(identifier) ? pm.messages.getItemByIdentifier(identifier) : null;
    if (!force && messages === this.previewSource) return;
    this.previewSource = messages;

    if (!inspectArea || !messages || !pm.loadMessagesIntoInspectForm) {
      if (inspectArea) inspectArea.style.display = 'none';
      this.editorBody.hidden = true;
      this.setPlaceholder(
        '还没有可查看的内容。打开一个聊天后，酒馆在计算 Token 时会生成每个条目实际发送的消息；也可以点上方的刷新按钮重新计算。',
      );
      return;
    }
    pm.clearInspectForm?.();
    pm.loadMessagesIntoInspectForm(messages);
    inspectArea.style.display = '';
    this.editorBody.hidden = false;
    this.setPlaceholder('');
  }

  private setEditorView(view: EditorView): void {
    if (this.editorView === view) return;
    if (!this.flushEditorApply()) return;
    this.editorView = view;
    this.loadPromptEditor();
    this.renderPromptEditorHeader();
  }

  private loadPromptEditor(): void {
    const pm = this.promptManager;
    const editArea = this.getEditArea();
    if (!pm || !this.editorBody) return;

    if (editArea) {
      if (!this.editAreaMove) {
        this.editAreaMove = moveNode(editArea, this.editorBody);
      } else if (editArea.parentElement !== this.editorBody) {
        this.editorBody.append(editArea);
      }
    }

    const prompt = this.editingPrompt;
    if (prompt && (this.editorView === 'preview' || !this.isEditable(prompt))) {
      this.renderPreview(true);
      return;
    }
    if (editArea && prompt && pm.isPromptEditAllowed(prompt)) {
      this.suppressEditorEvents = true;
      try {
        pm.loadPromptIntoEditForm(prompt);
      } catch (err) {
        console.warn('[现代化预设] 宿主加载条目表单失败，正在使用手动兜底填充：', err);
      } finally {
        this.suppressEditorEvents = false;
      }
      this.ensureEditFormValues(prompt);
      if (editArea) {
        // 只读模式下表单只展示、不可交互，避免用户以为改动已生效。
        editArea.inert = this.dataDetached;
      }

      // 绝对防御：确保禁止覆盖复选框及其容器不被任何样式拉伸变形
      const prefix = pm.configuration.prefix ?? 'completion_';
      const forbidBlock = this.document.getElementById(`${prefix}prompt_manager_forbid_overrides_block`);
      const forbidInput = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_forbid_overrides`) as HTMLInputElement | null;
      if (forbidBlock) {
        forbidBlock.style.setProperty('display', 'inline-flex', 'important');
        forbidBlock.style.setProperty('width', 'auto', 'important');
        forbidBlock.style.setProperty('flex', '0 0 auto', 'important');
      }
      if (forbidInput) {
        forbidInput.style.setProperty('width', '1rem', 'important');
        forbidInput.style.setProperty('height', '1rem', 'important');
        forbidInput.style.setProperty('min-width', '1rem', 'important');
        forbidInput.style.setProperty('max-width', '1rem', 'important');
        forbidInput.style.setProperty('flex', '0 0 1rem', 'important');
        forbidInput.style.setProperty('transform', 'none', 'important');
      }

      this.showEditArea(true);
      return;
    }
    this.showEditArea(false, '这个条目在预设里找不到定义，可以删除后重新添加。');
  }

  private ensureEditFormValues(prompt: HostPrompt): void {
    const prefix = this.promptManager?.configuration.prefix ?? 'completion_';
    const nameField = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_name`) as HTMLInputElement | null;
    const roleField = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_role`) as HTMLSelectElement | null;
    const promptField = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_prompt`) as HTMLTextAreaElement | null;
    const injectionPositionField = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_injection_position`) as HTMLSelectElement | null;
    const injectionDepthField = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_injection_depth`) as HTMLInputElement | null;
    const injectionOrderField = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_injection_order`) as HTMLInputElement | null;
    const forbidOverridesField = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_forbid_overrides`) as HTMLInputElement | null;
    const savePromptButton = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_save`);

    if (nameField && nameField.value !== (prompt.name ?? '')) nameField.value = prompt.name ?? '';
    if (roleField && roleField.value !== (prompt.role || 'system')) roleField.value = prompt.role || 'system';
    if (promptField) {
      if (promptField.value !== (prompt.content ?? '')) promptField.value = prompt.content ?? '';
      promptField.disabled = prompt.marker ?? false;
    }
    if (injectionPositionField && typeof prompt.injection_position === 'number') {
      injectionPositionField.value = String(prompt.injection_position);
    }
    if (injectionDepthField && typeof prompt.injection_depth === 'number') {
      injectionDepthField.value = String(prompt.injection_depth);
    }
    if (injectionOrderField && typeof prompt.injection_order === 'number') {
      injectionOrderField.value = String(prompt.injection_order);
    }
    if (forbidOverridesField) {
      forbidOverridesField.checked = !!prompt.forbid_overrides;
    }
    // 宿主的 updatePromptWithPromptEditForm 会无条件从 selectedOptions 回写 injection_trigger，
    // 这里把真实值同步进原生 <select multiple>，否则胶囊写入的结果会被下一次表单写回覆盖。
    this.syncInjectionTriggerField(normalizeTriggers(prompt.injection_trigger));
    if (savePromptButton) {
      savePromptButton.dataset.pmPrompt = prompt.identifier;
    }
  }

  private getInjectionTriggerField(): HTMLSelectElement | null {
    const prefix = this.promptManager?.configuration.prefix ?? 'completion_';
    return this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_injection_trigger`) as HTMLSelectElement | null;
  }

  private getInjectionTriggerOptions(): Array<{ value: string; label: string }> {
    const field = this.getInjectionTriggerField();
    const values = field?.options.length
      ? Array.from(field.options).map(option => option.value)
      : DEFAULT_INJECTION_TRIGGERS;
    return values
      .filter(value => value.length > 0)
      .map(value => ({ value, label: TRIGGER_LABELS[value] ?? value }));
  }

  private syncInjectionTriggerField(values: readonly string[]): void {
    const field = this.getInjectionTriggerField();
    if (!field) return;
    const active = new Set(values);
    for (const option of Array.from(field.options)) {
      option.selected = active.has(option.value);
    }
    // select2 的显示层需要单独通知；只触发命名空间事件，避免触发宿主可能存在的 change 写回逻辑。
    try {
      const jq = (this.window as any).jQuery ?? (this.window as any).$;
      if (typeof jq === 'function') jq(field).val([...values]).trigger('change.select2');
    } catch {
      /* 显示层同步失败不影响真实数据 */
    }
  }

  private togglePromptTrigger(prompt: HostPrompt, value: string): void {
    const pm = this.promptManager;
    if (!pm || denyMutation(this) || !this.isEditable(prompt)) return;
    if (!this.flushEditorApply()) return;

    const order = this.getInjectionTriggerOptions().map(option => option.value);
    const active = new Set(normalizeTriggers(prompt.injection_trigger));
    if (active.has(value)) active.delete(value);
    else active.add(value);
    const next = order.filter(item => active.has(item));
    prompt.injection_trigger = next;
    this.syncInjectionTriggerField(next);
    this.resetTokenCount(prompt.identifier);
    this.commit();
    this.renderPromptEditorHeader();
  }

  private buildTriggerCapsules(prompt: HostPrompt): HTMLElement | null {
    const options = this.getInjectionTriggerOptions();
    if (!options.length) return null;

    const active = new Set(normalizeTriggers(prompt.injection_trigger));
    const field = makeElement(this.document, 'div', 'th-modern-pm-triggers');
    field.append(makeElement(this.document, 'span', 'th-modern-pm-triggers-label', '触发时机'));
    const chips = makeElement(this.document, 'div', 'th-modern-pm-trigger-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', '触发时机（可多选）');
    for (const option of options) {
      const chip = makeElement(this.document, 'button', 'th-modern-pm-trigger-chip', option.label);
      chip.type = 'button';
      chip.dataset.value = option.value;
      chip.title = `仅在「${option.label}」时注入；可多选，留空表示始终注入`;
      chip.setAttribute('aria-pressed', String(active.has(option.value)));
      chip.disabled = this.dataDetached;
      chip.addEventListener('click', () => this.togglePromptTrigger(prompt, option.value));
      chips.append(chip);
    }
    field.append(chips);
    return field;
  }

  /** 预览态没有宿主的编辑表单，这里复用宿主的来源数据/来源块，让「这条谁加的」可查。 */
  private getPromptSourceText(prompt: HostPrompt): string {
    const pm = this.promptManager;
    if (!pm) return '';
    const prefix = pm.configuration?.prefix ?? 'completion_';
    const fromData = readPromptSource((pm as unknown as Record<string, unknown>).promptSources, prompt.identifier);
    if (fromData) return fromData;

    try {
      this.suppressEditorEvents = true;
      pm.loadPromptIntoEditForm(prompt);
      const node = this.document.getElementById(`${prefix}prompt_manager_popup_entry_source`);
      const block = this.document.getElementById(`${prefix}prompt_manager_popup_entry_source_block`);
      return (node?.textContent ?? block?.textContent ?? '').trim();
    } catch (error) {
      console.warn('[现代化预设] 读取条目来源失败：', error);
      return '';
    } finally {
      this.suppressEditorEvents = false;
    }
  }

  private renderPromptEditorHeader(): void {
    const header = this.editorHeader;
    const extra = this.editorExtra;
    const pm = this.promptManager;
    if (!header || !extra || !pm) return;
    const identifier = this.editingId;
    if (!identifier) {
      if (this.editorHeaderSignature) {
        this.editorHeaderSignature = '';
        header.replaceChildren();
        extra.replaceChildren();
      }
      return;
    }

    const prompt = this.getPrompt(identifier);
    const order = this.getOrder();
    const entry = order.find(item => item.identifier === identifier);
    const editable = this.isEditable(prompt);
    const previewing = !!prompt && (this.editorView === 'preview' || !editable);
    const toggleAllowed = !!prompt && !!entry && pm.isPromptToggleAllowed(prompt);
    const deletable = !!prompt && !!entry && pm.isPromptDeletionAllowed(prompt);
    const moveIds = this.multiSelect && this.selected.has(identifier) ? [...this.selected] : [identifier];
    const owner = findGroupOf(this.groups, identifier);
    const title = getPromptName(prompt, identifier);
    const triggers = normalizeTriggers(prompt?.injection_trigger);
    const sourceText = prompt && previewing ? this.getCachedPromptSource(prompt, identifier) : '';
    const signature = JSON.stringify(['prompt', identifier, title, !!prompt, !!prompt?.marker, editable, previewing,
      entry?.enabled, toggleAllowed, deletable, moveIds, order.map(item => item.identifier),
      owner?.id, owner?.single_select, this.groups.map(group => [group.id, group.name]), triggers, sourceText]);
    if (signature === this.editorHeaderSignature) return;
    this.editorHeaderSignature = signature;
    header.replaceChildren();
    extra.replaceChildren();

    const actions = makeElement(this.document, 'div', 'th-modern-pm-editor-actions');
    if (prompt) {
      const views = makeElement(this.document, 'div', 'th-modern-pm-view-switch');
      views.setAttribute('role', 'group');
      views.title = '切换编辑/查看视图';
      for (const [view, label] of [
        ['edit', '编辑'],
        ['preview', '查看'],
      ] as const) {
        const button = makeElement(this.document, 'button', 'th-modern-pm-view-button', label);
        button.type = 'button';
        button.setAttribute('aria-pressed', String(previewing === (view === 'preview')));
        button.disabled = view === 'edit' && !editable;
        button.title =
          view === 'edit'
            ? editable
              ? '编辑模式：修改此条目的内容与参数'
              : '占位条目的内容由酒馆在生成时填入，不能直接编辑'
            : '查看模式：查看最近一次实际发送的内容';
        button.setAttribute('aria-label', button.title);
        button.addEventListener('click', () => this.setEditorView(view));
        views.append(button);
      }
      actions.append(views);
      if (previewing) {
        const refresh = makeIconButton(this.document, '', '重新计算实际内容', 'bi-arrow-clockwise');
        refresh.addEventListener('click', () => {
          this.previewSource = undefined;
          this.promptManager?.render();
        });
        actions.append(refresh);
      }
    }
    if (entry && prompt) {
      const toggle = makeSwitch(
        this.document,
        entry.enabled,
        entry.enabled ? '条目状态：已启用（点击关闭）' : '条目状态：已关闭（点击启用）',
      );
      toggle.disabled = !toggleAllowed;
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleEntry(identifier);
      });
      actions.append(toggle);
    }

    // 次要动作收进 ⋯：窄屏下头部只留「编辑/查看 + 开关 + ⋯」，宽屏再展开成一行。
    const secondary = makeElement(this.document, 'div', 'th-modern-pm-editor-secondary');
    if (entry) {
      this.addMoveButtons(secondary, moveIds);
      const group = makeIconButton(this.document, '', '将此条目放入新分组', 'bi-folder-plus');
      group.addEventListener('click', () => void this.createGroupFromSelection([identifier]));
      secondary.append(group);
    }
    if (prompt && !prompt.marker) {
      const copy = makeIconButton(this.document, '', '复制此条目生成副本', 'bi-files');
      copy.addEventListener('click', () => this.copyEntries([identifier]));
      secondary.append(copy);
    }
    if (prompt && entry) {
      const remove = makeIconButton(
        this.document,
        'is-danger',
        deletable ? '删除此条目' : '移出列表（内置条目不能删除）',
        deletable ? 'bi-trash3' : 'bi-box-arrow-right',
      );
      remove.addEventListener('click', () => void this.deleteEntries([identifier]));
      secondary.append(remove);
    }
    if (secondary.childElementCount) {
      const more = makeElement(this.document, 'details', 'th-modern-pm-editor-more');
      const moreToggle = makeElement(this.document, 'summary', 'th-modern-pm-icon-button th-modern-pm-editor-more-toggle');
      moreToggle.title = '更多条目操作';
      moreToggle.setAttribute('aria-label', '更多条目操作');
      moreToggle.append(makeElement(this.document, 'i', getIconClass('bi-three-dots')));
      more.append(moreToggle, secondary);
      more.open = !this.shell?.classList.contains(NARROW_CLASS);
      actions.append(more);
    }

    header.append(
      this.createBackButton(),
      makeElement(this.document, 'div', 'th-modern-pm-editor-title', title),
      actions,
    );

    const groupLabel = makeElement(this.document, 'label', 'th-modern-pm-field');
    groupLabel.append(makeElement(this.document, 'span', '', '所属分组'));
    const groupSelect = makeElement(this.document, 'select', 'text_pole');
    const ungrouped = makeElement(this.document, 'option', '', '无分组');
    ungrouped.value = '';
    groupSelect.append(ungrouped);
    for (const group of this.groups) {
      const option = makeElement(this.document, 'option', '', group.name || '未命名分组');
      option.value = group.id;
      groupSelect.append(option);
    }
    groupSelect.value = owner?.id ?? '';
    groupSelect.addEventListener('change', () => {
      const pm = this.promptManager;
      if (!pm || denyMutation(this) || !this.flushEditorApply()) return;
      assignToGroup(ensurePromptGroups(pm.serviceSettings), [identifier], groupSelect.value || null);
      const order = this.getOrder();
      if (order.find(entry => entry.identifier === identifier)?.enabled) {
        this.replaceOrder(applySingleSelectConstraint(order, getPromptGroups(pm.serviceSettings), identifier));
      }
      this.cleanupGroupData();
      this.commit();
    });
    groupLabel.append(groupSelect);
    extra.append(groupLabel);
    if (owner) {
      const path = makeElement(this.document, 'div', 'th-modern-pm-editor-path');
      path.append(makeElement(this.document, 'i', getIconClass('bi-folder2-open')));
      path.append(makeElement(this.document, 'span', '', owner.name || '未命名分组'));
      if (owner.single_select) path.append(makeElement(this.document, 'span', 'th-modern-pm-badge is-mode', '单选'));
      extra.append(path);
    }
    if (prompt && editable && !previewing) {
      const capsules = this.buildTriggerCapsules(prompt);
      if (capsules) extra.append(capsules);
    }
    if (sourceText) {
      const source = makeElement(this.document, 'div', 'th-modern-pm-editor-path is-source');
      source.title = '这个条目由哪个扩展或来源注入';
      source.append(makeElement(this.document, 'i', getIconClass('bi-box-arrow-in-down')));
      source.append(makeElement(this.document, 'span', '', `来源：${sourceText}`));
      extra.append(source);
    }
  }

  private getCachedPromptSource(prompt: HostPrompt, identifier: string): string {
    const key = `${identifier}\u0000${prompt.name ?? ''}\u0000${prompt.content?.length ?? 0}`;
    if (key === this.sourceCacheKey) return this.sourceCacheText;
    const text = this.getPromptSourceText(prompt);
    this.sourceCacheKey = key;
    this.sourceCacheText = text;
    return text;
  }

  private createBackButton(): HTMLButtonElement {
    const back = makeIconButton(this.document, 'th-modern-pm-back', '返回列表', 'bi-arrow-left');
    back.addEventListener('click', () => {
      this.detailOpen = false;
      this.updateNarrow();
    });
    return back;
  }

  private renderGroupEditor(groupId: string): void {
    const header = this.editorHeader;
    const extra = this.editorExtra;
    const group = this.getGroup(groupId);
    if (!header || !extra || !group) return;
    const moveIds = getGroupPromptIds(this.groups, groupId);
    const enabled = moveIds.filter(id => this.orderMap.get(id)?.enabled).length;
    const excluded = new Set([groupId, ...getDescendantGroupIds(this.groups, groupId)]);
    const parents = this.groups.filter(item => !excluded.has(item.id));
    const signature = JSON.stringify(['group', groupId, group.name, group.single_select, group.parentId,
      moveIds, enabled, this.getOrder().map(item => item.identifier), parents.map(item => [item.id, item.name])]);
    if (signature === this.editorHeaderSignature) return;
    this.editorHeaderSignature = signature;
    this.showEditArea(false);
    header.replaceChildren();
    extra.replaceChildren();

    const actions = makeElement(this.document, 'div', 'th-modern-pm-editor-actions');
    this.addMoveButtons(actions, moveIds);
    const dissolve = makeIconButton(this.document, 'is-danger', '解散分组', 'bi-folder-x');
    dissolve.addEventListener('click', () => void this.dissolveGroup(groupId));
    actions.append(dissolve);
    header.append(
      this.createBackButton(),
      makeElement(this.document, 'div', 'th-modern-pm-editor-title', group.name || '未命名分组'),
      actions,
    );

    const form = makeElement(this.document, 'div', 'th-modern-pm-group-form');
    const nameLabel = makeElement(this.document, 'label', 'th-modern-pm-field');
    nameLabel.append(makeElement(this.document, 'span', '', '分组名称'));
    const nameInput = makeElement(this.document, 'input', 'text_pole');
    nameInput.value = group.name;
    nameInput.addEventListener('change', () => {
      const name = nameInput.value.trim();
      if (name && name !== group.name) this.updateGroup(groupId, item => (item.name = name));
    });
    nameLabel.append(nameInput);

    const modeLabel = makeElement(this.document, 'label', 'th-modern-pm-field');
    modeLabel.append(makeElement(this.document, 'span', '', '选择方式'));
    const modeSelect = makeElement(this.document, 'select', 'text_pole');
    for (const [value, text] of [
      ['multi', '可多选'],
      ['single', '单选：开启一项时关闭同组其它项'],
    ]) {
      const option = makeElement(this.document, 'option', '', text);
      option.value = value;
      modeSelect.append(option);
    }
    modeSelect.value = group.single_select ? 'single' : 'multi';
    modeSelect.addEventListener('change', () => {
      this.updateGroup(groupId, item => {
        if (modeSelect.value === 'single') {
          item.single_select = true;
        } else {
          delete item.single_select;
        }
      });
    });
    modeLabel.append(modeSelect);

    const parentLabel = makeElement(this.document, 'label', 'th-modern-pm-field');
    parentLabel.append(makeElement(this.document, 'span', '', '上级分组'));
    const parentSelect = makeElement(this.document, 'select', 'text_pole');
    const root = makeElement(this.document, 'option', '', '无上级分组');
    root.value = '';
    parentSelect.append(root);
    for (const candidate of parents) {
      const option = makeElement(this.document, 'option', '', candidate.name || '未命名分组');
      option.value = candidate.id;
      parentSelect.append(option);
    }
    parentSelect.value = group.parentId ?? '';
    parentSelect.addEventListener('change', () => {
      const pm = this.promptManager;
      if (!pm || denyMutation(this) || !this.flushEditorApply()) return;
      if (reparentGroup(ensurePromptGroups(pm.serviceSettings), groupId, parentSelect.value || null)) {
        this.cleanupGroupData();
        this.commit();
      }
    });
    parentLabel.append(parentSelect);

    const summary = makeElement(
      this.document,
      'p',
      'th-modern-pm-group-summary',
      `共 ${moveIds.length} 个条目，已开启 ${enabled} 个。拖动组标题可以整组移动；把条目拖进或拖出分组即可调整成员。`,
    );
    const note = makeElement(
      this.document,
      'small',
      'th-modern-pm-meta-hint',
      '分组保存在预设的 Luker 分组数据里，Luker 原生界面也能识别；单选设置只在现代化界面中生效。',
    );
    form.append(nameLabel, modeLabel, parentLabel, summary, note);
    extra.append(form);
  }

  private readonly handleEditorInput = (): void => {
    if (this.suppressEditorEvents || !this.editingId) return;
    this.localDirty = true;
    this.editorApplyPending = true;
    this.editRevision++;
    this.dirty = true;
    this.renderDirty();
    this.window.clearTimeout(this.applyTimer);
    this.applyTimer = this.window.setTimeout(() => this.applyEditor(), EDITOR_APPLY_DELAY);
  };

  private readonly handleEditorKeyDown = (event: KeyboardEvent): void => {
    const editingId = this.editingId;
    const revision = this.editRevision;
    trackCodeMirrorDeletion(event, callback => this.window.requestAnimationFrame(callback), () => {
      if (editingId && editingId === this.editingId && revision === this.editRevision) this.handleEditorInput();
    });
  };

  private readonly handleEditorClick = (event: MouseEvent): void => {
    const prefix = this.promptManager?.configuration.prefix ?? 'completion_';
    if ((event.target as Element | null)?.closest(`#${prefix}prompt_manager_popup_entry_form_reset`)) {
      this.window.setTimeout(() => {
        this.editingId = null;
        this.editingPrompt = null;
        this.syncEditor();
        this.scheduleDirtyCheck();
      }, 50);
    }
  };

  private readonly flushEditorApplyOnFocusOut = (): void => {
    this.flushEditorApply();
  };

  public flushEditorApply(): boolean {
    if (!this.editorApplyPending) return true;
    if (this.applyEditor()) return true;
    (this.window as any).toastr?.error?.('条目内容未能写回，请保留当前内容并重试。');
    return false;
  }

  private applyEditor(): boolean {
    this.window.clearTimeout(this.applyTimer);
    this.applyTimer = 0;
    const pm = this.promptManager;
    const identifier = this.editingId;
    const prompt = identifier ? this.getPrompt(identifier) : null;
    if (!pm || !identifier || !prompt) return false;
    if (this.dataDetached) {
      // 只读模式：表单内容不写回，避免污染幽灵实例。
      this.editorApplyPending = false;
      return true;
    }

    const previousDisplay = JSON.stringify([prompt.name, prompt.role, prompt.marker, prompt.system_prompt, prompt.injection_position, prompt.injection_depth]);
    try {
      if (pm.isPromptEditAllowed(prompt)) {
        pm.updatePromptWithPromptEditForm(prompt);
      } else {
        const prefix = pm.configuration?.prefix ?? 'completion_';
        const promptField = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_prompt`) as HTMLTextAreaElement | null;
        if (promptField && !promptField.disabled && prompt.content !== promptField.value) {
          prompt.content = promptField.value;
        }
      }
    } catch (err) {
      console.error('[现代化预设] 保存表单到条目异常：', err);
      return false;
    }

    if (QUICK_EDIT_PROMPTS.includes(identifier)) pm.updateQuickEdit?.(identifier, prompt);
    this.resetTokenCount(identifier);
    // 正文无需重绘；名称、角色等影响列表的字段变化时同步两侧列表。
    const displayChanged = previousDisplay !== JSON.stringify([prompt.name, prompt.role, prompt.marker, prompt.system_prompt, prompt.injection_position, prompt.injection_depth]);
    this.commit(displayChanged, displayChanged);
    this.editorApplyPending = false;
    return true;
  }

  private focusEditorName(): void {
    const prefix = this.promptManager?.configuration.prefix ?? 'completion_';
    const field = this.document.getElementById(`${prefix}prompt_manager_popup_entry_form_name`) as HTMLInputElement | null;
    field?.focus();
    field?.select();
  }
}

export function mountPresetEditor(
  store: Store,
  options: PresetEditorOptions = {},
): { scheduleSync: () => void; destroy: () => void } {
  const editor = new PresetEditor(store, options);

  const stopWatch = watch(
    () => [store.is_active, store.settings.modernPresetEditor] as const,
    () => editor.scheduleSync(),
    { immediate: true },
  );

  return {
    scheduleSync() {
      editor.scheduleSync();
    },
    destroy() {
      stopWatch();
      editor.destroy();
    },
  };
}

