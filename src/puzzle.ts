export interface Cell {
  row: number
  col: number
}

export interface Placement {
  word: string
  start: Cell
  end: Cell
}

export interface Puzzle {
  size: number
  letters: string[][]
  placements: Placement[]
}

type Random = () => number;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MACRON_VOWELS = 'ĀĒĪŌŪ';
const DIRECTIONS = [-1, 0, 1]
  .flatMap((row) => [-1, 0, 1].map((col) => ({ row, col })))
  .filter(({ row, col }) => row !== 0 || col !== 0);
const ATTEMPTS_PER_SIZE = 50;

/**
 * What a word looks like in the grid: "Guinea-Bissau" is GUINEABISSAU. Accents go,
 * except macrons, which make a different letter in te reo Māori: "Tūī" is TŪĪ.
 */
export const lettersOf = (word: string): string =>
  word.normalize('NFD').toUpperCase().replace(/(?!\u0304)[^A-Z]/g, '').normalize('NFC');

const step = (from: Cell, direction: Cell, steps: number): Cell =>
  ({ row: from.row + direction.row * steps, col: from.col + direction.col * steps });

function shuffle<T> (items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const contains = (text: string, word: string): boolean =>
  text.includes(word) || text.includes([...word].reverse().join(''));

/** Picks words that fit the grid, none of them contained in another in either direction */
export function pickWords (words: readonly string[], count: number, size: number, random: Random = Math.random): string[] {
  const picked: string[] = [];
  for (const word of shuffle(words, random)) {
    if (picked.length === count) {
      break;
    }
    const letters = lettersOf(word);
    const overlaps = picked.map(lettersOf).some((other) => contains(other, letters) || contains(letters, other));
    if (letters.length <= size && !overlaps) {
      picked.push(word);
    }
  }
  return picked;
}

function placeWord (grid: string[][], word: string, random: Random): Placement | null {
  const letters = [...lettersOf(word)];
  const cells = grid.flatMap((line, row) => line.map((_, col) => ({ row, col })));
  // Directions come first so that each is equally likely, although a long word
  // has fewer places to go diagonally
  for (const direction of shuffle(DIRECTIONS, random)) {
    for (const start of shuffle(cells, random)) {
      const path = letters.map((_, i) => step(start, direction, i));
      if (path.every(({ row, col }, i) => grid[row]?.[col] === '' || grid[row]?.[col] === letters[i])) {
        path.forEach(({ row, col }, i) => { grid[row][col] = letters[i]; });
        return { word, start, end: path[path.length - 1] };
      }
    }
  }
  return null;
}

/** How many places a word can be read in the grid, in any direction */
export function countInGrid (grid: readonly string[][], word: string): number {
  const letters = [...lettersOf(word)];
  const places = new Set<string>();
  grid.forEach((line, row) => {
    line.forEach((_, col) => {
      const start = { row, col };
      for (const direction of DIRECTIONS) {
        if (letters.every((letter, i) => grid[row + direction.row * i]?.[col + direction.col * i] === letter)) {
          // A palindrome reads both ways along the same cells, which is one place
          const end = step(start, direction, letters.length - 1);
          places.add([start, end].map((cell) => cell.row * grid.length + cell.col).sort((a, b) => a - b).join());
        }
      }
    });
  });
  return places.size;
}

function tryPuzzle (words: readonly string[], size: number, random: Random): Puzzle | null {
  const grid = Array.from({ length: size }, () => Array<string>(size).fill(''));
  const placements: Placement[] = [];
  for (const word of words) {
    const placement = placeWord(grid, word, random);
    if (placement === null) {
      return null;
    }
    placements.push(placement);
  }
  // Macrons only in the hidden words would give them away
  const hasMacrons = grid.flat().some((letter) => letter !== '' && MACRON_VOWELS.includes(letter));
  const filler = hasMacrons ? ALPHABET + MACRON_VOWELS : ALPHABET;
  const letters = grid.map((line) =>
    line.map((letter) => letter === '' ? filler[Math.floor(random() * filler.length)] : letter));
  // Filler and crossing words can spell a word a second time. Finding that copy
  // would have to count, but it isn't the one that was hidden.
  if (words.some((word) => countInGrid(letters, word) > 1)) {
    return null;
  }
  return { size, letters, placements };
}

/** Hides each word in exactly one place, in a grid that grows if they can't be made to fit */
export function createPuzzle (words: readonly string[], size: number, random: Random = Math.random): Puzzle {
  for (let attempt = 1; ; attempt++) {
    const puzzle = tryPuzzle(words, size, random);
    if (puzzle !== null) {
      return puzzle;
    }
    if (attempt % ATTEMPTS_PER_SIZE === 0) {
      size++;
    }
  }
}
