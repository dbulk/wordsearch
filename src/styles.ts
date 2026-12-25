import { baseStyles, startStyles } from '@dbulk/game-shell';

const styles = `${baseStyles}${startStyles}
:host {
  --muted: #5f6468;
  --mark: 78%;
  --board: max(calc(320 * var(--px)), calc(100cqh - calc(130 * var(--px)))); /* as wide as the box leaves it tall */
}
@media (prefers-color-scheme: dark) {
  :host { --muted: #a3a8ac; --mark: 34%; }
}
/* As wide as the board and the words beside it */
.page { max-width: max(var(--board) + 260 * var(--px), 700 * var(--px)); margin: 0 auto; padding: calc(12 * var(--px)); }
header { flex-wrap: wrap; align-items: end; gap: calc(8 * var(--px)) calc(12 * var(--px)); }
h1 { flex: 1 0 auto; margin: 0; font-size: calc(22 * var(--px)); line-height: calc(38 * var(--px)); }
label { display: grid; gap: 3px; color: var(--muted); font-size: calc(12 * var(--px)); }
select {
  height: calc(38 * var(--px));
  max-width: 100%;
  padding: 0 calc(8 * var(--px));
  border: 0;
  border-radius: calc(6 * var(--px));
  background: var(--key);
  color: var(--fg);
  font: 600 calc(15 * var(--px)) system-ui, sans-serif;
  cursor: pointer;
  touch-action: manipulation;
}
select:focus-visible, .board:focus-visible { outline: 3px solid #4b8fe2; outline-offset: 2px; }

.bar { display: flex; align-items: center; gap: calc(8 * var(--px)); margin: calc(8 * var(--px)) 0 calc(6 * var(--px)); }
.bar button { min-height: calc(30 * var(--px)); }
.status { flex: 1; margin: 0; font-weight: 600; }

.game { display: grid; grid-template-columns: minmax(0, var(--board)) calc(210 * var(--px)); justify-content: space-between; align-items: start; gap: calc(24 * var(--px)); }

.board {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--size), 1fr);
  width: 100%;
  max-width: var(--board);
  aspect-ratio: 1;
  margin: 0 auto;
  border: 1px solid var(--line);
  border-radius: calc(10 * var(--px));
  container-type: inline-size;
  cursor: pointer;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.board span {
  position: relative;
  display: grid;
  place-items: center;
  min-width: 0;
  min-height: 0;
  font-size: calc(60cqw / var(--size));
  font-weight: 500;
  line-height: 1;
  pointer-events: none;
}
.board span::before { content: attr(data-letter); }
svg { position: absolute; inset: 0; width: 100%; height: 100%; }
line { stroke-width: .78; stroke-linecap: round; }
line.found { stroke: hsl(var(--hue) 65% var(--mark)); opacity: .8; }
.cursor { display: none; fill: none; stroke: var(--accent); stroke-width: .08; }
.board:focus-visible .cursor { display: inline; }
line.selection { stroke: var(--accent); opacity: .4; }

.words { display: grid; gap: calc(4 * var(--px)); margin: 0; padding: 0; list-style: none; font-size: calc(15 * var(--px)); }
.words li { padding: 2px calc(9 * var(--px)); border-radius: calc(12 * var(--px)); overflow-wrap: anywhere; }
.words .found { background: hsl(var(--hue) 65% var(--mark) / .55); text-decoration: line-through; }

@container (max-width: 700px) {
  .page { padding: calc(10 * var(--px)) calc(8 * var(--px)); }
  h1 { display: none; } /* the start screen has it */
  .start h1 { display: block; }
  header { flex-wrap: nowrap; gap: 8px; }
  header label { min-width: 0; }
  header label:first-of-type { flex: 1; }
  header label:first-of-type select { width: 100%; }
  .game { grid-template-columns: minmax(0, 1fr); gap: calc(12 * var(--px)); }
  .words { grid-template-columns: repeat(auto-fill, minmax(calc(110 * var(--px)), 1fr)); gap: 2px 4px; font-size: calc(13 * var(--px)); }
  .words li { padding: 1px 6px; }
}

/* On a phone held sideways, the board gets the whole height, with everything else beside it */
@container (orientation: landscape) and (max-height: 500px) {
  .page {
    --board: calc(100cqh - 16px);
    display: grid;
    grid-template: auto auto 1fr / var(--board) minmax(0, 1fr);
    gap: 4px 16px;
    height: 100cqh;
    max-width: 960px;
    padding: 8px;
  }
  .page > header { grid-area: 1 / 2; flex-wrap: nowrap; gap: 8px; }
  .page > header h1 { display: none; }
  header label { min-width: 0; }
  header label:first-of-type { flex: 1; }
  header label:first-of-type select { width: 100%; }
  .bar { grid-area: 2 / 2; margin: 4px 0 0; }
  .game { display: contents; }
  .board { grid-area: 1 / 1 / 4 / 2; }
  .words { grid-area: 3 / 2; grid-template-columns: repeat(auto-fill, minmax(105px, 1fr)); align-content: start; gap: 2px 4px; min-height: 0; overflow: auto; font-size: 13px; }
  .words li { padding: 1px 6px; }
}

.start { --key: color-mix(in srgb, var(--fg) 14%, var(--bg)); --veil: color-mix(in srgb, var(--bg) 88%, transparent); }
.start .byline p { padding: 2px calc(10 * var(--px)); border-radius: calc(6 * var(--px)); background: var(--bg); opacity: 1; } /* over the letters */
.start h1 svg { position: static; width: min(80cqw, 84cqh); height: auto; }
.under label { text-align: left; }
.under select { height: calc(44 * var(--px)); }
@container (max-height: 400px) {
  .under label { display: flex; align-items: center; }
  .under select { height: calc(36 * var(--px)); }
}

/* Over the game only, dimming it, as the page around it stays in use */
dialog {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: min(calc(320 * var(--px)), calc(100% - calc(32 * var(--px))));
  height: fit-content;
  max-height: calc(100% - calc(20 * var(--px)));
  margin: auto;
  overflow: auto;
  box-shadow: 0 0 0 100vmax rgb(0 0 0 / .45);
  border: 1px solid var(--line);
  border-radius: calc(12 * var(--px));
  background: var(--bg);
  color: var(--fg);
  text-align: center;
}
h2 { margin: calc(4 * var(--px)) 0 calc(8 * var(--px)); font-size: calc(20 * var(--px)); }
dialog p { margin: 0 0 calc(18 * var(--px)); }
.finished { display: grid; gap: calc(12 * var(--px)); margin: 0 0 calc(18 * var(--px)); padding: 0; list-style: none; }
.finished b { display: block; }
.finished span { display: block; min-height: 1.3em; color: var(--muted); font-size: calc(14 * var(--px)); line-height: 1.3; }
.actions { display: flex; gap: calc(8 * var(--px)); }
.actions button { flex: 1; }
`;
export default styles;
