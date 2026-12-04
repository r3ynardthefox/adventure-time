// The farm map. One character per 16x16 tile.
//   B forest border   . grass   , flowers   = path   ~ pond
//   F fence           p field (can be hoed)
//   H house (solid)   D house door   T apple tree (solid)
//   S signpost        o rock
export const TILE = 16;

export const MAP = [
  'BBBBBBBBBBBBBBBBBBBBBBBB',
  'B......,.........,.....B',
  'B.HHHH........,..TTT...B',
  'B.HHHH...........TTT...B',
  'B.HHDH...,.......TTT...B',
  'B...=.......o......,...B',
  'B...======.............B',
  'B.,......=.......,.....B',
  'B........=FFFFFFFF.....B',
  'B....,..S=FppppppF..,..B',
  'B........==ppppppF.....B',
  'B...,....=FppppppF.....B',
  'B........=FppppppF.~~~.B',
  'B..,.o...=FFFFFFFF~~~~.B',
  'B........=.........~~~.B',
  'B.,......=....,....o...B',
  'B......................B',
  'BBBBBBBBBBBBBBBBBBBBBBBB',
];

export const MAP_W = MAP[0].length;
export const MAP_H = MAP.length;
MAP.forEach((r, i) => { if (r.length !== MAP_W) console.warn(`map row ${i} has ${r.length} tiles`); });

export const SOLID = new Set(['B', 'H', 'D', 'T', 'F', '~', 'S', 'o']);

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

export const PLAYER_START = { x: 4 * TILE, y: 5 * TILE };
export const NAGYI_POS = { x: 7 * TILE, y: 10 * TILE };
export const TREE_POS = { x: 17 * TILE, y: 2 * TILE };
export const HOUSE_POS = { x: 2 * TILE, y: 2 * TILE };
// Where apples hang on the 48x48 tree sprite.
export const TREE_APPLES = [[12, 18], [33, 15], [22, 8], [17, 25], [34, 26]];
// Character sprites are 16x24; they are drawn this many px above their tile.
export const CHAR_OFFSET = 8;
