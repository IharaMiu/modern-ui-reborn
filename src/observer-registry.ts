export interface DisconnectableObserver {
  disconnect(): void;
}

/**
 * 统一管理 MutationObserver / ResizeObserver 与相关清理回调，
 * 确保组件卸载时按后进先出顺序完整断开，防止宿主切页或重载时泄漏。
 */
export class ObserverRegistry {
  private readonly observers = new Set<DisconnectableObserver>();
  private readonly cleanups: Array<() => void> = [];
  private disposed = false;

  get size(): number {
    return this.observers.size;
  }

  get isDisposed(): boolean {
    return this.disposed;
  }

  track<T extends DisconnectableObserver>(observer: T): T {
    if (this.disposed) {
      try {
        observer.disconnect();
      } catch {
        // 已销毁注册器后立即断开新注册观察器
      }
      return observer;
    }
    this.observers.add(observer);
    return observer;
  }

  untrack(observer: DisconnectableObserver, disconnect = true): void {
    this.observers.delete(observer);
    if (disconnect) {
      try {
        observer.disconnect();
      } catch {
        // 忽略重复断开异常
      }
    }
  }

  addCleanup(cleanup: () => void): void {
    if (this.disposed) {
      try {
        cleanup();
      } catch {
        // 已销毁时立即执行清理
      }
      return;
    }
    this.cleanups.push(cleanup);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const observer of this.observers) {
      try {
        observer.disconnect();
      } catch {
        // 单条观察器断开失败不阻断其余清理
      }
    }
    this.observers.clear();
    while (this.cleanups.length > 0) {
      const cleanup = this.cleanups.pop();
      try {
        cleanup?.();
      } catch {
        // 单条回调失败不阻断清理栈
      }
    }
  }
}
