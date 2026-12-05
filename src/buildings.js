// Buildings, room tiles and furniture. Same rules as sprites.js: drawn in
// code with the shared palette, objects seen from the side (3/4 view), and
// a 1px margin is left around every sprite so outline() has room.
import { Grid } from './gfx.js';

// A glazed window: frame, sky-blue glass with a darker top band, glazing bars and a glint.
function pane(g, x, y, w, h, frame, band = 3, cross = true) {
  g.rect(x - 1, y - 1, w + 2, h + 2, frame).rect(x, y, w, h, 'c').rect(x, y, w, band, 'C');
  g.rect(x + (w >> 1), y, 1, h, frame);
  if (cross) g.rect(x, y + (h >> 1), w, 1, frame);
  g.set(x + 1, y + h - 3, 'w').set(x + 2, y + h - 4, 'w');
}
// The stone step in front of a door at x 32-48.
const doorstep = (g) => g.rect(31, 77, 18, 2, 'n').rect(31, 78, 18, 1, 'N');

// ------------------------------------------------------------ buildings
// Dad's house at the edge of the forest: a log cabin with round log ends at
// the corners, a wooden shingle roof, a stone chimney, green shutters and a
// pile of firewood. 80x80, door at x 32-48.
function cabin() {
  const g = new Grid(80, 80);
  // shingle roof: rows of dark wooden shingles, slightly narrower at the top
  for (let y = 8; y <= 43; y++) {
    const inset = Math.round((43 - y) * 0.22);
    for (let x = 1 + inset; x <= 78 - inset; x++) {
      const row = Math.floor((y - 8) / 4), ry = (y - 8) % 4;
      let c = 'b';
      if (ry === 3) c = 'd';
      else if ((x + row * 3) % 6 === 0) c = 'd';
      else if (ry === 0) c = 'B';
      if (y <= 9) c = 'd';
      g.set(x, y, c);
    }
  }
  // moss on the shingles, from the forest
  for (const [x, y] of [[14, 33], [15, 33], [22, 21], [58, 29], [59, 29], [64, 37], [30, 13], [47, 25]]) g.set(x, y, 'G').set(x + 1, y + 1, 'g');
  // stone chimney
  g.rect(57, 0, 10, 20, 'n');
  g.recolor((x, y, c) => (c === 'n' && x >= 57 && x <= 66 && y < 20 && (y % 4 === 3 || (x + (Math.floor(y / 4) % 2) * 2) % 5 === 0) ? 'N' : undefined));
  g.rect(56, 0, 12, 2, 'K').rect(57, 0, 10, 1, 'N');
  // gable window under the ridge
  g.rect(33, 15, 14, 12, 'd');
  pane(g, 35, 17, 10, 8, 'd', 2);
  // log walls: 5 px logs with a light top, a dark seam and round ends at the corners
  for (let y = 44; y < 74; y++) {
    const ry = (y - 44) % 5;
    for (let x = 4; x <= 75; x++) g.set(x, y, ry === 0 ? 'B' : ry === 4 ? 'd' : 'b');
  }
  g.recolor((x, y, c) => (c === 'b' && y >= 44 && y < 74 && (x * 7 + Math.floor((y - 44) / 5) * 11) % 23 === 0 ? 'd' : undefined));
  for (let y = 44; y < 74; y += 5) {
    for (const x of [3, 76]) g.ellipse(x + 0.5, y + 2.5, 3, 2.6, 'B').set(x, y + 2, 'b').set(x + 1, y + 2, 'b').set(x, y + 3, 'd');
  }
  // eave shadow
  g.rect(4, 44, 72, 1, 'd');
  // stone base
  g.rect(3, 74, 74, 4, 'n');
  g.recolor((x, y, c) => (c === 'n' && y >= 74 && (y === 77 || (x + (y === 76 ? 3 : 0)) % 6 === 0) ? 'N' : undefined));
  // windows with green shutters
  for (const wx of [11, 56]) {
    pane(g, wx, 51, 12, 11, 'd');
    g.rect(wx - 5, 50, 4, 13, 'G').rect(wx + 13, 50, 4, 13, 'G');
    g.rect(wx - 4, 52, 2, 1, 'j').rect(wx - 4, 59, 2, 1, 'j').rect(wx + 14, 52, 2, 1, 'j').rect(wx + 14, 59, 2, 1, 'j');
    g.rect(wx - 2, 63, 16, 2, 'd');
  }
  // plank door with iron hinges
  g.rect(33, 50, 14, 27, 'd');
  g.rect(34, 51, 12, 26, 'b');
  for (const x of [37, 40, 43]) g.rect(x, 51, 1, 26, 'd');
  g.rect(34, 51, 12, 1, 'B');
  g.rect(34, 55, 6, 1, 'K').rect(34, 70, 6, 1, 'K');
  g.set(44, 63, 'y').set(44, 64, 'Y');
  // firewood stacked by the wall (log ends)
  for (const [x, y] of [[66, 70], [71, 70], [68.5, 66]]) g.ellipse(x + 2.5, y + 2.5, 2.6, 2.6, 'B').set(Math.floor(x + 2), Math.floor(y + 2), 'b').set(Math.floor(x + 2), Math.floor(y + 3), 'O');
  doorstep(g);
  return g.outline('k');
}

// The old home (plank walls, red tiled roof with a dormer window). Not on any
// map right now; kept for later (maybe Mom's house). 80x80, door at x 32-48.
function home() {
  const g = new Grid(80, 80);
  for (let y = 6; y <= 43; y++) {
    const inset = Math.round((43 - y) * 0.2);
    for (let x = 1 + inset; x <= 78 - inset; x++) {
      const row = Math.floor((y - 6) / 4), ry = (y - 6) % 4;
      let c = 'r';
      if (ry === 3) c = 'R';
      else if ((x + row * 4) % 8 === 0) c = 'R';
      else if (ry === 0) c = 'p';
      if (y <= 7) c = 'R';
      g.set(x, y, c);
    }
  }
  // chimney
  g.rect(58, 0, 8, 17, 'N').rect(58, 0, 8, 2, 'n').rect(64, 2, 2, 15, 'K').rect(57, 17, 10, 1, 'R');
  // dormer
  g.poly([[27, 25], [53, 25], [40, 11]], 'R').poly([[29, 24], [51, 24], [40, 13]], 'r');
  g.rect(31, 25, 18, 13, 'B').rect(31, 25, 18, 1, 'b').rect(48, 25, 1, 13, 'b');
  g.rect(34, 27, 12, 9, 'd');
  pane(g, 35, 28, 10, 7, 'B', 2, false);
  g.rect(30, 38, 20, 2, 'R');
  // walls
  g.rect(4, 44, 72, 32, 'B');
  g.recolor((x, y, c) => (c === 'B' && y > 45 && (y - 44) % 4 === 3 ? 'b' : undefined));
  g.rect(4, 44, 72, 2, 'd').rect(4, 46, 72, 1, 'b').rect(4, 44, 1, 32, 'b').rect(75, 44, 1, 32, 'd');
  // stone base
  g.rect(4, 74, 72, 4, 'n');
  g.recolor((x, y, c) => (c === 'n' && y >= 74 && (y === 77 || (x + (y === 76 ? 3 : 0)) % 6 === 0) ? 'N' : undefined));
  // windows with flower boxes
  for (const wx of [10, 57]) {
    pane(g, wx, 52, 13, 11, 'd');
    g.rect(wx - 2, 64, 17, 3, 'b').rect(wx - 2, 64, 17, 1, 'B');
    for (let i = 0; i < 7; i++) g.set(wx - 1 + i * 2, 63, i % 2 ? 'y' : 'r').set(wx + i * 2, 63, 'G');
  }
  // door
  g.rect(33, 52, 14, 25, 'd');
  g.rect(34, 53, 12, 24, 'b');
  g.rect(34, 53, 12, 1, 'B').rect(39, 54, 1, 23, 'd').rect(34, 63, 12, 1, 'd');
  g.set(43, 65, 'y').set(43, 66, 'Y');
  doorstep(g);
  return g.outline('k');
}

// Nagyi's cottage: a whitewashed village house with a thatched roof, green
// shutters and geraniums. 80x80, door at x 32-48.
function cottage() {
  const g = new Grid(80, 80);
  // thatch: a rounded hip roof made of straw bands
  for (let y = 5; y <= 44; y++) {
    const t = (44 - y) / 39;
    const inset = Math.round(2 + t * 14 + (y < 10 ? (10 - y) * 1.6 : 0));
    for (let x = inset; x <= 79 - inset; x++) {
      const band = (y - 5) % 6;
      let c = 'y';
      if (band >= 4) c = 'Y';
      else if ((x * 3 + Math.floor((y - 5) / 6) * 5) % 7 === 0) c = 'Y';
      else if (band === 0 && x % 3 === 0) c = 'B';
      g.set(x, y, c);
    }
  }
  g.recolor((x, y, c) => (c && y >= 42 && y <= 44 ? (y === 44 ? 'b' : 'Y') : undefined));
  // walls
  g.rect(5, 45, 70, 31, 'w');
  g.rect(5, 45, 70, 3, 'n').rect(74, 45, 1, 31, 'n').rect(5, 45, 1, 31, 'n');
  // painted plinth
  g.rect(5, 70, 70, 7, 'N').rect(5, 70, 70, 1, 'K');
  g.recolor((x, y, c) => (c === 'N' && y > 71 && (x + y) % 9 === 0 ? 'K' : undefined));
  // windows with shutters and geraniums
  for (const wx of [12, 56]) {
    pane(g, wx, 53, 11, 11, 'B');
    for (const sx of [wx - 6, wx + 12]) {
      g.rect(sx, 52, 5, 13, 'G');
      for (let y = 54; y < 64; y += 3) g.rect(sx + 1, y, 3, 1, 'j');
    }
    g.rect(wx - 2, 65, 15, 3, 'O').rect(wx - 2, 65, 15, 1, 'o');
    for (let i = 0; i < 7; i++) g.set(wx - 1 + i * 2, 64, i % 3 === 1 ? 'G' : 'r').set(wx + i * 2, 64, i % 2 ? 'R' : 'G');
  }
  // door with a little heart
  g.rect(33, 51, 14, 26, 'd');
  g.rect(34, 52, 12, 25, 'O');
  g.rect(34, 52, 12, 1, 'o').rect(39, 53, 2, 24, 'Z');
  g.rect(36, 57, 2, 1, 'R').rect(42, 57, 2, 1, 'R').rect(36, 58, 8, 1, 'R').rect(37, 59, 6, 1, 'R').rect(38, 60, 4, 1, 'R');
  g.set(44, 66, 'y').set(44, 67, 'Y');
  doorstep(g);
  return g.outline('k');
}

// The barn: wooden planks, grey roof, hay in the loft. 96x80, big doors at x 32-64.
function barn() {
  const g = new Grid(96, 80);
  // walls and gable
  g.poly([[8, 40], [88, 40], [48, 9]], 'b');
  g.rect(8, 38, 80, 40, 'b');
  g.recolor((x, y, c) => (c === 'b' && x % 6 === 0 ? 'd' : c === 'b' && x % 6 === 1 ? 'B' : undefined));
  // roof
  g.line(2, 43, 48, 5, 'N', 5).line(48, 5, 93, 43, 'N', 5);
  g.recolor((x, y, c) => (c === 'N' && (x + y * 2) % 5 === 0 ? 'K' : undefined));
  g.line(1, 40, 48, 1, 'n').line(48, 1, 94, 40, 'n');
  g.line(4, 46, 48, 9, 'K').line(48, 9, 91, 46, 'K');
  // hay loft
  g.rect(40, 18, 16, 15, 'd').rect(42, 20, 12, 12, 'Z');
  g.rect(42, 26, 12, 6, 'y').rect(42, 25, 12, 1, 'Y');
  for (const x of [43, 46, 50, 53]) g.set(x, 24, 'y');
  g.rect(39, 33, 18, 2, 'd');
  // small windows
  for (const wx of [15, 71]) {
    pane(g, wx + 1, 49, 9, 8, 'd', 2, false);
  }
  // double doors with cross braces
  g.rect(31, 44, 34, 34, 'd');
  for (const dx of [33, 49]) {
    g.rect(dx, 46, 14, 32, 'B');
    g.rect(dx, 46, 14, 2, 'b').rect(dx, 76, 14, 2, 'b');
    g.line(dx + 1, 48, dx + 12, 75, 'b', 2).line(dx + 12, 48, dx + 1, 75, 'b', 2);
  }
  g.set(46, 62, 'N').set(49, 62, 'N');
  g.rect(8, 77, 80, 1, 'd');
  return g.outline('k');
}

// ------------------------------------------------------------ room tiles
// Each room style draws its own walls and floor; every top wall gets the same
// ceiling beam and every floor the same door mat.
const ROOM_STYLES = {
  // Dad's log cabin: round logs on the walls, dark wide floorboards.
  cabin() {
    const logs = (g, y0, y1) => {
      for (let y = y0; y < y1; y++) {
        const ry = (y + 2) % 5;
        for (let x = 0; x < 16; x++) g.set(x, y, ry === 0 ? 'B' : ry === 4 ? 'd' : 'b');
      }
      g.set(5, y0 + 3, 'd').set(12, y0 + 8 < y1 ? y0 + 8 : y0 + 3, 'd');
      return g;
    };
    const wallTop = logs(new Grid(16, 16), 0, 16);
    const wallLow = logs(new Grid(16, 16), 0, 13).rect(0, 13, 16, 1, 'd').rect(0, 14, 16, 2, 'Z');
    const floor = new Grid(16, 16).rect(0, 0, 16, 16, 'b');
    for (let r = 0; r < 4; r++) floor.rect(0, r * 4 + 3, 16, 1, 'd').rect((r * 5 + 6) % 16, r * 4, 1, 3, 'd');
    floor.set(3, 1, 'B').set(4, 1, 'B').set(11, 9, 'B').set(7, 13, 'B');
    return { wallTop, wallLow, floor };
  },
  home() {
    const paper = (g, y1) => g.rect(0, 0, 16, y1, 't').recolor((x, y) => (x % 4 === 0 && y < y1 ? 'T' : undefined));
    const wallTop = paper(new Grid(16, 16), 16);
    const wallLow = paper(new Grid(16, 16), 6);
    wallLow.rect(0, 6, 16, 1, 'b').rect(0, 7, 16, 7, 'B').rect(0, 7, 1, 7, 'b').rect(8, 7, 1, 7, 'b').rect(0, 14, 16, 2, 'd');
    const floor = new Grid(16, 16).rect(0, 0, 16, 16, 'B');
    for (let r = 0; r < 4; r++) floor.rect(0, r * 4 + 3, 16, 1, 'b').rect((r * 6 + 3) % 16, r * 4, 1, 3, 'b');
    floor.set(5, 1, 't').set(12, 9, 't');
    return { wallTop, wallLow, floor };
  },
  nagyi() {
    // whitewash with a painted folk band, like on a village kitchen wall
    const wallTop = new Grid(16, 16).rect(0, 0, 16, 16, 'w').rect(0, 8, 16, 1, 'C').rect(0, 12, 16, 1, 'C');
    for (const x of [2, 6, 10, 14]) wallTop.set(x, 10, 'r').set(x - 1, 10, 'G').set(x + 1, 10, 'G');
    const wallLow = new Grid(16, 16).rect(0, 0, 16, 6, 'w').rect(0, 6, 16, 1, 'N').rect(0, 7, 16, 7, 'n').rect(0, 14, 16, 2, 'K');
    const floor = new Grid(16, 16).rect(0, 0, 16, 16, 'T');
    floor.recolor((x, y) => (x % 8 === 7 || y % 8 === 7 ? 'u' : x % 8 === 0 && y % 8 < 6 ? 't' : undefined));
    return { wallTop, wallLow, floor };
  },
  barn() {
    const planks = () => new Grid(16, 16).rect(0, 0, 16, 16, 'b').recolor((x) => (x % 5 === 0 ? 'd' : x % 5 === 1 ? 'B' : undefined));
    const wallTop = planks();
    const wallLow = planks().rect(0, 5, 16, 2, 'd').rect(0, 14, 16, 2, 'd');
    // packed earth with loose straw
    const floor = new Grid(16, 16).rect(0, 0, 16, 16, 'm');
    for (const [x, y, c] of [[1, 2, 'y'], [9, 1, 'Y'], [5, 7, 'y'], [12, 6, 'y'], [2, 12, 'Y'], [10, 12, 'y'], [7, 14, 'y']]) floor.rect(x, y, 3, 1, c);
    for (const [x, y] of [[4, 4], [14, 10], [8, 9], [1, 8]]) floor.set(x, y, 'M');
    return { wallTop, wallLow, floor };
  },
};
function roomTiles(style) {
  const t = ROOM_STYLES[style]();
  t.wallTop.rect(0, 0, 16, 3, 'd').rect(0, 3, 16, 1, 'Z');
  const mat = t.floor.copy().rect(2, 3, 12, 10, 'O').rect(3, 4, 10, 8, 'o');
  mat.recolor((x, y, c) => (c === 'o' && (x + y) % 4 === 0 ? 'O' : undefined));
  for (let x = 2; x < 14; x += 2) mat.set(x, 2, 'n').set(x + 1, 13, 'n');
  return { ...t, mat };
}

// A door in a room's back wall, leading to another room. 16x28; it stands on
// the bottom of the wall tile and reaches up into the wall above. `star`: a
// little painted star (the children's room).
function innerDoor(star) {
  const g = new Grid(16, 28);
  g.rect(1, 1, 14, 27, 'd');
  g.rect(2, 2, 12, 26, 'b');
  for (const x of [5, 8, 11]) g.rect(x, 2, 1, 26, 'd');
  g.rect(2, 2, 12, 1, 'B');
  g.set(12, 15, 'y').set(12, 16, 'Y');
  if (star) {
    g.rect(7, 6, 2, 1, 'y').rect(5, 7, 6, 1, 'y').rect(6, 8, 4, 1, 'y').rect(6, 9, 1, 1, 'y').rect(9, 9, 1, 1, 'y');
    g.set(7, 5, 'y').set(8, 5, 'y');
  }
  return g.outline('k');
}

// ------------------------------------------------------------ furniture
function bed(blanket, dark) {
  const g = new Grid(18, 38);
  g.rect(1, 2, 16, 11, 'b').rect(2, 1, 14, 1, 'b').rect(3, 3, 12, 7, 'B').rect(1, 12, 16, 1, 'd');
  g.rect(1, 13, 16, 21, 'b');
  g.rect(2, 13, 14, 6, 'w').rect(2, 18, 14, 1, 'n').rect(3, 14, 4, 1, 'n');
  g.rect(2, 19, 14, 14, blanket).rect(2, 19, 14, 2, 'w').rect(2, 21, 14, 1, 'n');
  g.recolor((x, y, c) => (c === blanket && y > 22 && (x + y) % 6 === 0 ? dark : undefined));
  g.rect(2, 31, 14, 2, dark);
  g.rect(1, 33, 16, 4, 'd').rect(1, 33, 16, 1, 'b');
  return g.outline('k');
}
function wardrobe() {
  const g = new Grid(18, 44);
  g.rect(1, 3, 16, 37, 'b').rect(1, 1, 16, 3, 'd').rect(1, 1, 16, 1, 'b');
  g.rect(3, 6, 5, 30, 'B').rect(10, 6, 5, 30, 'B').rect(3, 6, 5, 1, 'w').rect(10, 6, 5, 1, 'w');
  g.rect(16, 4, 1, 36, 'd');
  g.set(7, 21, 'y').set(10, 21, 'y');
  g.rect(1, 38, 16, 2, 'd');
  g.rect(2, 40, 2, 3, 'd').rect(14, 40, 2, 3, 'd');
  return g.outline('k');
}
// A green tiled stove (cserépkályha).
function stove() {
  const g = new Grid(18, 46);
  g.rect(1, 2, 16, 6, 'G').rect(2, 1, 14, 1, 'G').rect(1, 2, 16, 1, 'l');
  g.rect(2, 8, 14, 32, 'g');
  g.recolor((x, y, c) => (c === 'g' && ((x - 2) % 5 === 4 || (y - 8) % 5 === 4) ? 'G' : c === 'g' && ((x - 2) % 5 === 0 || (y - 8) % 5 === 0) ? 'l' : undefined));
  g.rect(15, 8, 1, 32, 'j');
  g.rect(5, 30, 8, 6, 'd').rect(6, 32, 6, 3, 'O').rect(7, 33, 4, 2, 'o').set(8, 33, 'y');
  g.rect(1, 40, 16, 4, 'K').rect(1, 40, 16, 1, 'N');
  return g.outline('k');
}
// Nagyi's clay oven (kemence), whitewashed, with a bench around it.
function kemence() {
  const g = new Grid(36, 40);
  g.rect(15, 1, 6, 6, 'n').rect(15, 1, 6, 1, 'w').rect(19, 2, 2, 5, 'N');
  g.ellipse(18, 21, 15, 15, 'w');
  g.rect(3, 21, 30, 12, 'w');
  g.recolor((x, y, c) => (c === 'w' && (x > 27 || (x > 24 && y > 26)) ? 'n' : undefined));
  g.ellipse(18, 28, 5.5, 5, 'k').rect(13, 28, 11, 5, 'k');
  g.rect(15, 30, 6, 2, 'O').set(17, 29, 'o').set(18, 29, 'y').set(19, 30, 'o');
  g.rect(1, 33, 34, 6, 'N').rect(1, 33, 34, 1, 'n').rect(1, 38, 34, 1, 'K');
  return g.outline('k');
}
// A wooden table with a vase.
function table() {
  const g = new Grid(34, 26);
  g.rect(1, 6, 32, 9, 'B').rect(1, 6, 32, 1, 't').rect(1, 14, 32, 3, 'b');
  g.rect(4, 17, 3, 8, 'd').rect(27, 17, 3, 8, 'd');
  g.rect(15, 5, 4, 5, 'C').rect(15, 5, 1, 5, 'c').rect(16, 2, 1, 3, 'G').rect(15, 0, 3, 2, 'r').set(16, 1, 'y');
  return g.outline('k');
}
// Nagyi's table: an embroidered cloth and a pie.
function tableNagyi() {
  const g = new Grid(34, 26);
  g.rect(1, 6, 32, 9, 'w').rect(1, 14, 32, 5, 'w').rect(1, 18, 32, 1, 'n');
  for (let x = 2; x < 32; x += 3) g.set(x, 16, 'r').set(x + 1, 16, 'G');
  g.rect(4, 19, 3, 6, 'd').rect(27, 19, 3, 6, 'd');
  g.ellipse(17, 9, 7, 3.5, 'O').ellipse(17, 8.5, 6, 2.5, 'o');
  g.recolor((x, y, c) => (c === 'o' && (x + y) % 3 === 0 ? 'O' : undefined));
  return g.outline('k');
}
function chair() {
  const g = new Grid(16, 22);
  g.rect(2, 1, 2, 12, 'b').rect(2, 1, 4, 3, 'B');
  g.rect(2, 11, 11, 4, 'B').rect(2, 14, 11, 1, 'b');
  g.rect(2, 15, 2, 6, 'd').rect(11, 15, 2, 6, 'd');
  return g.outline('k');
}
function windowDecor(frame, curtains = true) {
  const g = new Grid(18, 20);
  g.rect(1, 1, 16, 15, frame);
  pane(g, 3, 3, 12, 11, frame, 4);
  if (curtains) g.rect(1, 1, 3, 16, 'p').rect(14, 1, 3, 16, 'p').rect(1, 1, 16, 2, 'r');
  g.rect(0, 16, 18, 3, 'b').rect(0, 16, 18, 1, 'B');
  return g.outline('k');
}
function clock() {
  const g = new Grid(14, 22);
  g.rect(2, 1, 10, 19, 'b').rect(1, 3, 12, 1, 'd').rect(2, 18, 10, 2, 'd');
  g.circle(7, 7, 4, 'w');
  g.set(7, 5, 'k').set(7, 6, 'k').set(7, 7, 'k').set(8, 7, 'k').set(9, 7, 'k');
  g.rect(4, 12, 6, 5, 'c').rect(6, 12, 1, 3, 'Y').rect(5, 15, 3, 2, 'y');
  return g.outline('k');
}
// A potted geranium; the leaves use the same shading as the trees and bushes.
function plant(foliage) {
  const g = new Grid(18, 24);
  foliage(g, [[9, 9, 6.5], [5, 11, 3.5], [13, 11, 3.5]]);
  for (const [x, y] of [[6, 6], [11, 5], [9, 10], [4, 10], [13, 9]]) g.set(x, y, 'r').set(x + 1, y, 'p').set(x, y + 1, 'R');
  g.poly([[3, 15], [15, 15], [13, 23], [5, 23]], 'O');
  g.rect(2, 14, 14, 3, 'o').rect(5, 18, 3, 1, 'o');
  return g.outline('k');
}
function rug(main, border, pat) {
  const g = new Grid(64, 30);
  g.rect(1, 1, 62, 28, border).rect(0, 2, 64, 26, border);
  g.rect(3, 3, 58, 24, main);
  g.rect(5, 5, 54, 1, pat).rect(5, 24, 54, 1, pat).rect(5, 5, 1, 20, pat).rect(58, 5, 1, 20, pat);
  for (const cx of [16, 32, 48]) g.poly([[cx - 6, 15], [cx, 9], [cx + 6, 15], [cx, 21]], pat).poly([[cx - 3, 15], [cx, 12], [cx + 3, 15], [cx, 18]], border);
  return g;
}
// A shelf of preserves (befőttek).
function shelf() {
  const g = new Grid(34, 20);
  g.rect(1, 13, 32, 3, 'b').rect(1, 13, 32, 1, 'B');
  g.rect(3, 16, 2, 3, 'd').rect(29, 16, 2, 3, 'd');
  for (const [x, c] of [[3, 'r'], [11, 'o'], [19, 'g'], [26, 'v']]) {
    g.rect(x, 4, 6, 9, 'c').rect(x, 7, 6, 6, c).rect(x, 3, 6, 2, 'r').rect(x + 1, 3, 1, 1, 'w').rect(x + 3, 4, 1, 1, 'w');
    g.set(x + 1, 8, 'w');
  }
  return g.outline('k');
}
// A painted wooden chest (festett láda).
function chest() {
  const g = new Grid(18, 18);
  g.rect(1, 3, 16, 5, 'C').rect(1, 3, 16, 1, 'c').rect(1, 8, 16, 1, 'd');
  g.rect(1, 9, 16, 8, 'X');
  for (const x of [4, 9, 14]) g.set(x, 12, 'r').set(x - 1, 12, 'p').set(x + 1, 12, 'p').set(x, 11, 'p').set(x, 13, 'G');
  g.rect(8, 7, 2, 3, 'Y');
  return g.outline('k');
}

// ------------------------------------------------------------ animals
// Animals take a frame number: frame 1 blinks and swishes the tail (the hen pecks).
function cat() {
  const g = new Grid(18, 14);
  g.ellipse(10, 9, 7, 4.5, 'N');
  g.ellipse(4.5, 8, 3.5, 3.5, 'N');
  g.set(2, 4, 'N').set(2, 5, 'N').set(3, 5, 'N').set(6, 4, 'N').set(6, 5, 'N').set(5, 5, 'N');
  g.recolor((x, y, c) => (c === 'N' && y < 8 && x > 7 ? 'n' : undefined));
  g.rect(13, 11, 4, 2, 'n').rect(3, 12, 9, 1, 'K');
  g.set(3, 8, 'k').set(5, 8, 'k').set(4, 10, 'p');
  return g.outline('k');
}
function cow(f) {
  const g = new Grid(36, 27);
  g.line(30, 9, f ? 33 : 31, f ? 16 : 18, 'w').rect(f ? 32 : 30, f ? 16 : 18, 2, 3, 'K');
  g.rect(10, 7, 21, 12, 'w').rect(11, 6, 19, 1, 'w');
  g.ellipse(17, 10, 3.5, 2.5, 'K').ellipse(26, 13, 3, 3, 'K').ellipse(13, 16, 2.5, 2, 'K');
  g.rect(10, 17, 21, 2, 'n').rect(21, 19, 4, 2, 'p');
  for (const [x, far] of [[11, 0], [15, 1], [24, 0], [28, 1]]) g.rect(x, 19, 3, 5, far ? 'n' : 'w').rect(x, 23, 3, 2, 'K');
  g.rect(3, 4, 9, 9, 'w').rect(2, 9, 7, 5, 'p').set(3, 11, 'S').set(6, 11, 'S');
  g.rect(3, 2, 2, 2, 'n').rect(9, 2, 2, 2, 'n').rect(11, 5, 3, 2, 'p');
  g.set(6, 7, f ? 'n' : 'k');
  return g.outline('k');
}
function horse(f) {
  const g = new Grid(36, 33);
  g.line(7, 13, f ? 4 : 3, f ? 24 : 23, 'd', 2);
  g.rect(7, 12, 20, 10, 'z').rect(8, 11, 18, 1, 'z').rect(7, 20, 20, 2, 'Z');
  g.poly([[20, 15], [27, 13], [31, 5], [25, 3]], 'z');
  g.rect(25, 2, 7, 5, 'z').rect(28, 5, 6, 5, 'z').rect(32, 8, 2, 2, 'Z').set(26, 1, 'z');
  g.line(25, 2, 20, 13, 'd', 2);
  g.set(29, 4, f ? 'Z' : 'k');
  for (const [x, far] of [[9, 0], [13, 1], [22, 0], [25, 1]]) g.rect(x, 22, 3, 8, far ? 'Z' : 'z').rect(x, 30, 3, 2, 'd');
  return g.outline('k');
}
function pig(f) {
  const g = new Grid(28, 21);
  g.ellipse(15, 10, 10, 6.5, 'p');
  g.recolor((x, y, c) => (c === 'p' && y > 13 ? 'S' : undefined));
  g.ellipse(6, 9, 4.5, 4.5, 'p').rect(1, 9, 3, 3, 'S').set(1, 10, 'R').set(3, 10, 'R');
  g.poly([[5, 3], [10, 5], [7, 7]], 'S');
  g.set(6, 7, f ? 'S' : 'k');
  for (const [x, far] of [[8, 0], [11, 1], [19, 0], [22, 1]]) g.rect(x, 15, 3, 4, far ? 'S' : 'p');
  for (const [x, y] of f ? [[25, 8], [26, 9], [26, 8]] : [[25, 8], [26, 7], [25, 6]]) g.set(x, y, 'S');
  return g.outline('k');
}
function sheep(f) {
  const g = new Grid(30, 23);
  for (const [x, y, r] of [[8, 9, 4.5], [13, 7, 5], [18, 8, 4.5], [10, 13, 4.5], [17, 13, 4.5], [21, 11, 4]]) g.circle(x, y, r, 'w');
  g.recolor((x, y, c) => (c === 'w' && y > 14 ? 'n' : undefined));
  for (const [x, far] of [[9, 0], [12, 1], [18, 0], [21, 1]]) g.rect(x, 16, 2, 5, far ? 'N' : 'K');
  g.ellipse(24, 10, 3.5, 4, 'K').rect(19, 8, 3, 2, 'K').rect(22, 6, 3, 1, 'w');
  g.set(25, 9, f ? 'K' : 'w');
  return g.outline('k');
}
function hen(f) {
  const g = new Grid(18, 18);
  g.ellipse(10, 10, 5.5, 4.5, 'o').poly([[13, 5], [16, 4], [16, 10], [13, 10]], 'O').ellipse(11, 10, 3, 2, 'O');
  g.rect(8, 14, 1, 3, 'y').rect(11, 14, 1, 3, 'y');
  const [hx, hy] = f ? [4, 10] : [5, 5];
  g.circle(hx, hy, 2.5, 'o').set(hx - 1, hy - 3, 'r').set(hx, hy - 3, 'r').set(hx - 1, hy + 2, 'r');
  g.set(hx - 3, hy, 'y').set(hx - 2, hy, 'y').set(hx - 1, hy - 1, 'k');
  return g.outline('k');
}
function chicks() {
  const g = new Grid(18, 10);
  for (const [x, dir] of [[5, -1], [13, 1]]) {
    g.circle(x, 5, 3, 'y').set(x + dir * 3, 5, 'o').set(x + dir, 4, 'k').set(x - 1, 8, 'O').set(x + 1, 8, 'O');
  }
  return g.outline('k');
}
// Stacked hay bales (széna).
function hay() {
  const g = new Grid(34, 28);
  for (const [x, y, w] of [[1, 13, 16], [17, 13, 16], [8, 2, 18]]) {
    g.rect(x, y, w, 12, 'y').rect(x, y + 10, w, 2, 'Y');
    for (let px = x; px < x + w; px++) for (let py = y; py < y + 10; py++) if ((px * 3 + py) % 7 === 0) g.set(px, py, 'Y');
    g.rect(x + 3, y, 1, 12, 'O').rect(x + w - 4, y, 1, 12, 'O');
  }
  return g.outline('k');
}
// A wooden water trough (vályú).
function trough() {
  const g = new Grid(34, 18);
  g.rect(1, 4, 32, 9, 'b').rect(1, 4, 32, 1, 'B').rect(3, 5, 28, 3, 'C').rect(5, 5, 6, 1, 'c').rect(1, 12, 32, 1, 'd');
  g.rect(3, 13, 3, 4, 'd').rect(28, 13, 3, 4, 'd');
  return g.outline('k');
}
// A stall divider seen end-on.
function stall() {
  const g = new Grid(16, 38);
  g.rect(6, 1, 4, 36, 'b').rect(6, 1, 1, 36, 'B').rect(9, 1, 1, 36, 'd').rect(5, 1, 6, 2, 'd');
  return g.outline('k');
}
// A lucky horseshoe (patkó), hung open end up.
function horseshoe() {
  const g = new Grid(14, 14);
  g.circle(7, 7, 5.5, 'N').circle(7, 7, 3, null).rect(4, 1, 7, 6, null);
  g.rect(2, 4, 2, 4, 'N').rect(11, 4, 2, 4, 'N').set(3, 8, 'K').set(11, 8, 'K').set(7, 11, 'K');
  return g.outline('k');
}

// A stone fireplace (kandalló) with a fire and a wooden mantel.
function fireplace() {
  const g = new Grid(36, 48);
  // chimney breast up the wall
  g.rect(9, 1, 18, 20, 'n');
  // the hearth
  g.rect(2, 20, 32, 26, 'n');
  g.recolor((x, y, c) => (c === 'n' && (y % 5 === 4 || (x + (Math.floor(y / 5) % 2) * 3) % 7 === 0) ? 'N' : undefined));
  g.rect(1, 18, 34, 3, 'b').rect(1, 18, 34, 1, 'B').rect(1, 20, 34, 1, 'd');
  // opening and fire
  g.ellipse(18, 32, 9, 7, 'k').rect(9, 32, 18, 11, 'k');
  g.rect(11, 40, 14, 2, 'd');
  g.poly([[12, 40], [15, 31], [18, 36], [21, 29], [24, 40]], 'O');
  g.poly([[14, 40], [16, 34], [18, 38], [21, 33], [22, 40]], 'o');
  g.rect(16, 37, 4, 3, 'y');
  g.rect(1, 43, 34, 4, 'K').rect(1, 43, 34, 1, 'N');
  // a candle and a little picture on the mantel
  g.rect(5, 14, 2, 4, 'w').set(5, 13, 'y');
  g.rect(26, 11, 7, 7, 'd').rect(27, 12, 5, 5, 'c').rect(27, 15, 5, 2, 'g');
  return g.outline('k');
}
// A cosy sofa (kanapé) with two cushions.
function sofa() {
  const g = new Grid(34, 26);
  g.rect(3, 2, 28, 12, 'r').rect(3, 2, 28, 1, 'p');
  g.rect(1, 9, 6, 12, 'R').rect(27, 9, 6, 12, 'R').rect(1, 9, 6, 1, 'r').rect(27, 9, 6, 1, 'r');
  g.rect(7, 13, 20, 7, 'r').rect(7, 13, 20, 1, 'p').rect(16, 13, 1, 7, 'R');
  g.rect(8, 6, 7, 6, 'y').rect(19, 6, 7, 6, 'C').rect(8, 6, 7, 1, 'w').rect(19, 6, 7, 1, 'c');
  g.rect(1, 20, 32, 2, 'R');
  g.rect(3, 22, 2, 3, 'd').rect(29, 22, 2, 3, 'd');
  return g.outline('k');
}
// A big bed for two (Dad's), with two pillows and a green quilt.
function bedDouble() {
  const g = new Grid(34, 38);
  g.rect(1, 2, 32, 11, 'b').rect(2, 1, 30, 1, 'b').rect(3, 3, 28, 7, 'B').rect(1, 12, 32, 1, 'd');
  g.rect(1, 13, 32, 21, 'b');
  g.rect(2, 13, 30, 6, 'w').rect(2, 18, 30, 1, 'n').rect(16, 13, 1, 6, 'n').rect(4, 14, 5, 1, 'n').rect(19, 14, 5, 1, 'n');
  g.rect(2, 19, 30, 14, 'g').rect(2, 19, 30, 2, 'w').rect(2, 21, 30, 1, 'n');
  g.recolor((x, y, c) => (c === 'g' && y > 22 && ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0) ? 'G' : undefined));
  g.rect(2, 31, 30, 2, 'G');
  g.rect(1, 33, 32, 4, 'd').rect(1, 33, 32, 1, 'b');
  return g.outline('k');
}
// A teddy bear (maci) sitting on the floor.
function teddy() {
  const g = new Grid(16, 18);
  g.circle(4, 3, 2, 'O').circle(11, 3, 2, 'O');
  g.ellipse(7.5, 6.5, 5, 4.5, 'o');
  g.ellipse(7.5, 13, 5.5, 4.5, 'o').ellipse(7.5, 13.5, 3, 2.8, 't');
  g.circle(2.5, 12, 1.8, 'O').circle(12.5, 12, 1.8, 'O');
  g.circle(4.5, 16, 2, 'O').circle(10.5, 16, 2, 'O');
  g.set(5, 6, 'k').set(10, 6, 'k').rect(7, 8, 2, 1, 'k').set(4, 3, 't').set(11, 3, 't');
  g.rect(5, 10, 6, 1, 'r');
  return g.outline('k');
}
// Firewood (tűzifa): a stack of split logs.
function firewood() {
  const g = new Grid(20, 18);
  // log ends, three at the bottom, two on top, one on the top: bark, wood, rings
  for (const [cx, cy] of [[4, 13], [10, 13], [16, 13], [7, 8.5], [13, 8.5], [10, 4]]) {
    g.ellipse(cx, cy, 3.4, 3.4, 'd').ellipse(cx, cy, 2.5, 2.5, 'B');
    g.set(Math.floor(cx - 1), Math.floor(cy - 1), 'b').set(Math.floor(cx), Math.floor(cy - 1), 'b');
    g.set(Math.floor(cx - 1), Math.floor(cy), 'b').set(Math.floor(cx), Math.floor(cy), 'b');
  }
  return g.outline('k');
}
// A bookshelf on the wall (könyvespolc).
function bookshelf() {
  const g = new Grid(34, 22);
  g.rect(1, 1, 32, 20, 'd').rect(2, 2, 30, 18, 'Z');
  g.rect(2, 10, 30, 2, 'b').rect(2, 19, 30, 2, 'b');
  const books = ['r', 'C', 'y', 'g', 'v', 'o', 'R', 'c', 'G'];
  let x = 3, i = 0;
  while (x < 30) { const w = 2 + (i % 2); g.rect(x, 3 + (i % 3 === 0 ? 1 : 0), w, 7 - (i % 3 === 0 ? 1 : 0), books[i % books.length]); x += w + (i % 4 === 3 ? 1 : 0); i++; }
  x = 4; i = 3;
  while (x < 28) { const w = 2 + (i % 2); g.rect(x, 13 + (i % 2), w, 6 - (i % 2), books[i % books.length]); x += w; i++; }
  return g.outline('k');
}

// Returns Grids (and [frame0, frame1] pairs for animals); sprites.js turns them into canvases.
export function buildBuildings({ foliage }) {
  const ch = chair();
  const frames = (fn) => [fn(0), fn(1)];
  return {
    buildings: { cabin: cabin(), home: home(), cottage: cottage(), barn: barn() },
    room: Object.fromEntries(Object.keys(ROOM_STYLES).map((s) => [s, roomTiles(s)])),
    furn: {
      bed: bed('C', 'X'), bedRed: bed('r', 'R'), wardrobe: wardrobe(), stove: stove(), kemence: kemence(),
      table: table(), tableNagyi: tableNagyi(), chair: ch, chairR: ch.flipX(),
      window: windowDecor('B'), windowNagyi: windowDecor('G'), windowBarn: windowDecor('d', false),
      clock: clock(), plant: plant(foliage), shelf: shelf(), chest: chest(),
      rug: rug('r', 'R', 'y'), rugNagyi: rug('G', 'j', 'y'),
      cat: cat(), cow: frames(cow), horse: frames(horse), pig: frames(pig), sheep: frames(sheep), hen: frames(hen),
      chicks: chicks(), hay: hay(), trough: trough(), stall: stall(), horseshoe: horseshoe(),
      bedLiza: bed('p', 'r'), bedDouble: bedDouble(), fireplace: fireplace(), sofa: sofa(), teddy: teddy(),
      firewood: firewood(), bookshelf: bookshelf(), door: innerDoor(false), doorKids: innerDoor(true),
      rugKids: rug('v', 'V', 'w'), rugCabin: rug('O', 'd', 'y'),
    },
  };
}
