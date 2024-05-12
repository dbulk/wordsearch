import type Grid from './grid.js';
import type Renderer from './renderer.js';
import type { coordinate } from './types.js';
import type WordList from './wordlist.js';

class MouseState {
  mouseCoordinate: coordinate = { x: NaN, y: NaN };
  startCoordinate: coordinate = { x: NaN, y: NaN };
  endCoordinate: coordinate = { x: NaN, y: NaN };
  pressed: boolean = false;
  private mouseInCanvas: boolean = false;
  private readonly canvas: HTMLCanvasElement;
  private readonly grid: Grid;
  private readonly gridSize: coordinate;
  private readonly wordList: WordList;
  private readonly renderer: Renderer;

  constructor (canvas: HTMLCanvasElement, grid: Grid, wordList: WordList, renderer: Renderer) {
    this.canvas = canvas;
    this.grid = grid;
    this.gridSize = renderer.gridSize();
    this.wordList = wordList;
    this.renderer = renderer;
    this.addListeners();
  }

  private addListeners (): void {
    // todo: put these in methods and clean
    // mousemove updates co-ordinate
    this.canvas.addEventListener('mousemove', (event) => {
      this.mouseCoordinate.x = event.clientX;
      this.mouseCoordinate.y = event.clientY;
    });

    this.canvas.addEventListener('mousedown', (event) => {
      if (event.clientX - 5 > this.gridSize.x || event.clientY - 5 > this.gridSize.y) {
        return;
      }
      this.pressed = true;
      this.startCoordinate = this.grid.findNearestCenter({ x: event.clientX, y: event.clientY });
    });

    window.addEventListener('mouseup', () => {
      // test letters for a word
      this.pressed = false;

      const p1 = this.grid.getIndex(this.startCoordinate);
      const p2 = this.grid.getIndex(this.endCoordinate);
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;

      const nletters = Math.max(Math.abs(dx), Math.abs(dy)) + 1;
      if (nletters === 1) {
        return;
      }
      let hitword = '';
      for (let i = 0; i < nletters; i++) {
        const x = p1.x + dx * i / (nletters - 1);
        const y = p1.y + dy * i / (nletters - 1);
        const letter = this.grid.getValue({ row: y, col: x });
        hitword += letter;
      }
      const hitwordR = hitword.split('').reverse().join('');
      // search for match
      for (const w of this.wordList.words) {
        const match = !w.found && (hitword === w.string || hitwordR === w.string);
        if (match) {
          w.found = true;
          this.renderer.update();
          return;
        }
      }
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.mouseInCanvas = false;
    });

    this.canvas.addEventListener('mouseenter', () => {
      this.mouseInCanvas = true;
    });
  }

  isMouseOverGrid (): boolean {
    return this.mouseInCanvas && this.mouseCoordinate.x < this.gridSize.x + 5 && this.mouseCoordinate.y < this.gridSize.y + 5;
  }
}
export default MouseState;
