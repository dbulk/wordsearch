import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lettersOf } from '../src/puzzle.ts';
import { topics } from '../src/topics/index.ts';

for (const [name, words] of Object.entries(topics)) {
  test(`${name} has no repeated or very short words`, () => {
    const letters = words.map(lettersOf);
    assert.deepEqual(letters.filter((word, i) => letters.indexOf(word) !== i), []);
    assert.deepEqual(letters.filter((word) => word.length < 3), []);
  });
}
