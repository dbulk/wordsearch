export default `
:host { display: block; font-family: sans-serif; }
.game { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }
.board {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--size), 1fr);
  width: min(600px, 100%);
  aspect-ratio: 1;
  border: 1px solid;
  cursor: pointer;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.board span { position: relative; display: grid; place-items: center; min-width: 0; min-height: 0; }
svg { position: absolute; inset: 0; }
line { stroke: rgb(0 0 0 / .3); stroke-width: .8; stroke-linecap: round; }
line.found { stroke: rgb(0 255 0 / .3); }
.words { margin: 0; padding: 0; list-style: none; text-transform: uppercase; }
.words .found { text-decoration: line-through; }
`;
