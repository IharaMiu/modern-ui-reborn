import { getHostDocument, getHostWindow } from './host-context';
import { ObserverRegistry } from './observer-registry';
import { SCRIPT_NAME, type useModernLayoutStore } from './store';

const FAILSAFE_KEY_SEQUENCE = 'th-reset';
const FAILSAFE_SHORTCUT_CLASS = 'th-modern-failsafe-shortcut';

async function showFailsafeRestoreConfirm(
  store: ReturnType<typeof useModernLayoutStore>,
  getProductName: (doc: Document) => string,
): Promise<void> {
  const host_window = getHostWindow();
  const st = host_window.SillyTavern as
    | {
        POPUP_TYPE?: { CONFIRM?: unknown };
        POPUP_RESULT?: { AFFIRMATIVE?: unknown };
        callGenericPopup?: (
          content: string,
          type: unknown,
          inputValue?: unknown,
          options?: Record<string, unknown>,
        ) => Promise<unknown>;
      }
    | undefined;
  const POPUP_TYPE = st?.POPUP_TYPE;
  const POPUP_RESULT = st?.POPUP_RESULT;

  if (typeof st?.callGenericPopup !== 'function') {
    if (host_window.confirm('将立即还原原始布局，确认继续？')) {
      store.disableModernLayout();
      host_window.toastr?.warning?.('已关闭现代化界面。', SCRIPT_NAME);
    }
    return;
  }

  const result = await st.callGenericPopup(
    `将立即还原 ${getProductName(getHostDocument())} 原始布局，并保持关闭状态。之后可在酒馆助手设置里重新启用。`,
    POPUP_TYPE?.CONFIRM ?? 'confirm',
    undefined,
    { okButton: '关闭并还原', cancelButton: '取消' },
  );

  if (result === true || result === (POPUP_RESULT?.AFFIRMATIVE ?? 1)) {
    store.disableModernLayout();
    host_window.toastr?.warning?.('已关闭现代化界面。', SCRIPT_NAME);
  }
}

export function mountFailsafeRestore(
  store: ReturnType<typeof useModernLayoutStore>,
  getProductName: (doc: Document) => string,
): { destroy: () => void } {
  const host_document = getHostDocument();
  const host_window = getHostWindow();
  const registry = new ObserverRegistry();
  let typed_buffer = '';
  let is_prompt_open = false;

  const openConfirm = async () => {
    if (is_prompt_open || !store.is_active) {
      return;
    }
    is_prompt_open = true;
    try {
      await showFailsafeRestoreConfirm(store, getProductName);
    } finally {
      is_prompt_open = false;
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey || event.key.length !== 1) {
      return;
    }
    typed_buffer = `${typed_buffer}${event.key.toLowerCase()}`.slice(-FAILSAFE_KEY_SEQUENCE.length);
    if (typed_buffer === FAILSAFE_KEY_SEQUENCE) {
      typed_buffer = '';
      void openConfirm();
    }
  };

  const appendShortcut = (panel: Element) => {
    const shortcuts = panel.querySelector<HTMLElement>('.welcomeShortcuts');
    if (!shortcuts || shortcuts.querySelector(`.${FAILSAFE_SHORTCUT_CLASS}`)) {
      return;
    }

    const button = host_document.createElement('button');
    button.type = 'button';
    button.className = `menu_button menu_button_icon ${FAILSAFE_SHORTCUT_CLASS}`;
    button.title = '关闭现代化界面并还原原始布局';
    button.setAttribute('aria-label', '重置界面');
    const icon = host_document.createElement('i');
    icon.className = 'fa-solid fa-arrow-rotate-left';
    icon.setAttribute('aria-hidden', 'true');
    const label = host_document.createElement('span');
    label.textContent = '重置界面';
    button.append(icon, label);
    shortcuts.append(button);
  };

  const scanForWelcomePanels = (root: ParentNode) => {
    if (root instanceof host_window.Element && root.matches('.welcomePanel')) {
      appendShortcut(root);
    }
    root.querySelectorAll('.welcomePanel').forEach(appendShortcut);
  };

  const onFailsafeShortcutClick = (event: MouseEvent) => {
    const target = event.target instanceof host_window.Element ? event.target : null;
    if (!target?.closest(`.${FAILSAFE_SHORTCUT_CLASS}`)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    void openConfirm();
  };

  scanForWelcomePanels(host_document);
  const welcome_observer = registry.track(
    new host_window.MutationObserver(mutations => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node instanceof host_window.Element) {
            scanForWelcomePanels(node);
          }
        });
      });
    }),
  );
  const chat = host_document.querySelector('#chat');
  if (chat) {
    // .welcomePanel is a top-level child of #chat; avoid subtree observation so
    // streaming tokens inside .mes do not trigger MutationObserver callbacks.
    welcome_observer.observe(chat, { childList: true });
  }

  host_document.addEventListener('keydown', onKeyDown, true);
  host_document.addEventListener('click', onFailsafeShortcutClick, true);
  registry.addCleanup(() => {
    host_document.removeEventListener('keydown', onKeyDown, true);
    host_document.removeEventListener('click', onFailsafeShortcutClick, true);
    host_document.querySelectorAll(`.${FAILSAFE_SHORTCUT_CLASS}`).forEach(button => button.remove());
  });

  return {
    destroy: () => registry.dispose(),
  };
}
