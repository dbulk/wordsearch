import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { boardNames, describeEveryone, describeMine, MyCounts } from '../src/counts.ts';
import { sizes } from '../src/options.ts';

function withStorage (value: string | null): void {
  const localStorage = {
    getItem: () => value,
    setItem: (_: string, next: string) => { value = next; }
  };
  Object.defineProperty(globalThis, 'localStorage', { value: localStorage, configurable: true });
}

test('the boards are the sizes, and scores.json names them', () => {
  const { counts } = JSON.parse(readFileSync(new URL('../src/public/scores.json', import.meta.url), 'utf8'));
  assert.deepEqual(counts, boardNames);
  assert.deepEqual(Object.values(sizes).map(({ board }) => board), boardNames);
});

test('own counts are kept for each size, across tabs', () => {
  withStorage(null);
  const tab = new MyCounts();
  const other = new MyCounts();
  tab.add('large');
  other.add('large');
  tab.add('small');
  assert.deepEqual(boardNames.map((name) => new MyCounts().of(name)), [1, 0, 2]);
});

test('bad saved counts are ignored', () => {
  for (const bad of ['{', '3', 'null', '{"small":-1}', '{"small":"9"}', '{"small":1.5}']) {
    withStorage(bad);
    const mine = new MyCounts();
    assert.equal(mine.of('small'), 0);
    mine.add('small');
    assert.equal(mine.of('small'), 1);
  }
});

test('own counts last until the page closes when storage is blocked', () => {
  const blocked = (): never => { throw new Error('blocked'); };
  Object.defineProperty(globalThis, 'localStorage', { value: { getItem: blocked, setItem: blocked }, configurable: true });
  const mine = new MyCounts();
  mine.add('medium');
  mine.add('medium');
  assert.equal(mine.of('medium'), 2);
});

test('counts are described, with a share of players once there are 20', () => {
  assert.equal(describeMine('large', 1), '1 large puzzle');
  assert.equal(describeMine('small', 0), '0 small puzzles');
  assert.equal(describeEveryone(undefined), '');
  assert.equal(describeEveryone({ mine: 0, total: 0, players: 0, behind: 0 }), '');
  assert.equal(describeEveryone({ mine: 9, total: 90, players: 19, behind: 18 }), '90 by everyone');
  assert.equal(describeEveryone({ mine: 9, total: 90, players: 20, behind: 16 }), 'more than 80% of players · 90 by everyone');
  assert.equal(describeEveryone({ mine: 9, total: 900, players: 300, behind: 299 }), 'more than 99% of players · 900 by everyone');
  assert.equal(describeEveryone({ mine: 1, total: 90, players: 20, behind: 0 }), '90 by everyone');
});
