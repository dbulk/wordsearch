import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game, snapToLine } from '../src/game.ts';

const cell = (row: number, col: number): { row: number, col: number } => ({ row, col });

test('a drag snaps to the nearest of eight directions', () => {
  assert.deepEqual(snapToLine(cell(5, 5), cell(5, 5)), cell(5, 5));
  assert.deepEqual(snapToLine(cell(5, 5), cell(6, 9)), cell(5, 9));
  assert.deepEqual(snapToLine(cell(5, 5), cell(0, 4)), cell(0, 5));
  assert.deepEqual(snapToLine(cell(5, 5), cell(2, 1)), cell(2, 2));
});

test('a word can be selected from either end, once', () => {
  const letters = ['CAT', 'XXO', 'XXW'].map((line) => [...line]);
  const cat = { word: 'Cat', start: cell(0, 0), end: cell(0, 2) };
  const tow = { word: 'Tow', start: cell(0, 2), end: cell(2, 2) };
  const game = new Game({ size: 3, letters, placements: [cat, tow] });

  assert.equal(game.select(cell(0, 0), cell(0, 1)), null);
  assert.equal(game.select(cell(0, 2), cell(0, 0)), cat);
  assert.equal(game.select(cell(0, 0), cell(0, 2)), null);
  assert.equal(game.won, false);
  assert.equal(game.select(cell(0, 2), cell(2, 2)), tow);
  assert.equal(game.won, true);
});
