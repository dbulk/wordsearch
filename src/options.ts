import { topics } from './topics/index.ts';

export const RANDOM_TOPIC = 'Surprise me';

export const sizes: Record<string, { size: number, words: number }> = {
  Small: { size: 10, words: 8 },
  Medium: { size: 15, words: 15 },
  Large: { size: 20, words: 25 }
};

export interface Options {
  topic: string
  size: string
}

const KEY = 'wordsearch:options';

// Storage can be unavailable (private browsing, blocked cookies), or hold a topic
// that has since been renamed. The defaults are fine then.
export function loadOptions (): Options {
  let saved: Partial<Options> | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch { /* As above */ }
  const topic = saved?.topic ?? '';
  const size = saved?.size ?? '';
  return {
    topic: Object.keys(topics).includes(topic) ? topic : RANDOM_TOPIC,
    size: Object.keys(sizes).includes(size) ? size : 'Medium'
  };
}

export function saveOptions (options: Options): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(options));
  } catch { /* As above */ }
}

/** The chosen topic, or any but the last one played when it's left to chance */
export function chooseTopic ({ topic }: Options, last: string): string {
  if (topic !== RANDOM_TOPIC) {
    return topic;
  }
  const names = Object.keys(topics).filter((name) => name !== last);
  return names[Math.floor(Math.random() * names.length)];
}
