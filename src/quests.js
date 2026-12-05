// Quest content. Every line has:
//   text  - shown in the dialog box (for parents / early readers)
//   icons - picture "sentence" shown above the box, so pre-readers know what to do
// Content is data so new letters/quests can be added without touching game code.

export const CROPS = {
  tok: { letter: 'T', word: 'tök', icon: 'pumpkin' },
  repa: { letter: 'R', word: 'répa', icon: 'carrot' },
  eper: { letter: 'E', word: 'eper', icon: 'strawberry' },
};

// Things Apa accepts as gifts in free play (apple = "alma" -> A).
export const GIFTS = {
  apple: { letter: 'A', word: 'alma', icon: 'apple' },
  ...CROPS,
};

const NUM = ['nulla', 'egy', 'kettő', 'három', 'négy', 'öt', 'hat', 'hét', 'nyolc', 'kilenc', 'tíz',
  'tizenegy', 'tizenkettő', 'tizenhárom', 'tizennégy', 'tizenöt', 'tizenhat', 'tizenhét', 'tizennyolc', 'tizenkilenc', 'húsz'];
const ORD = ['első', 'második', 'harmadik', 'negyedik', 'ötödik', 'hatodik', 'hetedik', 'nyolcadik', 'kilencedik', 'tizedik',
  'tizenegyedik', 'tizenkettedik', 'tizenharmadik', 'tizennegyedik', 'tizenötödik', 'tizenhatodik', 'tizenhetedik',
  'tizennyolcadik', 'tizenkilencedik', 'huszadik'];

export const numberWord = (n) => NUM[n] ?? String(n);
// "két alma" (attributive) vs. "kettő" (standalone)
export const numberAttr = (n) => (n === 2 ? 'két' : numberWord(n));
export const ordinal = (n) => ORD[n - 1] ?? `${n}.`;
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// The first letter of a word, Hungarian digraphs included (sz, cs, gy...).
export const firstLetter = (w) => cap(w.slice(0, /^dzs/i.test(w) ? 3 : /^(cs|dz|gy|ly|ny|sz|ty|zs)/i.test(w) ? 2 : 1).toLowerCase());
export const letterLine = (letter) => `${letter} betűvel kezdődik.`;

const has = (game, fn) => Object.values(game.s.field).some(fn);

// {name} in a line becomes the child's name (or "kis kertész" without one).
// Names are only used on their own ("Szia, Peti!"), never with endings.
export const NO_NAME = 'kis kertész';

// The family: Apa (Dad) and Liza, the little sister, live in a log cabin at
// the edge of the forest. (Anya, Mom, lives in another house; not in the game yet.)
export const INTRO = [
  { text: 'Szia, {name}! Ez itt Apa háza az erdő szélén, és itt van a kert is.', icons: ['house', 'sprout'] },
  { text: 'A húgod, Liza is itt lakik. Ő még kicsi.', icons: ['liza', 'heart'] },
  { text: 'Apa már vár rád. Menj oda hozzá!', icons: ['apa', 'heart'] },
  { text: 'Lépkedj a nyilakkal, és nyomd meg az A gombot!', icons: ['btnA'] },
];

// The first adventure: learn the letter T while growing a pumpkin (tök).
export const STEPS = [
  {
    id: 'meet',
    goal: { icons: ['apa', 'btnA'], text: 'Menj oda Apához!' },
    done: (g, ev) => ev?.type === 'talk',
    after: [
      { text: 'Jó reggelt, {name}! Jól aludtál?', icons: ['apa', 'heart'] },
      { text: 'Segítesz nekem a kertben?', icons: ['hoe', 'seed', 'can'] },
      { text: 'Először kapáld fel a földet a kerítésen belül!', icons: ['hoe', 'soil'] },
    ],
  },
  {
    id: 'till',
    goal: { icons: ['hoe', 'soil'], text: 'Kapáld fel a földet!' },
    done: (g) => has(g, (f) => f.tilled),
    after: [
      { text: 'Ügyes vagy! Most ültessünk magot.', icons: ['seed', 'heart'] },
      { text: 'Olyan magot keress, ami úgy kezdődik, mint a tehén!', icons: ['cow', 'letter:T'] },
      { text: 'Tehén. Melyik mag kezdődik ugyanígy?', icons: ['cow', 'seed'] },
    ],
  },
  {
    id: 'plantT',
    goal: {
      icons: ['seed', 'cow'],
      text: 'Ültess egy magot, ami úgy kezdődik, mint a tehén!',
    },
    done: (g) => has(g, (f) => f.crop?.type === 'tok'),
    after: [
      { text: 'Tök! A tök és a tehén is T betűvel kezdődik.', icons: ['pumpkin', 'letter:T', 'cow'] },
      { text: 'A magnak víz kell. Öntözd meg!', icons: ['can', 'seed'] },
    ],
  },
  {
    id: 'water1',
    goal: { icons: ['can', 'seed'], text: 'Öntözd meg a magot!' },
    done: (g) => has(g, (f) => f.crop?.type === 'tok' && (f.wet || f.crop.stage > 0)),
    after: [
      { text: 'Szép munka! Most már nőhet.', icons: ['sprout', 'heart'] },
      { text: 'Megéheztem. Hozol nekem három almát a fáról?', icons: ['apple', 'apple', 'apple'] },
    ],
  },
  {
    id: 'apples',
    goal: {
      icons: ['apple', 'apple', 'apple', 'apa'],
      text: 'Hozz három almát Apának!',
    },
    done: (g, ev) => ev?.type === 'talk' && g.s.inv.apple >= 3,
    consume: (g) => { g.s.inv.apple -= 3; g.s.hearts++; },
    after: [
      { text: 'Egy, kettő, három! Köszönöm!', count: { icon: 'apple', n: 3 } },
      { text: 'Lassan esteledik. Ideje aludni!', icons: ['moon', 'house'] },
      { text: 'Menj be a házba, a gyerekszobába, és feküdj le az ágyadba!', icons: ['house', 'bed'] },
      { text: 'A gyerekszoba ajtaján csillag van.', icons: ['star', 'bed'] },
    ],
  },
  {
    id: 'sleep1',
    goal: { icons: ['moon', 'bed'], text: 'Menj aludni!' },
    done: (g, ev) => ev?.type === 'sleep',
    after: [
      { text: 'Jó reggelt! Gyere ki, nézd: kikelt a mag!', icons: ['sun', 'sprout'] },
      { text: 'Öntözd meg újra, hogy nagyra nőjön!', icons: ['can', 'sprout'] },
    ],
  },
  {
    id: 'water2',
    goal: { icons: ['can', 'sprout'], text: 'Öntözd meg a kis növényt!' },
    done: (g) => has(g, (f) => f.crop?.type === 'tok' && f.wet),
    after: [
      { text: 'Ügyes vagy, {name}! Holnapra megnő.', icons: ['sprout', 'pumpkin'] },
      { text: 'Addig ültethetsz más magot is, vagy szedhetsz almát.', icons: ['seed', 'apple'] },
      { text: 'Ha elfáradtál, menj aludni!', icons: ['moon', 'bed'] },
    ],
  },
  {
    id: 'sleep2',
    goal: { icons: ['moon', 'bed'], text: 'Menj aludni!' },
    done: (g, ev) => ev?.type === 'sleep',
    after: [
      { text: 'Jó reggelt! Gyere ki, nézd: megnőtt a tök!', icons: ['sun', 'pumpkin'] },
      { text: 'Szedd le! Állj elé, és nyomd meg az A gombot!', icons: ['hand', 'pumpkin'] },
    ],
  },
  {
    id: 'harvest',
    goal: { icons: ['hand', 'pumpkin'], text: 'Szedd le a tököt!' },
    done: (g) => g.s.inv.tok > 0,
    after: [
      { text: 'Hurrá! Egy nagy tök!', icons: ['pumpkin', 'star'] },
      { text: 'Vidd el Apának!', icons: ['pumpkin', 'apa'] },
    ],
  },
  {
    id: 'giveTok',
    goal: { icons: ['pumpkin', 'apa'], text: 'Vidd el a tököt Apának!' },
    done: (g, ev) => ev?.type === 'talk' && g.s.inv.tok > 0,
    consume: (g) => { g.s.inv.tok--; g.s.hearts++; },
    after: [
      { text: 'Köszönöm, {name}! Főzök belőle tökfőzeléket.', icons: ['pumpkin', 'heart'] },
      { text: 'T, mint tök. T, mint tehén. Megtanultad a T betűt!', icons: ['letter:T', 'star'], fanfare: true },
      { text: 'Most már szabadon kertészkedhetsz. Ültess répát és epret is!', icons: ['carrot', 'strawberry'] },
    ],
  },
];

export const SLEEP_STEPS = new Set(['sleep1', 'sleep2']);

export const FREE_CHAT = [
  { text: 'Szép napunk van ma!', icons: ['sun', 'heart'] },
  { text: 'Hozz nekem valamit a kertből, és megmondom, milyen betűvel kezdődik!', icons: ['carrot', 'letter:R'] },
  { text: 'Ne felejtsd el megöntözni a növényeket!', icons: ['can', 'sprout'] },
  { text: 'Az almafán minden reggel új alma terem.', icons: ['apple', 'sun'] },
  { text: 'Este mesét olvasok neked és Lizának.', icons: ['moon', 'house', 'liza', 'heart'] },
  { text: 'Ha elfáradtál, menj aludni!', icons: ['moon', 'bed'] },
];

// Liza, the little sister, says something small each time.
export const LIZA_CHAT = [
  { text: 'Szia! Játszol velem?', icons: ['liza', 'heart'] },
  { text: 'L, mint Liza! Ez az én betűm!', icons: ['letter:L', 'liza'] },
  { text: 'Egy, kettő, három alma!', count: { icon: 'apple', n: 3 } },
  { text: 'A tehén azt mondja: múú!', icons: ['cow'] },
  { text: 'A, mint alma! Ezt már tudom!', icons: ['letter:A', 'apple'] },
  { text: 'Holnap én is ültetek magot!', icons: ['seed', 'sprout'] },
  { text: 'Nézd, milyen szépen süt a nap!', icons: ['sun', 'heart'] },
];

export const FREE_GOAL = { text: 'Szabadon kertészkedhetsz! Ültess, öntözz, és vidd a termést Apának!', icons: ['seed', 'can', 'apa'] };
