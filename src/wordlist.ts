import type Grid from './grid.js';
import Word from './word.js';
const bigWordList = ['PLOT', 'STAIRS', 'ERRORBAR', 'AREA', 'STACKEDPLOT', 'LOGLOG', 'SEMILOGX', 'SEMILOGY', 'FPLOT', 'FIMPLICIT', 'SCATTER', 'BUBBLECHART', 'SWARMCHART', 'SPY', 'HISTOGRAM', 'SCATTERHISTOGRAM', 'BOXCHART', 'SWARMCHART', 'PIECHART', 'DONUTCHART', 'WORDCLOUD', 'BUBBLECLOUD', 'HEATMAP', 'PARALLELPLOT', 'PLOTMATRIX', 'GEOPLOT', 'GEOSCATTER', 'GEOBUBBLE', 'BAR', 'BARH', 'PARETO', 'STEM', 'STAIRS', 'POLARPLOT', 'POLARHISTOGRAM', 'POLARSCATTER', 'POLARBUBBLECHART', 'COMPASS', 'FPOLARPLOT', 'CONTOUR', 'CONTOURF', 'CONTOURSLICE', 'FCONTOUR', 'QUIVER', 'FEATHER', 'SURF', 'SURFC', 'SURFL', 'RIBBON', 'PCOLOR', 'FSURF', 'MESH', 'MESHC', 'MESHZ', 'WATERFALL', 'FMESH', 'STREAMLINE', 'STREAMSLICE', 'STREAMPARTICLES', 'STREAMRIBBON', 'STREAMTUBE', 'CONEPLOT', 'SLICE', 'ANIMATEDLINE', 'COMET', 'IMAGE', 'IMAGESC'];
const numWords = 15;

class WordList {
  private readonly grid: Grid;
  words: Word[] = [];

  constructor (grid: Grid) {
    this.grid = grid;

    const wordStringList = selectRandomWords(bigWordList, numWords);
    wordStringList.sort();

    for (const wordString of wordStringList) {
      this.words.push(new Word(grid, wordString));
    }
  }

  getImage (fontSize: number, height: number): ImageData {
    const can = document.createElement('canvas');
    const ctx = can.getContext('2d');
    if (ctx === null) {
      return new ImageData(0, 0);
    }

    ctx.font = `${fontSize}px monospace`;
    // first round for estimate
    let maxWidth = 0;
    for (const w of this.words) {
      const width = ctx.measureText(w.string).width;
      maxWidth = Math.max(maxWidth, width);
    }

    ctx.canvas.width = maxWidth;
    ctx.canvas.height = height;
    ctx.canvas.style.width = maxWidth + 'px';
    ctx.canvas.style.height = height + 'px';

    // second round with actuals
    const widths = [];
    for (const w of this.words) {
      const width = ctx.measureText(w.string).width;
      widths.push(width);
    }

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    for (let i = 0; i < this.words.length; i++) {
      ctx.fillText(this.words[i].string, 5, 2 + i * fontSize);
      if (this.words[i].found) {
        const y = 2 + (i + 0.25) * fontSize;
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#284283';
        ctx.beginPath();
        ctx.moveTo(5, y);
        ctx.lineTo(5 + widths[i], y);
        ctx.stroke();
      }
    }
    return ctx.getImageData(0, 0, can.width, can.height);
  }

  detectMatch (word: string): boolean {
    if (word.length === 0) {
      return false;
    }
    const rword = word.split('').reverse().join('');
    // search for match
    for (const w of this.words) {
      const match = !w.found && (word === w.string || rword === w.string);
      if (match) {
        w.found = true;
        return true;
      }
    }
    return false;
  }

  getNumberOfRemainingWords (): number {
    let n = 0;
    for (const w of this.words) {
      if (!w.found) {
        n++;
      }
    }
    return n;
  }
}
function selectRandomWords (wordArray: string [], numberOfWords: number): string [] {
  const selectedWords: string[] = [];
  const selectedIndices = new Set();

  // Ensure numberOfWords is not greater than the array length
  numberOfWords = Math.min(numberOfWords, wordArray.length);

  const isSubstringMatch = (testword: string): boolean => {
    for (const w of selectedWords) {
      if (w.includes(testword) || testword.includes(w)) {
        return true;
      }
    }
    return false;
  };
    // Select words without replacement
  while (selectedWords.length < numberOfWords) {
    const randomIndex = Math.floor(Math.random() * wordArray.length);
    if (!selectedIndices.has(randomIndex)) {
      const thisword = wordArray[randomIndex];
      // check for other words that are partial matches
      if (isSubstringMatch(thisword)) {
        continue;
      }
      selectedIndices.add(randomIndex);
      selectedWords.push(wordArray[randomIndex]);
    }
  }

  return selectedWords;
}

export default WordList;
