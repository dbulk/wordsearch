export default `
:host {
  --fg: #1b1b1b;
  --bg: #fff;
  --muted: #5f6468;
  --line: #d0d3d6;
  --key: #dfe2e5;
  --accent: #2f6fbd;
  --mark: 78%;
  --board: max(320px, calc(100cqh - 130px)); /* as wide as the box leaves it tall */
  /* Fills the box it's given, and measures itself by it */
  display: block;
  position: relative;
  height: 100%;
  min-height: 240px;
  overflow: auto;
  container-type: size;
  background: var(--bg);
  color: var(--fg);
  font-family: system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
  :host {
    --fg: #f2f2f2;
    --bg: #17181a;
    --muted: #a3a8ac;
    --line: #3d4043;
    --key: #45494d;
    --mark: 34%;
  }
}
* { box-sizing: border-box; }

.page { max-width: 960px; margin: 0 auto; padding: 12px; }
header { display: flex; flex-wrap: wrap; align-items: end; gap: 8px 12px; }
h1 { flex: 1 0 auto; margin: 0; font-size: 22px; line-height: 38px; }
label { display: grid; gap: 3px; color: var(--muted); font-size: 12px; }

button, select {
  height: 38px;
  padding: 0 14px;
  border: 0;
  border-radius: 6px;
  background: var(--key);
  color: var(--fg);
  font: 600 15px system-ui, sans-serif;
  cursor: pointer;
  touch-action: manipulation;
}
select { max-width: 100%; padding: 0 8px; }
.primary { background: var(--accent); color: #fff; }
button:focus-visible, select:focus-visible, .board:focus-visible { outline: 3px solid #4b8fe2; outline-offset: 2px; }
@media (hover: hover) { button:hover { filter: brightness(.93); } }

.bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 8px 0 6px; }
.bar button { height: 30px; }
.status { margin: 0; font-weight: 600; }

.game { display: grid; grid-template-columns: minmax(0, var(--board)) 210px; justify-content: space-between; align-items: start; gap: 24px; }
.board {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--size), 1fr);
  width: 100%;
  max-width: var(--board);
  aspect-ratio: 1;
  margin: 0 auto;
  border: 1px solid var(--line);
  border-radius: 10px;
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

.words { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; font-size: 15px; }
.words li { padding: 2px 9px; border-radius: 12px; overflow-wrap: anywhere; }
.words .found { background: hsl(var(--hue) 65% var(--mark) / .55); text-decoration: line-through; }

@container (max-width: 700px) {
  .page { padding: 10px 8px; }
  h1 { flex-basis: 100%; line-height: 1.2; }
  header label:first-of-type { flex: 1; }
  header label:first-of-type select { width: 100%; }
  .game { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .words { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); font-size: 14px; }
}

/* Over the game only, dimming it, as the page around it stays in use */
dialog {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: min(320px, calc(100% - 32px));
  height: fit-content;
  max-height: calc(100% - 20px);
  margin: auto;
  overflow: auto;
  box-shadow: 0 0 0 100vmax rgb(0 0 0 / .45);
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg);
  color: var(--fg);
  text-align: center;
}
h2 { margin: 4px 0 8px; font-size: 20px; }
dialog p { margin: 0 0 18px; }
.finished { display: grid; gap: 12px; margin: 0 0 18px; padding: 0; list-style: none; }
.finished b { display: block; }
.finished span { display: block; min-height: 1.3em; color: var(--muted); font-size: 14px; line-height: 1.3; }
.actions { display: flex; gap: 8px; }
.actions button { flex: 1; }
`;
