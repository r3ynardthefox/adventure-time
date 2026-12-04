// The farm map. One character per 16x16 tile.
//   B bush (border)   . grass   , flowers   = path   ~ pond
//   F fence           p field (can be hoed)
//   H house (solid)   D house door   T apple tree (solid)
export const TILE = 16;

export const MAP = [
  'BBBBBBBBBBBBBBBBBBBBBBBB',
  'B......,.........,.....B',
  'B.HHH.........,...TT...B',
  'B.HHH.............TT...B',
  'B.HDH....,.............B',
  'B..=..............,....B',
  'B..=======.............B',
  'B.,......=.............B',
  'B........=FFFFFFFF.....B',
  'B....,...=FppppppF..,..B',
  'B........==ppppppF.....B',
  'B...,....=FppppppF.....B',
  'B........=FppppppF.~~~.B',
  'B..,.....=FFFFFFFF~~~~.B',
  'B........=.........~~~.B',
  'B.,......=....,........B',
  'B......................B',
  'BBBBBBBBBBBBBBBBBBBBBBBB',
];

export const MAP_W = MAP[0].length;
export const MAP_H = MAP.length;
MAP.forEach((r, i) => { if (r.length !== MAP_W) console.warn(`map row ${i} has ${r.length} tiles`); });

export const SOLID = new Set(['B', 'H', 'D', 'T', 'F', '~']);

export function tileAt(x, y) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return null;
  return MAP[y][x];
}

export const PLAYER_START = { x: 3 * TILE, y: 5 * TILE };
export const NAGYI_POS = { x: 7 * TILE, y: 10 * TILE };
export const TREE_POS = { x: 18 * TILE, y: 2 * TILE };
export const HOUSE_POS = { x: 2 * TILE, y: 2 * TILE };
// Where apples hang on the 32x32 tree sprite.
export const TREE_APPLES = [[7, 13], [22, 10], [15, 5], [11, 18], [23, 17]];
