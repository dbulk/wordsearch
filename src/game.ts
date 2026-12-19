import { lettersOf, type Cell, type Placement, type Puzzle } from './puzzle.ts';

/** The end of the straight or diagonal line from start that best follows the pointer */
export function snapToLine (start: Cell, pointer: Cell): Cell {
  const rows = pointer.row - start.row;
  const cols = pointer.col - start.col;
  const angle = Math.round(Math.atan2(rows, cols) / (Math.PI / 4)) * Math.PI / 4;
  const row = Math.round(Math.sin(angle));
  const col = Math.round(Math.cos(angle));
  const diagonal = row !== 0 && col !== 0;
  const steps = (diagonal ? Math.min : Math.max)(Math.abs(rows), Math.abs(cols));
  return { row: start.row + row * steps, col: start.col + col * steps };
}

export class Game {
  readonly found = new Set<Placement>();
  readonly puzzle: Puzzle;

  constructor (puzzle: Puzzle) {
    this.puzzle = puzzle;
  }

  get won (): boolean {
    return this.found.size === this.puzzle.placements.length;
  }

  /** Marks the word on the line between two cells as found, if there is one */
  select (start: Cell, end: Cell): Placement | null {
    const text = this.read(start, end);
    const reversed = [...text].reverse().join('');
    const match = this.puzzle.placements.find((placement) =>
      !this.found.has(placement) && [text, reversed].includes(lettersOf(placement.word)));
    if (match === undefined) {
      return null;
    }
    this.found.add(match);
    return match;
  }

  private read (start: Cell, end: Cell): string {
    const steps = Math.max(Math.abs(end.row - start.row), Math.abs(end.col - start.col));
    const row = Math.sign(end.row - start.row);
    const col = Math.sign(end.col - start.col);
    return Array.from({ length: steps + 1 }, (_, i) =>
      this.puzzle.letters[start.row + row * i][start.col + col * i]).join('');
  }
}
