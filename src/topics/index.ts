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
import kiwiana from './kiwiana.ts';
import languages from './languages.ts';
import nzBirds from './nz-birds.ts';
import nzPlaces from './nz-places.ts';
import nzPlants from './nz-plants.ts';
import sports from './sports.ts';
import teReo from './te-reo.ts';
import states from './us-states.ts';
import vegetables from './vegetables.ts';

// To add a topic, write its word list in this folder and give it a name here.
// Words can have spaces, accents and punctuation: the grid uses only the letters. Macrons
// are kept, because in te reo Māori they are part of the spelling.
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
  Kiwiana: kiwiana,
  'Musical Instruments': instruments,
  'New Zealand Birds': nzBirds,
  'New Zealand Places': nzPlaces,
  'New Zealand Plants': nzPlants,
  'Programming Languages': languages,
  Sports: sports,
  'Te Reo Māori': teReo,
  'US States': states,
  Vegetables: vegetables
};
