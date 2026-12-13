import { getHostDocument, getHostWindow } from './host-context';
import { ObserverRegistry } from './observer-registry';

type FloatingInlineStyles = {
  maxWidth: string;
  maxHeight: string;
  left: string;
  top: string;
};

type FloatingStyleRecord = {
  original: FloatingInlineStyles;
  applied: Partial<FloatingInlineStyles>;
};

function parsePixel(value: string, fallback: number): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function setTrackedFloatingStyle(
  element: HTMLElement,
  property: keyof FloatingInlineStyles,
  value: string,
  records: Map<HTMLElement, FloatingStyleRecord>,
) {
  let record = records.get(element);
  if (!record) {
    record = {
      original: {
        maxWidth: element.style.maxWidth,
        maxHeight: element.style.maxHeight,
        left: element.style.left,
        top: element.style.top,
      },
      applied: {},
    };
    records.set(element, record);
  } else if (record.applied[property] !== undefined && element.style[property] !== record.applied[property]) {
    record.original[property] = element.style[property];
  }
  if (element.style[property] !== value) {
    element.style[property] = value;
  }
  record.applied[property] = value;
}

function clampFloatingElement(element: HTMLElement, records: Map<HTMLElement, FloatingStyleRecord>) {
  const host_window = element.ownerDocument.defaultView ?? getHostWindow();
  const style = host_window.getComputedStyle(element);
  if (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    (style.position !== 'absolute' && style.position !== 'fixed')
  ) {
    return;
  }

  const rect = element.getBoundingClientRect();
  if (rect.width < 8 || rect.height < 8) {
    return;
  }

  const margin = 8;
  const max_width = Math.max(160, host_window.innerWidth - margin * 2);
  const max_height = Math.max(120, host_window.innerHeight - margin * 2);
  const max_width_value = `${max_width}px`;
  const max_height_value = `${max_height}px`;

  const next_left = Math.min(Math.max(rect.left, margin), host_window.innerWidth - Math.min(rect.width, max_width) - margin);
  const next_top = Math.min(Math.max(rect.top, margin), host_window.innerHeight - Math.min(rect.height, max_height) - margin);
  const should_adjust_left = Math.abs(next_left - rect.left) > 1;
  const should_adjust_top = Math.abs(next_top - rect.top) > 1;
  const offset_parent = (should_adjust_left || should_adjust_top) && style.position === 'absolute' ? element.offsetParent : null;
  const offset_parent_rect = offset_parent?.getBoundingClientRect();
  let left_value: string | undefined;
  let top_value: string | undefined;

  if (should_adjust_left) {
    const margin_left = parsePixel(style.marginLeft, 0);
    const left =
      style.position === 'fixed'
        ? next_left
        : offset_parent && offset_parent_rect
          ? next_left - offset_parent_rect.left - offset_parent.clientLeft + offset_parent.scrollLeft - margin_left
          : next_left + host_window.scrollX - margin_left;
    left_value = `${left}px`;
  }
  if (should_adjust_top) {
    const margin_top = parsePixel(style.marginTop, 0);
    const top =
      style.position === 'fixed'
        ? next_top
        : offset_parent && offset_parent_rect
          ? next_top - offset_parent_rect.top - offset_parent.clientTop + offset_parent.scrollTop - margin_top
          : next_top + host_window.scrollY - margin_top;
    top_value = `${top}px`;
  }

  setTrackedFloatingStyle(element, 'maxWidth', max_width_value, records);
  setTrackedFloatingStyle(element, 'maxHeight', max_height_value, records);
  if (left_value !== undefined) {
    setTrackedFloatingStyle(element, 'left', left_value, records);
  }
  if (top_value !== undefined) {
    setTrackedFloatingStyle(element, 'top', top_value, records);
  }
}

export function mountFloatingMenuPositioner(bodyClassResizing: string): { destroy: () => void } {
  const host_document = getHostDocument();
  const host_window = host_document.defaultView ?? getHostWindow();
  const registry = new ObserverRegistry();
  const selectors = [
    '.select2-container--open',
    '.select2-dropdown',
    '.ui-autocomplete',
    '.list-group',
    '#export_format_popup',
    '#rawPromptPopup',
  ];
  const selector = selectors.join(', ');
  const style_records = new Map<HTMLElement, FloatingStyleRecord>();
  let frame = 0;

  const clampAll = () => {
    frame = 0;
    style_records.forEach((_, element) => {
      if (!element.isConnected) {
        style_records.delete(element);
      }
    });
    host_document.querySelectorAll<HTMLElement>(selector).forEach(element => {
      clampFloatingElement(element, style_records);
    });
  };

  const hasTrackedFloating = () => {
    for (const element of style_records.keys()) {
      if (element.isConnected) return true;
    }
    return false;
  };

  const schedule = (force = false) => {
    if (host_document.body.classList.contains(bodyClassResizing)) {
      return;
    }
    if (frame !== 0) {
      return;
    }
    if (!force && !hasTrackedFloating()) {
      return;
    }
    frame = host_window.requestAnimationFrame(clampAll);
  };

  const containsFloatingElement = (node: Node) =>
    node instanceof host_window.Element && (node.matches(selector) || Boolean(node.querySelector(selector)));
  const observer = registry.track(
    new host_window.MutationObserver(mutations => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (containsFloatingElement(node)) {
            schedule(true);
            return;
          }
        }
      }
    }),
  );
  observer.observe(host_document.body, { childList: true });
  const handlePopupInput = (event: Event) => {
    if (
      event.target instanceof host_window.Element &&
      event.target.matches('.ui-autocomplete-input, .select2-search__field')
    ) {
      schedule(true);
    }
  };
  const handleGlobalPointer = () => schedule();
  const handleGlobalResize = () => schedule();
  host_document.addEventListener('click', handleGlobalPointer, true);
  host_document.addEventListener('focusin', handleGlobalPointer, true);
  host_document.addEventListener('input', handlePopupInput, true);
  host_window.addEventListener('resize', handleGlobalResize);

  registry.addCleanup(() => {
    if (frame !== 0) {
      host_window.cancelAnimationFrame(frame);
    }
    host_document.removeEventListener('click', handleGlobalPointer, true);
    host_document.removeEventListener('focusin', handleGlobalPointer, true);
    host_document.removeEventListener('input', handlePopupInput, true);
    host_window.removeEventListener('resize', handleGlobalResize);
    style_records.forEach((record, element) => {
      (Object.keys(record.applied) as Array<keyof FloatingInlineStyles>).forEach(property => {
        if (element.style[property] === record.applied[property]) {
          element.style[property] = record.original[property];
        }
      });
    });
    style_records.clear();
  });

  return {
    destroy: () => registry.dispose(),
  };
}
