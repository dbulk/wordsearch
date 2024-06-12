import Grid from './grid.js';
import MouseState from './mousestate.js';
import Renderer from './renderer.js';
import WordList from './wordlist.js';

const appElement = document.getElementById('app');
const grid = new Grid(15);
const wordList = new WordList(grid);

// todo: win screen with start over control
// todo: consider border around letters
// todo: mobile friendly

if (appElement !== null) {
  for (const word of wordList.words) {
    word.findLocation();
    word.placeWord();
  }
  grid.fillUndefined();
  const can = document.createElement('canvas');
  can.style.margin = 'auto';
  can.style.display = 'block';
  can.style.touchAction = 'none';

  appElement.appendChild(can);
  const ctx = can.getContext('2d');
  if (ctx !== null) {
    const renderer = new Renderer(ctx, grid, wordList);
    const mousestate = new MouseState(can, grid, wordList, renderer);
    renderer.draw(mousestate);
  }
} else {
  console.error('Could not find element with id "app"');
}
