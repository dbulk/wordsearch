import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPuzzle, lettersOf, pickWords } from '../src/puzzle.ts';
import { topics } from '../src/topics/index.ts';
import { seeded } from './random.ts';

test('only the letters of a word go in the grid', () => {
  assert.equal(lettersOf('Guinea-Bissau'), 'GUINEABISSAU');
  assert.equal(lettersOf('São Tomé'), 'SAOTOME');
});

test('picked words fit the grid and none contains another', () => {
  const picked = pickWords(['Melon', 'Watermelon', 'Fig', 'Passionfruit', 'fig'], 5, 10, seeded(1));
  assert.equal(picked.length, 2);
  assert.ok(!picked.includes('Passionfruit'));
});

test('every word is where its placement says', () => {
  for (let seed = 0; seed < 50; seed++) {
    const random = seeded(seed);
    const words = pickWords(topics.Animals, 15, 15, random);
    const { letters, placements } = createPuzzle(words, 15, random);
    assert.deepEqual(placements.map(({ word }) => word), words);
    for (const { word, start, end } of placements) {
      const steps = lettersOf(word).length - 1;
      const found = [...lettersOf(word)].map((_, i) =>
        letters[start.row + (end.row - start.row) * i / steps][start.col + (end.col - start.col) * i / steps]);
      assert.equal(found.join(''), lettersOf(word));
    }
    assert.ok(letters.flat().every((letter) => /^[A-Z]$/.test(letter)));
  }
});

test('the grid grows when the words cannot fit', () => {
  assert.ok(createPuzzle(['abcd', 'efgh', 'ijkl', 'mnop', 'qrst'], 4, seeded(1)).size > 4);
});
