import Grid from './grid.js';
import Renderer from './renderer.js';
import WordList from './wordlist.js';

const appElement = document.getElementById('app');

const grid = new Grid(15);

const wordList = new WordList(grid);

// todo: refactorS
// todo: less cheap render of hit
// todo: move the thing that shows the already hit words into a remake of the image, doesn't need to be done in the loop

if (appElement !== null) {
  for (const word of wordList.words) {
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
    const renderer = new Renderer(ctx);

    const gridImage = grid.getImage();
    let listImage = wordList.getImage(grid.fontSize, gridImage.height);

    can.width = gridImage.width + listImage.width;
    can.height = gridImage.height;
    ctx.canvas.style.width = can.width + 'px';
    ctx.canvas.style.height = can.height + 'px';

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

      const { x, y } = grid.findNearestCenter({ x: event.clientX, y: event.clientY });
      mouseState.initX = x;
      mouseState.initY = y;
    });
    window.addEventListener('mouseup', () => {
      // test letters for a word
      mouseState.pressed = false;

      const p1 = grid.getIndex({ x: mouseState.initX, y: mouseState.initY });
      const p2 = grid.getIndex({ x: mouseState.finalX, y: mouseState.finalY });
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
        const letter = grid.getValue({ row: y, col: x });
        hitword += letter;
      }
      const hitwordR = hitword.split('').reverse().join('');
      // search for match
      for (const w of wordList.words) {
        const match = !w.found && (hitword === w.string || hitwordR === w.string);
        if (match) {
          w.found = true;
          listImage = wordList.getImage(grid.fontSize, gridImage.height);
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
      ctx.putImageData(gridImage, 0, 0);
      ctx.putImageData(listImage, gridImage.width, 0);

      // render mouse location with a circle
      can.style.cursor = mouseLocation.x < can.height + 5 ? 'none' : '';
      if (mouseState.pressed) {
        // find nearest grid co-ordinate
        ctx.strokeStyle = 'rgb(0,0,0,0.3)';
        ctx.lineWidth = 20;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mouseState.initX, mouseState.initY);
        let { x, y } = grid.findNearestCenter({ x: mouseLocation.x, y: mouseLocation.y });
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

      for (const w of wordList.words) {
        if (w.found) {
          const p1 = grid.getXY(w.location);
          const p2 = grid.getXY(w.endLocation);

          ctx.strokeStyle = 'rgb(0,255,0,0.3)';
          ctx.lineWidth = 15;
          ctx.lineCap = 'round';
          ctx.beginPath();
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
