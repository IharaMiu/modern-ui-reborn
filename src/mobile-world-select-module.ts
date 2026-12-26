import { getHostDocument, getHostWindow } from './host-context';

const WIDE_QUERY = '(min-width: 1200px)';
const PHONE_QUERY = '(max-width: 560px)';
const SOURCE_CLASS = 'th-modern-mobile-world-source';
const NATIVE_SOURCE_CLASS = 'th-modern-mobile-world-source-native';
const SELECT2_SOURCE_CLASS = 'th-modern-mobile-world-select2-source';
const CONTROL_CLASS = 'th-modern-mobile-world-control';
const PARKED_ANCHOR_CLASS = 'th-modern-mobile-world-parked-anchor';
const PICKER_CLASS = 'th-modern-mobile-world-picker';
const CUSTOM_MODE_CLASS = 'th-modern-world-select-custom';
const GLOBAL_FAVORITES_KEY = 'th_modern_world_book_favorites';
const RENAME_INTENT_TIMEOUT_MS = 30_000;
const SEARCH_DELAY_MS = 90;
const PANEL_OPEN_VERIFY_DELAYS_MS = [120, 260];
const PICKER_ROW_HEIGHT = 52;
const VIRTUAL_LIST_THRESHOLD = 128;
const ROW_OVERSCAN = 4;

type HostWindow = Window &
  typeof globalThis & {
    readonly $?: JQueryStatic;
  };

type PickerTab = 'all' | 'enabled' | 'favorites';
type PickerLayout = 'wide' | 'narrow' | 'phone';

type PickerOption = {
  disabled: boolean;
  element: HTMLOptionElement;
  favoriteKey: string;
  label: string;
  searchText: string;
  selected: boolean;
  sourceIndex: number;
  value: string;
};

type PickerRowView = {
  option?: PickerOption;
  favoriteButton: HTMLButtonElement;
  favoriteOffIcon: HTMLElement;
  favoriteOnIcon: HTMLElement;
  labelText: Text;
  root: HTMLElement;
  selectButton: HTMLButtonElement;
  selectedIcon: HTMLElement;
};

type ControllerConfig = {
  key: string;
  multiple: boolean;
  placeholder: string;
  selector: string;
  title: string;
};

type MountWorldSelectOptions = {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
};

const CONTROLLER_CONFIGS: ControllerConfig[] = [
  {
    key: 'global',
    selector: '#world_info',
    title: '启用全局世界书',
    placeholder: '尚未启用世界书',
    multiple: true,
  },
  {
    key: 'editor',
    selector: '#world_editor_select',
    title: '选择要编辑的世界书',
    placeholder: '选择一个世界书',
    multiple: false,
  },
  {
    key: 'character-primary',
    selector: '.character_world_info_selector',
    title: '绑定主要世界书',
    placeholder: '未绑定主要世界书',
    multiple: false,
  },
  {
    key: 'character-additional',
    selector: '.character_extra_world_info_selector',
    title: '绑定附加世界书',
    placeholder: '尚未绑定附加世界书',
    multiple: true,
  },
  {
    key: 'persona',
    selector: '.persona_world_info_selector',
    title: '绑定人设世界书',
    placeholder: '未绑定人设世界书',
    multiple: false,
  },
];

const TAB_LABELS: Record<PickerTab, string> = {
  all: '全部',
  enabled: '已启用',
  favorites: '收藏',
};

function makeElement<K extends keyof HTMLElementTagNameMap>(
  document: Document,
  tag: K,
  className?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  return element;
}

function makeIcon(document: Document, className: string): HTMLElement {
  const icon = makeElement(document, 'i', className);
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

function normalizeSearchText(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase().trim();
}

function normalizeFavorites(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return Array.from(
    new Set(
      value
        .filter((candidate): candidate is string => typeof candidate === 'string')
        .map(candidate => candidate.trim())
        .filter(Boolean),
    ),
  );
}

function targetToElement(target: EventTarget | null): Element | null {
  const candidate = target as (EventTarget & { closest?: Element['closest']; nodeType?: number; parentElement?: Element | null }) | null;
  if (!candidate) {
    return null;
  }
  if (typeof candidate.closest === 'function') {
    return candidate as Element;
  }
  return candidate.nodeType === 3 ? candidate.parentElement ?? null : null;
}

function isElementNode(node: unknown): node is HTMLElement {
  return Boolean(node && typeof node === 'object' && (node as Node).nodeType === 1);
}

function isInsideClosedWorldInfo(element: Element): boolean {
  const worldInfo = element.closest('#WorldInfo');
  return Boolean(worldInfo && !worldInfo.classList.contains('openDrawer'));
}

class MobileWorldSelectManager {
  private readonly document: Document;
  private readonly window: HostWindow;
  private readonly options: MountWorldSelectOptions;
  private readonly panelObserver: MutationObserver;
  private readonly documentObserver: MutationObserver;
  private readonly controllers: MobileWorldSelectController[] = [];
  private readonly parkedAnchors = new Map<string, Set<HTMLElement>>();
  private openVerifyTimers: number[] = [];
  private observedWorldInfo: Element | null = null;
  private readonly lastTabs = new Map<string, PickerTab>();
  private favorites = new Set<string>();
  private enabled: boolean;
  private picker?: MobileWorldPicker;
  private pendingRename?: { oldName: string; timeout: number };
  private controllerRefreshFrame = 0;
  private missingControlNotified = false;
  private variableWriteErrorNotified = false;

  constructor(options: MountWorldSelectOptions) {
    this.options = options;
    this.enabled = options.enabled;
    this.document = getHostDocument();
    this.window = getHostWindow() as HostWindow;
    this.panelObserver = new this.window.MutationObserver(() => {
      if (!this.document.querySelector('#WorldInfo.openDrawer')) {
        this.clearOpenVerifyTimers();
        this.closePicker();
        // 抽屉关闭时立即卸载 #WorldInfo 内的现代选择器：
        // 若源节点仍在 DOM 中，立刻移除 wrapper 可避免宿主稍后暂存时将 wrapper 记作 nextSibling；
        // 若宿主已同步暂存源节点并留下 wrapper，则将其降级为隐藏锚点保留在原父节点，防止宿主恢复时 insertBefore 报错。
        this.unmountClosedWorldInfoControllers();
        return;
      }
      // 抽屉打开过程中宿主会恢复暂存节点或执行 slideToggle(200)，立即刷新并在动画窗口后补校验。
      this.scheduleControllerRefresh();
      this.scheduleOpenPanelVerification();
    });
    const selector = `#WorldInfo, .${CONTROL_CLASS}, .select2-container, ${CONTROLLER_CONFIGS.map(config => config.selector).join(', ')}`;
    const isRelevantNode = (node: Node): boolean => {
      if (!isElementNode(node) || node.classList.contains(PARKED_ANCHOR_CLASS)) {
        return false;
      }
      if (node.matches(selector)) {
        return true;
      }
      return node.firstElementChild !== null && node.querySelector(selector) !== null;
    };
    this.documentObserver = new this.window.MutationObserver(mutations => {
      for (const mutation of mutations) {
        if (mutation.target instanceof this.window.Element && mutation.target.closest('#chat, #toast-container')) {
          continue;
        }
        for (const node of mutation.addedNodes) {
          if (isRelevantNode(node)) {
            this.scheduleControllerRefresh();
            return;
          }
        }
        for (const node of mutation.removedNodes) {
          if (isRelevantNode(node)) {
            this.scheduleControllerRefresh();
            return;
          }
        }
      }
    });
  }

  mount(): void {
    this.documentObserver.observe(this.document.body, { childList: true, subtree: true });
    this.document.addEventListener('click', this.captureRenameIntent, true);
    this.favorites = this.readFavorites();
    this.applyEnabledState();
  }

  destroy(): void {
    this.panelObserver.disconnect();
    this.documentObserver.disconnect();
    this.clearOpenVerifyTimers();
    if (this.controllerRefreshFrame) {
      this.window.cancelAnimationFrame(this.controllerRefreshFrame);
      this.controllerRefreshFrame = 0;
    }
    this.document.removeEventListener('click', this.captureRenameIntent, true);
    this.clearRenameIntent();
    this.closePicker();
    this.unmountControllers();
    this.pruneDisconnectedParkedAnchors();
    this.document.querySelector('#WorldInfo')?.classList.remove(CUSTOM_MODE_CLASS);
  }

  setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) {
      this.applyEnabledState();
      return;
    }
    this.enabled = enabled;
    this.closePicker();
    this.applyEnabledState();
  }

  requestEnabledChange(enabled: boolean): void {
    this.setEnabled(enabled);
    this.options.onEnabledChange(enabled);
  }

  openPicker(controller: MobileWorldSelectController): void {
    if (!this.enabled) {
      return;
    }
    this.closePicker();
    this.refreshFavoritesAndCleanInvalid();
    this.picker = new MobileWorldPicker(this, controller, () => {
      this.picker = undefined;
    });
    this.picker.mount();
  }

  closePicker(): void {
    this.picker?.destroy();
    this.picker = undefined;
  }

  isPickerFor(controller: MobileWorldSelectController): boolean {
    return this.picker?.belongsTo(controller) ?? false;
  }

  notifySourceChanged(controller: MobileWorldSelectController): void {
    this.tryMigrateRenamedFavorite();
    controller.syncTrigger();
    if (this.picker?.belongsTo(controller)) {
      this.picker.refreshFromSource();
    }
  }

  getInitialTab(controller: MobileWorldSelectController): PickerTab {
    const remembered = this.lastTabs.get(controller.config.key);
    if (remembered && (controller.config.multiple || remembered !== 'enabled')) {
      return remembered;
    }
    return 'all';
  }

  rememberTab(controller: MobileWorldSelectController, tab: PickerTab): void {
    this.lastTabs.set(controller.config.key, tab);
  }

  getFavorites(): Set<string> {
    return new Set(this.favorites);
  }

  isFavorite(value: string): boolean {
    return this.favorites.has(value);
  }

  toggleFavorite(value: string): boolean {
    if (!value) {
      return false;
    }
    const shouldFavorite = !this.favorites.has(value);
    if (shouldFavorite) {
      this.favorites.add(value);
    } else {
      this.favorites.delete(value);
    }
    this.writeFavorites();
    return shouldFavorite;
  }

  private applyEnabledState(): void {
    const worldInfo = this.document.querySelector('#WorldInfo');
    const shouldMarkWorldInfo = this.enabled && Boolean(worldInfo?.classList.contains('openDrawer'));
    if (worldInfo && worldInfo.classList.contains(CUSTOM_MODE_CLASS) !== shouldMarkWorldInfo) {
      worldInfo.classList.toggle(CUSTOM_MODE_CLASS, shouldMarkWorldInfo);
    }
    if (!this.enabled) {
      this.clearOpenVerifyTimers();
      this.unmountControllers();
      this.clearAllParkedAnchors();
      return;
    }
    this.mountControllers();
    for (const controller of this.controllers) {
      controller.setNativeMode(false);
    }
  }

  private mountControllers(): void {
    if (!this.enabled) return;
    const worldInfo = this.document.querySelector('#WorldInfo');
    if (worldInfo !== this.observedWorldInfo) {
      this.clearOpenVerifyTimers();
      this.closePicker();
      this.panelObserver.disconnect();
      this.observedWorldInfo = worldInfo;
      if (worldInfo) {
        this.panelObserver.observe(worldInfo, { attributes: true, attributeFilter: ['class'] });
      }
    }
    const isWorldInfoOpen = Boolean(worldInfo?.classList.contains('openDrawer'));

    for (let index = this.controllers.length - 1; index >= 0; index -= 1) {
      const controller = this.controllers[index];
      if (controller.source.isConnected && !isInsideClosedWorldInfo(controller.source)) {
        controller.syncSelect2Container();
        this.clearParkedAnchors(controller.config.key);
        continue;
      }
      if (this.isPickerFor(controller)) {
        this.closePicker();
      }
      const anchor = controller.destroy({ preserveConnectedAnchor: !controller.source.isConnected });
      if (anchor) {
        this.trackParkedAnchor(controller.config.key, anchor);
      }
      this.controllers.splice(index, 1);
    }

    for (const config of CONTROLLER_CONFIGS) {
      for (const source of this.document.querySelectorAll<HTMLSelectElement>(config.selector)) {
        if (
          source.closest('.template_element') ||
          isInsideClosedWorldInfo(source) ||
          this.controllers.some(controller => controller.source === source)
        ) {
          continue;
        }
        const controller = new MobileWorldSelectController(this, source, config);
        controller.mount();
        controller.setNativeMode(!this.enabled);
        this.controllers.push(controller);
        this.clearParkedAnchors(config.key);
      }
    }

    // 兜底：源还带着「现代模式」标记却没有对应控制器，说明触发按钮在宿主重建节点时丢了。
    // 直接解除源与关联 Select2 容器的隐藏标记让原生下拉回来，避免停在空框状态。
    for (const source of this.document.querySelectorAll<HTMLElement>(`.${SOURCE_CLASS}`)) {
      if (source.closest('.template_element') || this.controllers.some(controller => controller.source === source)) {
        continue;
      }
      source.classList.remove(SOURCE_CLASS);
      let sibling = source.nextElementSibling;
      while (sibling && (sibling.classList.contains(CONTROL_CLASS) || sibling.classList.contains(PARKED_ANCHOR_CLASS))) {
        sibling = sibling.nextElementSibling;
      }
      if (sibling?.classList.contains(SELECT2_SOURCE_CLASS)) {
        sibling.classList.remove(SELECT2_SOURCE_CLASS);
      }
      if (!this.missingControlNotified) {
        this.missingControlNotified = true;
        console.warn('[现代化界面] 世界书选择器控件缺失，已回退为原生下拉。', source.id || source.className);
      }
    }

    for (const controller of this.controllers) {
      controller.ensureSurfaceCustomClass();
    }
    if (worldInfo && worldInfo.classList.contains(CUSTOM_MODE_CLASS) !== isWorldInfoOpen) {
      worldInfo.classList.toggle(CUSTOM_MODE_CLASS, isWorldInfoOpen);
    }
  }

  private unmountClosedWorldInfoControllers(): void {
    const worldInfo = this.document.querySelector('#WorldInfo');
    if (worldInfo && !worldInfo.classList.contains('openDrawer') && worldInfo.classList.contains(CUSTOM_MODE_CLASS)) {
      worldInfo.classList.remove(CUSTOM_MODE_CLASS);
    }
    for (let index = this.controllers.length - 1; index >= 0; index -= 1) {
      const controller = this.controllers[index];
      const inClosedWorldInfo = !controller.source.isConnected
        ? controller.belongsToWorldInfo()
        : isInsideClosedWorldInfo(controller.source);
      if (!inClosedWorldInfo) {
        continue;
      }
      if (this.isPickerFor(controller)) {
        this.closePicker();
      }
      const anchor = controller.destroy({ preserveConnectedAnchor: !controller.source.isConnected });
      if (anchor) {
        this.trackParkedAnchor(controller.config.key, anchor);
      }
      this.controllers.splice(index, 1);
    }
  }

  private scheduleOpenPanelVerification(): void {
    this.clearOpenVerifyTimers();
    for (const delay of PANEL_OPEN_VERIFY_DELAYS_MS) {
      const timer = this.window.setTimeout(() => {
        this.openVerifyTimers = this.openVerifyTimers.filter(id => id !== timer);
        if (!this.enabled || !this.document.querySelector('#WorldInfo.openDrawer')) {
          return;
        }
        if (this.needsWorldInfoControllerHeal()) {
          this.mountControllers();
        }
      }, delay);
      this.openVerifyTimers.push(timer);
    }
  }

  private clearOpenVerifyTimers(): void {
    for (const timer of this.openVerifyTimers) {
      this.window.clearTimeout(timer);
    }
    this.openVerifyTimers = [];
  }

  private needsWorldInfoControllerHeal(): boolean {
    const worldInfo = this.document.querySelector('#WorldInfo.openDrawer');
    if (!worldInfo) {
      return false;
    }
    if (!worldInfo.classList.contains(CUSTOM_MODE_CLASS)) {
      return true;
    }
    for (const config of CONTROLLER_CONFIGS) {
      for (const source of worldInfo.querySelectorAll<HTMLSelectElement>(config.selector)) {
        if (source.closest('.template_element')) {
          continue;
        }
        const controller = this.controllers.find(item => item.source === source);
        if (!controller || !controller.isHealthy()) {
          return true;
        }
      }
    }
    return false;
  }

  private trackParkedAnchor(key: string, anchor: HTMLElement): void {
    let anchors = this.parkedAnchors.get(key);
    if (!anchors) {
      anchors = new Set();
      this.parkedAnchors.set(key, anchors);
    }
    anchors.add(anchor);
  }

  private clearParkedAnchors(key: string): void {
    const anchors = this.parkedAnchors.get(key);
    if (!anchors) {
      return;
    }
    for (const anchor of anchors) {
      anchor.remove();
    }
    anchors.clear();
    this.parkedAnchors.delete(key);
  }

  private clearAllParkedAnchors(): void {
    for (const anchors of this.parkedAnchors.values()) {
      for (const anchor of anchors) {
        anchor.remove();
      }
    }
    this.parkedAnchors.clear();
  }

  private pruneDisconnectedParkedAnchors(): void {
    for (const anchors of this.parkedAnchors.values()) {
      for (const anchor of anchors) {
        if (!anchor.isConnected) {
          anchor.remove();
        } else if (anchor.style) {
          anchor.style.display = 'none';
        }
      }
    }
    this.parkedAnchors.clear();
  }

  private unmountControllers(): void {
    while (this.controllers.length > 0) {
      this.controllers.pop()?.destroy();
    }
  }

  private getAvailableWorldNames(): Set<string> {
    return new Set(
      this.controllers.flatMap(controller => controller.getOptions().map(option => option.favoriteKey).filter(Boolean)),
    );
  }

  private readFavorites(): Set<string> {
    try {
      const extSettings = getHostWindow().extension_settings?.modern_ui;
      if (extSettings && Array.isArray(extSettings[GLOBAL_FAVORITES_KEY])) {
        return new Set(normalizeFavorites(extSettings[GLOBAL_FAVORITES_KEY]));
      }
    } catch (error) {
      console.warn('[现代化界面] 从 extension_settings 读取世界书收藏失败，尝试回退到本地存储。', error);
    }
    try {
      const raw = getHostWindow().localStorage?.getItem(GLOBAL_FAVORITES_KEY);
      return new Set(normalizeFavorites(raw ? JSON.parse(raw) : []));
    } catch (error) {
      console.warn('[现代化界面] 从 localStorage 读取世界书收藏失败。', error);
      return new Set();
    }
  }

  private writeFavorites(): void {
    const favorites = [...this.favorites];
    const hostWin = getHostWindow();
    let savedToSettings = false;
    let savedToLocal = false;

    try {
      const extSettings = hostWin.extension_settings?.modern_ui;
      if (extSettings) {
        extSettings[GLOBAL_FAVORITES_KEY] = favorites;
        if (typeof hostWin.saveSettingsDebounced === 'function') {
          hostWin.saveSettingsDebounced();
        }
        savedToSettings = true;
      }
    } catch (error) {
      console.warn('[现代化界面] 写入 extension_settings 世界书收藏失败。', error);
    }

    try {
      hostWin.localStorage?.setItem(GLOBAL_FAVORITES_KEY, JSON.stringify(favorites));
      savedToLocal = true;
    } catch (error) {
      console.warn('[现代化界面] 写入 localStorage 世界书收藏失败。', error);
    }

    if (savedToSettings || savedToLocal) {
      this.variableWriteErrorNotified = false;
      return;
    }

    console.error('[现代化界面] 写入世界书收藏失败：所有存储通道均不可用。');
    if (!this.variableWriteErrorNotified) {
      hostWin.toastr?.error?.('世界书收藏保存失败，请稍后重试', '现代化界面');
      this.variableWriteErrorNotified = true;
    }
  }

  private refreshFavoritesAndCleanInvalid(): void {
    this.favorites = this.readFavorites();

  }

  private migrateFavorite(oldName: string, newName: string): void {
    if (!this.favorites.has(oldName) || !newName || oldName === newName) {
      return;
    }
    this.favorites.delete(oldName);
    this.favorites.add(newName);
    this.writeFavorites();
  }

  private tryMigrateRenamedFavorite(): void {
    if (!this.pendingRename) {
      return;
    }
    const available = this.getAvailableWorldNames();
    const selectedName =
      this.document.querySelector<HTMLSelectElement>('#world_editor_select')?.selectedOptions[0]?.label.trim() ?? '';
    if (!available.has(this.pendingRename.oldName) && selectedName && available.has(selectedName)) {
      this.migrateFavorite(this.pendingRename.oldName, selectedName);
      this.clearRenameIntent();
    }
  }

  private clearRenameIntent(): void {
    if (!this.pendingRename) {
      return;
    }
    this.window.clearTimeout(this.pendingRename.timeout);
    this.pendingRename = undefined;
  }

  private readonly captureRenameIntent = (event: Event) => {
    const target = targetToElement(event.target);
    if (!target?.closest('#world_popup_name_button')) {
      return;
    }
    const oldName =
      this.document.querySelector<HTMLSelectElement>('#world_editor_select')?.selectedOptions[0]?.label.trim() ?? '';
    if (!oldName) {
      return;
    }
    this.clearRenameIntent();
    const timeout = this.window.setTimeout(() => this.clearRenameIntent(), RENAME_INTENT_TIMEOUT_MS);
    this.pendingRename = { oldName, timeout };
  };

  private readonly scheduleControllerRefresh = () => {
    if (this.controllerRefreshFrame) {
      return;
    }
    this.controllerRefreshFrame = this.window.requestAnimationFrame(() => {
      this.controllerRefreshFrame = 0;
      this.mountControllers();
    });
  };
}

class MobileWorldSelectController {
  readonly config: ControllerConfig;
  readonly document: Document;
  readonly source: HTMLSelectElement;
  readonly window: HostWindow;

  private readonly manager: MobileWorldSelectManager;
  private readonly namespace: string;
  private observer?: MutationObserver;
  private surface?: HTMLElement;
  private wrapper?: HTMLElement;
  private trigger?: HTMLButtonElement;
  private primaryText?: HTMLElement;
  private secondaryText?: HTMLElement;
  private countBadge?: HTMLElement;
  private nativeReturn?: HTMLButtonElement;
  private select2Container?: HTMLElement;
  private $source?: JQuery<HTMLSelectElement>;
  private nativeChangeHandler?: () => void;
  private syncFrame = 0;
  private nativeMode = false;
  private belongsToWorldInfoPanel = false;
  private nativeSourceAttributes?: { tabIndex: string | null; ariaHidden: string | null };

  constructor(manager: MobileWorldSelectManager, source: HTMLSelectElement, config: ControllerConfig) {
    this.manager = manager;
    this.source = source;
    this.config = config;
    this.document = source.ownerDocument;
    this.window = (this.document.defaultView ?? getHostWindow()) as HostWindow;
    this.namespace = `.thModernWorldSelect_${source.id || config.key}`;
  }

  mount(): void {
    if (this.wrapper) {
      return;
    }

    this.belongsToWorldInfoPanel =
      Boolean(this.source.closest('#WorldInfo')) || this.config.key === 'global' || this.config.key === 'editor';
    this.source.classList.add(SOURCE_CLASS);
    this.surface =
      this.source.closest<HTMLElement>('#WorldInfo, .character_world, .persona_world') ??
      this.source.parentElement ??
      undefined;
    this.select2Container = this.findSelect2Container();
    this.select2Container?.classList.add(SELECT2_SOURCE_CLASS);

    const wrapper = makeElement(this.document, 'div', CONTROL_CLASS);
    wrapper.dataset.source = this.source.id || this.config.key;
    const trigger = makeElement(this.document, 'button', 'menu_button th-modern-mobile-world-trigger');
    trigger.type = 'button';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.append(makeIcon(this.document, this.config.multiple ? 'fa-solid fa-layer-group' : 'fa-solid fa-book-open'));

    const text = makeElement(this.document, 'span', 'th-modern-mobile-world-trigger-text');
    const primary = makeElement(this.document, 'span', 'th-modern-mobile-world-trigger-primary');
    const secondary = makeElement(this.document, 'span', 'th-modern-mobile-world-trigger-secondary');
    text.append(primary, secondary);
    const count = makeElement(this.document, 'span', 'th-modern-mobile-world-trigger-count');
    trigger.append(text, count, makeIcon(this.document, 'fa-solid fa-chevron-down th-modern-mobile-world-trigger-chevron'));

    const nativeReturn = makeElement(
      this.document,
      'button',
      'menu_button menu_button_icon th-modern-mobile-world-native-return',
    );
    nativeReturn.type = 'button';
    nativeReturn.title = '使用现代世界书选择器';
    nativeReturn.append(makeIcon(this.document, 'fa-solid fa-list-check'), makeElement(this.document, 'span'));
    nativeReturn.lastElementChild!.textContent = '现代选择';

    trigger.addEventListener('click', this.openPicker);
    nativeReturn.addEventListener('click', this.returnToCustomMode);
    wrapper.append(trigger, nativeReturn);
    (this.select2Container ?? this.source).insertAdjacentElement('afterend', wrapper);

    this.wrapper = wrapper;
    this.trigger = trigger;
    this.primaryText = primary;
    this.secondaryText = secondary;
    this.countBadge = count;
    this.nativeReturn = nativeReturn;

    if (typeof this.window.$ === 'function') {
      this.$source = this.window.$(this.source);
      this.$source.on(`change${this.namespace}`, this.onSourceChange);
    } else {
      this.nativeChangeHandler = this.onSourceChange;
      this.source.addEventListener('change', this.nativeChangeHandler);
    }

    this.observer = new this.window.MutationObserver(this.scheduleSync);
    this.observer.observe(this.source, {
      attributes: true,
      attributeFilter: ['disabled', 'label', 'selected', 'value'],
      characterData: true,
      childList: true,
      subtree: true,
    });
    this.syncTrigger();
  }

  destroy(options?: { preserveConnectedAnchor?: boolean }): HTMLElement | undefined {
    if (this.syncFrame) {
      this.window.cancelAnimationFrame(this.syncFrame);
      this.syncFrame = 0;
    }
    this.observer?.disconnect();
    this.observer = undefined;
    this.$source?.off(`change${this.namespace}`, this.onSourceChange);
    this.$source = undefined;
    if (this.nativeChangeHandler) {
      this.source.removeEventListener('change', this.nativeChangeHandler);
      this.nativeChangeHandler = undefined;
    }
    this.trigger?.removeEventListener('click', this.openPicker);
    this.nativeReturn?.removeEventListener('click', this.returnToCustomMode);
    let preservedAnchor: HTMLElement | undefined;
    if (options?.preserveConnectedAnchor && this.wrapper?.isConnected) {
      // 宿主暂存源 select 时可能已把 wrapper 记为 insertBefore 的 nextSibling，
      // 降级为隐藏空锚点留在原父节点，待该选择器重新挂载后再清理。
      const anchor = this.wrapper;
      anchor.replaceChildren();
      anchor.className = PARKED_ANCHOR_CLASS;
      anchor.removeAttribute('data-source');
      anchor.hidden = true;
      anchor.setAttribute('aria-hidden', 'true');
      if (anchor.style) {
        anchor.style.display = 'none';
      }
      preservedAnchor = anchor;
    } else {
      this.wrapper?.remove();
    }
    this.wrapper = undefined;
    this.trigger = undefined;
    this.primaryText = undefined;
    this.secondaryText = undefined;
    this.countBadge = undefined;
    this.nativeReturn = undefined;
    this.restoreNativeSourceAttributes();
    this.source.classList.remove(SOURCE_CLASS, NATIVE_SOURCE_CLASS);
    this.select2Container?.classList.remove(SELECT2_SOURCE_CLASS);
    this.select2Container = undefined;
    this.surface?.classList.remove(CUSTOM_MODE_CLASS);
    this.surface = undefined;
    this.nativeMode = false;
    return preservedAnchor;
  }

  belongsToWorldInfo(): boolean {
    return this.belongsToWorldInfoPanel;
  }

  ensureSurfaceCustomClass(): void {
    if (this.nativeMode || !this.surface) {
      return;
    }
    if (this.surface.id === 'WorldInfo' && !this.surface.classList.contains('openDrawer')) {
      return;
    }
    if (!this.surface.classList.contains(CUSTOM_MODE_CLASS)) {
      this.surface.classList.add(CUSTOM_MODE_CLASS);
    }
  }

  isHealthy(): boolean {
    if (!this.source.isConnected || !this.wrapper?.isConnected || this.wrapper.hidden) {
      return false;
    }
    if (!this.source.classList.contains(SOURCE_CLASS)) {
      return false;
    }
    const select2Container = this.findSelect2Container();
    if (select2Container !== this.select2Container) {
      return false;
    }
    if (select2Container && !select2Container.classList.contains(SELECT2_SOURCE_CLASS)) {
      return false;
    }
    const anchor = select2Container ?? this.source;
    return anchor.nextElementSibling === this.wrapper;
  }

  getOptions(): PickerOption[] {
    const options = Array.from(this.source.options).map((option, sourceIndex): PickerOption => {
      const label = String(option.label || option.textContent || option.value).trim();
      return {
        disabled: option.matches(':disabled'),
        element: option,
        favoriteKey: option.value ? label : '',
        label,
        searchText: normalizeSearchText(label),
        selected: option.selected,
        sourceIndex,
        value: option.value,
      };
    });
    if (!this.config.multiple) {
      return options;
    }
    const meaningful = options.filter(option => option.value !== '');
    return meaningful.length > 0 ? meaningful : options;
  }

  getSelectedValues(): Set<string> {
    return new Set(
      Array.from(this.source.selectedOptions)
        .map(option => option.value)
        .filter(value => !this.config.multiple || value !== ''),
    );
  }

  getTriggerRect(): DOMRect | undefined {
    return this.trigger?.getBoundingClientRect();
  }

  commit(values: ReadonlySet<string>): void {
    let changed = false;
    if (this.config.multiple) {
      for (const option of Array.from(this.source.options)) {
        const selected = option.value !== '' && values.has(option.value);
        if (option.selected !== selected) {
          option.selected = selected;
          changed = true;
        }
      }
    } else {
      const value = values.values().next().value ?? '';
      changed = this.source.value !== value;
      this.source.value = value;
    }

    if (changed) {
      this.triggerSourceChange();
    } else {
      this.syncTrigger();
    }
  }

  setNativeMode(nativeMode: boolean): void {
    this.nativeMode = nativeMode;
    // 宿主已有 Select2 时保留其多选下拉，仅在没有 Select2 时显示原生 select。
    const useNativeSelect = nativeMode && !this.select2Container;
    if (useNativeSelect) {
      this.nativeSourceAttributes ??= {
        tabIndex: this.source.getAttribute('tabindex'),
        ariaHidden: this.source.getAttribute('aria-hidden'),
      };
      this.source.removeAttribute('tabindex');
      this.source.removeAttribute('aria-hidden');
    } else {
      this.restoreNativeSourceAttributes();
    }
    this.surface?.classList.toggle(CUSTOM_MODE_CLASS, !nativeMode);
    this.source.classList.toggle(NATIVE_SOURCE_CLASS, useNativeSelect);
    this.wrapper?.classList.toggle('is-native', nativeMode);
    this.syncTrigger();
  }

  private restoreNativeSourceAttributes(): void {
    if (!this.nativeSourceAttributes) return;
    for (const [name, value] of [
      ['tabindex', this.nativeSourceAttributes.tabIndex],
      ['aria-hidden', this.nativeSourceAttributes.ariaHidden],
    ] as const) {
      if (value === null) this.source.removeAttribute(name);
      else this.source.setAttribute(name, value);
    }
    this.nativeSourceAttributes = undefined;
  }

  syncSelect2Container(): void {
    if (typeof this.source.closest === 'function') {
      const nextSurface =
        this.source.closest<HTMLElement>('#WorldInfo, .character_world, .persona_world') ??
        this.source.parentElement ??
        undefined;
      if (nextSurface && nextSurface !== this.surface) {
        this.surface = nextSurface;
      }
      if (!this.source.classList.contains(SOURCE_CLASS)) {
        this.source.classList.add(SOURCE_CLASS);
      }
    }
    const select2Container = this.findSelect2Container();
    const containerChanged = select2Container !== this.select2Container;
    if (containerChanged) {
      this.select2Container?.classList.remove(SELECT2_SOURCE_CLASS);
      this.select2Container = select2Container;
      this.select2Container?.classList.add(SELECT2_SOURCE_CLASS);
    } else if (this.select2Container?.classList.contains?.(SELECT2_SOURCE_CLASS) === false) {
      this.select2Container.classList.add(SELECT2_SOURCE_CLASS);
    }
    const anchor = this.select2Container ?? this.source;
    // 宿主可能保留 select，却删除或搬移旁边的现代按钮。
    if (this.wrapper && anchor.nextElementSibling !== this.wrapper) {
      anchor.insertAdjacentElement('afterend', this.wrapper);
    }
    if (containerChanged) {
      this.setNativeMode(this.nativeMode);
    }
  }

  syncTrigger(): void {
    if (!this.trigger || !this.primaryText || !this.secondaryText || !this.countBadge) {
      return;
    }

    const options = this.getOptions();
    const selectedValues = this.getSelectedValues();
    const selected = options.filter(option => selectedValues.has(option.value));
    const enabledOptions = options.filter(option => !option.disabled);
    this.trigger.disabled = this.source.matches(':disabled') || enabledOptions.length === 0;
    this.trigger.setAttribute('aria-expanded', String(this.manager.isPickerFor(this)));

    if (this.config.multiple) {
      this.primaryText.textContent = selected.length > 0 ? `${selected.length} 本已启用` : this.config.placeholder;
      this.secondaryText.textContent =
        selected.length > 0
          ? `${selected
              .slice(0, 2)
              .map(option => option.label)
              .join('、')}${selected.length > 2 ? ` 等 ${selected.length} 本` : ''}`
          : '';
      this.secondaryText.hidden = selected.length === 0;
      this.countBadge.textContent = String(selected.length);
      this.countBadge.hidden = selected.length === 0;
    } else {
      const current = selected[0];
      this.primaryText.textContent = current?.value ? current.label : this.config.placeholder;
      this.secondaryText.textContent = '';
      this.secondaryText.hidden = true;
      this.countBadge.hidden = true;
    }

    this.trigger.title = `${this.config.title}：${this.primaryText.textContent}`;
    this.wrapper?.classList.toggle('is-native', this.nativeMode);
  }

  private findSelect2Container(): HTMLElement | undefined {
    let next = this.source.nextElementSibling;
    while (next && (next.classList.contains(CONTROL_CLASS) || next.classList.contains(PARKED_ANCHOR_CLASS))) {
      next = next.nextElementSibling;
    }
    return isElementNode(next) && next.classList.contains('select2-container') ? next : undefined;
  }

  private triggerSourceChange(): void {
    if (typeof this.window.$ === 'function') {
      this.window.$(this.source).trigger('change');
      return;
    }
    this.source.dispatchEvent(new this.window.Event('change', { bubbles: true }));
  }

  private readonly openPicker = () => {
    if (!this.source.matches(':disabled')) {
      this.manager.openPicker(this);
    }
  };

  private readonly returnToCustomMode = () => {
    this.manager.requestEnabledChange(true);
  };

  private readonly onSourceChange = () => {
    this.manager.notifySourceChanged(this);
  };

  private readonly scheduleSync = () => {
    if (this.syncFrame) {
      return;
    }
    this.syncFrame = this.window.requestAnimationFrame(() => {
      this.syncFrame = 0;
      this.manager.notifySourceChanged(this);
    });
  };
}

class MobileWorldPicker {
  private readonly manager: MobileWorldSelectManager;
  private readonly controller: MobileWorldSelectController;
  private readonly document: Document;
  private readonly window: HostWindow;
  private readonly onDestroy: () => void;
  private options: PickerOption[] = [];
  private filteredOptions: PickerOption[] = [];
  private selectedValues = new Set<string>();
  private enabledSnapshot = new Set<string>();
  private favoriteSnapshot = new Set<string>();
  private activeTab: PickerTab;
  private layout: PickerLayout = 'phone';
  private overlay?: HTMLDialogElement;
  private sheet?: HTMLElement;
  private tabs?: HTMLElement;
  private searchInput?: HTMLInputElement;
  private clearSearchButton?: HTMLButtonElement;
  private resultStatus?: HTMLElement;
  private viewport?: HTMLElement;
  private rows?: HTMLElement;
  private emptyState?: HTMLElement;
  private emptyStateText?: Text;
  private rowPool: PickerRowView[] = [];
  private rowStart = 0;
  private rowEnd = 0;
  private scrollFrame = 0;
  private previousFocus?: HTMLElement;
  private searchTimer = 0;
  private query = '';
  private destroyed = false;

  constructor(manager: MobileWorldSelectManager, controller: MobileWorldSelectController, onDestroy: () => void) {
    this.manager = manager;
    this.controller = controller;
    this.document = controller.document;
    this.window = controller.window;
    this.onDestroy = onDestroy;
    this.activeTab = manager.getInitialTab(controller);
  }

  belongsTo(controller: MobileWorldSelectController): boolean {
    return this.controller === controller;
  }

  mount(): void {
    this.previousFocus = this.document.activeElement as HTMLElement | undefined;
    this.options = this.controller.getOptions();
    this.selectedValues = this.controller.getSelectedValues();
    this.enabledSnapshot = new Set(this.options.filter(option => option.selected).map(option => option.favoriteKey));
    this.favoriteSnapshot = this.manager.getFavorites();

    const overlay = makeElement(this.document, 'dialog', PICKER_CLASS);
    const titleId = `th-modern-mobile-world-picker-title-${this.controller.source.id}`;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-labelledby', titleId);
    overlay.tabIndex = -1;

    const sheet = makeElement(this.document, 'section', 'th-modern-mobile-world-picker-sheet');
    const handle = makeElement(this.document, 'span', 'th-modern-mobile-world-picker-handle');
    handle.setAttribute('aria-hidden', 'true');
    const header = makeElement(this.document, 'header', 'th-modern-mobile-world-picker-header');
    const heading = makeElement(this.document, 'div', 'th-modern-mobile-world-picker-heading');
    const title = makeElement(this.document, 'strong');
    title.id = titleId;
    title.textContent = this.controller.config.title;
    heading.append(title);

    const headerActions = makeElement(this.document, 'div', 'th-modern-mobile-world-picker-header-actions');
    const closeButton = makeElement(this.document, 'button', 'menu_button th-modern-mobile-world-picker-close');
    closeButton.type = 'button';
    closeButton.title = '关闭世界书选择';
    closeButton.setAttribute('aria-label', '关闭世界书选择');
    closeButton.append(makeIcon(this.document, 'fa-solid fa-xmark'));
    closeButton.addEventListener('click', this.close);
    headerActions.append(closeButton);
    header.append(heading, headerActions);

    const tabs = makeElement(this.document, 'nav', 'th-modern-mobile-world-picker-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', '世界书筛选');
    tabs.addEventListener('click', this.onTabClick);

    const search = makeElement(this.document, 'label', 'th-modern-mobile-world-picker-search');
    search.append(makeIcon(this.document, 'fa-solid fa-magnifying-glass'));
    const searchInput = makeElement(this.document, 'input');
    searchInput.type = 'search';
    searchInput.placeholder = '搜索世界书名称…';
    searchInput.autocomplete = 'off';
    searchInput.spellcheck = false;
    searchInput.setAttribute('enterkeyhint', 'search');
    searchInput.addEventListener('input', this.onSearchInput);
    searchInput.addEventListener('keydown', this.onSearchKeyDown);
    const clearSearchButton = makeElement(this.document, 'button', 'th-modern-mobile-world-picker-search-clear');
    clearSearchButton.type = 'button';
    clearSearchButton.title = '清空搜索';
    clearSearchButton.setAttribute('aria-label', '清空搜索');
    clearSearchButton.append(makeIcon(this.document, 'fa-solid fa-circle-xmark'));
    clearSearchButton.addEventListener('click', this.clearSearch);
    search.append(searchInput, clearSearchButton);

    const resultStatus = makeElement(this.document, 'div', 'th-modern-mobile-world-picker-status');
    resultStatus.setAttribute('aria-live', 'polite');
    const viewport = makeElement(this.document, 'div', 'th-modern-mobile-world-picker-viewport');
    viewport.tabIndex = 0;
    viewport.setAttribute('role', 'listbox');
    if (this.controller.config.multiple) {
      viewport.setAttribute('aria-multiselectable', 'true');
    }
    const rows = makeElement(this.document, 'div', 'th-modern-mobile-world-picker-rows');
    rows.style.setProperty('--th-modern-world-row-height', `${PICKER_ROW_HEIGHT}px`);
    viewport.addEventListener('scroll', this.onViewportScroll, { passive: true });
    const emptyState = makeElement(this.document, 'div', 'th-modern-mobile-world-picker-empty');
    const emptyText = this.document.createTextNode('没有找到匹配的世界书');
    emptyState.append(makeIcon(this.document, 'fa-regular fa-folder-open'), emptyText);
    viewport.append(rows, emptyState);

    sheet.append(handle, header, tabs, search, resultStatus, viewport);
    overlay.append(sheet);
    overlay.addEventListener('touchstart', this.stopDrawerAutoClose, { passive: true });
    overlay.addEventListener('mousedown', this.stopDrawerAutoClose);
    overlay.addEventListener('click', this.onOverlayClick);
    overlay.addEventListener('keydown', this.onKeyDown);
    this.window.addEventListener('resize', this.syncLayout, { passive: true });

    this.overlay = overlay;
    this.sheet = sheet;
    this.tabs = tabs;
    this.searchInput = searchInput;
    this.clearSearchButton = clearSearchButton;
    this.resultStatus = resultStatus;
    this.viewport = viewport;
    this.rows = rows;
    this.emptyState = emptyState;
    this.emptyStateText = emptyText;
    this.renderTabs();
    this.filterOptions();
    this.document.body.append(overlay);
    overlay.showModal();
    this.syncLayout();
    this.controller.syncTrigger();
    this.window.requestAnimationFrame(() => {
      if (this.layout === 'wide') {
        this.searchInput?.focus({ preventScroll: true });
      } else {
        overlay.focus({ preventScroll: true });
      }
    });
  }

  destroy(restoreFocus = true): void {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    if (this.searchTimer) {
      this.window.clearTimeout(this.searchTimer);
      this.searchTimer = 0;
    }
    this.searchInput?.removeEventListener('input', this.onSearchInput);
    this.searchInput?.removeEventListener('keydown', this.onSearchKeyDown);
    this.clearSearchButton?.removeEventListener('click', this.clearSearch);
    this.tabs?.removeEventListener('click', this.onTabClick);
    this.viewport?.removeEventListener('scroll', this.onViewportScroll);
    if (this.scrollFrame) this.window.cancelAnimationFrame(this.scrollFrame);
    this.overlay?.removeEventListener('touchstart', this.stopDrawerAutoClose);
    this.overlay?.removeEventListener('mousedown', this.stopDrawerAutoClose);
    this.overlay?.removeEventListener('click', this.onOverlayClick);
    this.overlay?.removeEventListener('keydown', this.onKeyDown);
    this.window.removeEventListener('resize', this.syncLayout);
    this.overlay?.remove();
    this.overlay = undefined;
    if (restoreFocus && this.previousFocus?.isConnected) {
      this.previousFocus.focus({ preventScroll: true });
    }
    this.onDestroy();
    this.controller.syncTrigger();
  }

  refreshFromSource(): void {
    this.options = this.controller.getOptions();
    this.selectedValues = this.controller.getSelectedValues();
    for (const option of this.options) {
      if (option.selected) this.enabledSnapshot.add(option.favoriteKey);
    }
    this.renderTabs();
    this.filterOptions(false);
  }

  private getAvailableTabs(): PickerTab[] {
    return this.controller.config.multiple ? ['all', 'enabled', 'favorites'] : ['all', 'favorites'];
  }

  private renderTabs(): void {
    if (!this.tabs) {
      return;
    }
    const fragment = this.document.createDocumentFragment();
    for (const tab of this.getAvailableTabs()) {
      const button = makeElement(this.document, 'button', 'th-modern-mobile-world-picker-tab');
      button.type = 'button';
      button.dataset.tab = tab;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(this.activeTab === tab));
      button.classList.toggle('is-active', this.activeTab === tab);
      const count =
        tab === 'all'
          ? this.options.filter(option => option.value !== '').length
          : tab === 'enabled'
            ? this.selectedValues.size
            : this.options.filter(option => this.manager.isFavorite(option.favoriteKey)).length;
      button.append(this.document.createTextNode(TAB_LABELS[tab]), makeElement(this.document, 'span'));
      button.lastElementChild!.textContent = String(count);
      fragment.append(button);
    }
    this.tabs.replaceChildren(fragment);
  }

  private filterOptions(resetScroll = true): void {
    const normalizedQuery = normalizeSearchText(this.query);
    let candidates = this.options;
    if (this.activeTab === 'enabled') {
      candidates = candidates.filter(option => this.enabledSnapshot.has(option.favoriteKey));
    } else if (this.activeTab === 'favorites') {
      candidates = candidates.filter(option => this.favoriteSnapshot.has(option.favoriteKey));
    }
    this.filteredOptions = normalizedQuery
      ? candidates.filter(option => option.searchText.includes(normalizedQuery))
      : [...candidates];
    if (this.viewport && resetScroll) {
      this.viewport.scrollTop = 0;
    }
    this.updateStatus(candidates.filter(option => option.value !== '').length);
    this.renderRows();
    if (this.sheet?.isConnected) this.syncLayout();
  }

  private renderRows(force = true): void {
    if (!this.viewport || !this.rows || !this.emptyState) {
      return;
    }

    const total = this.filteredOptions.length;
    const virtual = total > VIRTUAL_LIST_THRESHOLD;
    let start = 0;
    let end = total;
    if (virtual) {
      const height = this.viewport.clientHeight || Math.min(this.window.innerHeight, 640);
      const top = Math.min(this.viewport.scrollTop, Math.max(0, total * PICKER_ROW_HEIGHT - height));
      start = Math.max(0, Math.floor(top / PICKER_ROW_HEIGHT) - ROW_OVERSCAN);
      end = Math.min(total, Math.ceil((top + height) / PICKER_ROW_HEIGHT) + ROW_OVERSCAN);
    }
    if (!force && start === this.rowStart && end === this.rowEnd) return;
    this.rowStart = start;
    this.rowEnd = end;
    this.emptyState.hidden = total > 0;
    this.rows.style.paddingTop = start ? `${start * PICKER_ROW_HEIGHT}px` : '';
    this.rows.style.paddingBottom = end < total ? `${(total - end) * PICKER_ROW_HEIGHT}px` : '';

    const active = this.document.activeElement;
    const focusedRow = this.rowPool.find(row => row.root.contains(active));
    const focusedOption = focusedRow?.option?.element;
    this.ensureRowPool(end - start);
    for (let poolIndex = 0; poolIndex < this.rowPool.length; poolIndex += 1) {
      const row = this.rowPool[poolIndex];
      const index = start + poolIndex;
      const option = index < end ? this.filteredOptions[index] : undefined;
      row.option = option;
      if (!option) {
        row.root.hidden = true;
        continue;
      }
      row.root.hidden = false;
      row.root.setAttribute('aria-posinset', String(index + 1));
      row.root.setAttribute('aria-setsize', String(total));
      this.updatePooledRow(row, option);
    }
    if (focusedRow && focusedOption && focusedRow.option?.element !== focusedOption) {
      const replacement = this.rowPool.find(row => row.option?.element === focusedOption);
      const button = active === focusedRow.favoriteButton ? replacement?.favoriteButton : replacement?.selectButton;
      (button && !button.disabled && !button.hidden ? button : this.viewport).focus({ preventScroll: true });
    }
  }

  private readonly onViewportScroll = () => {
    if (this.filteredOptions.length <= VIRTUAL_LIST_THRESHOLD || this.scrollFrame) return;
    this.scrollFrame = this.window.requestAnimationFrame(() => {
      this.scrollFrame = 0;
      this.renderRows(false);
    });
  };

  private ensureRowPool(requiredSize: number): void {
    if (!this.rows || this.rowPool.length >= requiredSize) {
      return;
    }
    const fragment = this.document.createDocumentFragment();
    while (this.rowPool.length < requiredSize) {
      const root = makeElement(this.document, 'div', 'th-modern-mobile-world-picker-row');
      root.setAttribute('role', 'option');

      const selectButton = makeElement(this.document, 'button', 'th-modern-mobile-world-picker-row-select');
      selectButton.type = 'button';
      selectButton.addEventListener('click', this.onRowClick);
      const marker = makeElement(
        this.document,
        'span',
        this.controller.config.multiple
          ? 'th-modern-mobile-world-picker-checkbox'
          : 'th-modern-mobile-world-picker-radio',
      );
      marker.append(makeIcon(this.document, this.controller.config.multiple ? 'fa-solid fa-check' : 'fa-solid fa-circle'));
      const label = makeElement(this.document, 'span', 'th-modern-mobile-world-picker-row-label');
      const labelText = this.document.createTextNode('');
      label.append(labelText);
      const selectedIcon = makeIcon(
        this.document,
        'fa-solid fa-check th-modern-mobile-world-picker-row-check',
      );
      selectedIcon.hidden = true;
      selectButton.append(marker, label, selectedIcon);

      const favoriteButton = makeElement(this.document, 'button', 'th-modern-mobile-world-picker-favorite');
      favoriteButton.type = 'button';
      favoriteButton.addEventListener('click', this.onRowClick);
      const favoriteOnIcon = makeIcon(this.document, 'fa-solid fa-star');
      const favoriteOffIcon = makeIcon(this.document, 'fa-regular fa-star');
      favoriteOnIcon.hidden = true;
      favoriteButton.append(favoriteOnIcon, favoriteOffIcon);
      root.append(selectButton, favoriteButton);
      fragment.append(root);
      this.rowPool.push({
        favoriteButton,
        favoriteOffIcon,
        favoriteOnIcon,
        labelText,
        root,
        selectButton,
        selectedIcon,
      });
    }
    this.rows.append(fragment);
  }

  private updatePooledRow(row: PickerRowView, option: PickerOption): void {
    const selected = this.selectedValues.has(option.value);
    const favorite = this.manager.isFavorite(option.favoriteKey);
    const label = option.value === '' ? '不选择世界书' : option.label || option.value;
    row.root.dataset.sourceIndex = String(option.sourceIndex);
    row.root.setAttribute('aria-selected', String(selected));
    row.root.dataset.favorite = String(favorite);
    row.root.classList.toggle('is-placeholder', option.value === '');
    row.selectButton.disabled = option.disabled;
    row.selectButton.title = this.controller.config.multiple
      ? `${selected ? '停用' : '启用'}世界书：${option.label}`
      : option.value === '' ? '取消选择世界书' : `选择世界书：${option.label}`;
    row.labelText.data = label;
    row.selectedIcon.hidden = !selected;
    row.favoriteButton.hidden = !option.value;
    row.favoriteButton.setAttribute('aria-pressed', String(favorite));
    row.favoriteButton.setAttribute('aria-label', `${favorite ? '取消收藏' : '收藏'}世界书：${option.label}`);
    row.favoriteButton.title = favorite ? '取消收藏' : '收藏';
    row.favoriteOnIcon.hidden = !favorite;
    row.favoriteOffIcon.hidden = favorite;
  }

  private updateStatus(tabTotal: number): void {
    if (this.resultStatus) {
      const resultText = this.query ? `找到 ${this.filteredOptions.filter(option => option.value !== '').length} / ${tabTotal} 本` : `当前页签 ${tabTotal} 本`;
      this.resultStatus.textContent = this.controller.config.multiple
        ? `${resultText} · 已启用 ${this.selectedValues.size} 本 · 点击即生效`
        : `${resultText} · 点击即选择`;
    }
    if (this.clearSearchButton) {
      this.clearSearchButton.hidden = this.query.length === 0;
    }
    if (this.emptyStateText) {
      this.emptyStateText.data = this.query
        ? '没有找到匹配的世界书'
        : this.activeTab === 'favorites'
          ? '还没有收藏世界书'
          : this.activeTab === 'enabled'
            ? '当前没有已启用的世界书'
            : '没有可选择的世界书';
    }
  }

  private getLayout(): PickerLayout {
    if (this.window.matchMedia(WIDE_QUERY).matches) {
      return 'wide';
    }
    return this.window.matchMedia(PHONE_QUERY).matches ? 'phone' : 'narrow';
  }

  private positionWideSheet(): void {
    if (!this.sheet) {
      return;
    }
    const viewportWidth = Math.min(this.window.innerWidth, this.document.documentElement.clientWidth || this.window.innerWidth);
    const viewportHeight = Math.min(this.window.innerHeight, this.document.documentElement.clientHeight || this.window.innerHeight);
    const triggerRect = this.controller.getTriggerRect();
    if (!triggerRect) {
      return;
    }
    const margin = 12;
    const gap = 8;
    const width = Math.min(560, viewportWidth - margin * 2);
    this.sheet.style.width = `${width}px`;
    const chromeHeight = this.sheet.getBoundingClientRect().height - (this.viewport?.getBoundingClientRect().height ?? 0);
    const contentHeight = Math.max(this.rows?.scrollHeight ?? 0, this.emptyState?.offsetHeight ?? 0);
    const preferredHeight = Math.min(640, Math.max(220, Math.ceil(chromeHeight + contentHeight)), viewportHeight - margin * 2);
    const below = Math.max(0, viewportHeight - triggerRect.bottom - gap - margin);
    const above = Math.max(0, triggerRect.top - gap - margin);
    const placeBelow = below >= Math.min(420, preferredHeight) || below >= above;
    const availableHeight = placeBelow ? below : above;
    const height = Math.max(220, Math.min(preferredHeight, availableHeight));
    const left = Math.max(margin, Math.min(triggerRect.left, viewportWidth - width - margin));
    const top = placeBelow
      ? Math.min(viewportHeight - height - margin, triggerRect.bottom + gap)
      : Math.max(margin, triggerRect.top - gap - height);
    this.sheet.style.left = `${left}px`;
    this.sheet.style.top = `${top}px`;
    this.sheet.style.width = `${width}px`;
    this.sheet.style.height = `${height}px`;
  }

  private focusFilteredIndex(index: number): void {
    if (!this.viewport || this.filteredOptions.length === 0) {
      return;
    }
    const targetIndex = Math.max(0, Math.min(index, this.filteredOptions.length - 1));
    if (this.filteredOptions.length > VIRTUAL_LIST_THRESHOLD) {
      const top = targetIndex * PICKER_ROW_HEIGHT;
      const bottom = top + PICKER_ROW_HEIGHT;
      const { scrollTop, clientHeight } = this.viewport;
      if (top < scrollTop) this.viewport.scrollTop = top;
      else if (bottom > scrollTop + clientHeight) this.viewport.scrollTop = bottom - clientHeight;
      this.renderRows(false);
    }
    const button = this.rowPool[targetIndex - this.rowStart]?.selectButton;
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: 'nearest' });
  }

  private readonly syncLayout = () => {
    this.layout = this.getLayout();
    if (!this.overlay || !this.sheet) {
      return;
    }
    this.overlay.dataset.layout = this.layout;
    this.overlay.setAttribute('aria-modal', String(this.layout !== 'wide'));
    this.sheet.removeAttribute('style');
    if (this.layout === 'wide') {
      this.positionWideSheet();
    }
    if (this.filteredOptions.length > VIRTUAL_LIST_THRESHOLD) this.renderRows(false);
  };

  private readonly onTabClick = (event: MouseEvent) => {
    const target = targetToElement(event.target);
    const button = target?.closest<HTMLButtonElement>('.th-modern-mobile-world-picker-tab');
    const tab = button?.dataset.tab as PickerTab | undefined;
    if (!tab || tab === this.activeTab || !this.getAvailableTabs().includes(tab)) {
      return;
    }
    this.activeTab = tab;
    this.manager.rememberTab(this.controller, tab);
    this.renderTabs();
    this.filterOptions();
  };

  private readonly onSearchInput = () => {
    if (this.searchTimer) {
      this.window.clearTimeout(this.searchTimer);
    }
    this.searchTimer = this.window.setTimeout(() => {
      this.searchTimer = 0;
      this.query = this.searchInput?.value ?? '';
      this.filterOptions();
    }, SEARCH_DELAY_MS);
  };

  private readonly onSearchKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.focusFilteredIndex(0);
    }
  };

  private readonly clearSearch = () => {
    if (!this.searchInput) {
      return;
    }
    this.searchInput.value = '';
    this.query = '';
    this.filterOptions();
    this.searchInput.focus({ preventScroll: true });
  };

  private readonly onRowClick = (event: MouseEvent) => {
    const target = targetToElement(event.target);
    const row = target?.closest<HTMLElement>('.th-modern-mobile-world-picker-row');
    if (!row) {
      return;
    }
    const sourceIndex = Number(row.dataset.sourceIndex);
    const option = this.options.find(candidate => candidate.sourceIndex === sourceIndex);
    const source = this.controller.source;
    if (!option || !source.isConnected || source.matches(':disabled')) {
      return;
    }
    const current = this.controller.getOptions().find(candidate => candidate.sourceIndex === sourceIndex);
    if (current?.element !== option.element || current.value !== option.value || current.label !== option.label) {
      this.refreshFromSource();
      return;
    }

    if (target?.closest('.th-modern-mobile-world-picker-favorite')) {
      const favorite = this.manager.toggleFavorite(option.favoriteKey);
      if (favorite) this.favoriteSnapshot.add(option.favoriteKey);
      else this.favoriteSnapshot.delete(option.favoriteKey);
      this.renderTabs();
      this.filterOptions(false);
      return;
    }

    const selectButton = target?.closest<HTMLButtonElement>('.th-modern-mobile-world-picker-row-select');
    if (!selectButton || current.disabled) {
      return;
    }

    if (this.controller.config.multiple) {
      if (!option.value) return;
      this.selectedValues = this.controller.getSelectedValues();
      if (this.selectedValues.has(option.value)) {
        this.selectedValues.delete(option.value);
      } else {
        this.selectedValues.add(option.value);
        this.enabledSnapshot.add(option.favoriteKey);
      }
      this.controller.commit(this.selectedValues);
      this.renderTabs();
      this.renderRows();
      return;
    }

    this.controller.commit(new Set([option.value]));
    this.destroy();
  };

  private readonly close = () => {
    this.destroy();
  };

  private readonly onOverlayClick = (event: MouseEvent) => {
    if (event.target === this.overlay) {
      this.close();
    }
  };

  private readonly stopDrawerAutoClose = (event: Event) => {
    event.stopPropagation();
  };

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const target = targetToElement(event.target);
    const row = target?.closest<HTMLElement>('.th-modern-mobile-world-picker-row');
    if (!row && target === this.viewport && this.filteredOptions.length > VIRTUAL_LIST_THRESHOLD) {
      event.preventDefault();
      this.focusFilteredIndex(Math.floor(this.viewport.scrollTop / PICKER_ROW_HEIGHT));
      return;
    }
    if (!row) return;
    const currentIndex = Number(row.getAttribute('aria-posinset')) - 1;
    if (currentIndex < 0) {
      return;
    }
    event.preventDefault();
    this.focusFilteredIndex(currentIndex + (event.key === 'ArrowDown' ? 1 : -1));
  };
}

export function mountMobileWorldSelects(options: MountWorldSelectOptions): {
  destroy: () => void;
  setEnabled: (enabled: boolean) => void;
} {
  const manager = new MobileWorldSelectManager(options);
  manager.mount();
  return {
    destroy: () => manager.destroy(),
    setEnabled: enabled => manager.setEnabled(enabled),
  };
}
