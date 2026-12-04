// All game art. Characters are typed pixel by pixel, everything else is drawn
// with the Grid helpers (shapes + auto-outline). Nothing is loaded from disk.
import { Grid } from './gfx.js';
import { glyph } from './font.js';

// ---------------------------------------------------------------- characters
const P_DOWN = [
  '................',
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kyyyyyyyyk...',
  '..kkrrrrrrrrkk..',
  '.kyyyyyyyyyyyyk.',
  '..kssssssssssk..',
  '..kssksssskssk..',
  '..kspsssssspsk..',
  '...kssssssssk...',
  '...krrCCCCrrk...',
  '..ksrCyCCyCrsk..',
  '..kskCCCCCCksk..',
  '...kCCCCCCCCk...',
  '...kbbk..kbbk...',
  '....kk....kk....',
];
const P_UP = [
  '................',
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kyyyyyyyyk...',
  '..kkrrrrrrrrkk..',
  '.kyyyyyyyyyyyyk.',
  '..kddddddddddk..',
  '..kddddddddddk..',
  '..ksddddddddsk..',
  '...kddddddddk...',
  '...krrCCCCrrk...',
  '..ksrCCCCCCrsk..',
  '..kskCCCCCCksk..',
  '...kCCCCCCCCk...',
  '...kbbk..kbbk...',
  '....kk....kk....',
];
const P_SIDE = [
  '................',
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '...kyyyyyyyyk...',
  '...kkrrrrrrrkk..',
  '..kyyyyyyyyyyyyk',
  '...kddsssssssk..',
  '...kdssssskskk..',
  '...kdssssssspk..',
  '....kssssssk....',
  '....krCCCCrk....',
  '....krCCCCsk....',
  '....kCCCCCCk....',
  '....kCCCCCCk....',
  '....kbbkkbbk....',
  '.....kk..kk.....',
];
const NAGYI = [
  '................',
  '......kkkk......',
  '.....knnnnk.....',
  '....kknnnnkk....',
  '...knnnnnnnnk...',
  '..knnnnnnnnnnk..',
  '..knssssssssnk..',
  '..ksNkNssNkNsk..',
  '..kspsssssspsk..',
  '...ksssRRsssk...',
  '...kvvvvvvvvk...',
  '..ksvvwwwwvvsk..',
  '..kvvwwwwwwvvk..',
  '..kvvwwwwwwvvk..',
  '..kvvvvvvvvvvk..',
  '...kkkkkkkkkk...',
];

const legs = (rows, a, b) => { const r = rows.slice(); r[14] = a; r[15] = b; return r; };

// --------------------------------------------------------------------- tiles
const GRASS = [
  'gggggggggggggggg',
  'ggggggglgggggggg',
  'gglggggGgggggggg',
  'ggGggggggggggggg',
  'gggggggggggglggg',
  'ggggggggggggGggg',
  'gggglggggggggggg',
  'ggggGggggggggggg',
  'gggggggggglggggg',
  'gggggggggggGgggg',
  'gglggggggggggggg',
  'ggGggggggggggggg',
  'gggggggglggggggg',
  'ggggggggGggggggl',
  'gggggggggggggggG',
  'gggggggggggggggg',
];
const FLOWERS = [
  'gggggggggggggggg',
  'gggwgggggggggggg',
  'ggwywggggggggggg',
  'gggwgggggggrgggg',
  'gggGggggggryrggg',
  'gggggggggggrgggg',
  'gggggggggggGgggg',
  'gggggggggggggggg',
  'gggggggggggggggg',
  'gggggwgggggggggg',
  'ggggwywggggggggg',
  'gggggwgggggggggg',
  'gggggGgggggglggg',
  'ggggggggggggGggg',
  'gggggggggggggggg',
  'gggggggggggggggg',
];
const PATH = [
  'tttttttttttttttt',
  'ttttttttttTttttt',
  'ttTttttttttttttt',
  'tttttttttttttttt',
  'tttttttTtttttttt',
  'tttttttttttttTtt',
  'tTtttttttttttttt',
  'tttttttttttttttt',
  'tttttttttTtttttt',
  'tttTtttttttttttt',
  'tttttttttttttttT',
  'tttttttTtttttttt',
  'tTtttttttttttttt',
  'tttttttttttTtttt',
  'ttttTttttttttttt',
  'tttttttttttttttt',
];
const FIELD = [
  'mmmmmmmmmmmmmmmm',
  'mmmmmmmmmmMmmmmm',
  'mmMmmmmmmmmmmmmm',
  'mmmmmmmgmmmmmmmm',
  'mmmmmmgGmmmmmMmm',
  'mmmmmmmmmmmmmmmm',
  'mMmmmmmmmmmmmmmm',
  'mmmmmmmmmmMmmmmm',
  'mmmmmmmmmmmmmmmm',
  'mmmmMmmmmmmmgmmm',
  'mmmmmmmmmmmgGmmm',
  'mmmmmmmmmmmmmmmm',
  'mmgmmmmmmMmmmmmm',
  'mgGmmmmmmmmmmmmm',
  'mmmmmmmmmmmmmMmm',
  'mmmmmmmmmmmmmmmm',
];
const WATER = [
  'cccccccccccccccc',
  'ccccccccccwccccc',
  'cCCccccccccccccc',
  'CccCcccccccccccc',
  'cccccccccccccccc',
  'cccccccccCCccccc',
  'ccccccccCccCcccc',
  'cccccccccccccccc',
  'ccwccccccccccccc',
  'cccccccccccccccc',
  'cccCCccccccccccc',
  'ccCccCcccccccCCc',
  'ccccccccccccCccC',
  'cccccccccccccccc',
  'ccccccccwccccccc',
  'cccccccccccccccc',
];

function furrows(dark, mid, light) {
  const g = new Grid(16, 16);
  g.each((x, y) => g.set(x, y, [dark, mid, light, mid][y % 4]));
  g.rect(0, 0, 1, 16, dark).rect(15, 0, 1, 16, dark);
  return g;
}

function bush() {
  const g = new Grid(16, 16);
  g.ellipse(8, 8.5, 7, 6.5, 'g');
  g.recolor((x, y, c) => {
    if (c !== 'g') return;
    if (y > 10 || (y === 10 && (x + y) % 2 === 0)) return 'G';
    if (y < 7 && x < 9 && (x + y * 2) % 3 === 0) return 'l';
  });
  return g.outline();
}

function fenceH() {
  const g = new Grid(16, 16);
  g.rect(0, 5, 16, 2, 'B').rect(0, 10, 16, 2, 'B');
  g.rect(2, 3, 3, 11, 'B').rect(11, 3, 3, 11, 'B');
  g.rect(4, 3, 1, 11, 'b').rect(13, 3, 1, 11, 'b');
  g.rect(0, 6, 16, 1, 'b').rect(0, 11, 16, 1, 'b');
  return g.outline();
}
function fenceV() {
  const g = new Grid(16, 16);
  g.rect(7, 0, 2, 16, 'B');
  g.rect(5, 1, 6, 5, 'B').rect(5, 9, 6, 5, 'B');
  g.rect(10, 1, 1, 5, 'b').rect(10, 9, 1, 5, 'b');
  return g.outline();
}

function tree() {
  const g = new Grid(32, 32);
  g.rect(13, 20, 6, 11, 'b').rect(17, 20, 2, 11, 'd');
  g.set(12, 30, 'b').set(19, 30, 'd');
  g.circle(16, 11, 10, 'g').circle(8, 15, 6.5, 'g').circle(24, 15, 6.5, 'g').circle(16, 17, 7, 'g');
  g.recolor((x, y, c) => {
    if (c !== 'g') return;
    if (y > 18 || (y >= 17 && (x + y) % 2 === 0)) return 'G';
    const d = Math.hypot(x - 11, y - 7);
    if (d < 3 || (d < 5 && (x + y) % 2 === 0)) return 'l';
    if ((x * 7 + y * 3) % 23 === 0) return 'G';
  });
  return g.outline();
}

function house() {
  const g = new Grid(48, 48);
  g.rect(33, 2, 5, 10, 'N').rect(33, 2, 5, 2, 'n');
  g.poly([[2, 22], [46, 22], [38, 6], [10, 6]], 'r');
  g.recolor((x, y, c) => (c === 'r' && ((y - 6) % 4 === 3 || y === 21) ? 'R' : undefined));
  g.rect(5, 22, 38, 24, 'B');
  g.recolor((x, y, c) => (c === 'B' && (y === 22 || y % 4 === 2) ? 'b' : undefined));
  g.rect(19, 30, 10, 16, 'd').rect(20, 31, 8, 15, 'b').rect(24, 31, 1, 15, 'd');
  g.set(22, 38, 'y');
  for (const wx of [8, 31]) {
    g.rect(wx, 27, 9, 8, 'w').rect(wx + 1, 28, 7, 6, 'c');
    g.rect(wx + 4, 28, 1, 6, 'w').rect(wx + 1, 30, 7, 1, 'w');
    g.rect(wx, 35, 9, 2, 'b');
    g.set(wx + 1, 34, 'r').set(wx + 4, 34, 'y').set(wx + 7, 34, 'r');
  }
  return g.outline();
}

// --------------------------------------------------------------------- crops
function cropSeed() {
  const g = new Grid(16, 16);
  g.ellipse(8, 10, 4, 2, 'M');
  g.set(6, 10, 'y').set(9, 9, 'y').set(10, 11, 'y');
  return g;
}
function cropSprout() {
  const g = new Grid(16, 16);
  g.line(8, 13, 8, 8, 'g');
  g.ellipse(5.5, 8, 2.5, 1.4, 'l').ellipse(10.5, 7, 2.5, 1.4, 'g');
  return g.outline();
}
function ripeTok() {
  const g = new Grid(16, 16);
  g.ellipse(3.5, 9, 3, 2, 'G').ellipse(12.5, 8, 3, 2, 'g');
  g.ellipse(8, 10.5, 5.5, 4, 'o');
  g.recolor((x, y, c) => (c === 'o' && (x === 6 || x === 10) && y > 7 && y < 14 ? 'O' : undefined));
  g.set(4, 9, 'y').set(5, 8, 'y');
  g.rect(7, 5, 2, 2, 'G');
  return g.outline();
}
function ripeRepa() {
  const g = new Grid(16, 16);
  g.line(8, 10, 4, 2, 'g', 2).line(8, 10, 8, 1, 'l', 2).line(8, 10, 12, 3, 'g', 2);
  g.ellipse(8, 12, 3.5, 2.5, 'o');
  g.set(7, 12, 'O').set(9, 13, 'O');
  return g.outline();
}
function ripeEper() {
  const g = new Grid(16, 16);
  g.ellipse(8, 10, 6.5, 4.5, 'G');
  g.recolor((x, y, c) => (c === 'G' && y < 9 && (x + y) % 2 === 0 ? 'g' : undefined));
  for (const [x, y] of [[4, 8], [10, 7], [8, 11], [11, 11], [5, 12]]) g.rect(x, y, 2, 2, 'r').set(x, y, 'p');
  return g.outline();
}

// --------------------------------------------------------------------- icons
const ic = (fn, outline = true) => { const g = new Grid(16, 16); fn(g); return outline ? g.outline() : g; };

function speakerBase(g) {
  g.rect(2, 6, 3, 4, 'N');
  g.poly([[5, 6], [9, 2], [9, 14], [5, 10]], 'N');
}
function noteBase(g) {
  g.ellipse(5.5, 12, 3, 2.2, 'V');
  g.rect(8, 3, 1, 9, 'V');
  g.line(9, 3, 12, 6, 'V', 2);
}
function strike(g) { g.line(1, 14, 14, 1, 'r', 2); }

function buildIcons() {
  const I = {};
  I.apple = ic((g) => {
    g.circle(8, 9.5, 5.5, 'r');
    g.recolor((x, y, c) => (c === 'r' && x + y > 19 ? 'R' : undefined));
    g.set(5, 7, 'w').set(5, 8, 'w').set(6, 7, 'w');
    g.line(8, 2, 8, 4, 'd');
    g.ellipse(11, 3, 2.5, 1.2, 'g');
  });
  I.pumpkin = ic((g) => {
    g.ellipse(8, 9.5, 6.5, 5, 'o');
    g.recolor((x, y, c) => (c === 'o' && (x === 5 || x === 11) && y > 5 && y < 14 ? 'O' : undefined));
    g.set(3, 8, 'y').set(3, 9, 'y').set(4, 7, 'y');
    g.rect(7, 1, 2, 3, 'G');
    g.ellipse(11, 2.5, 2, 1, 'g');
  });
  I.carrot = ic((g) => {
    g.poly([[4, 5], [12, 5], [8.5, 14]], 'o');
    g.set(6, 7, 'O').set(9, 9, 'O').set(7, 11, 'O');
    g.line(8, 5, 5, 1, 'g').line(8, 5, 8, 1, 'G').line(8, 5, 11, 1, 'g');
  });
  I.strawberry = ic((g) => {
    g.ellipse(8, 8, 5.5, 3, 'r');
    g.poly([[2.5, 8], [13.5, 8], [8, 14]], 'r');
    g.recolor((x, y, c) => (c === 'r' && y > 6 && (x * 3 + y * 2) % 5 === 0 ? 'y' : undefined));
    g.ellipse(8, 5, 4.5, 1.5, 'g');
    g.rect(8, 2, 1, 3, 'G');
  });
  I.seed = ic((g) => {
    g.rect(4, 6, 9, 9, 'B').rect(5, 4, 7, 2, 'B');
    g.rect(5, 6, 7, 1, 'd');
    g.rect(12, 7, 1, 8, 'b');
    g.set(7, 10, 'd').set(9, 9, 'd').set(10, 12, 'd').set(7, 13, 'd');
  });
  I.can = ic((g) => {
    g.rect(3, 7, 8, 7, 'C').rect(3, 7, 8, 1, 'c').rect(4, 8, 1, 5, 'c');
    g.line(11, 10, 14, 5, 'C', 2);
    g.rect(13, 3, 3, 2, 'c');
    g.line(4, 6, 5, 3, 'N').line(5, 3, 9, 3, 'N').line(9, 3, 10, 6, 'N');
  });
  I.hoe = ic((g) => {
    g.line(3, 14, 11, 5, 'b', 2);
    g.poly([[8, 1], [15, 1], [15, 6], [12, 6], [12, 3], [8, 3]], 'n');
    g.rect(12, 5, 3, 1, 'N');
  });
  I.hand = ic((g) => {
    g.rect(3, 8, 10, 6, 's');
    g.rect(3, 4, 2, 5, 's').rect(6, 2, 2, 7, 's').rect(9, 3, 2, 6, 's').rect(12, 5, 2, 4, 's');
    g.rect(1, 9, 2, 3, 's');
    g.rect(4, 14, 8, 2, 'c');
  });
  I.speech = ic((g) => {
    g.ellipse(8, 7, 7, 5.5, 'w');
    g.poly([[4, 10], [9, 11], [3, 15]], 'w');
  });
  I.speech.rect(4, 7, 2, 2, 'k').rect(7, 7, 2, 2, 'k').rect(10, 7, 2, 2, 'k');
  I.moon = ic((g) => {
    g.circle(8, 8, 6, 'y');
    g.recolor((x, y, c) => (c && Math.hypot(x + 0.5 - 11, y + 0.5 - 5.5) < 4.8 ? null : undefined));
    g.recolor((x, y, c) => (c === 'y' && x + y > 16 ? 'o' : undefined));
  });
  I.sun = ic((g) => {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.line(8, 8, Math.round(8 + 6.5 * Math.cos(a)), Math.round(8 + 6.5 * Math.sin(a)), 'o');
    }
    g.circle(8, 8, 4.5, 'y');
  });
  I.check = ic((g) => { g.line(2, 8, 6, 12, 'g', 3).line(6, 12, 13, 3, 'g', 3); });
  I.cross = ic((g) => { g.line(3, 3, 12, 12, 'r', 3).line(12, 3, 3, 12, 'r', 3); });
  I.cow = ic((g) => {
    g.rect(4, 1, 2, 2, 'n').rect(10, 1, 2, 2, 'n');
    g.ellipse(2.5, 6, 2, 1.3, 'w').ellipse(13.5, 6, 2, 1.3, 'w');
    g.ellipse(8, 8.5, 5.5, 5.5, 'w');
    g.recolor((x, y, c) => (c === 'w' && Math.hypot(x + 0.5 - 4.5, y + 0.5 - 5.5) < 2.2 ? 'd' : undefined));
    g.ellipse(8, 12, 4, 2.5, 'p');
    g.set(6, 12, 'R').set(10, 12, 'R');
    g.set(6, 8, 'k').set(10, 8, 'k');
  });
  I.heart = ic((g) => {
    g.circle(5.5, 6.5, 3.5, 'r').circle(10.5, 6.5, 3.5, 'r');
    g.poly([[2, 7.5], [14, 7.5], [8, 14]], 'r');
    g.set(4, 5, 'w').set(4, 6, 'w');
  });
  I.star = ic((g) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 3 : 7;
      pts.push([8 + r * Math.cos(a), 8.5 + r * Math.sin(a)]);
    }
    g.poly(pts, 'y');
    g.recolor((x, y, c) => (c === 'y' && x > 8 && y > 8 ? 'o' : undefined));
  });
  I.speaker = ic(speakerBase);
  for (const [x, y] of [[11, 7], [11, 8], [11, 9], [12, 6], [12, 10], [13, 4], [14, 5], [14, 6], [14, 7], [14, 8], [14, 9], [14, 10], [14, 11], [13, 12]]) I.speaker.set(x, y, 'k');
  I.speakerOff = ic((g) => { speakerBase(g); strike(g); });
  I.note = ic(noteBase);
  I.noteOff = ic((g) => { noteBase(g); strike(g); });
  I.restart = ic((g) => {
    g.each((x, y) => {
      const dx = x + 0.5 - 8, dy = y + 0.5 - 8.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (d >= 3.8 && d <= 6.2 && !(a > -1.3 && a < -0.1)) g.set(x, y, 'C');
    });
    g.poly([[10, 2], [15, 6.5], [9.5, 8]], 'C');
  });
  I.sprout = ic((g) => {
    g.ellipse(8, 13, 6, 1.6, 'M');
    g.line(8, 12, 8, 6, 'g');
    g.ellipse(5, 6, 3.5, 1.8, 'l').ellipse(11, 5, 3.5, 1.8, 'g');
  });
  I.house = ic((g) => {
    g.rect(3, 8, 10, 6, 'B');
    g.poly([[1, 9], [15, 9], [8, 2]], 'r');
    g.rect(7, 10, 2, 4, 'd');
    g.rect(4, 10, 2, 2, 'c').rect(10, 10, 2, 2, 'c');
  });
  I.soil = ic((g) => {
    g.rect(2, 5, 12, 8, 'm');
    g.recolor((x, y, c) => (c === 'm' && y % 3 === 0 ? 'M' : undefined));
  });
  const button = (col, letter) => ic((g) => {
    g.circle(8, 8, 7, col);
    for (const [x, y] of glyph(letter).px) g.set(6 + x, 5 + y, 'w');
  });
  I.btnA = button('r', 'A');
  I.btnB = button('C', 'B');
  return I;
}

// A white card with a big letter, used as an icon ("letter:T").
export function letterIcon(letter) {
  const g = new Grid(16, 16);
  g.rect(1, 0, 14, 16, 'k').rect(0, 1, 16, 14, 'k').rect(1, 1, 14, 14, 'w');
  const gl = glyph(letter);
  const ox = Math.floor((16 - gl.w * 2) / 2);
  for (const [x, y] of gl.px) g.rect(ox + x * 2, 1 + y * 2, 2, 2, 'R');
  return g.toCanvas();
}

export function buildArt() {
  const C = (g) => g.toCanvas();
  const down = Grid.from(P_DOWN, 'down');
  const downStep = Grid.from(legs(P_DOWN, '...kbbk..kbbk...', '....kk..........'));
  const up = Grid.from(P_UP, 'up');
  const upStep = Grid.from(legs(P_UP, '...kbbk..kbbk...', '....kk..........'));
  const side = Grid.from(P_SIDE, 'side');
  const sideStep = Grid.from(legs(P_SIDE, '...kbbk..kbbk...', '....kk....kk....'));

  const water = Grid.from(WATER, 'water');
  const water2 = Grid.from(WATER.map((r) => r.slice(-2) + r.slice(0, -2)));
  const grass = Grid.from(GRASS, 'grass');

  const icons = buildIcons();
  const art = {
    player: {
      down: [C(down), C(downStep), C(downStep.flipX())],
      up: [C(up), C(upStep), C(upStep.flipX())],
      right: [C(side), C(sideStep)],
      left: [C(side.flipX()), C(sideStep.flipX())],
    },
    nagyi: C(Grid.from(NAGYI, 'nagyi')),
    tiles: {
      grass: C(grass),
      grass2: C(grass.flipX()),
      flowers: C(Grid.from(FLOWERS, 'flowers')),
      path: C(Grid.from(PATH, 'path')),
      field: C(Grid.from(FIELD, 'field')),
      tilled: C(furrows('M', 'm', 'b')),
      wet: C(furrows('E', 'e', 'M')),
      water: [C(water), C(water2)],
      bush: C(bush()),
      fenceH: C(fenceH()),
      fenceV: C(fenceV()),
      cropSeed: C(cropSeed()),
      cropSprout: C(cropSprout()),
      ripe_tok: C(ripeTok()),
      ripe_repa: C(ripeRepa()),
      ripe_eper: C(ripeEper()),
    },
    tree: C(tree()),
    house: C(house()),
    icons: {},
    grids: { icons }, // kept for tooling (icon export)
  };
  for (const [k, g] of Object.entries(icons)) art.icons[k] = C(g);
  return art;
}
