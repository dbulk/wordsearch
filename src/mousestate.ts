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
    this.canvas.addEventListener('mousemove', (event) => {
      this.mouseCoordinate.x = event.offsetX;
      this.mouseCoordinate.y = event.offsetY;
    });

    this.canvas.addEventListener('mousedown', (event) => {
      if (!this.isMouseOverGrid()) {
        return;
      }
      this.pressed = true;
      this.startCoordinate = this.grid.findNearestCenter({ x: event.offsetX, y: event.offsetY });
    });

    window.addEventListener('mouseup', () => {
      this.pressed = false;
      const p1 = this.grid.getIndex(this.startCoordinate);
      const p2 = this.grid.getIndex(this.endCoordinate);
      const hitword = this.grid.getLettersFromSelection(p1, p2);
      if (this.wordList.detectMatch(hitword)) {
        this.renderer.update();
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
