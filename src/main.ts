import { Board } from './board.ts';
import { el } from './dom.ts';
import { Game } from './game.ts';
import { createPuzzle, pickWords, type Cell, type Placement } from './puzzle.ts';
import styles from './styles.ts';
import { topics } from './topics/index.ts';

const SIZE = 15;
const WORD_COUNT = 15;

class WordSearch extends HTMLElement {
  private game!: Game;
  private readonly board = new Board((start, end) => { this.select(start, end); });
  private readonly words = el('ul', { className: 'words', ariaLabel: 'Words to find' });
  private readonly items = new Map<Placement, HTMLLIElement>();

  constructor () {
    super();
    this.attachShadow({ mode: 'open' }).append(
      el('style', {}, styles),
      el('div', { className: 'game' }, this.board.element, this.words)
    );
    this.newGame();
  }

  private newGame (): void {
    const names = Object.keys(topics);
    const topic = names[Math.floor(Math.random() * names.length)];
    const words = pickWords(topics[topic], WORD_COUNT, SIZE);
    this.game = new Game(createPuzzle(words, SIZE));
    this.board.show(this.game.puzzle);

    this.items.clear();
    for (const placement of this.game.puzzle.placements) {
      this.items.set(placement, el('li', {}, placement.word));
    }
    const byName = [...this.items].sort(([a], [b]) => a.word.localeCompare(b.word));
    this.words.replaceChildren(...byName.map(([, item]) => item));
  }

  private select (start: Cell, end: Cell): void {
    const match = this.game.select(start, end);
    if (match !== null) {
      this.board.markFound(match.start, match.end);
      this.items.get(match)?.classList.add('found');
    }
  }
}

customElements.define('word-search', WordSearch);
