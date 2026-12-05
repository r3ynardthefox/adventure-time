// The maps. One character per 16x16 tile. The ground is seen from above,
// everything standing on it from the side (classic handheld-RPG 3/4 view):
// tall things only block their base tiles and their tops overlap the tiles
// behind them.
//
// Farm legend:
//   B forest border   . grass   , flowers   = path   ~ pond
//   F fence           p field (can be hoed)
//   H building (solid)   D door of Dad's house (the log cabin)   R barn door (closed)
//   T apple tree trunk   P pine   Y birch   Q oak   u bush   o rock   S signpost
// Room legend:
//   W wall   . floor   X door mat   E way out (walk down off the mat)   (space) nothing
//   K L doors in the back wall to other rooms (walk up into them)
export const TILE = 16;

const FARM = [
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'B.HHHHH.....,.......HHHHHH..QB',
  'B.HHHHH.............HHHHHH...B',
  'B.HHHHH......,......HHHHHH...B',
  'B.HHHHH...T.........HHHHHH.,.B',
  'B.HHDHH.............HHRRHH...B',
  'Bu..=...o.............==...P.B',
  'B...====================.....B',
  'B.,.....=...........,........B',
  'B.......=..FFFFFFFF.....,....B',
  'B......S=..FppppppF..........B',
  'B.......====ppppppF.......u..B',
  'B...,......FppppppF..........B',
  'B..........FppppppF..........B',
  'B..,.o.....FFFFFFFF.....,....B',
  'B..P...u............o........B',
  'B.P..Y.....,........~~~~.....B',
  'BP..P..u.....,.....~~~~~..Y..B',
  'B.Y..P.............~~~~~.....B',
  'BP.u..Y.....P........~~~.....B',
  'B.P..P........,..........u...B',
  'B.Y.P.....,..........,.......B',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
];

// Dad's house: the living room (front door at the bottom, a door to each
// bedroom in the back wall), the children's room and Dad's bedroom.
const LIVING_ROWS = [
  'WWWWWWWWWWWW',
  'WWWKWWWWWLWW',
  '............',
  '............',
  '............',
  '............',
  '............',
  '.....X......',
  '     E      ',
];

const ROOM_ROWS = [
  'WWWWWWWWWW',
  'WWWWWWWWWW',
  '..........',
  '..........',
  '..........',
  '..........',
  '..........',
  '....X.....',
  '    E     ',
];

const BARN_ROWS = [
  'WWWWWWWWWWWW',
  'WWWWWWWWWWWW',
  '............',
  '............',
  '............',
  '............',
  '............',
  '.....X......',
  '     E      ',
];

// Furniture: img names a sprite in art.furn; tx/ty/w/h is the footprint in
// tiles. `wall` pieces hang on the back wall (oy = px from the top of the
// room), `flat` pieces lie on the floor and can be walked over. A piece with
// a name says it and its first letter; `sound` is said first (animals).
const piece = (img, tx, ty, name, more = {}) => ({ img, tx, ty, w: 1, h: 1, name, ...more });

const LIVING_FURN = [
  piece('window', 1, 0, 'ablak', { h: 2, wall: true, oy: 6 }),
  piece('fireplace', 5, 2, 'kandalló', { w: 2 }),
  piece('firewood', 7, 2, 'farakás'),
  piece('bookshelf', 10, 0, 'könyvespolc', { w: 2, h: 2, wall: true, oy: 4 }),
  piece('sofa', 1, 4, 'kanapé', { w: 2 }),
  piece('table', 8, 4, 'asztal', { w: 2 }),
  piece('chair', 7, 4, 'szék'),
  piece('chairR', 10, 4, 'szék'),
  piece('plant', 11, 6, 'virág'),
  piece('rugCabin', 3, 4, null, { w: 4, h: 2, flat: true }),
];

// The children's room: your bed (where you sleep) and Liza's.
const KIDS_FURN = [
  piece('bed', 1, 2, 'ágy', { h: 2, bed: true }),
  piece('wardrobe', 3, 2, 'szekrény'),
  piece('window', 7, 0, 'ablak', { h: 2, wall: true, oy: 6 }),
  piece('chest', 5, 2, 'láda'),
  piece('teddy', 6, 2, 'maci'),
  piece('bedLiza', 8, 2, 'ágy', { h: 2 }),
  piece('rugKids', 3, 4, null, { w: 4, h: 2, flat: true }),
];

const DAD_FURN = [
  piece('bedDouble', 1, 2, 'ágy', { w: 2, h: 2 }),
  piece('clock', 3, 0, 'óra', { h: 2, wall: true, oy: 7 }),
  piece('wardrobe', 4, 2, 'szekrény'),
  piece('window', 6, 0, 'ablak', { h: 2, wall: true, oy: 6 }),
  piece('chest', 7, 2, 'láda'),
  piece('plant', 8, 2, 'virág'),
  piece('rug', 3, 5, null, { w: 4, h: 2, flat: true }),
];

// Nagyi's room: not on any map right now (kept for another map later).
export const NAGYI_FURN = [
  piece('kemence', 1, 2, 'kemence', { w: 2 }),
  piece('cat', 3, 2, 'cica', { sound: 'Miau!' }),
  piece('shelf', 4, 0, 'polc', { w: 2, h: 2, wall: true, oy: 10 }),
  piece('clock', 6, 0, 'óra', { h: 2, wall: true, oy: 7 }),
  piece('windowNagyi', 7, 0, 'ablak', { h: 2, wall: true, oy: 6 }),
  piece('bedRed', 8, 2, 'ágy', { h: 2 }),
  piece('tableNagyi', 4, 4, 'asztal', { w: 2 }),
  piece('chair', 3, 4, 'szék'),
  piece('chairR', 6, 4, 'szék'),
  piece('chest', 1, 5, 'láda'),
  piece('plant', 8, 6, 'virág'),
  piece('rugNagyi', 3, 5, null, { w: 4, h: 2, flat: true }),
];

const BARN_FURN = [
  piece('cow', 1, 2, 'tehén', { w: 2, sound: 'Múú!' }),
  piece('stall', 3, 2, null, { h: 2 }),
  piece('horse', 4, 2, 'ló', { w: 2, sound: 'Nyihaha!' }),
  piece('stall', 6, 2, null, { h: 2 }),
  piece('hay', 7, 2, 'széna', { w: 2 }),
  piece('trough', 9, 2, 'vályú', { w: 2 }),
  piece('horseshoe', 7, 0, 'patkó', { h: 2, wall: true, oy: 4 }),
  piece('windowBarn', 2, 0, 'ablak', { h: 2, wall: true, oy: 6 }),
  piece('windowBarn', 9, 0, 'ablak', { h: 2, wall: true, oy: 6 }),
  piece('pig', 1, 5, 'malac', { w: 2, sound: 'Röf, röf!' }),
  piece('sheep', 8, 5, 'bárány', { w: 2, sound: 'Bee!' }),
  piece('hen', 10, 6, 'tyúk', { sound: 'Kot-kot-kodács!', seq: [0, 1, 0, 1, 0, 0, 0, 0] }),
  piece('chicks', 9, 7, 'csibe', { sound: 'Csip-csip!' }),
];

function makeMap(id, rows, { solid, doors = {}, furniture = [], buildings = [], ...extra }) {
  const w = rows[0].length, h = rows.length;
  rows.forEach((r, i) => { if (r.length !== w) console.warn(`${id} row ${i} has ${r.length} tiles`); });
  const solidChars = new Set(solid);
  // furniture by tile index (walls included, rugs not)
  const furn = new Array(w * h).fill(null);
  for (const f of furniture) {
    if (f.flat) continue;
    for (let y = f.ty; y < f.ty + f.h; y++) for (let x = f.tx; x < f.tx + f.w; x++) furn[y * w + x] = f;
  }
  const tile = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : rows[y][x]);
  const furnAt = (x, y) => (tile(x, y) === null ? null : furn[y * w + x]);
  return {
    id, w, h, furniture, buildings, ...extra,
    tile,
    furnAt,
    doorTo: (x, y) => doors[tile(x, y)] || null,
    solid: (x, y) => { const ch = tile(x, y); return ch === null || solidChars.has(ch) || !!furnAt(x, y); },
  };
}

export const MAPS = {
  farm: makeMap('farm', FARM, {
    style: 'farm',
    solid: 'BHDRTPYQuF~So',
    doors: { D: 'home', R: 'barn' },
    // Buildings are drawn as single big sprites standing on their H tiles.
    buildings: [
      { img: 'cabin', tx: 2, ty: 2, w: 5, h: 5 },
      { img: 'barn', tx: 20, ty: 2, w: 6, h: 5 },
    ],
    // People standing around: Apa (Dad, grown-up) and Liza (little sister).
    npcs: [
      { id: 'apa', x: 6 * TILE, y: 12 * TILE },
      { id: 'liza', x: 18 * TILE, y: 16 * TILE },
    ],
  }),
  // Dad's house. `innerDoors` says which door sprite each back-wall door uses.
  home: makeMap('home', LIVING_ROWS, {
    style: 'cabin', solid: 'W EKL', doors: { E: 'farm', K: 'kids', L: 'dad' }, innerDoors: { K: 'doorKids', L: 'door' }, furniture: LIVING_FURN,
  }),
  kids: makeMap('kids', ROOM_ROWS, { style: 'cabin', solid: 'W E', doors: { E: 'home' }, furniture: KIDS_FURN }),
  dad: makeMap('dad', ROOM_ROWS, { style: 'cabin', solid: 'W E', doors: { E: 'home' }, furniture: DAD_FURN }),
  barn: makeMap('barn', BARN_ROWS, { style: 'barn', solid: 'W E', doors: { E: 'farm' }, furniture: BARN_FURN }),
};

// Where you appear in map `to` when you come from map `from`: next to the
// door that leads back, on the first free side (below for houses, above for
// a room's way out), facing away from the door.
const SIDES = [[0, 1, 'down'], [0, -1, 'up'], [-1, 0, 'left'], [1, 0, 'right']];
export function arrival(to, from) {
  const m = MAPS[to];
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w; x++) {
      if (m.doorTo(x, y) !== from) continue;
      for (const [dx, dy, dir] of SIDES) if (!m.solid(x + dx, y + dy)) return { map: to, x: (x + dx) * TILE, y: (y + dy) * TILE, dir };
    }
  }
  throw new Error(`no door from ${from} into ${to}`);
}
// A new game starts outside the front door; you wake up beside your bed.
export const START = arrival('farm', 'home');
const bed = MAPS.kids.furniture.find((f) => f.bed);
export const WAKE = { map: 'kids', x: (bed.tx + bed.w) * TILE, y: (bed.ty + bed.h - 1) * TILE, dir: 'down' };
// The garden plots in reading order; saves store the field in this order.
export const FIELD_KEYS = [];
for (let y = 0; y < MAPS.farm.h; y++) for (let x = 0; x < MAPS.farm.w; x++) if (MAPS.farm.tile(x, y) === 'p') FIELD_KEYS.push(`${x},${y}`);

// What kind of ground a tile has (used for soft borders between grounds).
export function groundOf(ch) {
  if (ch === '=') return 'path';
  if (ch === '~') return 'water';
  if (ch === 'p') return 'field';
  if (ch === null) return null;
  return 'grass';
}

// Character sprites are 16x24; they are drawn this many px above their tile.
export const CHAR_OFFSET = 8;

// Trees by map letter. `img` names a sprite in art.trees.
export const TREE_KINDS = {
  T: { img: 'oak', name: 'almafa', apples: true },
  Q: { img: 'oak', name: 'tölgyfa' },
  P: { img: 'pine', name: 'fenyőfa' },
  Y: { img: 'birch', name: 'nyírfa' },
};
// Where apples hang on the 48x60 oak sprite.
export const TREE_APPLES = [[12, 26], [34, 24], [23, 12], [17, 33], [30, 33]];

// Stable pseudo-random number in [0,1) for a tile, so the forest is the same every visit.
export const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 997 / 997;

// Everything drawn on top of the ground: buildings and furniture ("props",
// one sprite on a footprint of tiles), trees, and the forest border.
export function buildObjects(m) {
  const objs = [];
  for (const b of m.buildings) objs.push({ kind: 'prop', set: 'buildings', d: b, base: (b.ty + b.h) * TILE, inset: 4 });
  // rugs and wall pieces are 'decor': drawn flat, never in front of anyone
  for (const f of m.furniture) objs.push({ kind: f.flat || f.wall ? 'decor' : 'prop', set: 'furn', d: f, base: (f.ty + f.h) * TILE, inset: 2 });
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w; x++) {
      const ch = m.tile(x, y);
      if (TREE_KINDS[ch]) {
        objs.push({ kind: 'tree', img: TREE_KINDS[ch].img, apples: !!TREE_KINDS[ch].apples, tx: x, ty: y, cx: x * TILE + 8, base: (y + 1) * TILE });
      } else if (ch === 'B') {
        const top = y < 2, side = (x === 0 || x === m.w - 1) && y >= 2 && y < m.h - 1;
        let place = false;
        if (top) place = (x + y) % 2 === 1;
        else if (side) place = true;
        else if (y === m.h - 1) place = x % 3 === 1; // sparse along the bottom so the farm stays visible
        if (!place) continue;
        const r = hash(x, y);
        const img = side || y === m.h - 1 ? (r < 0.5 ? 'pine' : 'birch') : r < 0.45 ? 'oak' : r < 0.75 ? 'pine' : 'birch';
        const jitter = Math.floor(hash(y, x) * 5) - 2;
        objs.push({ kind: 'tree', img, tx: x, ty: y, cx: x * TILE + 8 + jitter, base: (y + 1) * TILE, border: true });
      }
    }
  }
  return objs;
}
