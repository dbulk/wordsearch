# Word Search

Find the hidden words, with a choice of topics and sizes.

![Word Search](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/wordsearch/releases/latest) into a folder on your site, load its script, and put the game where you want it:

```html
<script type="module" src="/wordsearch/wordsearch.js"></script>
<word-search style="height: 700px"></word-search>
```

It fits whatever width it's given, scrolls if it's short, and follows the light or dark setting. Give it a height. The `index.html` in the folder plays it on a page of its own. The chosen topic and size are kept in `localStorage` as `wordsearch:options`.

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE)
