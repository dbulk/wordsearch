import animals from './animals.ts';
import birds from './birds.ts';
import capitals from './capitals.ts';
import cars from './cars.ts';
import constellations from './constellations.ts';
import countries from './countries.ts';
import dinosaurs from './dinosaurs.ts';
import elements from './elements.ts';
import fruits from './fruits.ts';
import instruments from './instruments.ts';
import languages from './languages.ts';
import sports from './sports.ts';
import states from './us-states.ts';
import vegetables from './vegetables.ts';

// To add a topic, write its word list in this folder and give it a name here.
// Words can have spaces, accents and punctuation: the grid uses only the letters.
export const topics: Record<string, string[]> = {
  Animals: animals,
  Birds: birds,
  'Capital Cities': capitals,
  Cars: cars,
  Constellations: constellations,
  Countries: countries,
  Dinosaurs: dinosaurs,
  Elements: elements,
  Fruits: fruits,
  'Musical Instruments': instruments,
  'Programming Languages': languages,
  Sports: sports,
  'US States': states,
  Vegetables: vegetables
};
