# Word Search

Find the hidden words, with a choice of topics and sizes.

![Word Search](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/wordsearch/releases/latest) into a folder on your site, load its script, and put the game where you want it:

```html
<script type="module" src="/wordsearch/wordsearch.js"></script>
<word-search style="height: 700px"></word-search>
```

It fits whatever width it's given, scrolls if it's short, and follows the light or dark setting. Give it a height. The `index.html` in the folder plays it on a page of its own. `icon.svg` and `apple-touch-icon.png` are the game's icons, for your pages to use. The chosen topic and size are kept in `localStorage` as `wordsearch:options`, and the number of puzzles finished in each size as `wordsearch:finished`.

### Your name or logo

Set `byline` for a text under the game's name, and `credits-logo` for a logo on the credits page. With `credits-logo-dark` too, it shows whichever logo suits its background:

```html
<word-search byline="by Us" credits-logo="/logo.svg"></word-search>
```

### Finished puzzles

By itself the game shows only the player's own counts. To compare them with everyone's, set the element's `counts` property to an object that keeps them:

```js
await customElements.whenDefined('word-search');
const everyone = { large: { mine: 12, total: 340, players: 25, behind: 20 } }; // and small and medium
document.querySelector('word-search').counts = {
  async add (board) { return everyone; }, // this player has finished a puzzle
  async read () { return everyone; }
};
```

- `board` is `'small'`, `'medium'` or `'large'`. `scores.json`, beside the script, lists them.
- For each board, `mine` is the player's own count, `total` is everyone's added up, `players` is how many there are, and `behind` is how many have finished fewer than this one.
- The share of players shows once a board has 20 of them. Until then there's only the total.
- After an error the game shows only the player's own counts.

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE)

The logo's lettering is from Rubik One by Hubert and Fischer, under the SIL Open Font License.
