// The farm map. One character per 16x16 tile. The ground is seen from above,
// everything standing on it from the side (classic handheld-RPG 3/4 view):
// tall things only block their base tile and their tops overlap the tiles
// behind them.
//   B forest border   . grass   , flowers   = path   ~ pond
//   F fence           p field (can be hoed)
//   H house (solid)   D house door
//   T apple tree trunk   P pine   Y birch   Q oak   u bush   o rock   S signpost
export const TILE = 16;

export const MAP = [
  'BBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBB',
  'B......,.........,....QB',
  'B.HHHH........,........B',
  'B.HHHH.................B',
  'B.HHDH...,........T....B',
  'Bu..=.......o......,...B',
  'B...======...........P.B',
  'B.,......=.......,.....B',
  'B........=FFFFFFFF.....B',
  'B....,..S=FppppppF..,..B',
  'B........==ppppppF.....B',
  'B...,....=FppppppF..u..B',
  'B........=FppppppF.~~~.B',
  'B..,.o...=FFFFFFFF~~~~.B',
  'B........=.........~~~.B',
  'B.Y,.........,.....o...B',
  'B.......u...........Y..B',
  'B..........P...........B',
  'BBBBBBBBBBBBBBBBBBBBBBBB',
];

export const MAP_W = MAP[0].length;
export const MAP_H = MAP.length;
MAP.forEach((r, i) => { if (r.length !== MAP_W) console.warn(`map row ${i} has ${r.length} tiles`); });

export const SOLID = new Set(['B', 'H', 'D', 'T', 'P', 'Y', 'Q', 'u', 'F', '~', 'S', 'o']);

export function tileAt(x, y) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return null;
  return MAP[y][x];
}

// What kind of ground a tile has (used for soft borders between grounds).
export function groundOf(ch) {
  if (ch === '=') return 'path';
  if (ch === '~') return 'water';
  if (ch === 'p') return 'field';
  if (ch === null) return null;
  return 'grass';
}

export const PLAYER_START = { x: 4 * TILE, y: 6 * TILE };
export const NAGYI_POS = { x: 7 * TILE, y: 11 * TILE };
export const HOUSE_POS = { x: 2 * TILE, y: 3 * TILE };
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

// Everything tall that needs depth sorting: the house, trees inside the farm,
// and the trees that make up the forest border.
export function buildObjects() {
  const objs = [];
  objs.push({ kind: 'house', x: HOUSE_POS.x, base: HOUSE_POS.y + 48 });
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const ch = MAP[y][x];
      if (TREE_KINDS[ch]) {
        objs.push({ kind: 'tree', img: TREE_KINDS[ch].img, apples: !!TREE_KINDS[ch].apples, tx: x, ty: y, cx: x * TILE + 8, base: (y + 1) * TILE });
      } else if (ch === 'B') {
        const top = y < 2, side = (x === 0 || x === MAP_W - 1) && y >= 2 && y < MAP_H - 1;
        let place = false;
        if (top) place = (x + y) % 2 === 1;
        else if (side) place = true;
        else if (y === MAP_H - 1) place = x % 3 === 1; // sparse along the bottom so the farm stays visible
        if (!place) continue;
        const r = hash(x, y);
        const img = side || y === MAP_H - 1 ? (r < 0.5 ? 'pine' : 'birch') : r < 0.45 ? 'oak' : r < 0.75 ? 'pine' : 'birch';
        const jitter = Math.floor(hash(y, x) * 5) - 2;
        objs.push({ kind: 'tree', img, tx: x, ty: y, cx: x * TILE + 8 + jitter, base: (y + 1) * TILE, border: true });
      }
    }
  }
  return objs;
}
