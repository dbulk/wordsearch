import animals from './animals.ts';
import cars from './cars.ts';
import countries from './countries.ts';
import fruits from './fruits.ts';

// To add a topic, write its word list in this folder and give it a name here.
// Words can have spaces, accents and punctuation: the grid uses only the letters.
export const topics: Record<string, string[]> = {
  Animals: animals,
  Cars: cars,
  Countries: countries,
  Fruits: fruits
};
