import type { coordinate, location } from './types.js';
import type WordList from './wordlist.js';
// todo: privatize methods now private

class Grid {
  size: number;
  data: string[][];
  fontSize: number = 10;
  pixelWidth: number = 0;

  constructor (size: number) {
    this.size = size;
    this.data = new Array(size);
    for (let row = 0; row < size; ++row) {
      this.data[row] = new Array(size).fill('');
    }
  }

  setValue (loc: location, value: string): void {
    this.data[loc.row][loc.col] = value;
  }

  getValue (loc: location): string {
    return this.data[loc.row][loc.col];
  }

  hasValue (loc: location): boolean {
    return this.data[loc.row][loc.col].length > 0;
  }

  fillUndefined (): void {
    for (let row = 0; row < this.size; ++row) {
      for (let col = 0; col < this.size; ++col) {
        if (!this.hasValue({ row, col })) {
          this.setValue({ row, col }, generateRandomLetter());
        }
      }
    }
  }

  grow (): void {
    for (let row = 0; row < this.size; ++row) {
      this.data[row].push('');
    }
    this.size++;
    const arr = new Array(this.size).fill('') as string[];
    this.data.push(arr);
  }

  findNearestCenter (pt: coordinate): coordinate {
    let x = Math.round((pt.x + this.fontSize / 2) / this.fontSize);
    let y = Math.round((pt.y + this.fontSize / 2) / this.fontSize);
    x = Math.min(Math.max(x, 0), this.size);
    y = Math.min(Math.max(y, 0), this.size);

    return ({
      x: x * this.fontSize - this.fontSize / 2,
      y: y * this.fontSize - this.fontSize / 2
    });
  }

  getIndex (pt: coordinate): coordinate {
    return ({ x: pt.x / this.fontSize - 0.5, y: pt.y / this.fontSize - 0.5 });
  }

  getXY (loc: location): coordinate {
    return ({ x: (loc.col + 0.5) * this.fontSize, y: (loc.row + 0.5) * this.fontSize });
  }

  getImage (wordList: WordList): ImageData {
    const can = document.createElement('canvas');
    const ctx = can.getContext('2d');
    if (ctx === null) {
      return new ImageData(0, 0);
    }

    this.fontSize = this.calculateFontSize(ctx);
    ctx.font = `${this.fontSize}px monospace`;
    ctx.canvas.width = this.size * this.fontSize;
    ctx.canvas.height = this.size * this.fontSize;
    ctx.canvas.style.width = ctx.canvas.width + 'px';
    ctx.canvas.style.height = ctx.canvas.height + 'px';

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let row = 0; row < this.size; row++) {
      for (let col = 0; col < this.size; col++) {
        const letter = this.hasValue({ row, col }) ? this.getValue({ row, col }) : '_';
        ctx.fillText(letter, col * this.fontSize + this.fontSize / 2, row * this.fontSize + this.fontSize / 2);
      }
    }
    ctx.strokeRect(1.5, 1.5, ctx.canvas.height - 3, ctx.canvas.height - 3);

    for (const w of wordList.words) {
      if (w.found) {
        const p1 = this.getXY(w.location);
        const p2 = this.getXY(w.endLocation);

        ctx.strokeStyle = 'rgb(0,255,0,0.3)';
        ctx.lineWidth = 15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }
    return ctx.getImageData(0, 0, can.width, can.height);
  }

  getLettersFromSelection (p1: coordinate, p2: coordinate): string {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const nletters = Math.max(Math.abs(dx), Math.abs(dy)) + 1;
    if (nletters === 1) {
      return '';
    }
    let word = '';
    for (let i = 0; i < nletters; i++) {
      const x = p1.x + dx * i / (nletters - 1);
      const y = p1.y + dy * i / (nletters - 1);
      const letter = this.getValue({ row: y, col: x });
      word += letter;
    }
    return word;
  }

  private calculateFontSize (ctx: CanvasRenderingContext2D): number {
    const sampleChar = '0';
    const sampleWidth = ctx.measureText(sampleChar).width;
    const maxWidth = ctx.canvas.width / this.size;
    const maxHeight = ctx.canvas.height / this.size;
    return Math.min(maxWidth, maxHeight, sampleWidth) * 3;
  }
}
const generateRandomLetter = (): string => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return alphabet.charAt(Math.floor(Math.random() * alphabet.length));
};
export default Grid;
