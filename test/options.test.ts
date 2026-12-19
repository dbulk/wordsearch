import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseTopic, loadOptions, RANDOM_TOPIC, saveOptions, sizes } from '../src/options.ts';
import { createPuzzle, pickWords } from '../src/puzzle.ts';
import { topics } from '../src/topics/index.ts';
import { seeded } from './random.ts';

function withStorage (value: string | null): void {
  const localStorage = {
    getItem: () => value,
    setItem: (_: string, next: string) => { value = next; }
  };
  Object.defineProperty(globalThis, 'localStorage', { value: localStorage, configurable: true });
}

test('every topic can fill every size', () => {
  for (const [name, list] of Object.entries(topics)) {
    for (const { size, words } of Object.values(sizes)) {
      for (let seed = 0; seed < 5; seed++) {
        const random = seeded(seed);
        const puzzle = createPuzzle(pickWords(list, words, size, random), size, random);
        assert.equal(puzzle.placements.length, words, name);
        assert.ok(puzzle.size <= size + 2, `${name} grew from ${size} to ${puzzle.size}`);
      }
    }
  }
});

test('options are remembered, and bad ones ignored', () => {
  const defaults = { topic: RANDOM_TOPIC, size: 'Medium' };
  withStorage(null);
  assert.deepEqual(loadOptions(), defaults);
  saveOptions({ topic: 'Birds', size: 'Large' });
  assert.deepEqual(loadOptions(), { topic: 'Birds', size: 'Large' });
  for (const bad of ['{', '3', '{"topic":"Gone","size":"toString"}']) {
    withStorage(bad);
    assert.deepEqual(loadOptions(), defaults);
  }
});

test('a surprise topic is never the last one again', () => {
  assert.equal(chooseTopic({ topic: 'Birds', size: 'Small' }, 'Birds'), 'Birds');
  for (let i = 0; i < 200; i++) {
    const topic = chooseTopic({ topic: RANDOM_TOPIC, size: 'Small' }, 'Birds');
    assert.ok(topic !== 'Birds' && topic in topics);
  }
});
