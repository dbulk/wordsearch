import type { BoardName } from './counts.ts';
import { store } from './storage.ts';
import { topics } from './topics/index.ts';

export const RANDOM_TOPIC = 'Surprise me';

export const sizes: Record<string, { size: number, words: number, board: BoardName }> = {
  Small: { size: 10, words: 8, board: 'small' },
  Medium: { size: 15, words: 15, board: 'medium' },
  Large: { size: 20, words: 25, board: 'large' }
};

export interface Options {
  topic: string
  size: string
}

// Storage can be empty, or hold a topic that has since been renamed. The defaults are fine then.
export function loadOptions (): Options {
  const saved = store.load('options') as Partial<Options> | null;
  const topic = saved?.topic ?? '';
  const size = saved?.size ?? '';
  return {
    topic: Object.keys(topics).includes(topic) ? topic : RANDOM_TOPIC,
    size: Object.keys(sizes).includes(size) ? size : 'Medium'
  };
}

export function saveOptions (options: Options): void {
  store.save('options', options);
}

/** The chosen topic, or any but the last one played when it's left to chance */
export function chooseTopic ({ topic }: Options, last: string): string {
  if (topic !== RANDOM_TOPIC) {
    return topic;
  }
  const names = Object.keys(topics).filter((name) => name !== last);
  return names[Math.floor(Math.random() * names.length)];
}
