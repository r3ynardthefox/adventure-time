// Quest content. Every line has:
//   text  - shown in the dialog box (for parents / early readers)
//   voice - what the narrator says (defaults to text)
//   icons - picture "sentence" shown above the box, so pre-readers know what to do
// Content is data so new letters/quests can be added without touching game code.

export const CROPS = {
  tok: { letter: 'T', word: 'tök', icon: 'pumpkin' },
  repa: { letter: 'R', word: 'répa', icon: 'carrot' },
  eper: { letter: 'E', word: 'eper', icon: 'strawberry' },
};

// Things Nagyi accepts as gifts in free play (apple = "alma" -> A).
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
export const withArticle = (w) => (/^[aáeéiíoóöőuúüű]/i.test(w) ? 'az ' : 'a ') + w;
// The first letter of a word, Hungarian digraphs included (sz, cs, gy...).
export const firstLetter = (w) => cap(w.slice(0, /^dzs/i.test(w) ? 3 : /^(cs|dz|gy|ly|ny|sz|ty|zs)/i.test(w) ? 2 : 1).toLowerCase());
export const letterLine = (letter) => `${letter} betűvel kezdődik.`;

const has = (game, fn) => Object.values(game.s.field).some(fn);

// {name} in a line becomes the child's name (or "kis kertész" without one).
// Names are only used on their own ("Szia, Peti!"), never with endings.
export const NO_NAME = 'kis kertész';

export const INTRO = [
  { text: 'Szia, {name}! Ez itt a te saját kerted.', icons: ['house', 'sprout'] },
  { text: 'Nagyi már vár rád. Menj oda hozzá!', icons: ['nagyi', 'heart'] },
  { text: 'Lépkedj a nyilakkal, és nyomd meg az A gombot!', icons: ['btnA'] },
];

// The first adventure: learn the letter T while growing a pumpkin (tök).
export const STEPS = [
  {
    id: 'meet',
    goal: { icons: ['nagyi', 'btnA'], text: 'Menj oda Nagyihoz!', voice: 'Menj oda Nagyihoz, és nyomd meg az A gombot!' },
    done: (g, ev) => ev?.type === 'talk',
    after: [
      { text: 'Szia, {name}! Én vagyok Nagyi.', icons: ['nagyi', 'heart'] },
      { text: 'Segítesz nekem a kertben?', icons: ['hoe', 'seed', 'can'] },
      { text: 'Először kapáld fel a földet a kerítésen belül!', icons: ['hoe', 'soil'] },
    ],
  },
  {
    id: 'till',
    goal: { icons: ['hoe', 'soil'], text: 'Kapáld fel a földet!', voice: 'Kapáld fel a földet! Állj a barna föld elé, és nyomd meg az A gombot!' },
    done: (g) => has(g, (f) => f.tilled),
    after: [
      { text: 'Ügyes vagy! Most ültessünk magot.', icons: ['seed', 'heart'] },
      { text: 'Olyan magot keress, ami úgy kezdődik, mint a tehén!', icons: ['cow', 'letter:T'] },
      { text: 'Hallod? Tehén. Melyik mag kezdődik ugyanígy?', icons: ['cow', 'seed'] },
    ],
  },
  {
    id: 'plantT',
    goal: {
      icons: ['seed', 'cow'],
      text: 'Ültess egy magot, ami úgy kezdődik, mint a tehén!',
      voice: 'Ültess el egy magot, ami úgy kezdődik, mint a tehén! Állj a felkapált föld elé, és nyomd meg az A gombot!',
    },
    done: (g) => has(g, (f) => f.crop?.type === 'tok'),
    after: [
      { text: 'Tök! A tök és a tehén is T betűvel kezdődik.', icons: ['pumpkin', 'letter:T', 'cow'] },
      { text: 'A magnak víz kell. Öntözd meg!', icons: ['can', 'seed'] },
    ],
  },
  {
    id: 'water1',
    goal: { icons: ['can', 'seed'], text: 'Öntözd meg a magot!', voice: 'Öntözd meg a magot! Állj elé, és nyomd meg az A gombot!' },
    done: (g) => has(g, (f) => f.crop?.type === 'tok' && (f.wet || f.crop.stage > 0)),
    after: [
      { text: 'Szép munka! Most már nőhet.', icons: ['sprout', 'heart'] },
      { text: 'Megéheztem. Hozol nekem három almát a fáról?', icons: ['apple', 'apple', 'apple'] },
    ],
  },
  {
    id: 'apples',
    goal: {
      icons: ['apple', 'apple', 'apple', 'nagyi'],
      text: 'Hozz három almát Nagyinak!',
      voice: 'Hozz három almát Nagyinak! Állj a fa elé, és rázd meg az A gombbal!',
    },
    done: (g, ev) => ev?.type === 'talk' && g.s.inv.apple >= 3,
    consume: (g) => { g.s.inv.apple -= 3; g.s.hearts++; },
    after: [
      { text: 'Egy, kettő, három! Köszönöm!', count: { icon: 'apple', n: 3, then: 'Köszönöm!' } },
      { text: 'Lassan esteledik. Ideje aludni!', icons: ['moon', 'house'] },
      { text: 'Menj be a házadba, és feküdj le az ágyba!', icons: ['house', 'bed'] },
    ],
  },
  {
    id: 'sleep1',
    goal: { icons: ['moon', 'bed'], text: 'Menj aludni!', voice: 'Menj aludni! Menj be a házadba, állj az ágy mellé, és nyomd meg az A gombot!' },
    done: (g, ev) => ev?.type === 'sleep',
    after: [
      { text: 'Jó reggelt! Nézd, kikelt a mag!', icons: ['sun', 'sprout'] },
      { text: 'Öntözd meg újra, hogy nagyra nőjön!', icons: ['can', 'sprout'] },
    ],
  },
  {
    id: 'water2',
    goal: { icons: ['can', 'sprout'], text: 'Öntözd meg a kis növényt!', voice: 'Öntözd meg a kis növényt! Állj elé, és nyomd meg az A gombot!' },
    done: (g) => has(g, (f) => f.crop?.type === 'tok' && f.wet),
    after: [
      { text: 'Ügyes vagy, {name}! Holnapra megnő.', icons: ['sprout', 'pumpkin'] },
      { text: 'Addig ültethetsz más magot is, vagy szedhetsz almát.', icons: ['seed', 'apple'] },
      { text: 'Ha elfáradtál, menj aludni!', icons: ['moon', 'bed'] },
    ],
  },
  {
    id: 'sleep2',
    goal: { icons: ['moon', 'bed'], text: 'Menj aludni!', voice: 'Ha végeztél, menj aludni! Menj be a házadba, állj az ágy mellé, és nyomd meg az A gombot!' },
    done: (g, ev) => ev?.type === 'sleep',
    after: [
      { text: 'Jó reggelt! Nézd, megnőtt a tök!', icons: ['sun', 'pumpkin'] },
      { text: 'Szedd le! Állj elé, és nyomd meg az A gombot!', icons: ['hand', 'pumpkin'] },
    ],
  },
  {
    id: 'harvest',
    goal: { icons: ['hand', 'pumpkin'], text: 'Szedd le a tököt!', voice: 'Szedd le a tököt! Állj elé, és nyomd meg az A gombot!' },
    done: (g) => g.s.inv.tok > 0,
    after: [
      { text: 'Hurrá! Egy nagy tök!', icons: ['pumpkin', 'star'] },
      { text: 'Vidd el Nagyinak!', icons: ['pumpkin', 'nagyi'] },
    ],
  },
  {
    id: 'giveTok',
    goal: { icons: ['pumpkin', 'nagyi'], text: 'Vidd el a tököt Nagyinak!', voice: 'Vidd el a tököt Nagyinak!' },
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
  { text: 'Hozz nekem zöldséget, és megmondom, milyen betűvel kezdődik!', icons: ['carrot', 'letter:R'] },
  { text: 'Ne felejtsd el megöntözni a növényeket!', icons: ['can', 'sprout'] },
  { text: 'Az almafán minden reggel új alma terem.', icons: ['apple', 'sun'] },
  { text: 'Gyere be hozzám is! A házamban alszik a cicám.', icons: ['house', 'heart'] },
  { text: 'Ha elfáradtál, menj aludni!', icons: ['moon', 'bed'] },
];

// Öcsi, the little brother, says something small each time (higher voice).
export const OCSI_CHAT = [
  { text: 'Szia, {name}! Én vagyok az öcséd, Öcsi. Még kicsi vagyok!', icons: ['ocsi', 'heart'] },
  { text: 'Egy, kettő, három alma!', count: { icon: 'apple', n: 3, then: 'alma!' } },
  { text: 'A tehén azt mondja: múú!', icons: ['cow'] },
  { text: 'A, mint alma! Ezt már tudom!', icons: ['letter:A', 'apple'] },
  { text: 'Holnap én is ültetek magot!', icons: ['seed', 'sprout'] },
  { text: 'Nézd, milyen szépen süt a nap!', icons: ['sun', 'heart'] },
];

export const FREE_GOAL = 'Szabadon kertészkedhetsz! Ültess, öntözz, és vidd a termést Nagyinak!';
