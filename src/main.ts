import { Board } from './board.ts';
import { el } from './dom.ts';
import { Game } from './game.ts';
import { chooseTopic, loadOptions, RANDOM_TOPIC, saveOptions, sizes, type Options } from './options.ts';
import { createPuzzle, pickWords, type Cell, type Placement } from './puzzle.ts';
import styles from './styles.ts';
import { topics } from './topics/index.ts';

class WordSearch extends HTMLElement {
  private game!: Game;
  private topic = '';
  private readonly options = loadOptions();
  private readonly status = el('p', { className: 'status', role: 'status' });
  private readonly board = new Board((start, end) => { this.select(start, end); });
  private readonly words = el('ul', { className: 'words', ariaLabel: 'Words to find' });
  private readonly dialog = el('dialog', { ariaLabel: 'Puzzle finished' });
  private readonly items = new Map<Placement, HTMLLIElement>();
  private readonly page = el('div', { className: 'page' });

  constructor () {
    super();
    this.attachShadow({ mode: 'open' }).append(
      el('style', {}, styles),
      this.page,
      this.dialog
    );
    this.page.append(
      el('header', {},
        el('h1', {}, 'Word Search'),
        this.picker('Topic', [RANDOM_TOPIC, ...Object.keys(topics)], 'topic'),
        this.picker('Size', Object.keys(sizes), 'size'),
        this.button('New Game', () => { this.newGame(); }, 'primary')
      ),
      this.status,
      el('div', { className: 'game' }, this.board.element, this.words)
    );
    this.dialog.addEventListener('close', () => { this.page.inert = false; });
    // Escape closes the dialog, as it would a modal one
    this.dialog.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.dialog.close();
      }
    });
    this.newGame();
  }

  private button (label: string, onClick: () => void, className = ''): HTMLButtonElement {
    const button = el('button', { type: 'button', className }, label);
    button.addEventListener('click', onClick);
    return button;
  }

  private picker (label: string, choices: string[], option: keyof Options): HTMLLabelElement {
    const select = el('select', {}, ...choices.map((choice) => el('option', {}, choice)));
    select.value = this.options[option];
    select.addEventListener('change', () => {
      this.options[option] = select.value;
      saveOptions(this.options);
      this.newGame();
    });
    return el('label', {}, label, select);
  }

  private newGame (): void {
    const { size, words } = sizes[this.options.size];
    this.topic = chooseTopic(this.options, this.topic);
    this.game = new Game(createPuzzle(pickWords(topics[this.topic], words, size), size));
    this.board.show(this.game.puzzle);

    this.items.clear();
    for (const placement of this.game.puzzle.placements) {
      this.items.set(placement, el('li', {}, placement.word));
    }
    const byName = [...this.items].sort(([a], [b]) => a.word.localeCompare(b.word));
    this.words.replaceChildren(...byName.map(([, item]) => item));
    this.showStatus();
  }

  private select (start: Cell, end: Cell): void {
    const match = this.game.select(start, end);
    if (match !== null) {
      // Steps of the golden angle keep each color apart from the ones before it
      const hue = String(Math.round(this.game.found.size * 137.5) % 360);
      const item = this.items.get(match);
      this.board.markFound(match.start, match.end, hue);
      item?.classList.add('found');
      item?.style.setProperty('--hue', hue);
      this.showStatus();
      if (this.game.won) {
        this.showWin();
      }
    }
  }

  private showWin (): void {
    const again = this.button('New Game', () => { this.dialog.close(); this.newGame(); }, 'primary');
    this.dialog.replaceChildren(
      el('h2', {}, 'You found them all!'),
      el('p', {}, `${this.topic}, ${this.game.found.size} words`),
      el('div', { className: 'actions' }, again, this.button('Close', () => { this.dialog.close(); }))
    );
    // Not modal, which would shut off the whole page around the game as well
    this.dialog.show();
    this.page.inert = true;
    again.focus();
  }

  private showStatus (): void {
    const { found, puzzle } = this.game;
    this.status.textContent = `${this.topic}: ${found.size} of ${puzzle.placements.length} found`;
  }
}

customElements.define('word-search', WordSearch);
