// renderer
// maybe it has a grid size, it has the canvas and context
// it has the image for the grid

import type Grid from './grid';
import type MouseState from './mousestate';
import { type coordinate } from './types';
import type WordList from './wordlist';

class Renderer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly grid: Grid;
  private readonly wordList: WordList;
  private gridImage!: ImageData;
  private listImage!: ImageData;
  private wordsRemaining: number = NaN;

  constructor (ctx: CanvasRenderingContext2D, grid: Grid, wordList: WordList) {
    this.ctx = ctx;
    this.grid = grid;
    this.wordList = wordList;
    this.update();
    this.ctx.canvas.width = this.gridImage.width + this.listImage.width;
    this.ctx.canvas.height = this.gridImage.height;
    this.ctx.canvas.style.width = this.ctx.canvas.width + 'px';
    this.ctx.canvas.style.height = this.ctx.canvas.height + 'px';
  }

  update (): void {
    this.gridImage = this.grid.getImage(this.wordList);
    this.listImage = this.wordList.getImage(this.grid.fontSize, this.gridImage.height);
    this.wordsRemaining = this.wordList.getNumberOfRemainingWords();
  }

  gridSize (): coordinate {
    return { x: this.gridImage.width, y: this.gridImage.height };
  }

  draw (mouseState: MouseState): void {
    const drawLoop = (): void => {
      this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
      this.ctx.putImageData(this.gridImage, 0, 0);
      this.ctx.putImageData(this.listImage, this.gridImage.width, 0);

      // render mouse location with a circle
      this.ctx.canvas.style.cursor = mouseState.isMouseOverGrid() ? 'none' : '';
      if (mouseState.pressed) {
        // find nearest grid co-ordinate
        this.ctx.strokeStyle = 'rgb(0,0,0,0.3)';
        this.ctx.lineWidth = 20;
        this.ctx.lineCap = 'round';
        this.ctx.beginPath();
        this.ctx.moveTo(mouseState.startCoordinate.x, mouseState.startCoordinate.y);
        let { x, y } = this.grid.findNearestCenter(mouseState.mouseCoordinate);
        const dx = x - mouseState.startCoordinate.x;
        const dy = y - mouseState.startCoordinate.y;

        const angle = Math.atan2(dy, dx);
        const rangle = Math.PI / 4;
        const rounded = Math.abs(Math.round(angle / rangle) * rangle);
        const eps = 1e-5;

        if (Math.abs(rounded) < eps || Math.abs(rounded - Math.PI) < eps) {
          y = mouseState.startCoordinate.y;
        } else if (Math.abs(rounded - Math.PI / 2) < eps) {
          x = mouseState.startCoordinate.x;
        } else {
          const d = Math.min(Math.abs(dx), Math.abs(dy));
          x = mouseState.startCoordinate.x + Math.sign(dx) * d;
          y = mouseState.startCoordinate.y + Math.sign(dy) * d;
        }
        mouseState.endCoordinate.x = x;
        mouseState.endCoordinate.y = y;
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
      } else {
        if (mouseState.isMouseOverGrid()) {
          // mouse cursor
          this.ctx.fillStyle = 'rgb(0,0,0,0.3)';
          this.ctx.beginPath();
          this.ctx.arc(mouseState.mouseCoordinate.x, mouseState.mouseCoordinate.y, 10, 0, 2 * Math.PI);
          this.ctx.fill();
        }
      }

      if (this.wordsRemaining === 0) {
        // show win screen
      } else {
        requestAnimationFrame(drawLoop);
      }
    };
    drawLoop();
  }
}

export default Renderer;
