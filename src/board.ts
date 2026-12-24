import { el } from '@dbulk/game-shell';
import { svg } from './dom.ts';
import { snapToLine } from './game.ts';
import type { Cell, Puzzle } from './puzzle.ts';

const arrows: Partial<Record<string, Cell>> = {
  ArrowUp: { row: -1, col: 0 },
  ArrowDown: { row: 1, col: 0 },
  ArrowLeft: { row: 0, col: -1 },
  ArrowRight: { row: 0, col: 1 }
};

/** Draws the letters, and reports each line that's drawn across them by pointer or keyboard */
export class Board {
  readonly element = el('div', { className: 'board', role: 'group', ariaLabel: 'Letters', tabIndex: 0 });
  private readonly onSelect: (start: Cell, end: Cell) => void;
  private size = 0;
  private lines = svg('svg');
  private cursor: Cell = { row: 0, col: 0 };
  private cursorBox = svg('rect');
  /** The line being drawn, with no pointer when it's drawn by keyboard */
  private drag: { pointer: number | null, start: Cell, end: Cell, line: SVGLineElement } | null = null;

  constructor (onSelect: (start: Cell, end: Cell) => void) {
    this.onSelect = onSelect;
    this.element.addEventListener('pointerdown', this.startDrag);
    this.element.addEventListener('pointermove', this.moveDrag);
    this.element.addEventListener('pointerup', this.endDrag);
    this.element.addEventListener('pointercancel', this.endDrag);
    this.element.addEventListener('keydown', this.pressKey);
  }

  show ({ size, letters }: Puzzle): void {
    this.size = size;
    this.drag = null;
    // One unit per cell
    this.lines = svg('svg', { viewBox: `0 0 ${size} ${size}`, 'aria-hidden': 'true' });
    this.cursorBox = svg('rect', { class: 'cursor', width: 0.9, height: 0.9, rx: 0.2 });
    this.lines.append(this.cursorBox);
    this.moveCursor({ row: 0, col: 0 });
    this.element.style.setProperty('--size', String(size));
    this.element.replaceChildren(this.lines, ...letters.flat().map(letterCell));
  }

  markFound (start: Cell, end: Cell, hue: string): void {
    this.drawLine('found', start, end).style.setProperty('--hue', hue);
  }

  private drawLine (className: string, start: Cell, end: Cell): SVGLineElement {
    const line = svg('line', { class: className, x1: start.col + 0.5, y1: start.row + 0.5 });
    moveEnd(line, end);
    this.lines.append(line);
    return line;
  }

  private cellAt (event: PointerEvent): Cell {
    const box = this.lines.getBoundingClientRect();
    const index = (offset: number): number =>
      Math.min(Math.max(Math.floor(offset * this.size), 0), this.size - 1);
    return {
      row: index((event.clientY - box.top) / box.height),
      col: index((event.clientX - box.left) / box.width)
    };
  }

  private get dragging (): boolean {
    return typeof this.drag?.pointer === 'number';
  }

  private moveCursor (cell: Cell): void {
    this.cursor = cell;
    this.cursorBox.setAttribute('x', String(cell.col + 0.05));
    this.cursorBox.setAttribute('y', String(cell.row + 0.05));
  }

  private startLine (pointer: number | null, start: Cell): void {
    this.drag = { pointer, start, end: start, line: this.drawLine('selection', start, start) };
  }

  private stretchLine (to: Cell): void {
    if (this.drag !== null) {
      this.drag.end = snapToLine(this.drag.start, to);
      moveEnd(this.drag.line, this.drag.end);
    }
  }

  private cancelLine (): void {
    this.drag?.line.remove();
    this.drag = null;
  }

  private finishLine (): void {
    if (this.drag !== null) {
      const { start, end } = this.drag;
      this.cancelLine();
      this.moveCursor(end);
      this.onSelect(start, end);
    }
  }

  private readonly startDrag = (event: PointerEvent): void => {
    if (event.button !== 0 || this.dragging) {
      return;
    }
    this.cancelLine(); // a pointer takes over from the keyboard
    this.element.setPointerCapture(event.pointerId);
    this.startLine(event.pointerId, this.cellAt(event));
  };

  private readonly moveDrag = (event: PointerEvent): void => {
    if (this.drag?.pointer === event.pointerId) {
      this.stretchLine(this.cellAt(event));
    }
  };

  private readonly endDrag = (event: PointerEvent): void => {
    if (this.drag?.pointer !== event.pointerId) {
      return;
    }
    if (event.type === 'pointerup') {
      this.finishLine();
    } else {
      this.cancelLine();
    }
  };

  private readonly pressKey = (event: KeyboardEvent): void => {
    if (this.dragging || event.ctrlKey || event.altKey || event.metaKey) {
      return;
    }
    const arrow = arrows[event.key];
    if (arrow !== undefined) {
      const move = (from: number, by: number): number => Math.min(Math.max(from + by, 0), this.size - 1);
      this.moveCursor({ row: move(this.cursor.row, arrow.row), col: move(this.cursor.col, arrow.col) });
      // The cursor roams off the line while the line snaps, which is how arrows reach a diagonal
      this.stretchLine(this.cursor);
    } else if (event.key === ' ' || event.key === 'Enter') {
      if (!event.repeat) {
        if (this.drag === null) {
          this.startLine(null, this.cursor);
        } else {
          this.finishLine();
        }
      }
    } else if (event.key === 'Escape' && this.drag !== null) {
      this.cancelLine();
    } else {
      return;
    }
    event.preventDefault();
  };
}

/** Leaves the letter for CSS to draw, as the browser's find would highlight it if it were text */
function letterCell (letter: string): HTMLSpanElement {
  const cell = el('span');
  cell.dataset.letter = letter;
  return cell;
}

function moveEnd (line: SVGLineElement, { row, col }: Cell): void {
  line.setAttribute('x2', String(col + 0.5));
  line.setAttribute('y2', String(row + 0.5));
}
