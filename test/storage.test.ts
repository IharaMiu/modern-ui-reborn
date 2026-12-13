import assert from 'node:assert/strict';
import test from 'node:test';
import {
  readLocalBoolean,
  readLocalJson,
  readLocalString,
  removeLocalKey,
  writeLocalBoolean,
  writeLocalJson,
  writeLocalString,
} from '../src/storage.ts';

function createMemoryStorage(options?: { failOnce?: boolean; alwaysFail?: boolean }): Storage {
  const map = new Map<string, string>();
  let failedOnce = false;
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      if (options?.alwaysFail) throw new Error('denied');
      return map.get(key) ?? null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      if (options?.alwaysFail) throw new Error('denied');
      map.delete(key);
    },
    setItem(key: string, value: string) {
      if (options?.alwaysFail) throw new Error('quota');
      if (options?.failOnce && !failedOnce) {
        failedOnce = true;
        throw new Error('quota');
      }
      map.set(key, value);
    },
  };
}

test('storage helpers read, write, and recover from single quota error', () => {
  const storage = createMemoryStorage({ failOnce: true });
  const writeResult = writeLocalString('k1', 'hello', storage);
  assert.equal(writeResult.ok, true);
  assert.equal(readLocalString('k1', storage), 'hello');

  assert.equal(writeLocalBoolean('flag', true, storage).ok, true);
  assert.equal(readLocalBoolean('flag', false, storage), true);
  assert.equal(writeLocalJson('list', ['a', 'b'], storage).ok, true);
  assert.deepEqual(readLocalJson('list', [], storage), ['a', 'b']);

  assert.equal(removeLocalKey('k1', storage), true);
  assert.equal(readLocalString('k1', storage), null);
});

test('storage helpers degrade gracefully when storage throws or is null', () => {
  const broken = createMemoryStorage({ alwaysFail: true });
  assert.equal(writeLocalString('k', 'v', broken).ok, false);
  assert.equal(readLocalString('k', broken), null);
  assert.equal(readLocalBoolean('flag', true, null), true);
  assert.deepEqual(readLocalJson('bad', { a: 1 }, broken), { a: 1 });
});
