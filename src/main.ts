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
function randOrientation (): Orientation {
  const orientations = Object.values(Orientation) as Orientation[];
  const randomIndex = Math.floor(Math.random() * orientations.length);
  return orientations[randomIndex];
}

const gridSize = [longestWord, longestWord];

const grid = new Array(gridSize[0]);
for (let row = 0; row < gridSize[0]; ++row) {
  grid[row] = new Array(gridSize[1]);
}

if (appElement !== null) {
  for (const word of wordList) {
    let o = randOrientation();
    const isBackward = Math.random() > 0.5;

    let maxRow = gridSize[0] - (o === Orientation.horizontal ? 0 : word.length);
    let maxColumn = gridSize[1] - (o === Orientation.vertical ? 0 : word.length);

    // find a good location
    let locationFound = false;
    let startRow = 0;
    let startCol = 0;
    let attempts = 0;

    while (!locationFound) {
      startRow = Math.floor(Math.random() * maxRow);
      startCol = Math.floor(Math.random() * maxColumn);

      if (o === Orientation.diagUp) {
        startRow += word.length - 1;
      }
      const loc = [startRow, startCol];
      let letterIndex = 0;
      while (letterIndex < word.length) {
        const letter = word[isBackward ? (word.length - letterIndex - 1) : letterIndex];
        if (grid[loc[0]][loc[1]] !== undefined && grid[loc[0]][loc[1]] !== letter) {
          break;
        }

        loc[0] += o === Orientation.horizontal
          ? 0
          : o === Orientation.diagUp ? -1 : 1;
        loc[1] += o === Orientation.vertical ? 0 : 1;
        letterIndex++;
      }
      if (letterIndex === word.length) {
        locationFound = true;
      }
      if (attempts > 500) {
        o = randOrientation();
        // grow the grid...
        for (let row = 0; row < gridSize[0]; ++row) {
          grid[row].push(undefined);
        }
        gridSize[0]++;
        gridSize[1]++;
        grid.push(new Array(gridSize[1]));

        maxRow = gridSize[0] - (o === Orientation.horizontal ? 0 : word.length);
        maxColumn = gridSize[1] - (o === Orientation.vertical ? 0 : word.length);
        attempts = 0;
      }
      attempts++;
    }

    const loc = [startRow, startCol];
    for (let letterIndex = 0; letterIndex < word.length; ++letterIndex) {
      const letter = word[isBackward ? (word.length - letterIndex - 1) : letterIndex];
      grid[loc[0]][loc[1]] = letter;

      loc[0] += o === Orientation.horizontal
        ? 0
        : o === Orientation.diagUp ? -1 : 1;
      loc[1] += o === Orientation.vertical ? 0 : 1;
    }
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
        ctx.fillText(grid[i][j] as string, j * fontSize + fontSize / 2, i * fontSize + fontSize/2);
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
  return Math.min(maxWidth, maxHeight, sampleWidth)*3;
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
