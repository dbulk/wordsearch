import { Scene } from '@dbulk/game-shell';
import { createPuzzle, pickWords } from './puzzle.ts';

const SIZE = 14; // cells along the longer side
const WORDS = 9;
const EACH = 2; // seconds from one word being found to the next
const DRAWN = 0.8; // seconds to mark it
const STILL = 9; // seconds in, with a few words found
const LETTERS = 0.16; // opacity
const MARKS = 0.4;

/** A puzzle solving itself behind the start screen */
export function makePuzzle (words: readonly string[]): Scene {
  const { letters, placements } = createPuzzle(pickWords(words, WORDS, SIZE), SIZE);

  return new Scene(STILL, (context, width, height, time) => {
    const style = getComputedStyle(context.canvas);
    const cell = Math.max(width, height) / SIZE;
    const middle = (index: number): number => (index + 0.5) * cell;
    const now = time % (EACH * (placements.length + 1));

    context.globalAlpha = MARKS;
    context.lineCap = 'round';
    context.lineWidth = cell * 0.78;
    placements.forEach(({ start, end }, i) => {
      const along = Math.min(1, (now - i * EACH) / DRAWN);
      if (along > 0) {
        const [x, y] = [middle(start.col), middle(start.row)];
        context.strokeStyle = `hsl(${Math.round((i + 1) * 137.5) % 360} 65% ${style.getPropertyValue('--mark')})`;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + (middle(end.col) - x) * along, y + (middle(end.row) - y) * along);
        context.stroke();
      }
    });

    context.globalAlpha = LETTERS;
    context.fillStyle = style.color;
    context.font = `500 ${cell * 0.6}px system-ui, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    letters.forEach((line, row) => {
      line.forEach((letter, column) => { context.fillText(letter, middle(column), middle(row) + cell * 0.03); });
    });
  });
}
