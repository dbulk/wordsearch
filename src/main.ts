import Word from './word.js';
import Grid from './grid.js';

const appElement = document.getElementById('app');
const bigWordList = ['PLOT', 'STAIRS', 'ERRORBAR', 'AREA', 'STACKEDPLOT', 'LOGLOG', 'SEMILOGX', 'SEMILOGY', 'FPLOT', 'FIMPLICIT', 'SCATTER', 'BUBBLECHART', 'SWARMCHART', 'SPY', 'HISTOGRAM', 'SCATTERHISTOGRAM', 'BOXCHART', 'SWARMCHART', 'PIECHART', 'DONUTCHART', 'WORDCLOUD', 'BUBBLECLOUD', 'HEATMAP', 'PARALLELPLOT', 'PLOTMATRIX', 'GEOPLOT', 'GEOSCATTER', 'GEOBUBBLE', 'BAR', 'BARH', 'PARETO', 'STEM', 'STAIRS', 'POLARPLOT', 'POLARHISTOGRAM', 'POLARSCATTER', 'POLARBUBBLECHART', 'COMPASS', 'FPOLARPLOT', 'CONTOUR', 'CONTOURF', 'CONTOURSLICE', 'FCONTOUR', 'QUIVER', 'FEATHER', 'SURF', 'SURFC', 'SURFL', 'RIBBON', 'PCOLOR', 'FSURF', 'MESH', 'MESHC', 'MESHZ', 'WATERFALL', 'FMESH', 'STREAMLINE', 'STREAMSLICE', 'STREAMPARTICLES', 'STREAMRIBBON', 'STREAMTUBE', 'CONEPLOT', 'SLICE', 'ANIMATEDLINE', 'COMET', 'IMAGE', 'IMAGESC'];
const numWords = 15;
const wordList = selectRandomWords(bigWordList, numWords);
const longestWord = Math.max(...wordList.map((x) => { return x.length; }));

const grid = new Grid(15);
wordList.sort();
const words: Word[] = [];
for (const wordString of wordList) {
  words.push(new Word(grid, wordString));
}

// todo: render crossouts
// todo: refactorS
// todo: less cheap render
// todo: offscreen canvas for better performance of hit?

if (appElement !== null) {
  for (const word of words) {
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

    const img = ctx.getImageData(0, 0, can.width, can.height);
    const mouseLocation = { x: -1000, y: -1000 };
    const mouseState = { pressed: false, initX: 0, initY: 0, finalX: 0, finalY: 0, showSpecialCursor: true };

    can.addEventListener('mousemove', (event) => {
      mouseLocation.x = event.clientX;
      mouseLocation.y = event.clientY;
    });
    can.addEventListener('mousedown', (event) => {
      if (event.clientX - 5 > can.height || event.clientY - 5 > can.height) {
        return;
      }
      mouseState.pressed = true;

      const { x, y } = grid.findNearestCenter(event.clientX, event.clientY);
      mouseState.initX = x;
      mouseState.initY = y;
    });
    window.addEventListener('mouseup', () => {
      // test letters for a word
      mouseState.pressed = false;

      const p1 = grid.getIndex(mouseState.initX, mouseState.initY);
      const p2 = grid.getIndex(mouseState.finalX, mouseState.finalY);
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
        const letter = grid.getValue(y, x);
        hitword += letter;
      }
      const hitwordR = hitword.split('').reverse().join('');
      // search for match
      for (const w of words) {
        const match = !w.found && (hitword === w.string || hitwordR === w.string);
        if (match) {
          w.found = true;
          return;
        }
      }
    });
    can.addEventListener('mouseleave', () => {
      mouseState.showSpecialCursor = false;
    });

    can.addEventListener('mouseenter', () => {
      mouseState.showSpecialCursor = true;
    });

    const drawLoop = (): void => {
      ctx.clearRect(0, 0, can.width, can.height);
      ctx.putImageData(img, 0, 0);

      // render mouse location with a circle
      can.style.cursor = mouseLocation.x < can.height + 5 ? 'none' : '';
      if (mouseState.pressed) {
        // find nearest grid co-ordinate
        ctx.strokeStyle = 'rgb(0,0,0,0.3)';
        ctx.lineWidth = 20;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mouseState.initX, mouseState.initY);
        let { x, y } = grid.findNearestCenter(mouseLocation.x, mouseLocation.y);
        const dx = x - mouseState.initX;
        const dy = y - mouseState.initY;

        const angle = Math.atan2(dy, dx);
        const rangle = Math.PI / 4;
        const rounded = Math.abs(Math.round(angle / rangle) * rangle);
        const eps = 1e-5;

        if (Math.abs(rounded) < eps || Math.abs(rounded - Math.PI) < eps) {
          y = mouseState.initY;
        } else if (Math.abs(rounded - Math.PI / 2) < eps) {
          x = mouseState.initX;
        } else {
          const d = Math.min(Math.abs(dx), Math.abs(dy));
          x = mouseState.initX + Math.sign(dx) * d;
          y = mouseState.initY + Math.sign(dy) * d;
        }
        mouseState.finalX = x;
        mouseState.finalY = y;
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        if (mouseLocation.x < can.height + 5 && mouseState.showSpecialCursor) {
          // mouse cursor
          ctx.fillStyle = 'rgb(0,0,0,0.3)';
          ctx.beginPath();
          ctx.arc(mouseLocation.x, mouseLocation.y, 10, 0, 2 * Math.PI);
          ctx.fill();
        }
      }

      for (const w of words) {
        if (w.found) {
          const i1 = w.location;
          const p1 = grid.getXY(i1.col, i1.row);
          const i2 = w.endLocation;
          const p2 = grid.getXY(i2.col, i2.row);

          ctx.strokeStyle = 'rgb(0,255,0,0.3)';
          ctx.lineWidth = 15;
          ctx.lineCap = 'round';
          ctx.beginPath();
          console.log(i1, i2, p1, p2);
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
      requestAnimationFrame(drawLoop);
    };
    drawLoop();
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
