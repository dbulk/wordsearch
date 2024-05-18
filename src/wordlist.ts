import type Grid from './grid.js';
import Word from './word.js';

const words = {
  Animals: ['Dog', 'Donkey', 'Leopard', 'Rabbit', 'Pigeon', 'Dolphin', 'Eagle', 'Goat', 'Eel', 'Beagle', 'Beaver', 'Badger', 'Hamster', 'Hawk', 'Jaguar', 'Lizard', 'Llama', 'Rhinoceros', 'Wombat', 'Sheep', 'Sloth', 'Racoon', 'Lynx', 'Lemur', 'Cow', 'Tiger', 'Cheetah', 'Turtle', 'Porcupine', 'Albatross', 'Frog', 'Jackal', 'Goose', 'Gorilla', 'Orangutan', 'Giraffe', 'Cobra', 'Deer', 'Chihuahua', 'Koala', 'Chinchillas', 'Hedgehog', 'Bison', 'Meerkat', 'Owl', 'Mole', 'Mule', 'Rat', 'Cat', 'Lion', 'Bear', 'Tortoise', 'Hare', 'Crow', 'Whale', 'Ostrich', 'Emu', 'Chimpanzee', 'Antelope', 'Chameleon', 'Kangaroo', 'Dodo', 'Zebra', 'Bull', 'Mouse', 'Vulture', 'Duck', 'Elk', 'Baboon', 'Snake', 'Horse', 'Panther', 'Elephant', 'Crocodile', 'Hen', 'Fish', 'Alligator', 'Fox', 'Armadillo', 'Wolf', 'Monkey', 'Bat', 'Camel', 'Hippopotamus', 'Ibex', 'Iguana', 'Jellyfish', 'Possum', 'Buffalo', 'Otter', 'Flamingo', 'Swan', 'Boar', 'Mammoth', 'Peacock'],
  Fruits: ['Abiu', 'Acerola', 'Akebi', 'Ackee', 'Apple', 'Apricot', 'Aratiles', 'Araza', 'Avocado', 'Banana', 'Bilberry', 'Blackberry', 'Blackcurrant', 'Blueberry', 'Boysenberry', 'Breadfruit', 'Canistel', 'Catmon', 'Cempedak', 'Cherimoya', 'Cherry', 'Cloudberry', 'Coconut', 'Cranberry', 'Currant', 'Damson', 'Date', 'Durian', 'Elderberry', 'Feijoa', 'Fig', 'Gac', 'Gooseberry', 'Grape', 'Raisin', 'Grapefruit', 'Guava', 'Haws', 'Honeyberry', 'Huckleberry', 'Jabuticaba', 'Jackfruit', 'Jambul', 'Jostaberry', 'Jujube', 'Kiwano', 'Kiwifruit', 'Kumquat', 'Lanzones', 'Lemon', 'Lime', 'Loganberry', 'Longan', 'Loquat', 'Lulo', 'Lychee', 'Mango', 'Mangosteen', 'Marionberry', 'Medlar', 'Melon', 'Cantaloupe', 'Honeydew', 'Muskmelon', 'Watermelon', 'Mulberry', 'Nance', 'Nectarine', 'Orange', 'Clementine', 'Mandarine', 'Tangerine', 'Papaya', 'Passionfruit', 'Pawpaw', 'Peach', 'Pear', 'Persimmon', 'Plantain', 'Plum', 'Prune', 'Pineapple', 'Pineberry', 'Plumcot', 'Pomegranate', 'Pomelo', 'Quince', 'Raspberry', 'Salmonberry', 'Rambutan', 'Redcurrant', 'Salak', 'Santol', 'Sapodilla', 'Sapote', 'Saquico', 'Sarguelas', 'Satsuma', 'Sloe', 'Soursop'],
  Countries: ['Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Argentina', 'Armenia', 'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria', 'Burkina', 'Burundi', 'Cambodia', 'Cameroon', 'Canada', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros', 'Congo', 'Croatia', 'Cuba', 'Cyprus', 'Denmark', 'Djibouti', 'Dominica', 'Ecuador', 'Egypt', 'Eritrea', 'Estonia', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana', 'Haiti', 'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati', 'Kosovo', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Macedonia', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali', 'Malta', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia', 'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'Nicaragua', 'Niger', 'Nigeria', 'Norway', 'Oman', 'Pakistan', 'Palau', 'Panama', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania', 'Rwanda', 'Samoa', 'Senegal', 'Serbia', 'Seychelles', 'Singapore', 'Slovakia', 'Slovenia', 'Somalia', 'Spain', 'Sudan', 'Suriname', 'Swaziland', 'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Togo', 'Tonga', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda', 'Ukraine', 'Uruguay', 'Uzbekistan', 'Vanuatu', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe'],
  Cars: ['Audi', 'BMW', 'Buick', 'Cadillac', 'Chevrolet', 'Chrysler', 'Dodge', 'Ferrari', 'Ford', 'GM', 'GEM', 'GMC', 'Honda', 'Hummer', 'Hyundai', 'Infiniti', 'Isuzu', 'Jaguar', 'Jeep', 'Kia', 'Lamborghini', 'Lexus', 'Lincoln', 'Lotus', 'Mazda', 'Mercedes', 'Mercury', 'Mitsubishi', 'Nissan', 'Oldsmobile', 'Peugeot', 'Pontiac', 'Porsche', 'Regal', 'Saab', 'Saturn', 'Subaru', 'Suzuki', 'Toyota', 'Volkswagen', 'Volvo']
};

const keys = Object.keys(words);
const category = keys[Math.floor(Math.random() * keys.length)];

// const bigWordList = ['PLOT', 'STAIRS', 'ERRORBAR', 'AREA', 'STACKEDPLOT', 'LOGLOG', 'SEMILOGX', 'SEMILOGY', 'FPLOT', 'FIMPLICIT', 'SCATTER', 'BUBBLECHART', 'SWARMCHART', 'SPY', 'HISTOGRAM', 'SCATTERHISTOGRAM', 'BOXCHART', 'SWARMCHART', 'PIECHART', 'DONUTCHART', 'WORDCLOUD', 'BUBBLECLOUD', 'HEATMAP', 'PARALLELPLOT', 'PLOTMATRIX', 'GEOPLOT', 'GEOSCATTER', 'GEOBUBBLE', 'BAR', 'BARH', 'PARETO', 'STEM', 'STAIRS', 'POLARPLOT', 'POLARHISTOGRAM', 'POLARSCATTER', 'POLARBUBBLECHART', 'COMPASS', 'FPOLARPLOT', 'CONTOUR', 'CONTOURF', 'CONTOURSLICE', 'FCONTOUR', 'QUIVER', 'FEATHER', 'SURF', 'SURFC', 'SURFL', 'RIBBON', 'PCOLOR', 'FSURF', 'MESH', 'MESHC', 'MESHZ', 'WATERFALL', 'FMESH', 'STREAMLINE', 'STREAMSLICE', 'STREAMPARTICLES', 'STREAMRIBBON', 'STREAMTUBE', 'CONEPLOT', 'SLICE', 'ANIMATEDLINE', 'COMET', 'IMAGE', 'IMAGESC'];
const bigWordList = words[category];
for (let i = 0; i < bigWordList.length; i++) {
  bigWordList[i] = bigWordList[i].toUpperCase();
}
const numWords = 15;

class WordList {
  private readonly grid: Grid;
  words: Word[] = [];

  constructor (grid: Grid) {
    this.grid = grid;

    const wordStringList = selectRandomWords(bigWordList, numWords);
    wordStringList.sort();

    for (const wordString of wordStringList) {
      this.words.push(new Word(grid, wordString));
    }
  }

  getImage (fontSize: number, height: number): ImageData {
    const can = document.createElement('canvas');
    const ctx = can.getContext('2d');
    if (ctx === null) {
      return new ImageData(0, 0);
    }

    ctx.font = `${fontSize * 0.8}px sans-serif`;
    // first round for estimate
    let maxWidth = 0;
    for (const w of this.words) {
      const width = ctx.measureText(w.string).width;
      maxWidth = Math.max(maxWidth, width);
    }

    ctx.canvas.width = maxWidth + 5;
    ctx.canvas.height = height;
    ctx.canvas.style.width = maxWidth + 'px';
    ctx.canvas.style.height = height + 'px';

    // second round with actuals
    ctx.font = `${fontSize * 0.8}px sans-serif`;
    const widths = [];
    for (const w of this.words) {
      const width = ctx.measureText(w.string).width;
      widths.push(width);
    }

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    ctx.font = `${fontSize * 0.8}px sans-serif`;
    for (let i = 0; i < this.words.length; i++) {
      ctx.fillText(this.words[i].string, 5, 2 + i * fontSize);
      if (this.words[i].found) {
        const y = 2 + (i + 0.33) * fontSize;
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#284283';
        ctx.beginPath();
        ctx.moveTo(5, y);
        ctx.lineTo(5 + widths[i], y);
        ctx.stroke();
      }
    }
    return ctx.getImageData(0, 0, can.width, can.height);
  }

  detectMatch (word: string): boolean {
    if (word.length === 0) {
      return false;
    }
    const rword = word.split('').reverse().join('');
    // search for match
    for (const w of this.words) {
      const match = !w.found && (word === w.string || rword === w.string);
      if (match) {
        w.found = true;
        return true;
      }
    }
    return false;
  }

  getNumberOfRemainingWords (): number {
    let n = 0;
    for (const w of this.words) {
      if (!w.found) {
        n++;
      }
    }
    return n;
  }
}
function selectRandomWords (wordArray: string [], numberOfWords: number): string [] {
  const selectedWords: string[] = [];
  const selectedIndices = new Set();

  // Ensure numberOfWords is not greater than the array length
  numberOfWords = Math.min(numberOfWords, wordArray.length);

  const isSubstringMatch = (testword: string): boolean => {
    for (const w of selectedWords) {
      if (w.includes(testword) || testword.includes(w)) {
        return true;
      }
    }
    return false;
  };
    // Select words without replacement
  while (selectedWords.length < numberOfWords) {
    const randomIndex = Math.floor(Math.random() * wordArray.length);
    if (!selectedIndices.has(randomIndex)) {
      const thisword = wordArray[randomIndex];
      // check for other words that are partial matches
      if (isSubstringMatch(thisword)) {
        continue;
      }
      selectedIndices.add(randomIndex);
      selectedWords.push(wordArray[randomIndex]);
    }
  }

  return selectedWords;
}

export default WordList;
