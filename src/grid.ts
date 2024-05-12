class Grid {
  size: number;
  data: string[][];
  private fontSize: number = 10;

  constructor (size: number) {
    this.size = size;
    this.data = new Array(size);
    for (let row = 0; row < size; ++row) {
      this.data[row] = new Array(size).fill('');
    }
  }

  setValue (row: number, col: number, value: string): void {
    this.data[row][col] = value;
  }

  getValue (row: number, col: number): string {
    return this.data[row][col];
  }

  hasValue (row: number, col: number): boolean {
    return this.data[row][col].length > 0;
  }

  fillUndefined (): void {
    for (let row = 0; row < this.size; ++row) {
      for (let col = 0; col < this.size; ++col) {
        if (!this.hasValue(row, col)) {
          this.setValue(row, col, generateRandomLetter());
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

  findNearestCenter (x: number, y: number) {
    x = Math.round((x + this.fontSize / 2) / this.fontSize);
    y = Math.round((y + this.fontSize / 2) / this.fontSize);
    x = Math.min(Math.max(x, 0), this.size);
    y = Math.min(Math.max(y, 0), this.size);

    return ({
      x: x * this.fontSize - this.fontSize / 2,
      y: y * this.fontSize - this.fontSize / 2
    });
  }

  getIndex (x: number, y: number) {
    return ({ x: x / this.fontSize - 0.5, y: y / this.fontSize - 0.5 });
  }

  getXY (x: number, y: number) {
    return ({ x: (x + 0.5) * this.fontSize, y: (y + 0.5) * this.fontSize });
  }

  render (ctx: CanvasRenderingContext2D, longestWord: number): number {
    this.fontSize = this.calculateFontSize(ctx);
    ctx.font = `${this.fontSize}px monospace`;

    ctx.canvas.width = this.size * this.fontSize + (longestWord * this.fontSize) / 2;
    ctx.canvas.height = this.size * this.fontSize;
    ctx.canvas.style.width = ctx.canvas.width + 'px';
    ctx.canvas.style.height = ctx.canvas.height + 'px';

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < this.size; i++) {
      for (let j = 0; j < this.size; j++) {
        const letter = this.hasValue(i, j) ? this.getValue(i, j) : '_';
        ctx.fillText(letter, j * this.fontSize + this.fontSize / 2, i * this.fontSize + this.fontSize / 2);
      }
    }
    ctx.strokeRect(1.5, 1.5, ctx.canvas.height - 3, ctx.canvas.height - 3);
    return this.fontSize;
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
