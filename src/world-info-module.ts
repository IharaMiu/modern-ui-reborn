import { watch } from 'vue';

import { getHostDocument, getHostWindow } from './host-context';
import { mountMobileWorldSelects } from './mobile-world-select-module';
import { trackHostPointerDrag } from './pointer-drag';
import { readWorldInfoWithTimeout, WORLD_INFO_RESPONSE_TIMEOUT, worldInfoChanged, worldInfoSnapshot } from './world-info-concurrency';
import type { useModernLayoutStore } from './store';

const WI_LIST_WIDTH_STORAGE_KEY = 'th-modern-wi-list-width';
const WI_LIST_MIN_WIDTH = 220;
const WI_EDITOR_MIN_WIDTH = 320;
const WI_RESIZER_WIDTH = 10;
const WI_RESIZER_KEY_STEP = 24;

function readWiStorage(hostWindow: Window, key: string): string | null {
    try {
        return hostWindow.localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeWiStorage(hostWindow: Window, key: string, value: string | null): void {
    try {
        if (value === null) {
            hostWindow.localStorage.removeItem(key);
        } else {
            hostWindow.localStorage.setItem(key, value);
        }
    } catch {
        /* 隐私模式或禁用存储时仅保留当前会话状态 */
    }
}

const WORLD_INFO_ENABLED_CLASS = 'th-modern-wi-enabled';
const WORLD_INFO_NATIVE_CLASS = 'th-modern-wi-native';
const SELECTED_ENTRY_CLASS = 'th-modern-wi-selected';
const SELECTED_ROW_CLASS = 'th-modern-wi-row-checked';
const MULTI_SELECT_CLASS = 'th-modern-wi-multiselect';
const NARROW_CLASS = 'th-modern-wi-narrow';
const DETAIL_OPEN_CLASS = 'th-modern-wi-detail-open';
const ROOT_DETAIL_OPEN_CLASS = 'th-modern-wi-mobile-detail-open';
const NATIVE_EDITOR_LOADING_CLASS = 'th-modern-wi-native-editor-loading';
const TABS_READY_FLAG = 'thModernTabsReady';
const SUMMARY_LAYOUT_VERSION = '2026-12-07-title-order-v4';
const SUMMARY_HEADER_CLASS = 'th-modern-wi-has-summary';
const ENHANCE_BATCH_MIN = 32;
const ENHANCE_BUDGET_MS = 6;
const TITLE_RECHECK_DELAYS_MS = [120, 360] as const;

const summaryTemplates = new WeakMap<Document, HTMLElement>();

function createSummaryNode(document: Document): HTMLElement {
    let template = summaryTemplates.get(document);
    if (!template) {
        template = makeElement(document, 'div', 'th-modern-wi-row-summary');
        template.tabIndex = 0;
        template.setAttribute('role', 'button');
        template.setAttribute('aria-label', '打开世界书条目');
        template.dataset.layoutVersion = SUMMARY_LAYOUT_VERSION;
        template.innerHTML = [
            '<span class="th-modern-wi-row-leading" aria-hidden="true">',
            '<span class="th-modern-wi-select-dot"></span>',
            '<span class="th-modern-wi-entry-state-icon"></span>',
            '</span>',
            '<span class="th-modern-wi-row-text">',
            '<strong class="th-modern-wi-row-title"></strong>',
            '<span class="th-modern-wi-row-stats"></span>',
            '</span>',
        ].join('');
        summaryTemplates.set(document, template);
    }
    return template.cloneNode(true) as HTMLElement;
}
const CONDITIONAL_READY_FLAG = 'thModernConditionalReady';
const SHORTCUT_SYNC_READY_FLAG = 'thModernShortcutSyncReady';
const ENTRY_LAYOUT_VERSION = '2026-07-08-tabs-v4';
const pendingActiveTabsByUid = new Map<number, string>();
const pendingWorldWrites = new Map<string, Promise<void>>();

type Store = ReturnType<typeof useModernLayoutStore>;
type HostWindow = Window & {
    readonly MutationObserver: typeof MutationObserver;
    readonly $?: JQueryStatic;
};

type MovedNode = {
    marker: Comment;
    node: Node;
};

type ScheduleSummaryUpdate = (entry: HTMLElement) => void;

const SHORTCUT_FIELD_SOURCE_SELECTORS: Array<[string, string]> = [
    ['th-modern-wi-position-field', 'select[name="position"]'],
    ['th-modern-wi-depth-field', 'input[name="depth"]'],
    ['th-modern-wi-outlet-field', 'input[name="outletName"]'],
    ['th-modern-wi-order-field', 'input[name="order"]'],
    ['th-modern-wi-no-recursion-field', 'input[name="excludeRecursion"]'],
    ['th-modern-wi-prevent-recursion-field', 'input[name="preventRecursion"]'],
];

function getEntryUid(entry: HTMLElement): number | undefined {
    return parseEntryUid(entry.getAttribute('uid') ?? entry.dataset.uid);
}

function parseEntryUid(value: unknown): number | undefined {
    if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return undefined;
    const uid = Number(value);
    return Number.isSafeInteger(uid) && uid >= 0 ? uid : undefined;
}

function getEntryWorldName(entry: HTMLElement): string | undefined {
    return entry.querySelector<HTMLElement>('.move_entry_button')?.dataset.currentWorld;
}

function getSelectedWorldName(document: Document): string {
    const select = document.querySelector<HTMLSelectElement>('#world_editor_select');
    if (!select || select.value === '') {
        return '';
    }
    return select.selectedOptions[0]?.textContent ?? '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getErrorMessage(error: unknown): string {
    return isRecord(error) && typeof error.message === 'string' ? error.message : String(error);
}

function removeWorldInfoEntries(data: unknown, selectedUids: ReadonlySet<number>, hostWindow: Window): Record<string, unknown> {
    const cloned = hostWindow.structuredClone(data) as unknown;
    if (!isRecord(cloned) || !isRecord(cloned.entries)) {
        throw new Error('世界书数据缺少 entries 对象');
    }

    const deletedUids = new Set<number>();
    for (const [key, entry] of Object.entries(cloned.entries)) {
        const uid = parseEntryUid(isRecord(entry) && entry.uid !== undefined ? entry.uid : key);
        if (uid !== undefined && selectedUids.has(uid)) {
            if (deletedUids.has(uid)) throw new Error(`世界书中存在重复 UID ${uid}，请检查后重试`);
            delete cloned.entries[key];
            deletedUids.add(uid);
        }
    }

    if (deletedUids.size !== selectedUids.size) {
        throw new Error(`仅找到 ${deletedUids.size}/${selectedUids.size} 个待删除条目`);
    }

    if (isRecord(cloned.originalData) && Array.isArray(cloned.originalData.entries)) {
        cloned.originalData.entries = cloned.originalData.entries.filter(entry => {
            const uid = parseEntryUid(isRecord(entry) ? entry.uid ?? entry.id : undefined);
            return uid === undefined || !selectedUids.has(uid);
        });
    }

    return cloned;
}

type ClosestCapableTarget = EventTarget & {
    closest?: Element['closest'];
    nodeType?: number;
    parentElement?: Element | null;
};

function targetToElement(target: EventTarget | null): Element | null {
    const candidate = target as ClosestCapableTarget | null;
    if (!candidate) {
        return null;
    }

    if (typeof candidate.closest === 'function') {
        return candidate as unknown as Element;
    }

    return candidate.nodeType === 3 ? candidate.parentElement ?? null : null;
}

function closestEntry(target: EventTarget | null): HTMLElement | null {
    return targetToElement(target)?.closest<HTMLElement>('.world_entry') ?? null;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
    const element = targetToElement(target);
    if (!element) {
        return false;
    }

    return Boolean(element.closest([
        '.th-modern-wi-tab',
        '.th-modern-wi-editor-surface',
        '.th-modern-wi-editor-actions',
        '.th-modern-wi-toolbar',
        '.drag-handle',
        '.inline-drawer-toggle',
        '.move_entry_button',
        '.duplicate_entry_button',
        '.delete_entry_button',
        'input',
        'select',
        'textarea',
        'button',
        'a',
        'label',
        '.menu_button',
        '.select2',
        '.select2-container',
    ].join(',')));
}

function getSelectableListEntry(target: EventTarget | null): HTMLElement | null {
    const element = targetToElement(target);
    if (!element || !element.closest('#world_popup_entries_list')) {
        return null;
    }

    if (isInteractiveTarget(element)) {
        return null;
    }

    return closestEntry(element);
}

function moveNode(node: Node, target: HTMLElement, moved: MovedNode[], beforeNode?: Node | null): void {
    if (node.parentNode === target) {
        if (beforeNode && node.nextSibling !== beforeNode) {
            target.insertBefore(node, beforeNode);
        }
        return;
    }

    const existingIndex = moved.findIndex(m => m.node === node);
    if (existingIndex !== -1) {
        // 已有原始恢复标记，直接搬移到目标位置，避免覆盖或产生死循环标记
        if (beforeNode) {
            target.insertBefore(node, beforeNode);
        } else {
            target.append(node);
        }
        return;
    }

    const parent = node.parentNode;
    if (!parent) {
        return;
    }

    const marker = target.ownerDocument.createComment('th-modern-wi-restore');
    parent.insertBefore(marker, node);
    if (beforeNode) {
        target.insertBefore(node, beforeNode);
    } else {
        target.append(node);
    }
    moved.push({ marker, node });
}

function restoreMovedNodes(moved: MovedNode[]): void {
    for (const item of [...moved].reverse()) {
        const parent = item.marker.parentNode;
        if (!parent) {
            continue;
        }
        parent.insertBefore(item.node, item.marker);
        item.marker.remove();
    }
    moved.length = 0;
}

function makeElement<K extends keyof HTMLElementTagNameMap>(
    document: Document,
    tag: K,
    className?: string,
    text?: string,
): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    if (className) {
        element.className = className;
    }
    if (text !== undefined) {
        element.textContent = text;
    }
    return element;
}

function createIconElement(document: Document, icon: string): HTMLElement {
    const iconElement = makeElement(document, 'i', icon);
    iconElement.setAttribute('aria-hidden', 'true');
    return iconElement;
}

function createIconButton(document: Document, className: string, title: string, icon: string): HTMLButtonElement {
    const button = makeElement(document, 'button', className);
    button.type = 'button';
    button.title = title;
    button.setAttribute('aria-label', title);
    button.append(createIconElement(document, icon));
    return button;
}

function createLabeledButton(document: Document, className: string, title: string, icon: string, label: string): HTMLButtonElement {
    const button = makeElement(document, 'button', className);
    button.type = 'button';
    button.title = title;
    button.setAttribute('aria-label', title);
    const labelNode = makeElement(document, 'span', 'th-modern-wi-button-label', label);
    button.append(createIconElement(document, icon), labelNode);
    return button;
}

function setButtonLabel(button: HTMLButtonElement | undefined, label: string, title = label): void {
    if (!button) {
        return;
    }
    button.title = title;
    button.setAttribute('aria-label', title);
    const labelNode = button.querySelector<HTMLElement>('.th-modern-wi-button-label');
    if (labelNode && labelNode.textContent !== label) {
        labelNode.textContent = label;
    }
}

type EntryFieldModification = {
    node: HTMLElement;
    addedClasses: string[];
    clearSharedDataset?: boolean;
};

const entryControlMoves = new WeakMap<HTMLElement, MovedNode[]>();
const entryFieldModifications = new WeakMap<HTMLElement, EntryFieldModification[]>();

function getEntryMoves(entry: HTMLElement): MovedNode[] {
    let moves = entryControlMoves.get(entry);
    if (!moves) {
        moves = [];
        entryControlMoves.set(entry, moves);
    }
    return moves;
}

function recordEntryFieldModification(
    entry: HTMLElement,
    node: HTMLElement,
    classes: string[],
    clearSharedDataset = false,
): void {
    const addedClasses = classes.filter(Boolean);
    if (addedClasses.length === 0 && !clearSharedDataset) {
        return;
    }
    let list = entryFieldModifications.get(entry);
    if (!list) {
        list = [];
        entryFieldModifications.set(entry, list);
    }
    list.push({ node, addedClasses, clearSharedDataset });
}

function wrapField(document: Document, target: HTMLElement, label: string, wide = false, moves?: MovedNode[]): HTMLElement {
    const wrapper = makeElement(document, 'label', `th-modern-wi-field${wide ? ' th-modern-wi-field-wide' : ''}`);
    wrapper.classList.add('th-modern-wi-labeled-field');
    const title = makeElement(document, 'span', 'th-modern-wi-field-label', label);
    wrapper.append(title);
    if (moves) {
        moveNode(target, wrapper, moves);
    } else {
        wrapper.append(target);
    }
    return wrapper;
}

function appendSectionTitle(document: Document, panel: HTMLElement, text: string, className = ''): void {
    panel.append(makeElement(document, 'div', `th-modern-wi-section-title${className ? ` ${className}` : ''}`, text));
}

function findControlRoot(control: Element | null): HTMLElement | null {
    if (!control) {
        return null;
    }

    return control.closest<HTMLElement>([
        '.world_entry_form_control',
        '.range-block',
        '.checkbox_label',
        'label.checkbox',
        'label',
        '.flex-container',
    ].join(',')) ?? control.parentElement;
}

function appendExistingControl(
    document: Document,
    panel: HTMLElement,
    entry: HTMLElement,
    selector: string,
    label?: string,
    wide = false,
    fieldClass = '',
): void {
    const control = entry.querySelector<HTMLElement>(selector);
    const root = findControlRoot(control);
    if (!root || root.closest('.th-modern-wi-panel')) {
        return;
    }

    if (label && root === control) {
        const wrapper = wrapField(document, root, label, wide, getEntryMoves(entry));
        if (fieldClass) {
            wrapper.classList.add(fieldClass);
        }
        panel.append(wrapper);
        return;
    }

    const addedClasses: string[] = ['th-modern-wi-native-field'];
    root.classList.add('th-modern-wi-native-field');
    if (label) {
        root.classList.add('th-modern-wi-labeled-field');
        addedClasses.push('th-modern-wi-labeled-field');
        if (!root.querySelector(':scope > .th-modern-wi-field-label')) {
            root.prepend(makeElement(document, 'span', 'th-modern-wi-field-label', label));
        }
    }
    if (wide) {
        root.classList.add('th-modern-wi-native-field-wide');
        addedClasses.push('th-modern-wi-native-field-wide');
    }
    if (fieldClass) {
        root.classList.add(fieldClass);
        addedClasses.push(fieldClass);
    }
    recordEntryFieldModification(entry, root, addedClasses);
    moveNode(root, panel, getEntryMoves(entry));
}

function appendExistingControlFromRoot(
    panel: HTMLElement,
    entry: HTMLElement,
    selector: string,
    rootSelector: string,
    wide = false,
    fieldClass = '',
    label = '',
): void {
    const control = entry.querySelector<HTMLElement>(selector);
    const root = control?.closest<HTMLElement>(rootSelector);
    if (!root || root.closest('.th-modern-wi-panel')) {
        return;
    }

    const addedClasses: string[] = ['th-modern-wi-native-field'];
    root.classList.add('th-modern-wi-native-field');
    if (label) {
        root.classList.add('th-modern-wi-labeled-field');
        addedClasses.push('th-modern-wi-labeled-field');
        if (!root.querySelector(':scope > .th-modern-wi-field-label')) {
            root.prepend(makeElement(getHostDocument(), 'span', 'th-modern-wi-field-label', label));
        }
    }
    if (wide) {
        root.classList.add('th-modern-wi-native-field-wide');
        addedClasses.push('th-modern-wi-native-field-wide');
    }
    if (fieldClass) {
        root.classList.add(fieldClass);
        addedClasses.push(fieldClass);
    }
    recordEntryFieldModification(entry, root, addedClasses);
    moveNode(root, panel, getEntryMoves(entry));
}

function appendHeaderControl(
    document: Document,
    panel: HTMLElement,
    entry: HTMLElement,
    selector: string,
    label: string,
    wide = false,
    fieldClass = '',
): void {
    const control = entry.querySelector<HTMLElement>(selector);
    if (!control || control.closest('.th-modern-wi-panel')) {
        return;
    }

    const wrapper = wrapField(document, control, label, wide, getEntryMoves(entry));
    if (fieldClass) {
        wrapper.classList.add(fieldClass);
    }
    panel.append(wrapper);
}

function dispatchNativeControlEvent(control: HTMLElement): void {
    const EventCtor = control.ownerDocument.defaultView?.Event ?? Event;
    control.dispatchEvent(new EventCtor('input', { bubbles: true }));
    control.dispatchEvent(new EventCtor('change', { bubbles: true }));
}

function syncControlValue(
    source: HTMLInputElement | HTMLSelectElement,
    target: HTMLInputElement | HTMLSelectElement,
): void {
    const sourceTag = source.tagName.toLowerCase();
    const targetTag = target.tagName.toLowerCase();
    if (sourceTag === 'input' && targetTag === 'input' && (source as HTMLInputElement).type === 'checkbox') {
        (target as HTMLInputElement).checked = (source as HTMLInputElement).checked;
        return;
    }
    if (sourceTag === 'select' && targetTag === 'select') {
        (target as HTMLSelectElement).selectedIndex = (source as HTMLSelectElement).selectedIndex;
        return;
    }
    target.value = source.value;
}

function findNativeShortcutSource(
    entry: HTMLElement,
    editor: HTMLElement,
    selector: string,
): HTMLInputElement | HTMLSelectElement | null {
    const controls = [
        ...Array.from(editor.querySelectorAll<HTMLInputElement | HTMLSelectElement>(selector)),
        ...Array.from(entry.querySelectorAll<HTMLInputElement | HTMLSelectElement>(selector)),
    ];
    return controls.find(control => !control.closest('.th-modern-wi-shortcut-field')) ?? controls[0] ?? null;
}

function getShortcutSourceSelector(field: HTMLElement): string | undefined {
    return SHORTCUT_FIELD_SOURCE_SELECTORS.find(([className]) => field.classList.contains(className))?.[1];
}

function bindShortcutMirrorControls(entry: HTMLElement, editor: HTMLElement): void {
    for (const field of editor.querySelectorAll<HTMLElement>('.th-modern-wi-shortcut-field')) {
        const selector = getShortcutSourceSelector(field);
        if (!selector) {
            continue;
        }

        const mirror = field.querySelector<HTMLInputElement | HTMLSelectElement>('input, select');
        const source = findNativeShortcutSource(entry, editor, selector);
        if (!mirror || !source || mirror === source || mirror.dataset[SHORTCUT_SYNC_READY_FLAG] === 'true') {
            continue;
        }

        const syncToSource = () => {
            syncControlValue(mirror, source);
            dispatchNativeControlEvent(source);
        };
        const syncFromSource = () => {
            syncControlValue(source, mirror);
            mirror.disabled = source.disabled;
        };

        mirror.addEventListener('input', syncToSource);
        mirror.addEventListener('change', syncToSource);
        source.addEventListener('input', syncFromSource);
        source.addEventListener('change', syncFromSource);
        mirror.dataset[SHORTCUT_SYNC_READY_FLAG] = 'true';
        syncFromSource();
    }
}

function appendMirrorControl(
    document: Document,
    panel: HTMLElement,
    entry: HTMLElement,
    selector: string,
    label: string,
    wide = false,
    fieldClass = '',
): void {
    const source = entry.querySelector<HTMLInputElement | HTMLSelectElement>(selector);
    if (!source) {
        return;
    }

    const isSelect = source.tagName.toLowerCase() === 'select';
    const isCheckbox = !isSelect && (source as HTMLInputElement).type === 'checkbox';
    const mirror = isSelect
        ? makeElement(document, 'select')
        : makeElement(document, 'input');

    mirror.classList.add('th-modern-wi-shortcut-control');
    mirror.setAttribute('aria-label', label);
    if (source.name) {
        mirror.setAttribute('name', source.name);
    }

    if (isSelect) {
        const selectMirror = mirror as HTMLSelectElement;
        const selectSource = source as HTMLSelectElement;
        for (const option of Array.from(selectSource.options)) {
            const clone = document.createElement('option');
            for (const attribute of Array.from(option.attributes)) {
                clone.setAttribute(attribute.name, attribute.value);
            }
            clone.textContent = option.textContent;
            selectMirror.append(clone);
        }
        selectMirror.selectedIndex = selectSource.selectedIndex;
    } else {
        const inputMirror = mirror as HTMLInputElement;
        const inputSource = source as HTMLInputElement;
        inputMirror.type = inputSource.type || 'text';
        inputMirror.placeholder = inputSource.placeholder;
        inputMirror.min = inputSource.min;
        inputMirror.max = inputSource.max;
        inputMirror.step = inputSource.step;
        if (isCheckbox) {
            inputMirror.checked = inputSource.checked;
        } else {
            inputMirror.value = inputSource.value;
        }
    }

    (mirror as HTMLInputElement | HTMLSelectElement).disabled = source.disabled;

    const syncToSource = () => {
        if (isCheckbox) {
            (source as HTMLInputElement).checked = (mirror as HTMLInputElement).checked;
        } else if (isSelect) {
            (source as HTMLSelectElement).selectedIndex = (mirror as HTMLSelectElement).selectedIndex;
        } else {
            source.value = (mirror as HTMLInputElement | HTMLSelectElement).value;
        }
        dispatchNativeControlEvent(source);
    };

    const syncFromSource = () => {
        if (isCheckbox) {
            (mirror as HTMLInputElement).checked = (source as HTMLInputElement).checked;
        } else if (isSelect) {
            (mirror as HTMLSelectElement).selectedIndex = (source as HTMLSelectElement).selectedIndex;
        } else {
            (mirror as HTMLInputElement | HTMLSelectElement).value = source.value;
        }
        (mirror as HTMLInputElement | HTMLSelectElement).disabled = source.disabled;
    };

    mirror.addEventListener('input', syncToSource);
    mirror.addEventListener('change', syncToSource);
    source.addEventListener('input', syncFromSource);
    source.addEventListener('change', syncFromSource);
    mirror.dataset[SHORTCUT_SYNC_READY_FLAG] = 'true';

    const wrapper = wrapField(document, mirror, label, wide);
    wrapper.classList.add('th-modern-wi-shortcut-field');
    if (fieldClass) {
        wrapper.classList.add(fieldClass);
    }
    panel.append(wrapper);
}

function appendSharedControlSlot(
    document: Document,
    panel: HTMLElement,
    label: string,
    sharedName: string,
    wide = false,
    fieldClass = '',
): HTMLElement {
    const slot = makeElement(document, 'div', 'th-modern-wi-shared-slot');
    slot.dataset.sharedName = sharedName;
    const wrapper = wrapField(document, slot, label, wide);
    wrapper.classList.add('th-modern-wi-shared-field', fieldClass);
    panel.append(wrapper);
    return slot;
}

function appendSharedExistingControl(
    entry: HTMLElement,
    selector: string,
    sharedName: string,
    slots: HTMLElement[],
): void {
    const control = entry.querySelector<HTMLElement>(selector);
    const root = findControlRoot(control);
    if (!root || root.closest('.th-modern-wi-panel')) {
        return;
    }

    root.classList.add('th-modern-wi-shared-control');
    root.dataset.sharedName = sharedName;
    recordEntryFieldModification(entry, root, ['th-modern-wi-shared-control'], true);
    if (slots[0]) {
        moveNode(root, slots[0], getEntryMoves(entry));
    }
}

function getSharedControlSearchRoots(entry: HTMLElement, editor: HTMLElement): HTMLElement[] {
    const roots = [
        editor,
        editor.closest<HTMLElement>('.inline-drawer-content.inline-drawer-outlet'),
        editor.closest<HTMLElement>('.th-modern-wi-editor-entry-host'),
        entry,
    ];
    return roots.filter((root, index): root is HTMLElement => Boolean(root) && roots.indexOf(root) === index);
}

function ensureSharedExistingControl(
    entry: HTMLElement,
    editor: HTMLElement,
    selector: string,
    sharedName: string,
): HTMLElement | null {
    const roots = getSharedControlSearchRoots(entry, editor);
    for (const root of roots) {
        const existing = root.querySelector<HTMLElement>(`.th-modern-wi-shared-control[data-shared-name="${sharedName}"]`);
        if (existing) {
            return existing;
        }
    }

    for (const searchRoot of roots) {
        const control = searchRoot.querySelector<HTMLElement>(selector);
        const root = findControlRoot(control);
        if (!root) {
            continue;
        }

        root.classList.add('th-modern-wi-shared-control');
        root.dataset.sharedName = sharedName;
        return root;
    }

    return null;
}

function syncSharedControls(
    entry: HTMLElement,
    editor: HTMLElement,
    panelName: string,
): void {
    const controls = new Set(editor.querySelectorAll<HTMLElement>('.th-modern-wi-shared-control[data-shared-name]'));
    const primaryControl = ensureSharedExistingControl(entry, editor, '.keyprimary', 'primary-key');
    if (primaryControl) {
        controls.add(primaryControl);
    }

    for (const control of controls) {
        const sharedName = control.dataset.sharedName;
        if (!sharedName) {
            continue;
        }
        const targetSlot = editor.querySelector<HTMLElement>(
            `.th-modern-wi-panel-${panelName} .th-modern-wi-shared-slot[data-shared-name="${sharedName}"]`,
        );
        if (targetSlot && control.parentElement !== targetSlot) {
            targetSlot.append(control);
        }
    }
}

function syncConditionalFields(entry: HTMLElement, editor: HTMLElement): void {
    const activePanel = editor.querySelector<HTMLElement>('.th-modern-wi-panel:not([hidden])');
    const activePosition = activePanel?.querySelector<HTMLSelectElement>('.th-modern-wi-position-field select');
    const positionControls = Array.from(editor.querySelectorAll<HTMLSelectElement>('.th-modern-wi-position-field select, select[name="position"]'));
    const position = activePosition
        ?? positionControls.find(control => !control.closest('.th-modern-wi-shortcut-field'))
        ?? positionControls[0]
        ?? entry.querySelector<HTMLSelectElement>('select[name="position"]');
    const delayUntilRecursion = editor.querySelector<HTMLInputElement>('input[name="delay_until_recursion"]')
        ?? entry.querySelector<HTMLInputElement>('input[name="delay_until_recursion"]');
    const positionValue = position?.value;
    const positionText = position?.selectedOptions[0]?.textContent?.trim().toLowerCase() ?? '';
    const positionKind = isDepthPosition(position)
        ? 'depth'
        : positionValue === '7' || positionText.includes('outlet') || positionText.includes('锚点')
            ? 'outlet'
            : 'normal';
    const hasRecursionDelay = Boolean(delayUntilRecursion?.checked);

    editor.dataset.thModernPositionKind = positionKind;
    editor.dataset.thModernRecursionDelay = hasRecursionDelay ? 'true' : 'false';

    for (const field of editor.querySelectorAll<HTMLElement>('.th-modern-wi-depth-field')) {
        field.hidden = positionKind !== 'depth';
        for (const input of field.querySelectorAll<HTMLInputElement>('input')) {
            input.disabled = positionKind !== 'depth';
            input.style.visibility = positionKind === 'depth' ? 'visible' : 'hidden';
        }
    }
    for (const field of editor.querySelectorAll<HTMLElement>('.th-modern-wi-outlet-field')) {
        field.hidden = positionKind !== 'outlet';
    }
    for (const field of editor.querySelectorAll<HTMLElement>('.th-modern-wi-recursion-level-field')) {
        field.hidden = !hasRecursionDelay;
    }
}

function bindConditionalFields(entry: HTMLElement, editor: HTMLElement): void {
    const sync = () => syncConditionalFields(entry, editor);

    if (editor.dataset[CONDITIONAL_READY_FLAG] !== 'true') {
        const handleChange = (event: Event) => {
            const target = targetToElement(event.target);
            if (!target?.closest('.th-modern-wi-position-field, select[name="position"], .th-modern-wi-delay-recursion-field, input[name="delay_until_recursion"]')) {
                return;
            }
            sync();
        };
        editor.addEventListener('input', handleChange);
        editor.addEventListener('change', handleChange);
        editor.dataset[CONDITIONAL_READY_FLAG] = 'true';
    }
    sync();
}

function getEntryTitle(entry: HTMLElement, source: ParentNode = entry): { text: string; resolved: boolean } {
    const selector = 'textarea[name="comment"]';
    const isSelected = entry.classList.contains(SELECTED_ENTRY_CLASS);
    const activeEditor = isSelected
        ? entry.ownerDocument.querySelector('.th-modern-wi-native-editor')
        : null;
    const input = source.querySelector<HTMLTextAreaElement>(selector)
        ?? (entry !== source ? entry.querySelector<HTMLTextAreaElement>(selector) : null)
        ?? activeEditor?.querySelector<HTMLTextAreaElement>(selector);
    const comment = input ? input.value.trim() : '';
    if (comment) {
        entry.dataset.thModernTitle = comment;
        return { text: comment, resolved: true };
    }
    if (input && isSelected) {
        // 选中条目被用户主动清空备注时才清除缓存；非选中条目保留已有缓存，避免宿主重绘/惰性加载期间用空值冲掉标题。
        entry.dataset.thModernTitle = '';
    }
    const cached = entry.dataset.thModernTitle?.trim();
    if (cached) {
        return { text: cached, resolved: true };
    }
    const uid = getEntryUid(entry);
    const fallback = uid !== undefined ? `UID ${uid}` : '';
    return { text: fallback, resolved: false };
}

function isDepthPosition(position: HTMLSelectElement | null): boolean {
    const selectedOption = position?.selectedOptions[0];
    const positionValue = position?.value;
    const positionRole = selectedOption?.dataset.role;
    const positionText = selectedOption?.textContent?.trim().toLowerCase() ?? '';
    return positionValue === '4'
        || positionRole === '0'
        || positionRole === '1'
        || positionRole === '2'
        || positionText.includes('@d')
        || positionText.includes('depth')
        || positionText.includes('深度');
}

function updateEntrySummary(entry: HTMLElement, source: ParentNode = entry, existingSummary?: HTMLElement | null): boolean {
    const summary = existingSummary ?? entry.querySelector<HTMLElement>('.th-modern-wi-row-summary');
    if (!summary) {
        return true;
    }

    const isSelected = entry.classList.contains(SELECTED_ENTRY_CLASS);
    const editor = isSelected ? entry.ownerDocument.querySelector<HTMLElement>('.th-modern-wi-native-editor') : null;

    const orderInput = source.querySelector<HTMLInputElement>('input[name="order"]')
        ?? (entry !== source ? entry.querySelector<HTMLInputElement>('input[name="order"]') : null)
        ?? editor?.querySelector<HTMLInputElement>('input[name="order"]');
    const order = orderInput?.value ?? entry.dataset.thModernOrder;
    if (orderInput?.value) {
        entry.dataset.thModernOrder = orderInput.value;
    }

    const stateInput = source.querySelector<HTMLSelectElement>('select[name="entryStateSelector"]')
        ?? (entry !== source ? entry.querySelector<HTMLSelectElement>('select[name="entryStateSelector"]') : null)
        ?? editor?.querySelector<HTMLSelectElement>('select[name="entryStateSelector"]');
    const state = stateInput?.value ?? entry.dataset.thModernEntryState;
    if (stateInput?.value) {
        entry.dataset.thModernEntryState = stateInput.value;
    }

    // 摘要只保留「标题/备注 + 顺序」，其余字段留给条目编辑面板。
    const title = summary.querySelector<HTMLElement>('.th-modern-wi-row-title');
    const stats = summary.querySelector<HTMLElement>('.th-modern-wi-row-stats');
    let titleResolved = true;
    // 只在内容变化时写 DOM：列表观察器会监听条目子树，无变化写入会造成自触发循环。
    if (title) {
        const result = getEntryTitle(entry, source);
        titleResolved = result.resolved;
        if (title.textContent !== result.text) title.textContent = result.text;
    }
    if (stats) {
        const nextStats = order ? `#${order}` : '';
        if (stats.textContent !== nextStats) stats.textContent = nextStats;
    }
    if (state) {
        entry.dataset.thModernEntryState = state;
    }
    return titleResolved;
}

function hasEntrySummary(entry: HTMLElement): boolean {
    return Boolean(entry.querySelector(':scope > form.world_entry_form > .inline-drawer > .inline-drawer-header > .th-modern-wi-row-summary'));
}

function ensureEntrySummary(document: Document, entry: HTMLElement): boolean {
    const header = entry.querySelector<HTMLElement>(':scope > form.world_entry_form > .inline-drawer > .inline-drawer-header');
    if (!header) {
        return false;
    }

    let summary = header.querySelector<HTMLElement>(':scope > .th-modern-wi-row-summary');
    if (!summary || summary.dataset.layoutVersion !== SUMMARY_LAYOUT_VERSION) {
        const nextSummary = createSummaryNode(document);
        if (summary) {
            summary.replaceWith(nextSummary);
        } else {
            header.append(nextSummary);
        }
        summary = nextSummary;
    }
    if (!header.classList.contains(SUMMARY_HEADER_CLASS)) {
        header.classList.add(SUMMARY_HEADER_CLASS);
    }

    return updateEntrySummary(entry, entry, summary);
}

function showPanel(entry: HTMLElement, panelName: string, root: ParentNode = entry): void {
    entry.dataset.thModernActiveTab = panelName;
    for (const button of root.querySelectorAll<HTMLElement>('.th-modern-wi-tab')) {
        const active = button.dataset.panel === panelName;
        button.classList.toggle('active', active);
        button.setAttribute('aria-selected', String(active));
    }
    for (const panel of root.querySelectorAll<HTMLElement>('.th-modern-wi-panel')) {
        panel.hidden = panel.dataset.panel !== panelName;
    }
    syncSharedControls(entry, root as HTMLElement, panelName);
    syncConditionalFields(entry, root as HTMLElement);
    root.querySelector<HTMLElement>('.th-modern-wi-panels')?.scrollTo({ top: 0, left: 0 });
}

function takePreferredPanel(entry: HTMLElement): string {
    const uid = getEntryUid(entry);
    if (uid !== undefined) {
        const pendingPanel = pendingActiveTabsByUid.get(uid);
        if (pendingPanel) {
            pendingActiveTabsByUid.delete(uid);
            return pendingPanel;
        }
    }

    return entry.dataset.thModernActiveTab || 'main';
}

function localizeEntryStateSelector(entry: HTMLElement): void {
    const selector = entry.querySelector<HTMLSelectElement>('select[name="entryStateSelector"]');
    if (!selector) {
        return;
    }

    const labels: Record<string, string> = {
        constant: '🔵 常量',
        normal: '🟢 普通',
        vectorized: '🔗 向量化',
    };
    for (const option of selector.options) {
        const label = labels[option.value];
        if (label) {
            option.dataset.thModernOriginalText ??= option.textContent ?? '';
            option.textContent = label;
        }
    }
}

function restoreEntryEditor(entry: HTMLElement): void {
    const moves = entryControlMoves.get(entry);
    if (moves) {
        restoreMovedNodes(moves);
        entryControlMoves.delete(entry);
    }
    const modifications = entryFieldModifications.get(entry);
    if (modifications) {
        for (const mod of modifications) {
            if (mod.addedClasses.length > 0) {
                mod.node.classList.remove(...mod.addedClasses);
            }
            if (mod.clearSharedDataset) {
                delete mod.node.dataset.sharedName;
            }
            mod.node.querySelectorAll(':scope > .th-modern-wi-field-label').forEach(label => label.remove());
        }
        entryFieldModifications.delete(entry);
    }
    const stateSelector = entry.querySelector<HTMLSelectElement>('select[name="entryStateSelector"]');
    if (stateSelector) {
        for (const option of stateSelector.options) {
            if (option.dataset.thModernOriginalText !== undefined) {
                option.textContent = option.dataset.thModernOriginalText;
                delete option.dataset.thModernOriginalText;
            }
        }
    }
    entry.querySelectorAll('.th-modern-wi-editor-surface, .th-modern-wi-row-summary').forEach(node => node.remove());
    entry.classList.remove(SELECTED_ENTRY_CLASS, SELECTED_ROW_CLASS, NATIVE_EDITOR_LOADING_CLASS);
    entry.querySelector(`:scope > form.world_entry_form > .inline-drawer > .inline-drawer-header.${SUMMARY_HEADER_CLASS}`)
        ?.classList.remove(SUMMARY_HEADER_CLASS);
    delete entry.dataset[TABS_READY_FLAG];
    delete entry.dataset[CONDITIONAL_READY_FLAG];
    delete entry.dataset.thModernActiveTab;
}

function bindEntryEditorEvents(entry: HTMLElement, editor: HTMLElement): void {
    if (editor.dataset.thModernSwitchCaptureReady !== 'true') {
        editor.addEventListener('click', event => {
            const target = targetToElement(event.target);
            if (!target?.closest('.switch_input_type_icon')) {
                return;
            }
            const uid = getEntryUid(entry);
            if (uid !== undefined) {
                const panelName = target.closest<HTMLElement>('.th-modern-wi-panel')?.dataset.panel
                    || entry.dataset.thModernActiveTab
                    || 'keywords';
                pendingActiveTabsByUid.set(uid, panelName);
            }
        }, true);
        editor.dataset.thModernSwitchCaptureReady = 'true';
    }

    editor.onclick = event => {
        if (event.defaultPrevented) {
            return;
        }

        const target = targetToElement(event.target);
        const tab = target?.closest<HTMLElement>('.th-modern-wi-tab');
        if (tab && editor.contains(tab)) {
            const panelName = tab.dataset.panel;
            if (!panelName) {
                return;
            }
            event.preventDefault();
            showPanel(entry, panelName, editor);
            return;
        }

        const action = target?.closest<HTMLButtonElement>('.th-modern-wi-action');
        if (!action || !editor.contains(action)) {
            return;
        }

        const actionName = action.dataset.action
            || (action.classList.contains('danger') ? 'delete' : action.title.includes('复制') ? 'duplicate' : 'move');
        const selector = {
            move: '.move_entry_button',
            duplicate: '.duplicate_entry_button',
            delete: '.delete_entry_button',
        }[actionName];
        if (!selector) {
            return;
        }

        event.preventDefault();
        entry.querySelector<HTMLElement>(selector)?.click();
    };
}

function setupEntryTabs(document: Document, entry: HTMLElement): boolean {
    const content = entry.querySelector<HTMLElement>(':scope > form.world_entry_form > .inline-drawer > .inline-drawer-content.inline-drawer-outlet');
    const edit = entry.querySelector<HTMLElement>('.world_entry_edit');
    if (!content || !edit) {
        return false;
    }

    if (entry.dataset[TABS_READY_FLAG] === 'true') {
        const existingEditor = content.querySelector<HTMLElement>(':scope > .th-modern-wi-editor-surface');
        if (existingEditor) {
            existingEditor.dataset.thModernLayoutVersion = ENTRY_LAYOUT_VERSION;
            localizeEntryStateSelector(entry);
            bindEntryEditorEvents(entry, existingEditor);
            bindShortcutMirrorControls(entry, existingEditor);
            bindConditionalFields(entry, existingEditor);
            showPanel(entry, takePreferredPanel(entry), existingEditor);
            return true;
        }
        delete entry.dataset[TABS_READY_FLAG];
    }

    entry.dataset[TABS_READY_FLAG] = 'true';
    ensureEntrySummary(document, entry);
    localizeEntryStateSelector(entry);

    const editor = makeElement(document, 'div', 'th-modern-wi-editor-surface');
    editor.dataset.thModernLayoutVersion = ENTRY_LAYOUT_VERSION;
    const top = makeElement(document, 'div', 'th-modern-wi-editor-top');
    const enableDock = makeElement(document, 'div', 'th-modern-wi-enable-dock');
    const actions = makeElement(document, 'div', 'th-modern-wi-editor-actions');
    const move = createIconButton(document, 'menu_button th-modern-wi-action', '移动/复制到其他世界书', 'fa-solid fa-arrow-right-arrow-left');
    const duplicate = createIconButton(document, 'menu_button th-modern-wi-action', '复制条目', 'fa-regular fa-copy');
    const remove = createIconButton(document, 'menu_button th-modern-wi-action danger', '删除条目', 'fa-regular fa-trash-can');
    move.dataset.action = 'move';
    duplicate.dataset.action = 'duplicate';
    remove.dataset.action = 'delete';
    actions.append(move, duplicate, remove);

    const tabbar = makeElement(document, 'div', 'th-modern-wi-tabs');
    const panels = makeElement(document, 'div', 'th-modern-wi-panels');
    const tabDefs = [
        ['main', '主要'],
        ['keywords', '关键词'],
        ['insert', '插入'],
        ['trigger', '触发'],
    ] as const;

    const panelMap = new Map<string, HTMLElement>();
    for (const [name, label] of tabDefs) {
        const button = makeElement(document, 'button', 'th-modern-wi-tab', label);
        button.type = 'button';
        button.dataset.panel = name;
        button.addEventListener('click', event => {
            event.preventDefault();
            showPanel(entry, name, editor);
        });
        tabbar.append(button);

        const panel = makeElement(document, 'div', 'th-modern-wi-panel');
        panel.classList.add(`th-modern-wi-panel-${name}`);
        panel.dataset.panel = name;
        panels.append(panel);
        panelMap.set(name, panel);
    }

    const contentPanel = makeElement(document, 'div', 'th-modern-wi-content-panel');
    top.append(enableDock, tabbar, actions);
    editor.append(top, panels, contentPanel);
    content.prepend(editor);
    bindEntryEditorEvents(entry, editor);

    appendHeaderControl(document, enableDock, entry, '.killSwitch', '启用', false, 'th-modern-wi-enable-field');

    const main = panelMap.get('main')!;
    appendHeaderControl(document, main, entry, 'textarea[name="comment"]', '条目标题/备注', true, 'th-modern-wi-title-field');
    appendHeaderControl(document, main, entry, 'select[name="entryStateSelector"]', '条目状态', false, 'th-modern-wi-state-field');
    appendMirrorControl(document, main, entry, 'select[name="position"]', '插入位置', true, 'th-modern-wi-position-field');
    appendMirrorControl(document, main, entry, 'input[name="depth"]', '深度', false, 'th-modern-wi-depth-field');
    appendMirrorControl(document, main, entry, 'input[name="outletName"]', '锚点名称', false, 'th-modern-wi-outlet-field');
    appendMirrorControl(document, main, entry, 'input[name="order"]', '顺序', false, 'th-modern-wi-order-field');
    appendMirrorControl(document, main, entry, 'input[name="excludeRecursion"]', '不可递归', false, 'th-modern-wi-no-recursion-field');
    const mainPrimaryKeySlot = appendSharedControlSlot(document, main, '主要关键字', 'primary-key', true, 'th-modern-wi-primary-key-field');
    appendMirrorControl(document, main, entry, 'input[name="preventRecursion"]', '防止进一步递归', false, 'th-modern-wi-prevent-recursion-field');

    const keywords = panelMap.get('keywords')!;
    const keywordPrimaryKeySlot = appendSharedControlSlot(document, keywords, '主要关键字', 'primary-key', true, 'th-modern-wi-primary-key-field');
    appendExistingControl(document, keywords, entry, 'select[name="entryLogicType"]', '逻辑', false, 'th-modern-wi-logic-field');
    appendExistingControl(document, keywords, entry, '.keysecondary', '可选过滤器', true, 'th-modern-wi-secondary-key-field');
    appendExistingControl(document, keywords, entry, 'select[name="caseSensitive"]', '区分大小写', false, 'th-modern-wi-case-field');
    appendExistingControl(document, keywords, entry, 'select[name="matchWholeWords"]', '全词匹配', false, 'th-modern-wi-whole-field');
    appendExistingControl(document, keywords, entry, 'select[name="useGroupScoring"]', '组评分', false, 'th-modern-wi-group-scoring-field');
    appendExistingControl(document, keywords, entry, 'input[name="scanDepth"]', '扫描深度', false, 'th-modern-wi-scan-field');
    appendExistingControl(document, keywords, entry, 'input[name="automationId"]', '自动化 ID', false, 'th-modern-wi-automation-field');
    appendSharedExistingControl(entry, '.keyprimary', 'primary-key', [mainPrimaryKeySlot, keywordPrimaryKeySlot]);

    const insert = panelMap.get('insert')!;
    appendHeaderControl(document, insert, entry, 'select[name="position"]', '插入位置', true, 'th-modern-wi-position-field');
    appendHeaderControl(document, insert, entry, 'input[name="depth"]', '深度', false, 'th-modern-wi-depth-field');
    appendExistingControl(document, insert, entry, 'input[name="outletName"]', '锚点名称', false, 'th-modern-wi-outlet-field');
    appendHeaderControl(document, insert, entry, 'input[name="order"]', '顺序', false, 'th-modern-wi-order-field');
    appendHeaderControl(document, insert, entry, 'input[name="probability"]', '触发概率', false, 'th-modern-wi-probability-field');
    appendExistingControl(document, insert, entry, 'input[name="useProbability"]', '使用概率', false, 'th-modern-wi-use-probability-field');
    appendExistingControl(document, insert, entry, 'input[name="group"]', '包含组', true, 'th-modern-wi-group-field');
    appendExistingControl(document, insert, entry, 'input[name="groupWeight"]', '分组权重', false, 'th-modern-wi-group-weight-field');
    appendExistingControl(document, insert, entry, 'input[name="sticky"]', '黏附', false, 'th-modern-wi-sticky-field');
    appendExistingControl(document, insert, entry, 'input[name="cooldown"]', '冷却', false, 'th-modern-wi-cooldown-field');
    appendExistingControl(document, insert, entry, 'input[name="delay"]', '延迟', false, 'th-modern-wi-delay-field');
    appendExistingControlFromRoot(insert, entry, 'select[name="characterFilter"]', '.flex4', true, 'th-modern-wi-character-filter-field', '绑定到角色或标签');
    appendExistingControlFromRoot(insert, entry, 'select[name="triggers"]', '.flex4', true, 'th-modern-wi-generation-trigger-field', '筛选生成触发器');
    appendExistingControl(document, insert, entry, 'input[name="delayUntilRecursionLevel"]', '递归等级', false, 'th-modern-wi-recursion-level-field');
    appendExistingControl(document, insert, entry, 'input[name="excludeRecursion"]', '不可递归', false, 'th-modern-wi-no-recursion-field');
    appendExistingControl(document, insert, entry, 'input[name="preventRecursion"]', '防止进一步递归', false, 'th-modern-wi-prevent-recursion-field');
    appendExistingControl(document, insert, entry, 'input[name="delay_until_recursion"]', '延迟到递归', false, 'th-modern-wi-delay-recursion-field');
    appendExistingControl(document, insert, entry, 'input[name="ignoreBudget"]', '无视回复限额', false, 'th-modern-wi-budget-field');

    const trigger = panelMap.get('trigger')!;
    appendSectionTitle(document, trigger, '额外匹配来源', 'th-modern-wi-match-source-title');
    appendExistingControl(document, trigger, entry, 'input[name="matchCharacterDescription"]', '角色描述', false, 'th-modern-wi-match-source-field');
    appendExistingControl(document, trigger, entry, 'input[name="matchCharacterPersonality"]', '角色性格', false, 'th-modern-wi-match-source-field');
    appendExistingControl(document, trigger, entry, 'input[name="matchScenario"]', '情景', false, 'th-modern-wi-match-source-field');
    appendExistingControl(document, trigger, entry, 'input[name="matchPersonaDescription"]', '用户设定描述', false, 'th-modern-wi-match-source-field');
    appendExistingControl(document, trigger, entry, 'input[name="matchCharacterDepthPrompt"]', '角色备注', false, 'th-modern-wi-match-source-field');
    appendExistingControl(document, trigger, entry, 'input[name="matchCreatorNotes"]', '创作者的注释', false, 'th-modern-wi-match-source-field');

    appendExistingControl(document, contentPanel, entry, 'textarea[name="content"]', '正文', true);
    bindShortcutMirrorControls(entry, editor);
    bindConditionalFields(entry, editor);

    showPanel(entry, takePreferredPanel(entry), editor);
    return true;
}

class NativeWorldInfoEnhancer {
    private readonly document: Document;
    private readonly window: HostWindow;
    private readonly moved: MovedNode[] = [];
    private observer?: MutationObserver;
    private shell?: HTMLElement;
    private listPane?: HTMLElement;
    private editorPane?: HTMLElement;
    private observedList?: HTMLElement;
    private observedEditorSelect?: HTMLSelectElement;
    private reloadedHiddenList?: HTMLElement;
    private checkEntriesOnOpen = false;
    private documentClickHandler?: (event: MouseEvent) => void;
    private documentKeyDownHandler?: (event: KeyboardEvent) => void;
    private documentChangeHandler?: (event: Event) => void;
    private worldSelectChangeHandler?: () => void;
    private worldSelect?: JQuery<Document>;
    private narrowQuery?: MediaQueryList;
    private narrowQueryHandler?: () => void;
    private readonly editorMoved: MovedNode[] = [];
    private readonly pendingSummaryUpdates = new Map<HTMLElement, number>();
    private worldbar?: HTMLElement;
    private toolbar?: HTMLElement;
    private readonly unavailableWorldControls = new Set<HTMLElement>();
    private main?: HTMLElement;
    private resizer?: HTMLElement;
    private resizeObserver?: ResizeObserver;
    private stopResize?: () => void;
    private listWidthPx: number | null = null;
    private popupObserver?: MutationObserver;
    private observedPopup?: HTMLElement;
    private pendingReconcileFrame = 0;
    private multiButton?: HTMLButtonElement;
    private selectionBar?: HTMLElement;
    private selectPageButton?: HTMLButtonElement;
    private clearSelectionButton?: HTMLButtonElement;
    private deleteSelectedButton?: HTMLButtonElement;
    private moreMenu?: HTMLDetailsElement;
    private listFooter?: HTMLElement;
    private pageJump?: HTMLElement;
    private pageJumpInput?: HTMLInputElement;
    private pageJumpTotal?: HTMLElement;
    private paginationObserver?: MutationObserver;
    private observedPagination?: HTMLElement;
    private selectedUids = new Set<number>();
    private selectedEntry?: HTMLElement;
    private selectedWorldName = '';
    private worldRevision = 0;
    private deletingWorldName?: string;
    private observedWorldWrite?: Promise<void>;
    private slowWriteTimer = 0;
    private mounted = false;
    private multiSelect = false;
    private mobileDetailOpen = false;
    private mobileListScrollTop = 0;
    private pendingEnhance = 0;
    private pendingEditorRetry = 0;
    private editorRetryRevision = 0;
    private nativeEditorToggleEntry?: HTMLElement;
    private readonly dirtyEntries = new Set<HTMLElement>();
    private readonly unresolvedTitleEntries = new Set<HTMLElement>();
    private needsFullEntryScan = false;
    private isEnhancing = false;
    private titleRecheckTimer = 0;
    private titleRecheckAttempt = 0;

    constructor() {
        this.document = getHostDocument();
        this.window = getHostWindow() as HostWindow;
        const storedWidth = Number(readWiStorage(this.window, WI_LIST_WIDTH_STORAGE_KEY));
        if (Number.isFinite(storedWidth) && storedWidth >= WI_LIST_MIN_WIDTH) {
            this.listWidthPx = Math.round(storedWidth);
        }
    }

    private readonly scheduleSummaryUpdate: ScheduleSummaryUpdate = entry => {
        if (!this.mounted || this.pendingSummaryUpdates.has(entry)) {
            return;
        }

        const frame = this.window.requestAnimationFrame(() => {
            this.pendingSummaryUpdates.delete(entry);
            if (this.mounted && entry.isConnected) {
                const source = (this.selectedEntry === entry && this.editorPane && this.editorPane.childElementCount > 0)
                    ? this.editorPane
                    : entry;
                updateEntrySummary(entry, source);
            }
        });
        this.pendingSummaryUpdates.set(entry, frame);
    };

    mount(): void {
        if (this.mounted) {
            this.ensureLayout();
            this.restoreNativeWorldEditor();
            return;
        }

        const worldInfo = this.findWorldInfo();
        const popup = this.findWorldPopup();
        const list = this.findEntriesList();
        if (!worldInfo || !popup || !list) {
            return;
        }

        this.mounted = true;
        this.selectedWorldName = getSelectedWorldName(this.document);
        worldInfo.classList.add(WORLD_INFO_NATIVE_CLASS);
        this.ensureLayout(popup);
        this.bindResponsiveMode();
        this.bindEvents();
        this.restoreNativeWorldEditor();
        this.needsFullEntryScan = true;
        this.enhanceEntries();
        if (!this.isNarrowMode()) {
            this.selectFirstEntry();
        }
    }

    destroy(): { wasMounted: boolean; worldName: string } {
        const wasMounted = this.mounted;
        const lastWorldName = this.observedEditorSelect?.selectedOptions?.[0]?.textContent?.trim() || this.selectedWorldName;
        this.worldRevision += 1;
        this.window.clearTimeout(this.slowWriteTimer);
        this.deletingWorldName = undefined;
        this.observedWorldWrite = undefined;
        const worldInfo = this.findWorldInfo();
        worldInfo?.classList.remove(WORLD_INFO_NATIVE_CLASS, MULTI_SELECT_CLASS, ROOT_DETAIL_OPEN_CLASS);
        this.observer?.disconnect();
        this.observer = undefined;
        this.stopResize?.();
        this.stopResize = undefined;
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
        this.popupObserver?.disconnect();
        this.popupObserver = undefined;
        this.observedPopup = undefined;
        if (this.pendingReconcileFrame) {
            this.window.cancelAnimationFrame(this.pendingReconcileFrame);
            this.pendingReconcileFrame = 0;
        }
        this.cancelPendingEditorRetry();
        this.cancelPendingSummaryUpdates();
        this.clearSelection();
        this.selectedUids.clear();
        pendingActiveTabsByUid.clear();
        this.selectedWorldName = '';
        this.multiSelect = false;
        this.mounted = false;
        this.paginationObserver?.disconnect();
        this.paginationObserver = undefined;
        this.restorePaginationDom();
        this.observedPagination = undefined;
        this.listFooter = undefined;
        this.pageJump = undefined;
        this.pageJumpInput = undefined;
        this.pageJumpTotal = undefined;
        if (this.pendingEnhance) {
            this.window.cancelAnimationFrame(this.pendingEnhance);
            this.pendingEnhance = 0;
        }
        this.clearTitleRecheck();
        this.dirtyEntries.clear();
        this.unresolvedTitleEntries.clear();
        this.needsFullEntryScan = false;
        if (this.documentClickHandler) {
            this.document.removeEventListener('click', this.documentClickHandler, true);
            this.documentClickHandler = undefined;
        }
        if (this.documentKeyDownHandler) {
            this.document.removeEventListener('keydown', this.documentKeyDownHandler, true);
            this.documentKeyDownHandler = undefined;
        }
        if (this.documentChangeHandler) {
            this.document.removeEventListener('input', this.documentChangeHandler, true);
            this.document.removeEventListener('change', this.documentChangeHandler, true);
            this.documentChangeHandler = undefined;
        }
        if (this.worldSelect && this.worldSelectChangeHandler) {
            this.worldSelect.off('change.thModernWorldInfo_modern_ui', '#world_editor_select', this.worldSelectChangeHandler);
        }
        this.worldSelect = undefined;
        this.worldSelectChangeHandler = undefined;
        if (this.narrowQuery && this.narrowQueryHandler) {
            this.narrowQuery.removeEventListener('change', this.narrowQueryHandler);
        }
        this.narrowQuery = undefined;
        this.narrowQueryHandler = undefined;
        this.mobileDetailOpen = false;
        this.mobileListScrollTop = 0;

        const entriesToRestore = new Set<HTMLElement>([
            ...(this.observedList ? Array.from(this.observedList.querySelectorAll<HTMLElement>('.world_entry')) : []),
            ...Array.from(this.document.querySelectorAll<HTMLElement>('.world_entry')),
        ]);
        for (const entry of entriesToRestore) {
            restoreEntryEditor(entry);
        }
        this.observedList = undefined;
        this.observedEditorSelect = undefined;
        this.reloadedHiddenList = undefined;
        this.checkEntriesOnOpen = false;

        this.restoreUnavailableWorldControls();
        restoreMovedNodes(this.moved);
        this.shell?.remove();
        this.shell = undefined;
        this.worldbar = undefined;
        this.toolbar = undefined;
        this.main = undefined;
        this.resizer = undefined;
        this.listPane = undefined;
        this.editorPane = undefined;
        this.moreMenu = undefined;
        this.selectionBar = undefined;
        this.selectPageButton = undefined;
        this.clearSelectionButton = undefined;
        this.deleteSelectedButton = undefined;
        return { wasMounted, worldName: lastWorldName };
    }

    private bindResponsiveMode(): void {
        this.narrowQuery = this.window.matchMedia('(max-width: 899.98px)');
        this.narrowQueryHandler = () => this.syncResponsiveMode();
        this.narrowQuery.addEventListener('change', this.narrowQueryHandler);
        this.syncResponsiveMode();
    }

    private isNarrowMode(): boolean {
        return this.narrowQuery?.matches ?? this.window.matchMedia('(max-width: 899.98px)').matches;
    }

    private syncResponsiveMode(): void {
        const isNarrow = this.isNarrowMode();
        const detailOpen = isNarrow && this.mobileDetailOpen && Boolean(this.selectedEntry);
        this.shell?.classList.toggle(NARROW_CLASS, isNarrow);
        this.findWorldInfo()?.classList.toggle(ROOT_DETAIL_OPEN_CLASS, detailOpen);
        if (!isNarrow) {
            this.mobileDetailOpen = false;
            this.shell?.classList.remove(DETAIL_OPEN_CLASS);
            this.selectFirstEntry();
            return;
        }
        this.shell?.classList.toggle(DETAIL_OPEN_CLASS, detailOpen);
    }

    private openMobileDetail(): void {
        if (!this.isNarrowMode()) {
            return;
        }
        const worldInfo = this.findWorldInfo();
        this.mobileListScrollTop = worldInfo?.scrollTop ?? 0;
        this.mobileDetailOpen = true;
        this.syncResponsiveMode();
        worldInfo?.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }

    closeMobileDetail(): void {
        if (!this.mobileDetailOpen) {
            return;
        }
        const worldInfo = this.findWorldInfo();
        this.mobileDetailOpen = false;
        this.syncResponsiveMode();
        this.window.requestAnimationFrame(() => {
            if (this.mounted && this.isNarrowMode()) {
                worldInfo?.scrollTo({ top: this.mobileListScrollTop, left: 0, behavior: 'auto' });
            }
        });
    }

    private findWorldInfo(): HTMLElement | null {
        return this.document.querySelector<HTMLElement>('#WorldInfo');
    }

    private findWorldPopup(): HTMLElement | null {
        return this.document.querySelector<HTMLElement>('#world_popup');
    }

    private findEntriesList(): HTMLElement | null {
        return this.document.querySelector<HTMLElement>('#world_popup_entries_list');
    }

    private ensureToolbarButtons(toolbar: HTMLElement, popup: HTMLElement): void {
        if (!this.multiButton || !this.multiButton.isConnected) {
            this.multiButton = createIconButton(this.document, 'menu_button th-modern-wi-multi-toggle', '多选条目', 'fa-regular fa-square-check');
            this.multiButton.addEventListener('click', () => this.toggleMultiSelect());
        }
        if (!this.selectionBar || !this.selectionBar.isConnected) {
            const bar = makeElement(this.document, 'div', 'th-modern-wi-selection-bar');
            bar.hidden = true;
            const selectPage = createLabeledButton(this.document, 'menu_button th-modern-wi-select-page', '全选当前页', 'fa-solid fa-check-double', '全选当前页');
            selectPage.addEventListener('click', () => this.selectCurrentPage());
            const clearSelection = createLabeledButton(this.document, 'menu_button th-modern-wi-clear-selection', '清空选择', 'fa-solid fa-xmark', '清空选择');
            clearSelection.addEventListener('click', () => this.clearSelectedEntries());
            const remove = createLabeledButton(this.document, 'menu_button th-modern-wi-delete-selected danger', '删除选中条目', 'fa-regular fa-trash-can', '删除选中');
            remove.hidden = true;
            remove.addEventListener('click', () => void this.deleteSelectedEntries());
            bar.append(selectPage, clearSelection, remove);
            this.selectionBar = bar;
            this.selectPageButton = selectPage;
            this.clearSelectionButton = clearSelection;
            this.deleteSelectedButton = remove;
        }
        if (!this.moreMenu || !this.moreMenu.isConnected) {
            const moreMenu = makeElement(this.document, 'details', 'th-modern-wi-more-menu');
            const moreToggle = makeElement(this.document, 'summary', 'menu_button th-modern-wi-more-toggle');
            moreToggle.title = '更多条目操作';
            moreToggle.setAttribute('aria-label', '更多条目操作');
            moreToggle.append(createIconElement(this.document, 'fa-solid fa-ellipsis'));
            const morePanel = makeElement(this.document, 'div', 'th-modern-wi-more-popover');
            moreMenu.append(moreToggle, morePanel);
            moreMenu.addEventListener('click', event => {
                const action = targetToElement(event.target)?.closest('#OpenAllWIEntries, #CloseAllWIEntries, #world_backfill_memos, #world_apply_current_sorting');
                if (action) {
                    moreMenu.open = false;
                }
            });
            this.moreMenu = moreMenu;
        }

        const morePanel = this.moreMenu.querySelector<HTMLElement>('.th-modern-wi-more-popover');
        if (morePanel) {
            for (const selector of [
                '#OpenAllWIEntries',
                '#CloseAllWIEntries',
                '#world_backfill_memos',
                '#world_apply_current_sorting',
            ]) {
                const node = popup.querySelector<HTMLElement>(selector) ?? toolbar.querySelector<HTMLElement>(selector);
                if (node && node.parentElement !== morePanel) {
                    moveNode(node, morePanel, this.moved);
                }
            }
        }

        if (this.multiButton.parentElement !== toolbar) {
            toolbar.append(this.multiButton);
        }
        if (this.selectionBar.parentElement !== toolbar) {
            toolbar.append(this.selectionBar);
        }
        if (this.moreMenu.parentElement !== toolbar) {
            toolbar.append(this.moreMenu);
        }
        this.updateDeleteSelectedButton();
    }

    /** 分页条放到列表脚下（sticky），顶部工具条因此可以保持单行。 */
    private ensureListFooter(listPane: HTMLElement, popup: HTMLElement): void {
        let footer = this.listFooter;
        if (!footer || !footer.isConnected || footer.parentElement !== listPane) {
            footer = listPane.querySelector<HTMLElement>(':scope > .th-modern-wi-list-footer')
                ?? makeElement(this.document, 'div', 'th-modern-wi-list-footer');
            this.listFooter = footer;
        }
        if (footer.parentElement !== listPane || listPane.lastElementChild !== footer) {
            listPane.append(footer);
        }

        const pagination = popup.querySelector<HTMLElement>('#world_info_pagination')
            ?? this.document.querySelector<HTMLElement>('#world_info_pagination');
        if (pagination && pagination.parentElement !== footer) {
            moveNode(pagination, footer, this.moved);
        }

        if (!this.pageJump) {
            const jump = makeElement(this.document, 'label', 'th-modern-wi-page-jump');
            jump.title = '输入页码并按回车跳转';
            const input = makeElement(this.document, 'input', 'th-modern-wi-page-jump-input');
            input.type = 'number';
            input.min = '1';
            input.step = '1';
            input.inputMode = 'numeric';
            input.placeholder = '1';
            input.setAttribute('aria-label', '当前页码，输入数字后回车跳转');
            const total = makeElement(this.document, 'span', 'th-modern-wi-page-jump-total');
            const restoreCurrent = () => {
                const currentPagination = this.observedPagination ?? this.document.querySelector<HTMLElement>('#world_info_pagination');
                if (!currentPagination) return;
                const { current } = this.getPaginationPages(currentPagination);
                input.value = String(current);
            };
            const submit = () => {
                const page = Number(input.value);
                if (Number.isSafeInteger(page) && page >= 1) {
                    this.jumpToPage(page);
                }
                restoreCurrent();
            };
            input.addEventListener('focus', () => {
                input.select();
            });
            input.addEventListener('keydown', event => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    submit();
                    input.blur();
                } else if (event.key === 'Escape') {
                    event.preventDefault();
                    restoreCurrent();
                    input.blur();
                }
            });
            input.addEventListener('change', submit);
            input.addEventListener('blur', restoreCurrent);
            jump.append(input, total);
            this.pageJump = jump;
            this.pageJumpInput = input;
            this.pageJumpTotal = total;
        }
        if (this.pageJump.parentElement !== footer && !this.pageJump.closest('#world_info_pagination')) {
            footer.append(this.pageJump);
        }
        this.observePagination(pagination);
    }

    private observePagination(pagination: HTMLElement | null): void {
        if (pagination === this.observedPagination) {
            this.syncPaginationState(pagination);
            return;
        }
        this.paginationObserver?.disconnect();
        this.observedPagination = pagination ?? undefined;
        if (pagination) {
            this.paginationObserver = new this.window.MutationObserver(() => {
                if (this.mounted) {
                    this.syncPaginationState(this.observedPagination ?? null);
                }
            });
            this.paginationObserver.observe(pagination, { childList: true, subtree: true });
        } else {
            this.paginationObserver = undefined;
        }
        this.syncPaginationState(pagination);
    }

    private upgradePaginationArrows(pagination: HTMLElement): void {
        const iconMap: Record<string, { icon: string; label: string; roleClass: string }> = {
            '«': { icon: 'fa-solid fa-angles-left', label: '首页', roleClass: 'th-wi-pg-edge' },
            '<<': { icon: 'fa-solid fa-angles-left', label: '首页', roleClass: 'th-wi-pg-edge' },
            '<': { icon: 'fa-solid fa-angle-left', label: '上一页', roleClass: 'th-wi-pg-step' },
            '‹': { icon: 'fa-solid fa-angle-left', label: '上一页', roleClass: 'th-wi-pg-step' },
            '>': { icon: 'fa-solid fa-angle-right', label: '下一页', roleClass: 'th-wi-pg-step' },
            '›': { icon: 'fa-solid fa-angle-right', label: '下一页', roleClass: 'th-wi-pg-step' },
            '»': { icon: 'fa-solid fa-angles-right', label: '末页', roleClass: 'th-wi-pg-edge' },
            '>>': { icon: 'fa-solid fa-angles-right', label: '末页', roleClass: 'th-wi-pg-edge' },
        };
        for (const link of pagination.querySelectorAll<HTMLElement>('.paginationjs-pages li > a')) {
            if (link.dataset.thModernArrowUpgraded === '1') {
                continue;
            }
            const raw = link.textContent?.trim() ?? '';
            const mapped = iconMap[raw];
            if (!mapped) {
                continue;
            }
            link.dataset.thModernArrowUpgraded = '1';
            link.dataset.thModernOriginalArrow ??= raw;
            link.setAttribute('aria-label', mapped.label);
            if (!link.title) {
                link.title = mapped.label;
            }
            link.parentElement?.classList.add(mapped.roleClass);
            link.replaceChildren(createIconElement(this.document, mapped.icon));
        }
    }

    private restorePaginationDom(): void {
        this.pageJump?.closest('.th-modern-wi-page-jump-slot')?.remove();
        this.pageJump?.remove();
        const pagination = this.observedPagination ?? this.document.querySelector<HTMLElement>('#world_info_pagination');
        if (!pagination) {
            return;
        }
        pagination.querySelectorAll('.th-modern-wi-page-jump-slot, .th-modern-wi-page-jump').forEach(node => node.remove());
        pagination.querySelectorAll<HTMLElement>('.paginationjs-pages li').forEach(item => {
            item.classList.remove('is-elided', 'th-wi-pg-edge', 'th-wi-pg-step');
        });
        pagination.querySelectorAll<HTMLElement>('.paginationjs-pages li > a[data-th-modern-arrow-upgraded="1"]').forEach(link => {
            if (link.dataset.thModernOriginalArrow !== undefined) {
                link.textContent = link.dataset.thModernOriginalArrow;
                delete link.dataset.thModernOriginalArrow;
            }
            delete link.dataset.thModernArrowUpgraded;
        });
    }

    private getPaginationPages(pagination: HTMLElement): { pages: HTMLElement[]; total: number; current: number } {
        const pages = Array.from(pagination.querySelectorAll<HTMLElement>('.paginationjs-pages li[data-num]'));
        const numbers = pages.map(item => Number(item.dataset.num)).filter(value => Number.isSafeInteger(value) && value > 0);
        const active = pages.find(item => item.classList.contains('active'));
        let total = numbers.length ? Math.max(...numbers) : 0;
        let current = active ? Number(active.dataset.num) : 0;

        // SillyTavern 在世界书分页开启 showPageNumbers: false 时，页码列表中只有 « < > »。
        // 处于最后一页时 > / » 会被禁用并移除 data-num，此时需由上一页/下一页反推当前页与总页数。
        const prevItem = pagination.querySelector<HTMLElement>('.paginationjs-pages li.paginationjs-prev:not(.disabled)[data-num]');
        const nextItem = pagination.querySelector<HTMLElement>('.paginationjs-pages li.paginationjs-next:not(.disabled)[data-num]');
        const prevNum = prevItem ? Number(prevItem.dataset.num) : NaN;
        const nextNum = nextItem ? Number(nextItem.dataset.num) : NaN;

        if (!Number.isSafeInteger(current) || current <= 0) {
            if (Number.isSafeInteger(prevNum) && prevNum >= 1) {
                current = prevNum + 1;
            } else if (Number.isSafeInteger(nextNum) && nextNum >= 2) {
                current = nextNum - 1;
            } else {
                current = 1;
            }
        }
        if (Number.isSafeInteger(prevNum) && prevNum >= 1) {
            total = Math.max(total, prevNum + 1);
        }
        if (Number.isSafeInteger(nextNum) && nextNum >= 2) {
            total = Math.max(total, nextNum);
        }
        total = Math.max(total, current);

        return { pages, total, current };
    }

    private syncPaginationState(pagination: HTMLElement | null): void {
        if (!pagination) {
            if (this.pageJump) {
                this.pageJump.hidden = true;
            }
            return;
        }

        // 暂停观察器后再修改分页 DOM，避免向 #world_info_pagination 内部写入页码槽或 textContent 时触发无限微任务循环。
        this.paginationObserver?.disconnect();
        try {
            this.upgradePaginationArrows(pagination);
            const { pages, total, current } = this.getPaginationPages(pagination);
            // 页码超过 7 个时省略中间页，首末页与当前页附近始终保留；被隐藏的页码仍可由页码输入框直接跳转。
            const keep = new Set<number>([1, total, current, current - 1, current + 1]);
            for (const item of pages) {
                const num = Number(item.dataset.num);
                item.classList.toggle('is-elided', total > 7 && !keep.has(num));
            }
            if (this.pageJump) {
                this.pageJump.hidden = total <= 1;
                const list = pagination.querySelector<HTMLElement>('.paginationjs-pages ul');
                const nextItem = list?.querySelector<HTMLElement>('li.paginationjs-next');
                if (list && nextItem && total > 1) {
                    let slot = list.querySelector<HTMLElement>(':scope > li.th-modern-wi-page-jump-slot');
                    if (!slot) {
                        slot = makeElement(this.document, 'li', 'th-modern-wi-page-jump-slot');
                    }
                    if (this.pageJump.parentElement !== slot) {
                        slot.append(this.pageJump);
                    }
                    if (slot.parentElement !== list || slot.nextElementSibling !== nextItem) {
                        list.insertBefore(slot, nextItem);
                    }
                } else if (this.listFooter && this.pageJump.parentElement !== this.listFooter) {
                    this.listFooter.append(this.pageJump);
                }
            }
            if (this.pageJumpInput) {
                const nextMax = String(Math.max(total, 1));
                if (this.pageJumpInput.max !== nextMax) {
                    this.pageJumpInput.max = nextMax;
                }
                const nextVal = String(current);
                if (this.document.activeElement !== this.pageJumpInput && this.pageJumpInput.value !== nextVal) {
                    this.pageJumpInput.value = nextVal;
                }
            }
            if (this.pageJumpTotal) {
                const nextTotal = total > 0 ? `/ ${total}` : '';
                if (this.pageJumpTotal.textContent !== nextTotal) {
                    this.pageJumpTotal.textContent = nextTotal;
                }
            }
        } finally {
            if (this.mounted && this.paginationObserver && this.observedPagination === pagination) {
                this.paginationObserver.observe(pagination, { childList: true, subtree: true });
            }
        }
    }

    private jumpToPage(page: number): void {
        const pagination = this.observedPagination ?? this.document.querySelector<HTMLElement>('#world_info_pagination');
        if (!pagination) {
            return;
        }
        const { total, current } = this.getPaginationPages(pagination);
        if (total > 0 && page > total) {
            this.window.toastr?.info?.(`这本世界书只有 ${total} 页`);
            return;
        }
        const direct = pagination.querySelector<HTMLElement>(`.paginationjs-pages li[data-num="${page}"] a`)
            ?? pagination.querySelector<HTMLElement>(`.paginationjs-pages li[data-num="${page}"]`);
        if (direct) {
            // 被省略的页码仍然在 DOM 里，click() 对隐藏元素同样有效。
            direct.click();
            return;
        }
        // 宿主把中间页整个省略掉时，只能逐页前进/后退。
        const direction = page > current ? 1 : -1;
        const selector = direction > 0 ? '.paginationjs-next a' : '.paginationjs-prev a';
        let remaining = Math.abs(page - current);
        const step = () => {
            if (!this.mounted || remaining <= 0) {
                return;
            }
            const link = pagination.querySelector<HTMLElement>(selector);
            const { current: now } = this.getPaginationPages(pagination);
            if (!link || now === page || (direction > 0 ? now < current : now > current)) {
                return;
            }
            remaining -= 1;
            link.click();
            this.window.requestAnimationFrame(step);
        };
        step();
    }

    public ensureLayout(targetPopup?: HTMLElement): boolean {
        if (!this.mounted) {
            return false;
        }

        const popup = targetPopup ?? this.findWorldPopup();
        if (!popup || !popup.isConnected) {
            return false;
        }

        let changed = false;

        // 1. 清理多余空外壳（如多实例互抢或更新器脚本残留）
        const list = this.findEntriesList();
        const shells = Array.from(popup.querySelectorAll<HTMLElement>(':scope > .th-modern-wi-native-shell'));
        for (const extra of shells) {
            if (this.shell && extra !== this.shell) {
                if (!list || !extra.contains(list)) {
                    extra.remove();
                    changed = true;
                }
            }
        }

        // 2. 确保主外壳 shell 挂载在 popup 直接子节点
        if (!this.shell || !this.shell.isConnected || this.shell.parentElement !== popup) {
            const existingShell = popup.querySelector<HTMLElement>(':scope > .th-modern-wi-native-shell');
            if (existingShell) {
                this.shell = existingShell;
            } else {
                this.shell = makeElement(this.document, 'div', 'th-modern-wi-native-shell');
                popup.append(this.shell);
                changed = true;
            }
        }

        // 3. 确保 shell 内部骨架容器存在：worldbar / toolbar / main (listPane + editorPane)
        let worldbar = this.shell.querySelector<HTMLElement>(':scope > .th-modern-wi-worldbar');
        if (!worldbar) {
            worldbar = makeElement(this.document, 'div', 'th-modern-wi-worldbar');
            this.shell.prepend(worldbar);
            changed = true;
        }

        let toolbar = this.shell.querySelector<HTMLElement>(':scope > .th-modern-wi-toolbar');
        if (!toolbar) {
            toolbar = makeElement(this.document, 'div', 'th-modern-wi-toolbar');
            worldbar.after(toolbar);
            changed = true;
        }

        let main = this.shell.querySelector<HTMLElement>(':scope > .th-modern-wi-native-main');
        if (!main) {
            main = makeElement(this.document, 'div', 'th-modern-wi-native-main');
            this.shell.append(main);
            changed = true;
        }

        let editorPane = main.querySelector<HTMLElement>(':scope > .th-modern-wi-native-editor');
        if (!editorPane) {
            editorPane = makeElement(this.document, 'div', 'th-modern-wi-native-editor');
            main.append(editorPane);
            changed = true;
        }

        let listPane = main.querySelector<HTMLElement>(':scope > .th-modern-wi-native-list');
        if (!listPane) {
            listPane = makeElement(this.document, 'div', 'th-modern-wi-native-list');
            main.insertBefore(listPane, editorPane);
            changed = true;
        }

        let resizer = main.querySelector<HTMLElement>(':scope > .th-modern-wi-native-resizer');
        if (!resizer) {
            resizer = makeElement(this.document, 'div', 'th-modern-wi-native-resizer');
            resizer.setAttribute('role', 'separator');
            resizer.setAttribute('aria-orientation', 'vertical');
            resizer.setAttribute('aria-label', '拖动调整世界书条目列表与编辑区宽度（双击重置）');
            resizer.title = '拖动调整宽度（双击重置）';
            resizer.tabIndex = 0;
            main.insertBefore(resizer, editorPane);
            changed = true;
        }
        this.bindResizerEvents(resizer);

        const mainChanged = this.main !== main;
        this.worldbar = worldbar;
        this.toolbar = toolbar;
        this.main = main;
        this.resizer = resizer;
        this.listPane = listPane;
        this.editorPane = editorPane;

        if (mainChanged) {
            this.resizeObserver?.disconnect();
            const ResizeObserverCtor = (this.window as Window & { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
            this.resizeObserver = ResizeObserverCtor ? new ResizeObserverCtor(() => this.applyListWidth()) : undefined;
            this.resizeObserver?.observe(main);
        }

        // 4. 确保 shell 子容器顺序：worldbar → toolbar → main
        const expectedOrder = [worldbar, toolbar, main];
        const currentOrder = Array.from(this.shell.children).filter(child => expectedOrder.includes(child as HTMLElement));
        if (expectedOrder.some((node, i) => currentOrder[i] !== node)) {
            for (const node of expectedOrder) {
                this.shell.append(node);
            }
            changed = true;
        }

        // 5. 确保 main 内部顺序：listPane → resizer → editorPane
        if (listPane.nextElementSibling !== resizer || resizer.nextElementSibling !== editorPane) {
            main.insertBefore(listPane, editorPane);
            main.insertBefore(resizer, editorPane);
            changed = true;
        }
        this.applyListWidth();

        // 6. 条目列表必须位于 listPane 内且位于分页栏之前，杜绝散落或将分页栏顶到顶部
        if (list && list.parentElement !== listPane) {
            const beforeFooter = this.listFooter?.parentElement === listPane ? this.listFooter : null;
            moveNode(list, listPane, this.moved, beforeFooter);
            changed = true;
        }

        // 7. 世界书创建与选择控制行必须位于 worldbar 内
        const worldControls = popup.querySelector<HTMLElement>('#world_create_button')?.closest<HTMLElement>('.flex-container');
        if (worldControls && worldControls.parentElement !== worldbar) {
            moveNode(worldControls, worldbar, this.moved);
            changed = true;
        }

        // 8. 搜索与原生工具行必须位于 toolbar 内
        const nativeTools = popup.querySelector<HTMLElement>('#world_info_search')?.closest<HTMLElement>('.flex-container');
        if (nativeTools && nativeTools.parentElement !== toolbar) {
            moveNode(nativeTools, toolbar, this.moved);
            changed = true;
        }

        // 9. 确保工具栏操作按钮存在并挂载
        this.ensureToolbarButtons(toolbar, popup);

        // 10. 分页条移到列表底部，避免顶部工具条被挤成两行
        this.ensureListFooter(listPane, popup);

        // 10. 提升图钉与帮助文档链接至顶栏操作区
        const titlebarActions = this.findWorldInfo()?.querySelector<HTMLElement>(':scope > .th-modern-drawer-titlebar .th-modern-drawer-actions');
        if (titlebarActions) {
            const firstButton = titlebarActions.firstElementChild;
            for (const selector of ['#WI_panel_pin_div', '#WorldInfoheader + .flex-container .notes-link']) {
                const node = this.findWorldInfo()?.querySelector<HTMLElement>(selector);
                if (node && node.parentElement !== titlebarActions) {
                    moveNode(node, titlebarActions, this.moved, firstButton);
                }
            }
        }

        // 11. 桌面宽屏模式下若编辑区为空，智能重新选中条目
        if (!this.isNarrowMode() && !this.multiSelect) {
            if (!editorPane.childElementCount) {
                if (this.selectedEntry && this.selectedEntry.isConnected) {
                    this.ensureEntryEditor(this.selectedEntry);
                } else {
                    this.selectFirstEntry();
                }
            }
        }

        this.syncWorldAvailability();
        this.syncResponsiveMode();
        this.observeNativeEditor();
        this.observePopup();
        return changed;
    }

    private clampListWidth(width: number, containerWidth?: number): number {
        const total = containerWidth ?? this.main?.getBoundingClientRect().width ?? 0;
        const max = total > WI_LIST_MIN_WIDTH + WI_EDITOR_MIN_WIDTH + WI_RESIZER_WIDTH
            ? total - WI_EDITOR_MIN_WIDTH - WI_RESIZER_WIDTH
            : Math.max(WI_LIST_MIN_WIDTH, width);
        return Math.round(Math.min(max, Math.max(WI_LIST_MIN_WIDTH, width)));
    }

    private applyListWidth(containerWidth?: number): void {
        if (!this.main) return;
        if (this.listWidthPx === null) {
            this.main.style.removeProperty('--th-modern-wi-custom-list-width');
            return;
        }
        const clamped = this.clampListWidth(this.listWidthPx, containerWidth);
        this.main.style.setProperty('--th-modern-wi-custom-list-width', `${clamped}px`);
    }

    private bindResizerEvents(resizer: HTMLElement): void {
        if (resizer.dataset.thModernBound === '1') return;
        resizer.dataset.thModernBound = '1';
        resizer.addEventListener('pointerdown', this.handleResizerPointerDown);
        resizer.addEventListener('dblclick', this.handleResizerDoubleClick);
        resizer.addEventListener('keydown', this.handleResizerKeyDown);
    }

    private readonly handleResizerPointerDown = (event: PointerEvent): void => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        if (!this.main || !this.listPane || !this.resizer) return;
        event.preventDefault();
        this.stopResize?.();
        const startX = event.clientX;
        const startWidth = this.listPane.getBoundingClientRect().width;
        const mainWidth = this.main.getBoundingClientRect().width;
        this.main.classList.add('is-resizing');
        this.stopResize = trackHostPointerDrag({
            target: this.resizer,
            event,
            cursor: 'col-resize',
            onMove: moveEvent => {
                const nextWidth = this.clampListWidth(startWidth + (moveEvent.clientX - startX), mainWidth);
                this.listWidthPx = nextWidth;
                this.applyListWidth(mainWidth);
            },
            onStop: () => {
                this.main?.classList.remove('is-resizing');
                this.stopResize = undefined;
                if (this.listWidthPx !== null) {
                    writeWiStorage(this.window, WI_LIST_WIDTH_STORAGE_KEY, String(this.listWidthPx));
                }
            },
        });
    };

    private readonly handleResizerDoubleClick = (): void => {
        this.listWidthPx = null;
        this.applyListWidth();
        writeWiStorage(this.window, WI_LIST_WIDTH_STORAGE_KEY, null);
    };

    private readonly handleResizerKeyDown = (event: KeyboardEvent): void => {
        if (!this.listPane || !this.main) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            const current = this.listWidthPx ?? this.listPane.getBoundingClientRect().width;
            const delta = event.key === 'ArrowLeft' ? -WI_RESIZER_KEY_STEP : WI_RESIZER_KEY_STEP;
            this.listWidthPx = this.clampListWidth(current + delta);
            this.applyListWidth();
            writeWiStorage(this.window, WI_LIST_WIDTH_STORAGE_KEY, String(this.listWidthPx));
        } else if (event.key === 'Home') {
            event.preventDefault();
            this.handleResizerDoubleClick();
        }
    };

    private observePopup(): void {
        const popup = this.findWorldPopup();
        if (!popup || this.observedPopup === popup) {
            return;
        }

        this.popupObserver?.disconnect();
        this.observedPopup = popup;
        this.popupObserver = new this.window.MutationObserver(mutations => {
            const needsReconcile = mutations.some(m => {
                if (m.type !== 'childList') return false;
                for (let i = 0; i < m.addedNodes.length; i++) {
                    const node = m.addedNodes[i];
                    if (node instanceof HTMLElement) {
                        if (
                            node.id === 'world_popup_entries_list' ||
                            node.id === 'world_info_pagination' ||
                            node.id === 'world_create_button' ||
                            node.id === 'world_info_search' ||
                            node.classList.contains('th-modern-wi-native-shell') ||
                            node.classList.contains('flex-container')
                        ) {
                            return true;
                        }
                    }
                }
                return false;
            });

            if (needsReconcile) {
                this.scheduleLayoutReconciliation();
            }
        });
        this.popupObserver.observe(popup, { childList: true });
    }

    private scheduleLayoutReconciliation(): void {
        if (this.pendingReconcileFrame) {
            return;
        }
        this.pendingReconcileFrame = this.window.requestAnimationFrame(() => {
            this.pendingReconcileFrame = 0;
            if (this.mounted) {
                this.ensureLayout();
            }
        });
    }

    private bindEvents(): void {
        this.documentClickHandler = event => {
            const target = targetToElement(event.target);
            if (this.moreMenu?.open && target && !this.moreMenu.contains(target)) {
                this.moreMenu.open = false;
            }
            if (getSelectableListEntry(event.target)) {
                this.onEntryClick(event);
            }
        };
        this.documentKeyDownHandler = event => this.onEntryKeyDown(event);
        this.documentChangeHandler = event => {
            const target = targetToElement(event.target);
            if (event.type === 'change' && target?.matches('#world_editor_select')) {
                this.syncSelectedWorld();
            }
            const entry = closestEntry(event.target);
            if (entry && entry.parentElement === this.observedList) this.scheduleSummaryUpdate(entry);
        };
        this.document.addEventListener('click', this.documentClickHandler, true);
        this.document.addEventListener('keydown', this.documentKeyDownHandler, true);
        this.document.addEventListener('input', this.documentChangeHandler, true);
        this.document.addEventListener('change', this.documentChangeHandler, true);

        if (typeof this.window.$ === 'function') {
            this.worldSelectChangeHandler = () => this.syncSelectedWorld();
            this.worldSelect = this.window.$(this.document);
            this.worldSelect.on('change.thModernWorldInfo_modern_ui', '#world_editor_select', this.worldSelectChangeHandler);
        }

        this.observer = new this.window.MutationObserver(mutations => {
            if (this.isEnhancing) {
                return;
            }
            // 仅增量收集新增/被宿主原地重绘/从 .dormant 唤醒的条目，避免大世界书加载时每帧全量 O(N) 扫描。
            let structureChanged = false;
            let selectChanged = false;
            let queuedDirty = false;
            for (const mutation of mutations) {
                const target = mutation.target;
                if (mutation.type === 'attributes') {
                    if (
                        target.nodeType === 1
                        && (target as HTMLElement).classList.contains('world_entry')
                        && !(target as HTMLElement).classList.contains('dormant')
                        && (target as HTMLElement).parentElement === this.observedList
                    ) {
                        this.dirtyEntries.add(target as HTMLElement);
                        queuedDirty = true;
                    }
                    continue;
                }
                if (mutation.addedNodes.length === 0 && mutation.removedNodes.length === 0) continue;
                if (this.observedEditorSelect?.contains(target)) {
                    selectChanged = true;
                    structureChanged = true;
                    continue;
                }
                if (target === this.listPane) {
                    structureChanged = true;
                    this.needsFullEntryScan = true;
                    continue;
                }
                if (target === this.observedList) {
                    structureChanged = true;
                    for (const node of mutation.addedNodes) {
                        if (node.nodeType === 1 && (node as HTMLElement).classList.contains('world_entry')) {
                            this.dirtyEntries.add(node as HTMLElement);
                            queuedDirty = true;
                        }
                    }
                    continue;
                }
                if (target.nodeType === 1 && (target as Element).closest('.th-modern-wi-row-summary')) {
                    continue;
                }
                const onlyOwnSummaryMutation =
                    (mutation.addedNodes.length === 0 || Array.from(mutation.addedNodes).every(
                        n => n.nodeType === 1 && (n as HTMLElement).classList.contains('th-modern-wi-row-summary'),
                    ))
                    && (mutation.removedNodes.length === 0 || Array.from(mutation.removedNodes).every(
                        n => n.nodeType === 1 && (n as HTMLElement).classList.contains('th-modern-wi-row-summary'),
                    ));
                if (onlyOwnSummaryMutation) {
                    continue;
                }
                const entry = target.nodeType === 1 ? (target as Element).closest<HTMLElement>('.world_entry') : null;
                if (entry && entry.parentElement === this.observedList) {
                    if (!hasEntrySummary(entry)) {
                        entry.querySelector(`:scope > form.world_entry_form > .inline-drawer > .inline-drawer-header.${SUMMARY_HEADER_CLASS}`)
                            ?.classList.remove(SUMMARY_HEADER_CLASS);
                    }
                    this.dirtyEntries.add(entry);
                    queuedDirty = true;
                }
            }
            if (structureChanged && !this.findWorldInfo()?.classList.contains('openDrawer')) this.checkEntriesOnOpen = true;
            if (selectChanged) {
                this.restoreNativeWorldEditor();
            }
            if (structureChanged || queuedDirty) this.scheduleEnhance();
        });
        this.observeNativeEditor();
        this.observePopup();
    }

    private observeNativeEditor(): void {
        if (!this.observer) {
            return;
        }

        const list = this.findEntriesList() ?? undefined;
        const editorSelect = this.document.querySelector<HTMLSelectElement>('#world_editor_select') ?? undefined;
        if (this.observedList === list && this.observedEditorSelect === editorSelect) {
            return;
        }

        const selectReplaced = this.observedEditorSelect && this.observedEditorSelect !== editorSelect;
        this.observer.disconnect();
        if (this.listPane) {
            this.observer.observe(this.listPane, { childList: true });
        }
        if (list) {
            this.observer.observe(list, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['class'],
            });
        }
        if (editorSelect) this.observer.observe(editorSelect, { childList: true, subtree: true });
        this.observedList = list;
        this.observedEditorSelect = editorSelect;
        if (list) this.needsFullEntryScan = true;
        if (selectReplaced) this.restoreNativeWorldEditor();
    }

    private restoreNativeWorldEditor(): void {
        const select = this.observedEditorSelect;
        if (!select?.isConnected) return;

        const worldName = this.selectedWorldName;
        let reload = false;
        if (select.value === '' && worldName) {
            // Rebuilding the options can reset the select without emitting change.
            const option = Array.from(select.options).find(option =>
                option.value !== '' && option.textContent === worldName,
            );
            if (option) {
                option.selected = true;
                reload = true;
            }
        }

        const list = this.observedList;
        const isHidden = list?.style.display === 'none';
        if (!isHidden) this.reloadedHiddenList = undefined;
        if (list && this.findWorldInfo()?.classList.contains('openDrawer')) {
            const search = this.document.querySelector<HTMLInputElement>('#world_info_search')?.value;
            const wasCleared = this.checkEntriesOnOpen && !search && !list.querySelector(':scope > .world_entry');
            this.checkEntriesOnOpen = false;
            if (select.value !== '' && !this.deleteBusy && (wasCleared || (isHidden && this.reloadedHiddenList !== list))) {
                reload = true;
            }
        }
        if (reload) {
            if (isHidden) this.reloadedHiddenList = list;
            if (this.window.$) this.window.$(select).trigger('change');
            else select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        this.syncSelectedWorld();
    }

    private scheduleEnhance(): void {
        if (!this.mounted || this.pendingEnhance) {
            return;
        }

        this.pendingEnhance = this.window.requestAnimationFrame(() => {
            this.pendingEnhance = 0;
            if (!this.mounted) {
                return;
            }
            this.ensureLayout();
            this.syncSelectedWorld();
            this.enhanceEntries();
            this.restoreSelectionAfterRender();
        });
    }

    private clearTitleRecheck(): void {
        if (this.titleRecheckTimer) {
            this.window.clearTimeout(this.titleRecheckTimer);
            this.titleRecheckTimer = 0;
        }
        this.titleRecheckAttempt = 0;
    }

    private scheduleTitleRecheck(): void {
        if (!this.mounted || this.titleRecheckTimer || this.unresolvedTitleEntries.size === 0) {
            return;
        }
        const delay = TITLE_RECHECK_DELAYS_MS[Math.min(this.titleRecheckAttempt, TITLE_RECHECK_DELAYS_MS.length - 1)];
        this.titleRecheckTimer = this.window.setTimeout(() => {
            this.titleRecheckTimer = 0;
            if (!this.mounted) return;
            const list = this.findEntriesList();
            const remaining: HTMLElement[] = [];
            this.isEnhancing = true;
            try {
                for (const entry of this.unresolvedTitleEntries) {
                    if (!entry.isConnected || (list && entry.parentElement !== list)) {
                        continue;
                    }
                    if (entry.classList.contains('dormant')) {
                        continue;
                    }
                    const resolved = ensureEntrySummary(this.document, entry);
                    if (!resolved) {
                        remaining.push(entry);
                    }
                }
            } finally {
                this.isEnhancing = false;
            }
            this.unresolvedTitleEntries.clear();
            for (const entry of remaining) {
                this.unresolvedTitleEntries.add(entry);
            }
            this.titleRecheckAttempt += 1;
            if (this.unresolvedTitleEntries.size > 0 && this.titleRecheckAttempt < TITLE_RECHECK_DELAYS_MS.length) {
                this.scheduleTitleRecheck();
            }
        }, delay);
    }

    private enhanceEntries(): void {
        const list = this.findEntriesList();
        if (!list) {
            return;
        }

        if (this.needsFullEntryScan) {
            this.needsFullEntryScan = false;
            for (const child of list.children) {
                if (child.classList.contains('world_entry')) {
                    this.dirtyEntries.add(child as HTMLElement);
                }
            }
        }

        if (this.dirtyEntries.size === 0) {
            return;
        }

        const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
        let processed = 0;
        const syncMulti = this.multiSelect || this.selectedUids.size > 0;
        this.isEnhancing = true;
        try {
            for (const entry of this.dirtyEntries) {
                this.dirtyEntries.delete(entry);
                if (!entry.isConnected || entry.parentElement !== list) {
                    continue;
                }
                if (entry.classList.contains('dormant')) {
                    continue;
                }
                const resolved = ensureEntrySummary(this.document, entry);
                if (!resolved) {
                    this.unresolvedTitleEntries.add(entry);
                } else {
                    this.unresolvedTitleEntries.delete(entry);
                }
                if (syncMulti) {
                    const uid = getEntryUid(entry);
                    entry.classList.toggle(SELECTED_ROW_CLASS, uid !== undefined && this.selectedUids.has(uid));
                }
                processed += 1;
                if (
                    processed >= ENHANCE_BATCH_MIN
                    && this.dirtyEntries.size > 0
                    && ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - start) >= ENHANCE_BUDGET_MS
                ) {
                    break;
                }
            }
        } finally {
            this.isEnhancing = false;
        }

        if (this.unresolvedTitleEntries.size > 0) {
            this.titleRecheckAttempt = 0;
            this.scheduleTitleRecheck();
        }
        if (this.dirtyEntries.size > 0) {
            this.scheduleEnhance();
        }
    }

    private restoreSelectionAfterRender(): void {
        if (!this.selectedEntry?.isConnected) {
            this.clearSelection();
            this.mobileDetailOpen = false;
            this.syncResponsiveMode();
            if (!this.isNarrowMode()) {
                this.selectFirstEntry();
            }
        }
    }

    private restoreUnavailableWorldControls(): void {
        for (const control of this.unavailableWorldControls) control.inert = false;
        this.unavailableWorldControls.clear();
    }

    private get deleteBusy(): boolean {
        const worldName = getSelectedWorldName(this.document);
        return this.deletingWorldName === worldName || pendingWorldWrites.has(worldName);
    }

    private syncWorldAvailability(): void {
        if (!this.shell || !this.main) return;
        const worldName = getSelectedWorldName(this.document);
        const empty = worldName === '';
        const busy = this.deleteBusy;
        const pending = pendingWorldWrites.get(worldName);
        if (pending && this.deletingWorldName !== worldName && this.observedWorldWrite !== pending) {
            this.observedWorldWrite = pending;
            const refresh = () => {
                if (!this.mounted || this.observedWorldWrite !== pending) return;
                this.observedWorldWrite = undefined;
                this.syncWorldAvailability();
            };
            void pending.then(refresh, refresh);
        }
        if (busy) this.main.setAttribute('aria-busy', 'true');
        else this.main.removeAttribute('aria-busy');
        if (this.multiButton) this.multiButton.disabled = busy;
        if (this.deleteSelectedButton) this.deleteSelectedButton.disabled = busy;
        this.shell.classList.toggle('th-modern-wi-no-world', empty);
        let message = this.main.querySelector<HTMLElement>(':scope > .th-modern-wi-empty-world');
        if (!message) {
            message = makeElement(this.document, 'p', 'th-modern-wi-empty-world');
            message.textContent = '选择世界书以查看条目';
            this.main.prepend(message);
        }
        message.hidden = !empty;
        this.restoreUnavailableWorldControls();
        if (empty || busy) {
            const controls = [this.toolbar, busy ? this.main : undefined, ...this.shell.querySelectorAll<HTMLElement>(
                '#world_popup_export, #world_popup_name_button, #world_duplicate, #world_popup_delete',
            )];
            for (const control of controls) {
                if (control && !control.inert) {
                    control.inert = true;
                    this.unavailableWorldControls.add(control);
                }
            }
        }
    }

    private syncSelectedWorld(): void {
        // TauriTavern 会暂时移出关闭面板的内容，等待选择器重新挂载。
        if (!this.document.getElementById('world_editor_select')) return;
        this.syncWorldAvailability();
        const worldName = getSelectedWorldName(this.document);
        if (worldName === this.selectedWorldName) {
            return;
        }

        this.selectedWorldName = worldName;
        this.worldRevision += 1;
        this.clearSelection();
        this.cancelPendingSummaryUpdates();
        this.clearTitleRecheck();
        this.dirtyEntries.clear();
        this.unresolvedTitleEntries.clear();
        this.needsFullEntryScan = true;
        this.selectedUids.clear();
        pendingActiveTabsByUid.clear();
        for (const entry of this.document.querySelectorAll<HTMLElement>('.world_entry')) {
            entry.classList.remove(SELECTED_ROW_CLASS);
        }
        this.updateDeleteSelectedButton();
    }

    private onEntryKeyDown(event: KeyboardEvent): void {
        if (this.deleteBusy || event.repeat || (event.key !== 'Enter' && event.key !== ' ')) {
            return;
        }

        const summary = targetToElement(event.target)?.closest<HTMLElement>('.th-modern-wi-row-summary');
        const entry = summary ? getSelectableListEntry(summary) : null;
        if (!entry) {
            return;
        }

        event.preventDefault();
        event.stopImmediatePropagation();
        event.stopPropagation();

        if (this.multiSelect) {
            this.toggleEntrySelected(entry);
            return;
        }

        this.selectEntry(entry);
    }

    private onEntryClick(event: MouseEvent): void {
        if (this.deleteBusy) {
            return;
        }
        const entry = getSelectableListEntry(event.target);
        if (!entry) {
            return;
        }

        const target = targetToElement(event.target);
        if (
            this.nativeEditorToggleEntry === entry
            && target?.closest('.inline-drawer-toggle')
        ) {
            return;
        }

        if (this.multiSelect) {
            event.preventDefault();
            event.stopImmediatePropagation();
            event.stopPropagation();
            this.toggleEntrySelected(entry);
            return;
        }

        event.preventDefault();
        event.stopImmediatePropagation();
        event.stopPropagation();
        this.selectEntry(entry);
    }

    private selectFirstEntry(): void {
        if (this.selectedEntry?.isConnected || this.multiSelect || this.deleteBusy) {
            return;
        }

        const worldName = getSelectedWorldName(this.document);
        if (!worldName) return;
        const rows = this.findEntriesList()?.querySelectorAll<HTMLElement>(':scope > .world_entry');
        const first = rows && Array.from(rows).find(entry => {
            const entryWorld = getEntryWorldName(entry);
            return entryWorld === undefined || entryWorld === worldName;
        });
        if (first) {
            this.selectEntry(first);
        }
    }

    private clearSelection(): void {
        this.cancelPendingEditorRetry();
        this.cancelPendingSummaryUpdates(this.selectedEntry);
        this.selectedEntry?.classList.remove(NATIVE_EDITOR_LOADING_CLASS);
        this.detachEntryEditor();
        this.selectedEntry?.classList.remove(SELECTED_ENTRY_CLASS);
        this.selectedEntry = undefined;
        this.mobileDetailOpen = false;
        this.shell?.classList.toggle(DETAIL_OPEN_CLASS, false);
        this.findWorldInfo()?.classList.toggle(ROOT_DETAIL_OPEN_CLASS, false);
    }

    private selectEntry(entry: HTMLElement): void {
        const worldName = getSelectedWorldName(this.document);
        const entryWorld = getEntryWorldName(entry);
        if (!worldName || (entryWorld !== undefined && entryWorld !== worldName)) {
            return;
        }

        if (this.selectedEntry === entry) {
            if (!this.editorPane?.childElementCount) {
                this.ensureEntryEditor(entry);
            }
            this.openMobileDetail();
            return;
        }

        this.clearSelection();
        this.selectedEntry = entry;
        entry.classList.add(SELECTED_ENTRY_CLASS);
        this.ensureEntryEditor(entry);
        this.openMobileDetail();
    }

    private ensureEntryEditor(entry: HTMLElement): void {
        if (entry.classList.contains(NATIVE_EDITOR_LOADING_CLASS)) {
            return;
        }

        this.cancelPendingEditorRetry();
        ensureEntrySummary(this.document, entry);
        if (setupEntryTabs(this.document, entry)) {
            this.attachEntryEditor(entry);
            return;
        }

        const toggle = entry.querySelector<HTMLElement>(':scope > form.world_entry_form > .inline-drawer > .inline-drawer-header .inline-drawer-toggle');
        const content = entry.querySelector<HTMLElement>(':scope > form.world_entry_form > .inline-drawer > .inline-drawer-content.inline-drawer-outlet');
        if (toggle && !content?.querySelector('.world_entry_edit')) {
            this.nativeEditorToggleEntry = entry;
            try {
                toggle.click();
            } finally {
                this.nativeEditorToggleEntry = undefined;
            }
            entry.classList.add(NATIVE_EDITOR_LOADING_CLASS);
        }

        let attempts = 0;
        const revision = this.editorRetryRevision;
        const retry = () => {
            if (!this.mounted || this.selectedEntry !== entry || revision !== this.editorRetryRevision) {
                return;
            }
            attempts += 1;
            if (setupEntryTabs(this.document, entry)) {
                entry.classList.remove(NATIVE_EDITOR_LOADING_CLASS);
                this.attachEntryEditor(entry);
                return;
            }
            if (attempts > 20) {
                entry.classList.remove(NATIVE_EDITOR_LOADING_CLASS);
                return;
            }
            this.pendingEditorRetry = this.window.setTimeout(() => {
                this.pendingEditorRetry = 0;
                retry();
            }, 50);
        };
        retry();
    }

    private cancelPendingEditorRetry(): void {
        this.editorRetryRevision += 1;
        if (this.pendingEditorRetry) {
            this.window.clearTimeout(this.pendingEditorRetry);
            this.pendingEditorRetry = 0;
        }
    }

    private cancelPendingSummaryUpdates(entry?: HTMLElement): void {
        if (entry) {
            const frame = this.pendingSummaryUpdates.get(entry);
            if (frame !== undefined) {
                this.window.cancelAnimationFrame(frame);
                this.pendingSummaryUpdates.delete(entry);
            }
            return;
        }

        for (const frame of this.pendingSummaryUpdates.values()) {
            this.window.cancelAnimationFrame(frame);
        }
        this.pendingSummaryUpdates.clear();
    }

    private detachEntryEditor(): void {
        const entry = this.selectedEntry;
        for (const item of this.editorMoved) {
            if (item.node.nodeType === 1) {
                (item.node as HTMLElement).classList.remove('th-modern-wi-active-editor-content');
            }
        }
        restoreMovedNodes(this.editorMoved);
        if (entry) {
            updateEntrySummary(entry);
        }
        this.editorPane?.replaceChildren();
    }

    private attachEntryEditor(entry: HTMLElement): void {
        if (!this.editorPane || this.selectedEntry !== entry) {
            return;
        }

        const content = entry.querySelector<HTMLElement>(':scope > form.world_entry_form > .inline-drawer > .inline-drawer-content.inline-drawer-outlet');
        if (!content || content.closest('.th-modern-wi-native-editor')) {
            return;
        }

        this.detachEntryEditor();

        const backButton = createIconButton(this.document, 'menu_button th-modern-wi-mobile-back', '返回世界书条目列表', 'fa-solid fa-arrow-left');
        backButton.append(makeElement(this.document, 'span', '', '返回条目列表'));
        backButton.addEventListener('click', event => {
            event.preventDefault();
            this.closeMobileDetail();
        });

        const host = makeElement(this.document, 'div', `${entry.className} th-modern-wi-editor-entry-host`);
        for (const attribute of Array.from(entry.attributes)) {
            if (attribute.name !== 'class') {
                host.setAttribute(attribute.name, attribute.value);
            }
        }

        const form = makeElement(this.document, 'form', 'world_entry_form');
        const drawer = makeElement(this.document, 'div', 'inline-drawer');
        const updateSummaryFromHost = () => updateEntrySummary(entry, host);
        host.addEventListener('input', updateSummaryFromHost);
        host.addEventListener('change', updateSummaryFromHost);
        form.append(drawer);
        host.append(form);
        this.editorPane.replaceChildren(backButton, host);

        content.classList.add('th-modern-wi-active-editor-content');
        moveNode(content, drawer, this.editorMoved);
        updateEntrySummary(entry, host);
    }

    private toggleMultiSelect(): void {
        if (this.deleteBusy) {
            return;
        }
        this.multiSelect = !this.multiSelect;
        this.findWorldInfo()?.classList.toggle(MULTI_SELECT_CLASS, this.multiSelect);
        this.multiButton?.classList.toggle('active', this.multiSelect);
        if (!this.multiSelect) {
            this.clearSelectedEntries();
        }
        this.updateDeleteSelectedButton();
    }

    /** 当前页（DOM 里可见）的条目，选择规则与点击勾选保持一致。 */
    private getPageEntries(): HTMLElement[] {
        const list = this.findEntriesList();
        const worldName = this.selectedWorldName;
        if (!list || !worldName) {
            return [];
        }
        return Array.from(list.querySelectorAll<HTMLElement>(':scope > .world_entry'))
            .filter(entry => getEntryWorldName(entry) === worldName);
    }

    private selectCurrentPage(): void {
        if (this.deleteBusy) {
            return;
        }
        this.syncSelectedWorld();
        if (!this.selectedWorldName) {
            return;
        }
        for (const entry of this.getPageEntries()) {
            const uid = getEntryUid(entry);
            if (uid === undefined) {
                continue;
            }
            this.selectedUids.add(uid);
            entry.classList.add(SELECTED_ROW_CLASS);
        }
        this.updateDeleteSelectedButton();
    }

    private clearSelectedEntries(): void {
        this.selectedUids.clear();
        for (const entry of this.document.querySelectorAll<HTMLElement>('.world_entry')) {
            entry.classList.remove(SELECTED_ROW_CLASS);
        }
        this.updateDeleteSelectedButton();
    }

    private toggleEntrySelected(entry: HTMLElement): void {
        this.syncSelectedWorld();
        const uid = getEntryUid(entry);
        if (uid === undefined || !this.selectedWorldName || getEntryWorldName(entry) !== this.selectedWorldName) {
            return;
        }

        if (this.selectedUids.has(uid)) {
            this.selectedUids.delete(uid);
            entry.classList.remove(SELECTED_ROW_CLASS);
        } else {
            this.selectedUids.add(uid);
            entry.classList.add(SELECTED_ROW_CLASS);
        }
        this.updateDeleteSelectedButton();
    }

    private updateDeleteSelectedButton(): void {
        if (!this.selectionBar) {
            return;
        }

        const count = this.selectedUids.size;
        const pageCount = this.multiSelect ? this.getPageEntries().length : 0;
        this.selectionBar.hidden = !this.multiSelect;
        if (this.selectPageButton) {
            this.selectPageButton.disabled = pageCount === 0 || this.deleteBusy;
            setButtonLabel(this.selectPageButton, `全选当前页 ${pageCount} 条`, `全选当前页的 ${pageCount} 条条目（不会影响其他分页）`);
        }
        if (this.clearSelectionButton) {
            this.clearSelectionButton.disabled = count === 0 || this.deleteBusy;
            setButtonLabel(this.clearSelectionButton, '清空选择', count ? `清空已选的 ${count} 条（含其他分页）` : '清空选择');
        }
        if (this.deleteSelectedButton) {
            this.deleteSelectedButton.hidden = count === 0;
            this.deleteSelectedButton.disabled = this.deleteBusy;
            setButtonLabel(
                this.deleteSelectedButton,
                `删除已选 ${count} 条（全书）`,
                `删除全书已选的 ${count} 条条目（跨页累计，不是仅当前页）`,
            );
        }
    }

    /**
     * 跨页选中的条目不在当前页 DOM 里，直接从世界书数据取 comment，
     * 避免确认文案退化成「UID n」；当前页能查到的条目不发额外请求。
     */
    private async resolveSelectedEntryNames(uids: number[], worldName: string, list: HTMLElement | null): Promise<string[]> {
        const names: string[] = [];
        const missing: number[] = [];
        for (const uid of uids) {
            const entry = list?.querySelector<HTMLElement>(`.world_entry[uid="${uid}"]`);
            if (entry && getEntryWorldName(entry) === worldName) {
                names.push(getEntryTitle(entry).text);
            } else {
                names.push('');
                missing.push(uid);
            }
        }

        if (missing.length) {
            try {
                const world = await this.window.SillyTavern.getContext().loadWorldInfo(worldName);
                const entries = isRecord(world) && isRecord(world.entries) ? world.entries : null;
                const titles = new Map<number, string>();
                if (entries) {
                    for (const [key, value] of Object.entries(entries)) {
                        if (!isRecord(value)) {
                            continue;
                        }
                        const uid = parseEntryUid(value.uid !== undefined ? value.uid : key);
                        const comment = typeof value.comment === 'string' ? value.comment.trim() : '';
                        if (uid !== undefined && comment) {
                            titles.set(uid, comment);
                        }
                    }
                }
                uids.forEach((uid, index) => {
                    if (!names[index]) {
                        names[index] = titles.get(uid) ?? '';
                    }
                });
            } catch (error) {
                console.warn('[现代化界面] 读取世界书条目标题失败，确认文案将回退为 UID', error);
            }
        }

        return names.map((name, index) => name || `UID ${uids[index]}`);
    }

    private async deleteSelectedEntries(): Promise<void> {
        this.syncSelectedWorld();
        const selected = Array.from(this.selectedUids);
        if (!selected.length) {
            return;
        }

        const worldName = getSelectedWorldName(this.document);
        if (!worldName) {
            toastr.error('无法确定当前正在编辑的世界书');
            return;
        }
        if (this.deletingWorldName || pendingWorldWrites.has(worldName)) {
            this.window.toastr?.info?.('上一次世界书删除仍在等待结果，请稍后再试。');
            return;
        }
        const popup = this.findWorldPopup();
        const worldRevision = this.worldRevision;
        const isCurrent = () => this.mounted && this.worldRevision === worldRevision &&
            getSelectedWorldName(this.document) === worldName && this.findWorldPopup() === popup;

        const list = this.findEntriesList();
        const pageUids = new Set(this.getPageEntries().map(getEntryUid).filter((uid): uid is number => uid !== undefined));
        const offPageCount = selected.filter(uid => !pageUids.has(uid)).length;
        const names = await this.resolveSelectedEntryNames(selected.slice(0, 5), worldName, list);
        const suffix = selected.length > names.length ? ` 等 ${selected.length} 项` : '';
        const crossPageNote = offPageCount > 0
            ? `\n其中 ${offPageCount} 条不在当前页（跨页累计选择）。`
            : '';
        const message = `确认从「${worldName}」删除 ${selected.length} 个世界书条目？\n${names.join('、')}${suffix}${crossPageNote}`;
        const confirmed = this.window.confirm(message);
        if (!confirmed) {
            return;
        }
        if (!isCurrent()) {
            return;
        }

        const selectedSnapshot = new Set(selected);
        this.deletingWorldName = worldName;
        this.syncWorldAvailability();
        let write: Promise<void> | undefined;

        try {
            const context = this.window.SillyTavern.getContext();
            const headers = context.getRequestHeaders?.();
            if (!headers) throw new Error('宿主不支持验证世界书版本，请使用原生删除功能');
            const readPersistedWorld = async (signal: AbortSignal, errorMessage: string) => {
                const response = await this.window.fetch('/api/worldinfo/get', {
                    method: 'POST', headers, body: JSON.stringify({ name: worldName }), cache: 'no-cache', signal,
                });
                if (!response.ok) throw new Error(errorMessage);
                return response.json();
            };
            const updatedWorldInfo = await readWorldInfoWithTimeout(async signal => {
                const original = await context.loadWorldInfo(worldName);
                if (signal.aborted || !isCurrent()) return;
                if (!original) throw new Error(`无法读取世界书“${worldName}”`);
                const baseline = worldInfoSnapshot(original);
                const latest = await readPersistedWorld(signal, '无法验证世界书是否被其他窗口修改');
                if (signal.aborted || !isCurrent()) return;
                const current = await context.loadWorldInfo(worldName);
                if (signal.aborted || !isCurrent()) return;
                if (worldInfoChanged(baseline, latest, current)) {
                    throw new Error('世界书已更改，请检查并刷新后重试');
                }
                return removeWorldInfoEntries(current, selectedSnapshot, this.window);
            }, '读取世界书超时，请重试');
            if (!updatedWorldInfo || !isCurrent() || !this.findWorldInfo()?.classList.contains('openDrawer')) return;
            // shortcut: the host has no atomic version check; concurrent writes after this check can still race.
            const expected = worldInfoSnapshot(updatedWorldInfo);
            write = Promise.resolve().then(async () => {
                // shortcut: the host cannot cancel writes, so keep the affected book protected until it responds.
                this.slowWriteTimer = this.window.setTimeout(() => {
                    if (isCurrent()) this.window.toastr?.info?.('宿主仍在保存这本世界书。可以切换到其他书，保存结束后再编辑这本书。');
                }, WORLD_INFO_RESPONSE_TIMEOUT);
                await context.saveWorldInfo(worldName, updatedWorldInfo, true);
                this.window.clearTimeout(this.slowWriteTimer);
                const unconfirmed = '无法确认世界书已保存，请重新加载酒馆后核对条目';
                const persisted = await readWorldInfoWithTimeout(signal => readPersistedWorld(signal, unconfirmed), unconfirmed);
                if (worldInfoSnapshot(persisted) !== expected) throw new Error(unconfirmed);
            });
            pendingWorldWrites.set(worldName, write);
            await write;
        } catch (error) {
            console.error('[现代化界面] 世界书批量删除失败', error);
            if (isCurrent()) toastr.error(`删除世界书条目失败：${getErrorMessage(error)}`);
            return;
        } finally {
            this.window.clearTimeout(this.slowWriteTimer);
            if (write) pendingWorldWrites.delete(worldName);
            this.deletingWorldName = undefined;
            if (this.mounted) this.syncWorldAvailability();
        }

        if (!isCurrent()) {
            return;
        }
        this.clearSelection();
        this.clearSelectedEntries();
        try {
            await this.window.SillyTavern.getContext().reloadWorldInfoEditor(worldName);
        } catch (error) {
            console.error('[现代化界面] 世界书删除成功，但编辑器刷新失败', error);
            if (isCurrent()) toastr.error('条目已删除，但世界书编辑器刷新失败，请手动刷新');
        }
    }
}

export function mountWorldInfoEditor(store: Store): { destroy: () => void } {
    const hostDocument = getHostDocument();
    const hostWindow = getHostWindow() as HostWindow;
    let controller: NativeWorldInfoEnhancer | undefined;
    let worldSelects: ReturnType<typeof mountMobileWorldSelects> | undefined;
    let observedWorldInfo: HTMLElement | null = null;
    let scheduledSync = 0;
    let drawerRetries: number[] = [];

    const findWorldInfo = () => hostDocument.querySelector<HTMLElement>('#WorldInfo');

    const clearDrawerRetries = () => {
        for (const timer of drawerRetries) {
            hostWindow.clearTimeout(timer);
        }
        drawerRetries = [];
    };

    const unmount = (): { wasMounted: boolean; worldName: string } => {
        const result = controller?.destroy() ?? { wasMounted: false, worldName: '' };
        controller = undefined;
        return result;
    };

    const syncWorldSelects = (enabled: boolean, selectorEnabled: boolean) => {
        if (!enabled || !selectorEnabled) {
            worldSelects?.destroy();
            worldSelects = undefined;
            return;
        }
        if (!worldSelects) {
            worldSelects = mountMobileWorldSelects({
                enabled: selectorEnabled,
                onEnabledChange: nextEnabled => {
                    store.settings.modernWorldSelect = nextEnabled;
                },
            });
            return;
        }
        worldSelects.setEnabled(selectorEnabled);
    };

    const sync = () => {
        scheduledSync = 0;
        const shouldEnable = store.is_active && store.settings.modernWorldInfoEditor;
        const worldInfo = findWorldInfo();
        if (worldInfo !== observedWorldInfo) {
            unmount();
        }
        observeWorldInfo(worldInfo);
        const isOpen = worldInfo?.classList.contains('openDrawer') ?? false;
        worldInfo?.classList.toggle(WORLD_INFO_ENABLED_CLASS, shouldEnable && (isOpen || Boolean(controller)));
        if (shouldEnable && isOpen) {
            controller ??= new NativeWorldInfoEnhancer();
            controller.mount();
        } else if (shouldEnable) {
            controller?.closeMobileDetail();
        } else {
            const { wasMounted, worldName } = unmount();
            if (wasMounted) {
                refreshOriginalEditor(hostDocument, worldName);
            }
        }
        syncWorldSelects(shouldEnable, store.settings.modernWorldSelect);
    };

    const handleDocumentClick = (event: MouseEvent) => {
        const target = targetToElement(event.target);
        if (!target?.closest('#WIDrawerIcon, .drawer-toggle:has(#WIDrawerIcon), [data-target="WorldInfo"]')) return;
        scheduleSync();
        clearDrawerRetries();
        for (const delay of [120, 260]) {
            const timer = hostWindow.setTimeout(() => {
                drawerRetries = drawerRetries.filter(id => id !== timer);
                scheduleSync();
            }, delay);
            drawerRetries.push(timer);
        }
    };
    hostDocument.addEventListener('click', handleDocumentClick, true);

    const scheduleSync = () => {
        if (scheduledSync) {
            return;
        }
        scheduledSync = hostWindow.requestAnimationFrame(sync);
    };

    const observer = new hostWindow.MutationObserver(scheduleSync);
    // 启动时面板可能尚未创建，宿主也可能替换整个面板或延迟填充编辑区。
    // 观察整个 body 的 childList 会在流式输出时被逐帧触发，这里先用 id 集合做 O(1) 命中，
    // 再排除聊天区/提示条（世界书面板不会出现在里面），最后才退到 querySelector。
    const WORLD_INFO_IDS = new Set([
        'WorldInfo',
        'wi-holder',
        'wiTopBlock',
        'WIMultiSelector',
        'world_info',
        'world_popup',
        'world_create_button',
        'world_popup_entries_list',
        'world_info_pagination',
        'world_editor_select',
    ]);
    const WORLD_INFO_SELECTOR =
        '#WorldInfo, #wi-holder, #wiTopBlock, #WIMultiSelector, #world_info, #world_popup, #world_create_button, #world_popup_entries_list, #world_info_pagination, #world_editor_select';
    const nodeTouchesWorldInfo = (node: Node): boolean => {
        if (node.nodeType !== 1) return false;
        const element = node as HTMLElement;
        if (WORLD_INFO_IDS.has(element.id)) return true;
        if (element.closest('#chat, #toast-container')) return false;
        return element.firstElementChild ? element.querySelector(WORLD_INFO_SELECTOR) !== null : false;
    };
    const documentObserver = new hostWindow.MutationObserver(mutations => {
        for (const mutation of mutations) {
            if (mutation.target.nodeType === 1 && (mutation.target as HTMLElement).closest('#chat, #toast-container')) {
                continue;
            }
            for (const node of mutation.addedNodes) {
                if (nodeTouchesWorldInfo(node)) {
                    scheduleSync();
                    return;
                }
            }
            for (const node of mutation.removedNodes) {
                if (nodeTouchesWorldInfo(node)) {
                    scheduleSync();
                    return;
                }
            }
        }
    });
    documentObserver.observe(hostDocument.body, { childList: true, subtree: true });

    function observeWorldInfo(worldInfo: HTMLElement | null): void {
        if (worldInfo === observedWorldInfo) {
            return;
        }

        observer.disconnect();
        observedWorldInfo = worldInfo;
        if (worldInfo) {
            observer.observe(worldInfo, { attributes: true, attributeFilter: ['class'] });
        }
    }

    const stopWatch = watch(
        () => [store.is_active, store.settings.modernWorldInfoEditor, store.settings.modernWorldSelect] as const,
        scheduleSync,
        { immediate: true },
    );

    return {
        destroy() {
            stopWatch();
            observer?.disconnect();
            documentObserver.disconnect();
            hostDocument.removeEventListener('click', handleDocumentClick, true);
            clearDrawerRetries();
            if (scheduledSync) {
                hostWindow.cancelAnimationFrame(scheduledSync);
                scheduledSync = 0;
            }
            findWorldInfo()?.classList.remove(WORLD_INFO_ENABLED_CLASS);
            worldSelects?.destroy();
            worldSelects = undefined;
            const { wasMounted, worldName } = unmount();
            if (wasMounted) {
                refreshOriginalEditor(hostDocument, worldName);
            }
        },
    };
}

function refreshOriginalEditor(document: Document, fallbackWorldName = ''): void {
    const worldName = getSelectedWorldName(document) || fallbackWorldName;
    if (!worldName) {
        return;
    }

    try {
        SillyTavern.getContext().reloadWorldInfoEditor(worldName, true);
    } catch (error) {
        console.error('[现代化界面] 恢复原生世界书编辑器失败', error);
        toastr.error('恢复原生世界书编辑器失败，请手动刷新');
    }
}
