import type Grid from './grid.js';

enum Orientation {
  horizontal,
  vertical,
  diagDown,
  diagUp
}

interface location {
  row: number
  col: number
}

class Word {
  string: string;
  grid: Grid;
  found: boolean = false;
  private orientation: Orientation = Orientation.horizontal;
  private isBackward: boolean = false;
  private maxRow: number = 0;
  private maxColumn: number = 0;
  private readonly length: number;
  location: location = { row: -1, col: -1 };
  endLocation: location = { row: -1, col: -1 };

  constructor (grid: Grid, string: string) {
    this.string = string;
    this.grid = grid;
    this.length = string.length;
    this.chooseNewOrientation();
  }

  findLocation (): void {
    let attempts1 = 0;
    let attempts2 = 0;
    while (this.length > this.grid.size) {
      this.grid.grow();
    }
    while (true) {
      attempts1++;
      const startRow = Math.floor(Math.random() * this.maxRow) +
          (this.orientation === Orientation.diagUp
            ? (this.string.length - 1)
            : 0);
      const startCol = Math.floor(Math.random() * this.maxColumn);
      if (this.isValidLocation({ row: startRow, col: startCol })) {
        this.location = { row: startRow, col: startCol };
        return;
      }

      if (attempts1 > 1000) {
        // tried 1000 times, pick new params
        attempts2++;
        if (attempts2 > 10) {
          // tried 10 params, grow the grid
          this.grid.grow();
          attempts2 = 0;
        }
        this.chooseNewOrientation();
        attempts1 = 0;
      }
    }
  }

  private getIncrementFunction (): (l: location) => void {
    let increment;
    switch (this.orientation) {
      case Orientation.horizontal: {
        increment = (loc: location) => { loc.col += 1; };
        break;
      }
      case Orientation.vertical: {
        increment = (loc: location) => { loc.row += 1; };
        break;
      }
      case Orientation.diagUp: {
        increment = (loc: location) => { loc.row -= 1; loc.col += 1; };
        break;
      }
      case Orientation.diagDown: {
        increment = (loc: location) => { loc.row += 1; loc.col += 1; };
        break;
      }
    }
    return increment;
  }

  private isValidLocation (loc: location): boolean {
    const inc = this.getIncrementFunction();
    for (let ind = 0; ind < this.length; ++ind) {
      const letter = this.string[this.isBackward ? (this.length - ind - 1) : ind];

      if (this.grid.hasValue(loc.row, loc.col) && this.grid.getValue(loc.row, loc.col) !== letter) {
        return false;
      }
      this.endLocation = { row: loc.row, col: loc.col };
      inc(loc);
    }
    return true;
  }

  private randOrientation (): Orientation {
    const orientations = Object.values(Orientation) as Orientation[];
    const randomIndex = Math.floor(Math.random() * orientations.length / 2);
    return orientations[randomIndex + orientations.length / 2];
  }

  private chooseNewOrientation (): void {
    this.orientation = this.randOrientation();
    this.isBackward = Math.random() > 0.5;
    this.maxRow = this.grid.size - (this.orientation === Orientation.horizontal ? 0 : (this.string.length - 1));
    this.maxColumn = this.grid.size - (this.orientation === Orientation.vertical ? 0 : (this.string.length - 1));
  }

  placeWord (): void {
    const inc = this.getIncrementFunction();
    const loc = { row: this.location.row, col: this.location.col };
    for (let ind = 0; ind < this.length; ++ind) {
      const letter = this.string[this.isBackward ? (this.length - ind - 1) : ind];
      this.grid.setValue(loc.row, loc.col, letter);
      inc(loc);
    }
  }
}

export default Word;
