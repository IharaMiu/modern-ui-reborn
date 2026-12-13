import { getHostStorage } from './host-context.ts';

export interface StorageWriteResult {
  ok: boolean;
  error?: unknown;
}

/**
 * 统一的本地存储读取封装，屏蔽隐私模式、禁用存储或 SSR 环境下的异常。
 */
export function readLocalString(key: string, storage: Storage | null = getHostStorage()): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * 统一的本地存储写入封装；当遇到配额不足时尝试移除旧键后重试一次。
 */
export function writeLocalString(
  key: string,
  value: string,
  storage: Storage | null = getHostStorage(),
): StorageWriteResult {
  if (!storage) {
    return { ok: false, error: new Error('Storage unavailable') };
  }
  try {
    storage.setItem(key, value);
    return { ok: true };
  } catch (error) {
    try {
      storage.removeItem(key);
      storage.setItem(key, value);
      return { ok: true };
    } catch (retryError) {
      return { ok: false, error: retryError ?? error };
    }
  }
}

export function removeLocalKey(key: string, storage: Storage | null = getHostStorage()): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readLocalBoolean(key: string, fallback = false, storage: Storage | null = getHostStorage()): boolean {
  const raw = readLocalString(key, storage);
  if (raw === '1' || raw === 'true') return true;
  if (raw === '0' || raw === 'false') return false;
  return fallback;
}

export function writeLocalBoolean(
  key: string,
  value: boolean,
  storage: Storage | null = getHostStorage(),
): StorageWriteResult {
  return writeLocalString(key, value ? '1' : '0', storage);
}

export function readLocalJson<T>(key: string, fallback: T, storage: Storage | null = getHostStorage()): T {
  const raw = readLocalString(key, storage);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalJson(
  key: string,
  value: unknown,
  storage: Storage | null = getHostStorage(),
): StorageWriteResult {
  try {
    return writeLocalString(key, JSON.stringify(value), storage);
  } catch (error) {
    return { ok: false, error };
  }
}
