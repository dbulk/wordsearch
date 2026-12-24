import type { Comparison } from '@dbulk/game-shell';
import { store } from './storage.ts';

/** The sizes, as named in scores.json */
export type BoardName = 'small' | 'medium' | 'large';
export const boardNames: readonly BoardName[] = ['small', 'medium', 'large'];

/** With fewer players than this, a share of them says little */
const ENOUGH_PLAYERS = 20;

/** The player's own finished puzzles, kept in the browser */
export class MyCounts {
  private counts: Record<BoardName, number> = { small: 0, medium: 0, large: 0 };

  of (board: BoardName): number {
    // Read each time, as the game may be open in another tab. Without storage, what's in memory stands.
    const saved = store.load('finished') as Partial<Record<BoardName, unknown>> | null;
    const count = saved?.[board];
    if (typeof count === 'number' && Number.isSafeInteger(count) && count >= 0) {
      this.counts[board] = count;
    }
    return this.counts[board];
  }

  add (board: BoardName): void {
    for (const name of boardNames) {
      this.counts[name] = this.of(name);
    }
    this.counts[board]++;
    store.save('finished', this.counts);
  }
}

/** Such as "12 large puzzles" */
export const describeMine = (board: BoardName, mine: number): string =>
  `${mine.toLocaleString()} ${board} ${mine === 1 ? 'puzzle' : 'puzzles'}`;

/** Such as "more than 80% of players · 340 by everyone", or empty when there's nothing to say */
export function describeEveryone (comparison: Comparison | undefined): string {
  if (comparison === undefined || comparison.total === 0) {
    return '';
  }
  const { total, players, behind } = comparison;
  const share = players < ENOUGH_PLAYERS ? 0 : Math.floor(behind / players * 100);
  const everyone = `${total.toLocaleString()} by everyone`;
  return share > 0 ? `more than ${share}% of players · ${everyone}` : everyone;
}
