import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countInGrid, createPuzzle, lettersOf, pickWords } from '../src/puzzle.ts';
import { topics } from '../src/topics/index.ts';
import { seeded } from './random.ts';

test('only the letters of a word go in the grid', () => {
  assert.equal(lettersOf('Guinea-Bissau'), 'GUINEABISSAU');
  assert.equal(lettersOf('São Tomé'), 'SAOTOME');
});

test('macrons are kept, however they were typed', () => {
  assert.equal(lettersOf('Kākāpō'), 'KĀKĀPŌ');
  assert.equal(lettersOf('Kākāpō'.normalize('NFD')), 'KĀKĀPŌ');
  assert.equal([...lettersOf('Tūī')].length, 3);
});

test('filler has macrons only when the words do', () => {
  const macrons = (words: string[]): number =>
    createPuzzle(words, 15, seeded(1)).letters.flat().filter((letter) => /[ĀĒĪŌŪ]/.test(letter)).length;
  assert.ok(macrons(['Tūī']) > 2);
  assert.equal(macrons(['Weka']), 0);
});

test('picked words fit the grid and none contains another', () => {
  const picked = pickWords(['Melon', 'Watermelon', 'Fig', 'Passionfruit', 'fig'], 5, 10, seeded(1));
  assert.equal(picked.length, 2);
  assert.ok(!picked.includes('Passionfruit'));
  assert.equal(pickWords(['Tar', 'Rat'], 2, 10, seeded(1)).length, 1); // the same word backwards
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

test('a word is counted once per place it can be read', () => {
  const grid = ['CATX', 'AXXX', 'TXXX', 'ANNA'].map((line) => [...line]);
  assert.equal(countInGrid(grid, 'CAT'), 2);
  assert.equal(countInGrid(grid, 'ANNA'), 1); // the same cells either way
  assert.equal(countInGrid(grid, 'DOG'), 0);
});

test('no word can be found in a second place', () => {
  for (const [name, list] of Object.entries(topics)) {
    for (let seed = 0; seed < 50; seed++) {
      const random = seeded(seed);
      const { letters, placements } = createPuzzle(pickWords(list, 15, 15, random), 15, random);
      for (const { word } of placements) {
        assert.equal(countInGrid(letters, word), 1, `${name}, seed ${seed}: ${word}`);
      }
    }
  }
});

test('the grid grows when the words cannot fit', () => {
  assert.ok(createPuzzle(['abcd', 'efgh', 'ijkl', 'mnop', 'qrst'], 4, seeded(1)).size > 4);
});
