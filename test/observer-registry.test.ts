import assert from 'node:assert/strict';
import test from 'node:test';
import { ObserverRegistry } from '../src/observer-registry.ts';

test('ObserverRegistry disconnects all tracked observers and runs cleanups in LIFO order', () => {
  const registry = new ObserverRegistry();
  const events: string[] = [];
  const obsA = registry.track({ disconnect: () => events.push('obsA') });
  registry.track({ disconnect: () => events.push('obsB') });
  registry.addCleanup(() => events.push('cleanup1'));
  registry.addCleanup(() => events.push('cleanup2'));

  assert.equal(registry.size, 2);
  registry.untrack(obsA);
  assert.equal(registry.size, 1);
  assert.deepEqual(events, ['obsA']);

  registry.dispose();
  assert.equal(registry.size, 0);
  assert.equal(registry.isDisposed, true);
  assert.deepEqual(events, ['obsA', 'obsB', 'cleanup2', 'cleanup1']);

  // Tracking after dispose immediately disconnects without leaking
  registry.track({ disconnect: () => events.push('lateObs') });
  assert.deepEqual(events, ['obsA', 'obsB', 'cleanup2', 'cleanup1', 'lateObs']);
});
