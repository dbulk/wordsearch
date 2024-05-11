import Word from './word.js';
import Grid from './grid.js';

const appElement = document.getElementById('app');
const bigWordList = ['PLOT', 'STAIRS', 'ERRORBAR', 'AREA', 'STACKEDPLOT', 'LOGLOG', 'SEMILOGX', 'SEMILOGY', 'FPLOT', 'FIMPLICIT', 'SCATTER', 'BUBBLECHART', 'SWARMCHART', 'SPY', 'HISTOGRAM', 'SCATTERHISTOGRAM', 'BOXCHART', 'SWARMCHART', 'PIECHART', 'DONUTCHART', 'WORDCLOUD', 'BUBBLECLOUD', 'HEATMAP', 'PARALLELPLOT', 'PLOTMATRIX', 'GEOPLOT', 'GEOSCATTER', 'GEOBUBBLE', 'BAR', 'BARH', 'PARETO', 'STEM', 'STAIRS', 'POLARPLOT', 'POLARHISTOGRAM', 'POLARSCATTER', 'POLARBUBBLECHART', 'COMPASS', 'FPOLARPLOT', 'CONTOUR', 'CONTOURF', 'CONTOURSLICE', 'FCONTOUR', 'QUIVER', 'FEATHER', 'SURF', 'SURFC', 'SURFL', 'RIBBON', 'PCOLOR', 'FSURF', 'MESH', 'MESHC', 'MESHZ', 'WATERFALL', 'FMESH', 'STREAMLINE', 'STREAMSLICE', 'STREAMPARTICLES', 'STREAMRIBBON', 'STREAMTUBE', 'CONEPLOT', 'SLICE', 'ANIMATEDLINE', 'COMET', 'IMAGE', 'IMAGESC'];
const numWords = 15;
const wordList = selectRandomWords(bigWordList, numWords);
const longestWord = Math.max(...wordList.map((x) => { return x.length; }));

// todo: filter out highly similar words
// todo: keep an array of Word so I can identify hits (or just use the letters)
// todo: something still wrong with placement...need better debug tools
//    -- maybe if i put in a render method i can render attempts

const grid = new Grid(15);

if (appElement !== null) {
  for (const wordString of wordList) {
    const word = new Word(grid, wordString);
    word.findLocation();
    word.placeWord();
  }
  grid.fillUndefined();
} else {
  console.error('Could not find element with id "app"');
}

const can = document.getElementById('can') as HTMLCanvasElement;
if (can !== null) {
  const ctx = can.getContext('2d');
  if (ctx !== null) {
    const fs = grid.render(ctx, longestWord);

    for (let i = 0; i < numWords; i++) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(wordList[i], 5 + can.height, 5 + i * fs);
    }
  }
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
