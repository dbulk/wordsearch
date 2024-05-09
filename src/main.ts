const appElement = document.getElementById('app');
const bigWordList = ['PLOT', 'STAIRS', 'ERRORBAR', 'AREA', 'STACKEDPLOT', 'LOGLOG', 'SEMILOGX', 'SEMILOGY', 'FPLOT', 'FIMPLICIT', 'SCATTER', 'BUBBLECHART', 'SWARMCHART', 'SPY', 'HISTOGRAM', 'SCATTERHISTOGRAM', 'BOXCHART', 'SWARMCHART', 'PIECHART', 'DONUTCHART', 'WORDCLOUD', 'BUBBLECLOUD', 'HEATMAP', 'PARALLELPLOT', 'PLOTMATRIX', 'GEOPLOT', 'GEOSCATTER', 'GEOBUBBLE', 'BAR', 'BARH', 'PARETO', 'STEM', 'STAIRS', 'POLARPLOT', 'POLARHISTOGRAM', 'POLARSCATTER', 'POLARBUBBLECHART', 'COMPASS', 'FPOLARPLOT', 'CONTOUR', 'CONTOURF', 'CONTOURSLICE', 'FCONTOUR', 'QUIVER', 'FEATHER', 'SURF', 'SURFC', 'SURFL', 'RIBBON', 'PCOLOR', 'FSURF', 'MESH', 'MESHC', 'MESHZ', 'WATERFALL', 'FMESH', 'STREAMLINE', 'STREAMSLICE', 'STREAMPARTICLES', 'STREAMRIBBON', 'STREAMTUBE', 'CONEPLOT', 'SLICE', 'ANIMATEDLINE', 'COMET', 'IMAGE', 'IMAGESC'];
const numWords = 10;
const wordList = selectRandomWords(bigWordList, numWords);
const longestWord = Math.max(...wordList.map((x) => { return x.length; }));
enum Orientation {
  horizontal,
  vertical,
  diagDown,
  diagUp
}

const gridSize = [Math.max(longestWord, 15), Math.max(longestWord, 15)];
const grid = new Array(gridSize[0]);
for (let row = 0; row < gridSize[0]; ++row) {
  grid[row] = new Array(gridSize[1]);
}

interface location {
  row: number
  col: number
}

class Word {
  string: string;
  private orientation: Orientation = Orientation.horizontal;
  private isBackward: boolean = false;
  private maxRow: number = 0;
  private maxColumn: number = 0;
  private readonly length: number;
  private location: location = { row: -1, col: -1 };

  constructor (string: string) {
    this.string = string;
    this.length = string.length;
    this.chooseNewOrientation();
  }

  findLocation (): void {
    let attempts1 = 0;
    let attempts2 = 0;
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
          for (let row = 0; row < gridSize[0]; ++row) {
            grid[row].push(undefined);
          }
          gridSize[0]++;
          gridSize[1]++;
          grid.push(new Array(gridSize[1]));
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
      if (grid[loc.row][loc.col] !== undefined && grid[loc.row][loc.col] !== letter) {
        return false;
      }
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
    this.maxRow = gridSize[0] - (this.orientation === Orientation.horizontal ? 0 : this.string.length);
    this.maxColumn = gridSize[1] - (this.orientation === Orientation.vertical ? 0 : this.string.length);
  }

  placeWord (): void {
    const inc = this.getIncrementFunction();
    const loc = { row: this.location.row, col: this.location.col };
    for (let ind = 0; ind < this.length; ++ind) {
      const letter = this.string[this.isBackward ? (this.length - ind - 1) : ind];
      grid[loc.row][loc.col] = letter;
      inc(loc);
    }
  }
}

if (appElement !== null) {
  for (const wordString of wordList) {
    const word = new Word(wordString);
    word.findLocation();
    word.placeWord();
  }

  // now fill remaining undefined
  for (let row = 0; row < grid.length; ++row) {
    for (let col = 0; col < grid[row].length; ++col) {
      if (grid[row][col] === undefined) {
        grid[row][col] = generateRandomLetter();
      }
    }
  }
} else {
  console.error('Could not find element with id "app"');
}
const can = document.getElementById('can') as HTMLCanvasElement;
if (can !== null) {
  const ctx = can.getContext('2d');
  if (ctx !== null) {
    const fontSize = calculateFontSize(ctx, grid);
    ctx.font = `${fontSize}px monospace`;
    const numRows = grid.length;
    const numCols = grid.reduce((max: number, row) => Math.max(max, row.length), 0);
    can.width = numCols * fontSize;
    can.height = numRows * fontSize;
    can.style.width = can.width + 'px';
    can.style.height = can.height + 'px';

    ctx.clearRect(0, 0, can.width, can.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < numRows; i++) {
      for (let j = 0; j < grid[i].length; j++) {
        ctx.fillText(grid[i][j] as string, j * fontSize + fontSize / 2, i * fontSize + fontSize / 2);
      }
    }
  }
}

function calculateFontSize (ctx: CanvasRenderingContext2D, grid: string[][]): number {
  const sampleChar = '0';
  const numCols = grid.reduce((max, row) => Math.max(max, row.length), 0);
  const numRows = grid.length;
  const sampleWidth = ctx.measureText(sampleChar).width;
  const maxWidth = ctx.canvas.width / numCols;
  const maxHeight = ctx.canvas.height / numRows;
  return Math.min(maxWidth, maxHeight, sampleWidth) * 3;
}

function generateRandomLetter (): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return alphabet.charAt(Math.floor(Math.random() * alphabet.length));
}

function selectRandomWords (wordArray: string [], numberOfWords: number): string [] {
  const selectedWords = [];
  const selectedIndices = new Set();

  // Ensure numberOfWords is not greater than the array length
  numberOfWords = Math.min(numberOfWords, wordArray.length);

  // Select words without replacement
  while (selectedIndices.size < numberOfWords) {
    const randomIndex = Math.floor(Math.random() * wordArray.length);
    if (!selectedIndices.has(randomIndex)) {
      selectedIndices.add(randomIndex);
      selectedWords.push(wordArray[randomIndex]);
    }
  }

  return selectedWords;
}
