import { StartScreen, bylineAttributes, el, hostByline, hostLogo, link, type Comparisons, type Content, type Counts } from '@dbulk/game-shell';
import { makePuzzle } from './backdrop.ts';
import { Board } from './board.ts';
import { boardNames, describeEveryone, describeMine, MyCounts, type BoardName } from './counts.ts';
import { Game } from './game.ts';
import { LOGO } from './logo.ts';
import { chooseTopic, loadOptions, RANDOM_TOPIC, saveOptions, sizes, type Options } from './options.ts';
import { createPuzzle, pickWords, type Cell, type Placement } from './puzzle.ts';
import styles from './styles.ts';
import { topics } from './topics/index.ts';

const HELP = `Find the words hidden in the letters. They run in any direction, even backwards.

Drag from one end of a word to the other.
Or use the arrow keys, with Enter at each end.`;

const REPO = 'https://github.com/dbulk/wordsearch';

const credits = (): Content => [
  el('p', {}, 'Made by ', link('Dave Bulkin', 'https://dave.bulkin.net'),
    '\nCode on ', link('GitHub', REPO), ', under the ', link('MIT license', `${REPO}/blob/main/LICENSE`),
    '\nLogo lettering from ', link('Rubik One', 'https://github.com/google/fonts/tree/main/ofl/rubikone'), ' by Hubert and Fischer')
];

class WordSearch extends HTMLElement {
  static readonly observedAttributes = bylineAttributes;
  /** Set by a page that counts everyone's finished puzzles. Without it, there are only the player's own. */
  counts: Counts | undefined = undefined;
  private readonly mine = new MyCounts();
  private game!: Game;
  private topic = '';
  private readonly options = loadOptions();
  private readonly status = el('p', { className: 'status', role: 'status' });
  private readonly board = new Board((start, end) => { this.select(start, end); });
  private readonly words = el('ul', { className: 'words', ariaLabel: 'Words to find' });
  private readonly dialog = el('dialog');
  private readonly items = new Map<Placement, HTMLLIElement>();
  private readonly page = el('div', { className: 'page', hidden: true });
  private readonly pickers: Array<{ option: keyof Options, select: HTMLSelectElement }> = [];
  private readonly start = new StartScreen({
    name: 'Word Search',
    logo: LOGO,
    backdrop: makePuzzle(topics.Animals),
    choices: el('div', { className: 'choices' }, this.topicPicker(), this.sizePicker()),
    onPlay: () => { this.play(true); },
    onResume: () => { this.play(false); },
    pages: {
      Stats: () => [this.finishedList(boardNames, this.counts?.read())],
      'How to Play': () => [HELP],
      Credits: () => [...hostLogo(this), ...credits()]
    }
  });

  constructor () {
    super();
    this.attachShadow({ mode: 'open' }).append(
      el('style', {}, styles),
      this.page,
      this.dialog,
      this.start.element
    );
    this.page.append(
      el('header', {},
        el('h1', {}, 'Word Search'),
        this.topicPicker(),
        this.sizePicker(),
        this.button('New Game', () => { this.newGame(); }, 'primary')
      ),
      el('div', { className: 'bar' }, this.status,
        this.button('Menu', () => { this.showStart(); }),
        this.button('Stats', () => { this.showStats(); })),
      el('div', { className: 'game' }, this.board.element, this.words)
    );
    this.dialog.addEventListener('close', () => { this.page.inert = false; });
    // Escape closes the dialog, as it would a modal one
    this.dialog.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.dialog.close();
      }
    });
    this.start.element.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.start.back();
      }
    });
  }

  connectedCallback (): void {
    if (this.start.shown) {
      this.start.show();
      this.start.focus();
    }
  }

  disconnectedCallback (): void {
    this.start.stop();
  }

  /** A page around the game can say whose site it is, under the game's name */
  attributeChangedCallback (): void {
    this.start.setByline(hostByline(this));
  }

  private play (fresh: boolean): void {
    this.start.hide();
    this.page.hidden = false;
    if (fresh) {
      this.newGame();
    }
  }

  /** Leaves the puzzle there is, which can be resumed */
  private showStart (): void {
    this.page.hidden = true;
    this.start.show(!this.game.won);
    this.start.focus();
  }

  private topicPicker (): HTMLLabelElement {
    return this.picker('Topic', [RANDOM_TOPIC, ...Object.keys(topics)], 'topic');
  }

  private sizePicker (): HTMLLabelElement {
    return this.picker('Size', Object.keys(sizes), 'size');
  }

  private button (label: string, onClick: () => void, className = ''): HTMLButtonElement {
    const button = el('button', { type: 'button', className }, label);
    button.addEventListener('click', onClick);
    return button;
  }

  /** Each choice can be made on the start screen and in the game */
  private picker (label: string, choices: string[], option: keyof Options): HTMLLabelElement {
    const select = el('select', {}, ...choices.map((choice) => el('option', {}, choice)));
    select.value = this.options[option];
    this.pickers.push({ option, select });
    select.addEventListener('change', () => {
      this.options[option] = select.value;
      saveOptions(this.options);
      this.pickers.filter((other) => other.option === option).forEach((other) => { other.select.value = select.value; });
      if (!this.start.shown) {
        this.newGame();
      }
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
    const { board } = sizes[this.options.size];
    this.mine.add(board);
    const again = this.button('New Game', () => { this.dialog.close(); this.newGame(); }, 'primary');
    this.openDialog('Puzzle finished',
      el('h2', {}, 'You found them all!'),
      el('p', {}, `${this.topic}, ${this.game.found.size} words`),
      this.finishedList([board], this.counts?.add(board)),
      el('div', { className: 'actions' }, again, this.button('Close', () => { this.dialog.close(); }))
    );
    again.focus();
  }

  private showStats (): void {
    const close = this.button('Close', () => { this.dialog.close(); }, 'primary');
    this.openDialog('Stats',
      el('h2', {}, 'Finished puzzles'),
      this.finishedList(boardNames, this.counts?.read()),
      el('div', { className: 'actions' }, close)
    );
    close.focus();
  }

  private openDialog (label: string, ...children: Node[]): void {
    this.dialog.ariaLabel = label;
    this.dialog.replaceChildren(...children);
    // Not modal, which would shut off the whole page around the game as well
    this.dialog.show();
    this.page.inert = true;
  }

  /** The player's own counts, joined by everyone's if they arrive */
  private finishedList (boards: readonly BoardName[], everyone?: Promise<Comparisons>): HTMLUListElement {
    const notes = boards.map((board) => ({ board, note: el('span') }));
    everyone?.then((comparisons) => {
      for (const { board, note } of notes) {
        note.textContent = describeEveryone(comparisons[board]);
      }
    }).catch(() => { /* The player's own are enough */ });
    return el('ul', { className: 'finished' }, ...notes.map(({ board, note }) =>
      el('li', {}, el('b', {}, describeMine(board, this.mine.of(board))), note)));
  }

  private showStatus (): void {
    const { found, puzzle } = this.game;
    this.status.textContent = `${this.topic}: ${found.size} of ${puzzle.placements.length} found`;
  }
}

customElements.define('word-search', WordSearch);
