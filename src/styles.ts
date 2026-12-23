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
[hidden] { display: none !important; }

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

/* The start screen. Every measure is of the box, so Play is in the same place in every game. */
.start {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  background: var(--bg);
  color: var(--fg);
  text-align: center;
  user-select: none;
  -webkit-user-select: none;
}
.start canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.main { position: absolute; inset: 0; }
.main[inert] { visibility: hidden; } /* under a page that's open */
.top {
  position: absolute;
  inset: 0 12px auto;
  height: 50cqh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.5cqh;
}
.start h1 { flex: none; font-size: min(12cqw, 14cqh); line-height: 1; }
.start h1 svg { display: block; fill: currentColor; }
.top p { margin: 0; font-size: clamp(13px, 2.6cqh, 17px); opacity: .85; }
.play {
  --height: clamp(46px, 10cqh, 60px);
  position: absolute;
  top: 53cqh;
  left: calc(50% - 100px);
  width: 200px;
  height: var(--height);
  background: var(--go, var(--accent));
  color: var(--on-go, #fff);
  font-size: clamp(20px, 4cqh, 26px);
}
/* From Play down to the links */
.under {
  position: absolute;
  inset: calc(53cqh + clamp(46px, 10cqh, 60px)) 8px calc(2.5cqh + 48px);
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  justify-content: center;
  gap: 6px;
  padding-top: 2cqh;
  overflow: auto;
}
.choices { display: contents; }
.under button { min-height: 44px; padding: 0 14px; }
.under [aria-pressed=true] { background: var(--go, var(--accent)); color: var(--on-go, #fff); }
.links { position: absolute; inset: auto 8px 2.5cqh; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.links button { min-height: 44px; padding: 0 12px; }
.sub {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 5cqh 16px;
  overflow: auto;
  background: var(--veil, var(--bg));
}
/* In the middle, or from the top if it's too long to fit */
.sub h2 { margin: auto 0 12px; font-size: 26px; }
.sub > p { max-width: 420px; margin: 0 0 16px; line-height: 1.5; white-space: pre-line; }
.sub .scores { width: min(288px, 100%); }
.sub > button { flex: none; min-height: 44px; margin-bottom: auto; padding: 0 14px; }
@container (max-height: 400px) {
  .links { bottom: 4px; }
  .links button, .under button { min-height: 36px; }
  .under { bottom: 42px; gap: 4px; padding-top: 4px; }
}
@container (max-width: 340px) {
  .links { gap: 4px; }
  .links button { padding: 0 7px; font-size: 14px; }
}
.start { --key: color-mix(in srgb, var(--fg) 14%, var(--bg)); --veil: color-mix(in srgb, var(--bg) 88%, transparent); }
.start .top p { padding: 2px 10px; border-radius: 6px; background: var(--bg); opacity: 1; } /* over the letters */
.start h1 svg { position: static; width: min(80cqw, 84cqh); height: auto; }
.under label { text-align: left; }
.under select { height: 44px; }
@container (max-height: 400px) {
  .under label { display: flex; align-items: center; }
  .under select { height: 36px; }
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
