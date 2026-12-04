// The maps. One character per 16x16 tile. The ground is seen from above,
// everything standing on it from the side (classic handheld-RPG 3/4 view):
// tall things only block their base tiles and their tops overlap the tiles
// behind them.
//
// Farm legend:
//   B forest border   . grass   , flowers   = path   ~ pond
//   F fence           p field (can be hoed)
//   H building (solid)   D door of your home   N door of Nagyi's house   R barn door (closed)
//   T apple tree trunk   P pine   Y birch   Q oak   u bush   o rock   S signpost
// Room legend:
//   W wall   . floor   X door mat (walk down here to go outside)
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
  'B...,...=..FppppppF..........B',
  'B.......=..FppppppF..........B',
  'B..,.o..=..FFFFFFFF.....,....B',
  'B.HHHHH.=...........o........B',
  'B.HHHHH.=...........~~~~.....B',
  'B.HHHHH.=....,.....~~~~~..Y..B',
  'B.HHHHH.=..........~~~~~.....B',
  'B.HHNHH.=...P........~~~.....B',
  'B...=====.....,..........u...B',
  'B.Y.......,..........,.......B',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
];

const ROOM = [
  'WWWWWWWWWW',
  'WWWWWWWWWW',
  '..........',
  '..........',
  '..........',
  '..........',
  '..........',
  '....X.....',
];

const FARM_SOLID = new Set(['B', 'H', 'D', 'N', 'R', 'T', 'P', 'Y', 'Q', 'u', 'F', '~', 'S', 'o']);

// Furniture: img names a sprite in art.furn; tx/ty/w/h is the footprint in
// tiles. `wall` pieces hang on the back wall (oy = px from the top of the
// room), `flat` pieces lie on the floor and can be walked over.
const piece = (img, tx, ty, name, more = {}) => ({ img, tx, ty, w: 1, h: 1, name, ...more });

const HOME_FURN = [
  piece('bed', 1, 2, 'ágy', { h: 2, bed: true }),
  piece('wardrobe', 3, 2, 'szekrény'),
  piece('clock', 2, 0, 'óra', { h: 2, wall: true, oy: 7 }),
  piece('window', 5, 0, 'ablak', { h: 2, wall: true, oy: 6 }),
  piece('window', 7, 0, 'ablak', { h: 2, wall: true, oy: 6 }),
  piece('stove', 8, 2, 'kályha'),
  piece('table', 5, 4, 'asztal', { w: 2 }),
  piece('chair', 4, 4, 'szék'),
  piece('chairR', 7, 4, 'szék'),
  piece('plant', 8, 6, 'virág'),
  piece('rug', 3, 5, null, { w: 4, h: 2, flat: true }),
];

const NAGYI_FURN = [
  piece('kemence', 1, 2, 'kemence', { w: 2 }),
  piece('cat', 3, 2, 'cica', { cat: true }),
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

function makeMap(id, rows, extra) {
  const m = { id, rows, w: rows[0].length, h: rows.length, furniture: [], ...extra };
  rows.forEach((r, i) => { if (r.length !== m.w) console.warn(`${id} row ${i} has ${r.length} tiles`); });
  m.tile = (x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h ? null : rows[y][x]);
  // furniture lookup by tile (walls included, rugs not)
  m.at = {};
  for (const f of m.furniture) {
    if (f.flat) continue;
    for (let y = f.ty; y < f.ty + f.h; y++) for (let x = f.tx; x < f.tx + f.w; x++) m.at[`${x},${y}`] = f;
  }
  m.furnAt = (x, y) => m.at[`${x},${y}`] || null;
  m.solid = (x, y) => {
    const ch = m.tile(x, y);
    if (ch === null) return true;
    if (m.outdoor) return FARM_SOLID.has(ch);
    return ch === 'W' || !!m.furnAt(x, y);
  };
  return m;
}

export const MAPS = {
  farm: makeMap('farm', FARM, {
    outdoor: true,
    // Buildings are drawn as single big sprites standing on their H tiles.
    buildings: [
      { img: 'home', tx: 2, ty: 2, w: 5, h: 5 },
      { img: 'barn', tx: 20, ty: 2, w: 6, h: 5 },
      { img: 'cottage', tx: 2, ty: 16, w: 5, h: 5 },
    ],
  }),
  home: makeMap('home', ROOM, { style: 'home', furniture: HOME_FURN, entry: { tx: 4, ty: 7 }, exitTo: { map: 'farm', tx: 4, ty: 7 } }),
  nagyi: makeMap('nagyi', ROOM, { style: 'nagyi', furniture: NAGYI_FURN, entry: { tx: 4, ty: 7 }, exitTo: { map: 'farm', tx: 4, ty: 21 } }),
};

// Doors on the farm, by map letter.
export const DOORS = {
  D: { to: 'home' },
  N: { to: 'nagyi' },
  R: { closed: 'A pajta most zárva van. Majd egyszer kinyitjuk!' },
};

// What kind of ground a tile has (used for soft borders between grounds).
export function groundOf(ch) {
  if (ch === '=') return 'path';
  if (ch === '~') return 'water';
  if (ch === 'p') return 'field';
  if (ch === null) return null;
  return 'grass';
}

// The first letter of a word, Hungarian digraphs included (sz, cs, gy...).
export function firstLetter(word) {
  const w = word.toLowerCase();
  const n = w.startsWith('dzs') ? 3 : /^(cs|dz|gy|ly|ny|sz|ty|zs)/.test(w) ? 2 : 1;
  return w.charAt(0).toUpperCase() + w.slice(1, n);
}

export const PLAYER_START = { x: 4 * TILE, y: 7 * TILE };
export const BED_SPOT = { x: 2 * TILE, y: 3 * TILE };
export const NAGYI_POS = { x: 6 * TILE, y: 12 * TILE };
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

// Everything tall that needs depth sorting: buildings, trees and the forest
// border on the farm; standing furniture in a room.
export function buildObjects(m) {
  const objs = [];
  if (!m.outdoor) {
    for (const f of m.furniture) if (!f.flat && !f.wall) objs.push({ kind: 'furn', f, base: (f.ty + f.h) * TILE });
    return objs;
  }
  for (const b of m.buildings) objs.push({ kind: 'building', b, base: (b.ty + b.h) * TILE });
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w; x++) {
      const ch = m.rows[y][x];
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
