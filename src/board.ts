import { el, svg } from './dom.ts';
import { snapToLine } from './game.ts';
import type { Cell, Puzzle } from './puzzle.ts';

/** Draws the letters, and reports each line that's dragged across them */
export class Board {
  readonly element = el('div', { className: 'board', role: 'group', ariaLabel: 'Letters' });
  private readonly onSelect: (start: Cell, end: Cell) => void;
  private size = 0;
  private lines = svg('svg');
  private drag: { pointer: number, start: Cell, end: Cell, line: SVGLineElement } | null = null;

  constructor (onSelect: (start: Cell, end: Cell) => void) {
    this.onSelect = onSelect;
    this.element.addEventListener('pointerdown', this.startDrag);
    this.element.addEventListener('pointermove', this.moveDrag);
    this.element.addEventListener('pointerup', this.endDrag);
    this.element.addEventListener('pointercancel', this.endDrag);
  }

  show ({ size, letters }: Puzzle): void {
    this.size = size;
    this.drag = null;
    // One unit per cell
    this.lines = svg('svg', { viewBox: `0 0 ${size} ${size}`, 'aria-hidden': 'true' });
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

  private readonly startDrag = (event: PointerEvent): void => {
    if (this.drag !== null || event.button !== 0) {
      return;
    }
    const start = this.cellAt(event);
    this.element.setPointerCapture(event.pointerId);
    this.drag = { pointer: event.pointerId, start, end: start, line: this.drawLine('selection', start, start) };
  };

  private readonly moveDrag = (event: PointerEvent): void => {
    if (this.drag?.pointer === event.pointerId) {
      this.drag.end = snapToLine(this.drag.start, this.cellAt(event));
      moveEnd(this.drag.line, this.drag.end);
    }
  };

  private readonly endDrag = (event: PointerEvent): void => {
    if (this.drag?.pointer !== event.pointerId) {
      return;
    }
    const { start, end, line } = this.drag;
    this.drag = null;
    line.remove();
    if (event.type === 'pointerup') {
      this.onSelect(start, end);
    }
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
