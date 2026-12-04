// Buildings, room tiles and furniture. Same rules as sprites.js: drawn in
// code with the shared palette, objects seen from the side (3/4 view), and
// a 1px margin is left around every sprite so outline() has room.
import { Grid } from './gfx.js';

// ------------------------------------------------------------ buildings
// The child's home: plank walls, red tiled roof with a dormer window. 80x80, door at x 32-48.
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
  g.rect(34, 27, 12, 9, 'd').rect(35, 28, 10, 7, 'c').rect(35, 28, 10, 2, 'C').rect(39, 28, 2, 7, 'B');
  g.set(36, 32, 'w').set(37, 31, 'w');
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
    g.rect(wx - 1, 51, 15, 13, 'd');
    g.rect(wx, 52, 13, 11, 'c').rect(wx, 52, 13, 3, 'C');
    g.rect(wx + 6, 52, 1, 11, 'B').rect(wx, 57, 13, 1, 'B');
    g.set(wx + 1, 59, 'w').set(wx + 2, 58, 'w').set(wx + 8, 61, 'w');
    g.rect(wx - 2, 64, 17, 3, 'b').rect(wx - 2, 64, 17, 1, 'B');
    for (let i = 0; i < 7; i++) g.set(wx - 1 + i * 2, 63, i % 2 ? 'y' : 'r').set(wx + i * 2, 63, 'G');
  }
  // door
  g.rect(33, 52, 14, 25, 'd');
  g.rect(34, 53, 12, 24, 'b');
  g.rect(34, 53, 12, 1, 'B').rect(39, 54, 1, 23, 'd').rect(34, 63, 12, 1, 'd');
  g.set(43, 65, 'y').set(43, 66, 'Y');
  g.rect(31, 77, 18, 2, 'n').rect(31, 78, 18, 1, 'N');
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
    g.rect(wx - 1, 52, 13, 13, 'B');
    g.rect(wx, 53, 11, 11, 'c').rect(wx, 53, 11, 3, 'C');
    g.rect(wx + 5, 53, 1, 11, 'B').rect(wx, 58, 11, 1, 'B');
    g.set(wx + 1, 60, 'w').set(wx + 2, 59, 'w');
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
  g.rect(31, 77, 18, 2, 'n').rect(31, 78, 18, 1, 'N');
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
    g.rect(wx, 48, 11, 10, 'd').rect(wx + 1, 49, 9, 8, 'c').rect(wx + 1, 49, 9, 2, 'C').rect(wx + 5, 49, 1, 8, 'd');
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
const ROOM = {
  home: { paper: 't', stripe: 'T', panel: 'B', seam: 'b', board: 'd' },
  nagyi: { paper: 'w', stripe: 'n', panel: 'n', seam: 'N', board: 'K' },
};
function wallTop(style) {
  const s = ROOM[style], g = new Grid(16, 16);
  g.rect(0, 0, 16, 16, s.paper);
  if (style === 'home') g.recolor((x) => (x % 4 === 0 ? s.stripe : undefined));
  else {
    // a painted folk band, like on a village kitchen wall
    g.rect(0, 8, 16, 1, 'C').rect(0, 12, 16, 1, 'C');
    for (const x of [2, 6, 10, 14]) g.set(x, 10, 'r').set(x - 1, 10, 'G').set(x + 1, 10, 'G');
  }
  g.rect(0, 0, 16, 3, 'd').rect(0, 3, 16, 1, 'Z');
  return g;
}
function wallLow(style) {
  const s = ROOM[style], g = new Grid(16, 16);
  g.rect(0, 0, 16, 16, s.paper);
  if (style === 'home') g.recolor((x, y) => (x % 4 === 0 && y < 6 ? s.stripe : undefined));
  g.rect(0, 6, 16, 1, s.seam).rect(0, 7, 16, 7, s.panel);
  g.recolor((x, y) => (y >= 7 && y < 14 && x % 8 === 0 ? s.seam : undefined));
  g.rect(0, 14, 16, 2, s.board);
  return g;
}
function floor(style) {
  const g = new Grid(16, 16);
  if (style === 'home') {
    g.rect(0, 0, 16, 16, 'B');
    for (let r = 0; r < 4; r++) {
      g.rect(0, r * 4 + 3, 16, 1, 'b');
      g.set((r * 6 + 3) % 16, r * 4, 'b').set((r * 6 + 3) % 16, r * 4 + 1, 'b').set((r * 6 + 3) % 16, r * 4 + 2, 'b');
    }
    g.set(5, 1, 't').set(12, 9, 't');
  } else {
    g.rect(0, 0, 16, 16, 'T');
    g.recolor((x, y) => (x % 8 === 7 || y % 8 === 7 ? 'u' : x % 8 === 0 && y % 8 < 6 ? 't' : undefined));
  }
  return g;
}
function mat(style) {
  const g = floor(style);
  g.rect(2, 3, 12, 10, 'O').rect(3, 4, 10, 8, 'o');
  g.recolor((x, y, c) => (c === 'o' && (x + y) % 4 === 0 ? 'O' : undefined));
  for (let x = 2; x < 14; x += 2) g.set(x, 2, 'n').set(x + 1, 13, 'n');
  return g;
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
function table(nagyi) {
  const g = new Grid(34, 26);
  if (nagyi) {
    g.rect(1, 6, 32, 9, 'w').rect(1, 14, 32, 5, 'w').rect(1, 18, 32, 1, 'n');
    for (let x = 2; x < 32; x += 3) g.set(x, 16, 'r').set(x + 1, 16, 'G');
    g.rect(4, 19, 3, 6, 'd').rect(27, 19, 3, 6, 'd');
    // a pie on the table
    g.ellipse(17, 9, 7, 3.5, 'O').ellipse(17, 8.5, 6, 2.5, 'o');
    g.recolor((x, y, c) => (c === 'o' && (x + y) % 3 === 0 ? 'O' : undefined));
  } else {
    g.rect(1, 6, 32, 9, 'B').rect(1, 6, 32, 1, 't').rect(1, 14, 32, 3, 'b');
    g.rect(4, 17, 3, 8, 'd').rect(27, 17, 3, 8, 'd');
    // a vase with a flower
    g.rect(15, 5, 4, 5, 'C').rect(15, 5, 1, 5, 'c').rect(16, 2, 1, 3, 'G').rect(15, 0, 3, 2, 'r').set(16, 1, 'y');
  }
  return g.outline('k');
}
function chair(flip) {
  const g = new Grid(16, 22);
  g.rect(2, 1, 2, 12, 'b').rect(2, 1, 4, 3, 'B');
  g.rect(2, 11, 11, 4, 'B').rect(2, 14, 11, 1, 'b');
  g.rect(2, 15, 2, 6, 'd').rect(11, 15, 2, 6, 'd');
  const o = g.outline('k');
  return flip ? o.flipX() : o;
}
function windowDecor(nagyi) {
  const g = new Grid(18, 20);
  g.rect(1, 1, 16, 15, nagyi ? 'G' : 'B');
  g.rect(3, 3, 12, 11, 'c').rect(3, 3, 12, 4, 'C');
  g.rect(8, 3, 2, 11, nagyi ? 'G' : 'B').rect(3, 8, 12, 1, nagyi ? 'G' : 'B');
  g.set(4, 10, 'w').set(5, 9, 'w').set(11, 11, 'w');
  g.rect(1, 1, 3, 16, 'p').rect(14, 1, 3, 16, 'p').rect(1, 1, 16, 2, 'r');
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
function plant() {
  const g = new Grid(18, 24);
  g.ellipse(9, 9, 6.5, 6, 'g').ellipse(5, 11, 3.5, 3, 'G').ellipse(13, 11, 3.5, 3, 'G');
  g.recolor((x, y, c) => (c === 'g' && x + y < 12 ? 'l' : undefined));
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
// A sleeping cat (cica).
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

export function buildBuildings() {
  const C = (g) => g.toCanvas();
  return {
    buildings: { home: C(home()), cottage: C(cottage()), barn: C(barn()) },
    room: {
      home: { wallTop: C(wallTop('home')), wallLow: C(wallLow('home')), floor: C(floor('home')), mat: C(mat('home')) },
      nagyi: { wallTop: C(wallTop('nagyi')), wallLow: C(wallLow('nagyi')), floor: C(floor('nagyi')), mat: C(mat('nagyi')) },
    },
    furn: {
      bed: C(bed('C', 'X')), bedRed: C(bed('r', 'R')), wardrobe: C(wardrobe()), stove: C(stove()), kemence: C(kemence()),
      table: C(table(false)), tableNagyi: C(table(true)), chair: C(chair(false)), chairR: C(chair(true)),
      window: C(windowDecor(false)), windowNagyi: C(windowDecor(true)), clock: C(clock()), plant: C(plant()),
      rug: C(rug('r', 'R', 'y')), rugNagyi: C(rug('G', 'j', 'y')), shelf: C(shelf()), chest: C(chest()), cat: C(cat()),
    },
  };
}
