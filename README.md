# Word Search

Find the hidden words, with a choice of topics and sizes.

![Word Search](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/wordsearch/releases/latest) into a folder on your site and frame it:

```html
<iframe src="/wordsearch/" title="Word Search" width="100%" height="700"></iframe>
```

It fits whatever width the frame is, scrolls if the frame is short, and follows the light or dark setting. The chosen topic and size are kept in `localStorage` as `wordsearch:options`.

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE)
