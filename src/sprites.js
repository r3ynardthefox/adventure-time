// All game art, in a GBA-era handheld RPG style: big-headed characters
// (16 wide, 18-30 tall), 3-4 shade ramps, soft borders between grounds,
// bumpy tree canopies.
// Characters are typed pixel by pixel, everything else is drawn with the
// Grid helpers (shapes + auto-outline). Nothing is loaded from disk.
import { Grid } from './gfx.js';
import { buildBuildings } from './buildings.js';
import { glyph, textWidth } from './font.js';

// ---------------------------------------------------------------- characters
// The heroes (boy and girl): 16x24 frames. Rows 21-22 are the feet; the hitbox sits on the
// bottom 16px.
const P_DOWN = [
  '................',
  '......kkkk......',
  '....kkyyyykk....',
  '...kyyyyyyyyk...',
  '..kyrrrrrrrryk..',
  '..kyyyyyyyyyyk..',
  '.kYyyyyyyyyyyYk.',
  'kYYkkkkkkkkkkYYk',
  '..kzzsssssszzk..',
  '..kzssssssssSk..',
  '..ksskssssksSk..',
  '..ksskssssksSk..',
  '..kspsssssspSk..',
  '...kSssssssSk...',
  '....kkSSSSkk....',
  '...krrCCCCrrk...',
  '..krrRCyyCRrrk..',
  '..ksrRCCCCRrsk..',
  '..kSkCCCCCCkSk..',
  '...kCCCXXCCCk...',
  '...kCCCkkCCCk...',
  '...kddk..kddk...',
  '....kk....kk....',
  '................',
];
const P_UP = [
  '................',
  '......kkkk......',
  '....kkyyyykk....',
  '...kyyyyyyyyk...',
  '..kyrrrrrrrryk..',
  '..kyyyyyyyyyyk..',
  '.kYyyyyyyyyyyYk.',
  'kYYkkkkkkkkkkYYk',
  '..kzzzzzzzzzzk..',
  '..kzzzzzzzzzzk..',
  '..kZzzzzzzzzZk..',
  '..ksZzzzzzzZsk..',
  '..kSZZzzzzZZSk..',
  '...kZZZZZZZZk...',
  '....kkSSSSkk....',
  '...krrCCCCrrk...',
  '..krrRCCCCRrrk..',
  '..ksrRCCCCRrsk..',
  '..kSkCCCCCCkSk..',
  '...kCCCCCCCCk...',
  '...kCCCkkCCCk...',
  '...kddk..kddk...',
  '....kk....kk....',
  '................',
];
const P_SIDE = [
  '................',
  '......kkkk......',
  '....kkyyyykk....',
  '...kyyyyyyyyk...',
  '...kyrrrrrrryk..',
  '..kyyyyyyyyyyk..',
  '..kYyyyyyyyyyyYk',
  '.kkYkkkkkkkkkYYk',
  '...kzzzssssssk..',
  '...kzzssssssssk.',
  '...kzsssssskssk.',
  '...kzsssssskssk.',
  '...kZssssssspsk.',
  '....kSsssssssk..',
  '.....kkSSSkkk...',
  '....krrCCCrrk...',
  '....krCCyCCrk...',
  '....krCCCCsSk...',
  '....kCCCCCCCk...',
  '....kCCCCCCCk...',
  '....kCCCkCCCk...',
  '....kddk.kddk...',
  '.....kk...kk....',
  '................',
];
// Grown-ups are taller (16x30), the little sister smaller (16x18). Every
// character's feet sit on the bottom of its frame, so any height lines up.
// Apa (Dad): short brown hair, a beard and a red checked flannel shirt.
const APA = [
  '................',
  '.....kkkkkk.....',
  '....kzzzzzzk....',
  '...kzzzzzzzzk...',
  '...kzzZzzzZzk...',
  '...kZssssssZk...',
  '...kssssssssk...',
  '...kskssssksk...',
  '...kssssssssk...',
  '...kZsZZZZsZk...',
  '...kZZsRRsZZk...',
  '....kZZZZZZk....',
  '...kkkkSSkkkk...',
  '..krrRrwwrRrrk..',
  '.krrRrrRRrrRrrk.',
  '.krRrrRrrRrrRrk.',
  '.krrRkrRRrkRrrk.',
  '.kRrrkRrrRkrrRk.',
  '.krRrkrRRrkrRrk.',
  '.kRrrkRrrRkrrRk.',
  '.ksskrrRRrrksSk.',
  '..kkkrRrrRrkkk..',
  '....kdddyddk....',
  '....kCCCCCCk....',
  '....kCCkkCCk....',
  '....kCCkkCCk....',
  '....kXCkkCXk....',
  '....kXCkkCXk....',
  '...kdddkkdddk...',
  '................',
];
// Liza, the little sister: blonde pigtails with pink bows, a purple dress.
const LIZA = [
  '................',
  '......kkkk......',
  '....kkyyyykk....',
  '...kyyyyyyyyk...',
  '..kpyyyyyyyypk..',
  '.kpkyssssssykpk.',
  '.kyksssssssskyk.',
  '.kyksksssskskyk.',
  '.kYkspsssspskYk.',
  '..kkkssRRsskkk..',
  '.....kSSSSk.....',
  '....kvvvvvvk....',
  '...ksvVvvVvsk...',
  '...kvvvvvvvvk...',
  '..kvvvvvvvvvvk..',
  '..kVVVVVVVVVVk..',
  '.....kdk.kdk....',
  '................',
];
// Second frame: Liza waves.
const LIZA_WAVE = { 10: '.....kSSSSk.ks..', 11: '....kvvvvvvkSk..', 12: '...ksvVvvVvk....' };
// Nagyi (Grandma) and Öcsi (a little boy) are not in the game right now;
// kept for another map later.
const NAGYI = [
  '................',
  '......kkkk......',
  '.....knnnnk.....',
  '.....knwnnk.....',
  '....kknnnnkk....',
  '...knnwwnnnnk...',
  '..knnnnnnnnnNk..',
  '..knnssssssnNk..',
  '..knssssssssNk..',
  '..ksKwKssKwKsk..',
  '..kspsssssspSk..',
  '...ksssRRsssk...',
  '....kSSSSSSk....',
  '...kvvvvvvvvk...',
  '..kvvVvwwvVvvk..',
  '..kvVvvwwvvVvk..',
  '..kvVvvvvvvVvk..',
  '..ksVwwwwwwVsk..',
  '..kSVwwwwwwVSk..',
  '...kvwwwwwwvk...',
  '...kvwwwwwwvk...',
  '..kvvwwwwwwvvk..',
  '..kvvwwwwwwvvk..',
  '..kVvwwwwwwvVk..',
  '..kVvvwwwwvvVk..',
  '..kVvvvvvvvvVk..',
  '..kVVVVVVVVVVk..',
  '...kkkkkkkkkk...',
  '....kddkkddk....',
  '................',
];
const OCSI = [
  '................',
  '......k.kk......',
  '.....kzkzzk.....',
  '....kzzzzzzk....',
  '...kzzzzzzzzk...',
  '...kzssssssZk...',
  '...kssssssssk...',
  '...kskssssksk...',
  '...kspssssspk...',
  '....kssRRssk....',
  '.....kSSSSk.....',
  '....kyyyyyyk....',
  '...ksyCyyCysk...',
  '....kCCCCCCk....',
  '....kCCCCCCk....',
  '....kCCkkCCk....',
  '....kddkkddk....',
  '................',
];
// Second frame: Öcsi waves.
const OCSI_WAVE = { 10: '.....kSSSSk.ks..', 11: '....kyyyyyykSk..', 12: '...ksyCyyCyk....' };

const rows = (base, patch) => { const r = base.slice(); for (const [i, v] of Object.entries(patch)) r[i] = v; return r; };
const DOWN_STEP = { 20: '...kCCCkkCCCk...', 21: '...kddk..kCCk...', 22: '....kk...kddk...', 23: '..........kk....' };
const SIDE_STEP = { 20: '...kCCCkkCCCk...', 21: '..kddk....kddk..', 22: '...kk......kk...' };

// The girl hero: same straw hat with a pink ribbon, long hair in two braids
// with pink bows, and a red dress. Rows 0-7 (the hat) match the boy's.
const hat = (rowsOf, ribbon) => rowsOf.slice(0, 8).map((r, i) => (i === 4 ? r.replace(/r/g, ribbon) : r));
const G_DOWN = [
  ...hat(P_DOWN, 'p'),
  '.kzzzsssssszzzk.',
  '.kzzssssssssSzk.',
  '.kzsskssssksSzk.',
  '.kzsskssssksSzk.',
  '.kzspsssssspSzk.',
  '.kzkSssssssSkzk.',
  'kpzpkkSSSSkkpzpk',
  '.kzkrrwwwwrrkzk.',
  '..krrrRwwRrrrk..',
  '..ksrrrrrrrrsk..',
  '..kSkrrrrrrkSk..',
  '..krrrrrrrrrrk..',
  '..kRRRRRRRRRRk..',
  '..kkkskkkkskkk..',
  '....kdk..kdk....',
  '................',
];
const G_UP = [
  ...hat(P_UP, 'p'),
  '.kzzzzzzzzzzzzk.',
  '.kzzzzzzzzzzzzk.',
  '.kzZzzzzzzzzZzk.',
  '.kzZzzzzzzzzZzk.',
  '.kzZZzzzzzzZZzk.',
  '.kzkZZZZZZZZkzk.',
  'kpzpkkSSSSkkpzpk',
  '.kzkrrrrrrrrkzk.',
  '..krrrRrrRrrrk..',
  '..ksrrrrrrrrsk..',
  '..kSkrrrrrrkSk..',
  '..krrrrrrrrrrk..',
  '..kRRRRRRRRRRk..',
  '..kkkskkkkskkk..',
  '....kdk..kdk....',
  '................',
];
const G_SIDE = [
  ...hat(P_SIDE, 'p'),
  '..kzzzzssssssk..',
  '..kzzzssssssssk.',
  '..kzzsssssskssk.',
  '..kzzsssssskssk.',
  '..kzZssssssspsk.',
  '..kzkSsssssssk..',
  '.kpzpkkSSSkkk...',
  '..kzkrrwwrrrk...',
  '...kkrRrrrrrk...',
  '....krRrrrsSk...',
  '....krrrrrrrk...',
  '...krrrrrrrrrk..',
  '...kRRRRRRRRRk..',
  '...kkkskkkskkk..',
  '.....kdk.kdk....',
  '................',
];
const G_DOWN_STEP = { 22: '....kdk..ksk....', 23: '.........kdk....' };
const G_SIDE_STEP = { 21: '...kkskkkkkskk..', 22: '...kdk.....kdk..' };

// One hero's frames: 3 for up/down (stand, step, other step), 2 for the sides.
function heroFrames(down, up, side, downStep, sideStep, name) {
  const C = (g) => g.toCanvas();
  // The other step mirrors only the legs, so the face shading doesn't flip.
  const mirror = (p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, [...v].reverse().join('')]));
  const d = Grid.from(down, name + 'Down'), ds = Grid.from(rows(down, downStep), name + 'DownStep');
  const ds2 = Grid.from(rows(down, mirror(downStep)), name + 'DownStep2');
  const u = Grid.from(up, name + 'Up'), us = Grid.from(rows(up, downStep), name + 'UpStep');
  const us2 = Grid.from(rows(up, mirror(downStep)), name + 'UpStep2');
  const sd = Grid.from(side, name + 'Side'), ss = Grid.from(rows(side, sideStep), name + 'SideStep');
  return {
    down: [C(d), C(ds), C(ds2)],
    up: [C(u), C(us), C(us2)],
    right: [C(sd), C(ss)],
    left: [C(sd.flipX()), C(ss.flipX())],
    head: new Grid(16, 16).blit(d, 0, 0),
  };
}

// --------------------------------------------------------------------- tiles
// Tufts of grass: little "^" blades with a light tip.
function grass(tufts, specks) {
  const g = new Grid(16, 16).rect(0, 0, 16, 16, 'g');
  for (const [x, y] of tufts) g.set(x, y + 1, 'G').set(x + 1, y, 'G').set(x + 2, y + 1, 'G').set(x + 1, y - 1, 'l');
  for (const [x, y] of specks) g.set(x, y, 'l');
  return g;
}

function flowers(frame) {
  const g = grass([[11, 12], [2, 2]], [[7, 5]]);
  const flower = (x, y, petal) => {
    if (frame === 0) g.set(x, y - 1, petal).set(x - 1, y, petal).set(x + 1, y, petal).set(x, y + 1, petal);
    else g.set(x - 1, y - 1, petal).set(x + 1, y - 1, petal).set(x - 1, y + 1, petal).set(x + 1, y + 1, petal);
    g.set(x, y, 'y').set(x, y + 2, 'G');
  };
  flower(4, 9, 'r');
  flower(11, 4, 'w');
  return g;
}

function path() {
  const g = new Grid(16, 16).rect(0, 0, 16, 16, 'T');
  g.recolor((x, y) => ((x * 3 + y * 5) % 11 === 0 ? 't' : undefined));
  for (const [x, y] of [[3, 4], [11, 9], [6, 13]]) g.set(x, y, 'u').set(x + 1, y, 'u').set(x, y - 1, 't').set(x + 1, y - 1, 't');
  g.set(13, 2, 'u').set(1, 10, 'u');
  return g;
}

function water(shift) {
  const g = new Grid(16, 16).rect(0, 0, 16, 16, 'C');
  const waves = [[2, 3], [10, 6], [4, 10], [12, 13]];
  for (const [x0, y] of waves) {
    const x = (x0 + shift) % 16;
    g.set(x, y, 'c').set((x + 1) % 16, y - 1, 'c').set((x + 2) % 16, y - 1, 'c').set((x + 3) % 16, y, 'c');
  }
  g.set((7 + shift * 3) % 16, 1, 'w');
  g.recolor((x, y, c) => (c === 'C' && (x + y * 2) % 13 === 0 ? 'X' : undefined));
  return g;
}

function fieldRough() {
  const g = new Grid(16, 16).rect(0, 0, 16, 16, 'm');
  g.recolor((x, y) => ((x * 5 + y * 3) % 7 === 0 ? 'M' : (x * 7 + y * 11) % 17 === 0 ? 'B' : undefined));
  g.set(4, 5, 'G').set(5, 4, 'G').set(6, 5, 'G').set(11, 11, 'G').set(12, 10, 'G');
  return g;
}

// A hoed plot: furrow rows inside a darker rim.
function furrows(dark, mid, light) {
  const g = new Grid(16, 16).rect(0, 0, 16, 16, mid);
  for (let y = 2; y < 15; y += 3) g.rect(1, y, 14, 1, dark).rect(1, y + 1, 14, 1, light);
  g.rect(0, 0, 16, 1, dark).rect(0, 15, 16, 1, dark).rect(0, 0, 1, 16, dark).rect(15, 0, 1, 16, dark);
  return g;
}

// Soft border overlays: a wavy strip of the neighbouring ground drawn on the
// edge of a tile. `layers` go from the tile edge inward; the last one is the rim.
const WOB = [0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0];
function edge(side, layers) {
  const g = new Grid(16, 16);
  for (let i = 0; i < 16; i++) {
    const n = layers.length + WOB[(i + (side === 'n' || side === 'w' ? 0 : 5)) % 16];
    for (let d = 0; d < n; d++) {
      const c = d === n - 1 ? layers[layers.length - 1] : layers[Math.min(d, layers.length - 2)];
      if (side === 'n') g.set(i, d, c);
      if (side === 's') g.set(i, 15 - d, c);
      if (side === 'w') g.set(d, i, c);
      if (side === 'e') g.set(15 - d, i, c);
    }
  }
  return g;
}
const edges = (layers) => Object.fromEntries(['n', 's', 'w', 'e'].map((s) => [s, edge(s, layers)]));

// Shade a set of overlapping round "lobes" (later lobes sit on top). Gives the
// bumpy, scalloped foliage typical of handheld RPG trees.
function foliage(g, lobes, { wrap = false } = {}) {
  g.each((x, y) => {
    let hit = null;
    for (const [cx, cy, r] of lobes) {
      for (const [ox, oy] of wrap ? [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16]] : [[0, 0]]) {
        const dx = x + 0.5 - cx - ox, dy = y + 0.5 - cy - oy, d = Math.hypot(dx, dy);
        if (d < r) hit = { dx, dy, d, r };
      }
    }
    if (!hit) { if (wrap) g.set(x, y, 'j'); return; }
    if (hit.d > hit.r - 1) { g.set(x, y, 'j'); return; }
    const s = (hit.dx + hit.dy) / hit.r;
    const dith = (x + y) % 2 === 0;
    g.set(x, y, s < -0.75 || (s < -0.55 && dith) ? 'l' : s < 0.35 || (s < 0.55 && dith) ? 'g' : 'G');
  });
  return g;
}

// Dark forest floor under the border trees, so gaps between trunks read as shade.
function forestFloor() {
  const g = new Grid(16, 16).rect(0, 0, 16, 16, 'G');
  g.recolor((x, y) => ((x * 5 + y * 7) % 13 === 0 ? 'j' : (x * 3 + y * 11) % 17 === 0 ? 'g' : undefined));
  return g;
}

// ---- side-view trees (3/4 view: the canopy rises above a visible trunk)
// Each tree's canopy is shaded lighter at the top-left and darker underneath,
// and the trunk gets a shadow where the leaves hang over it.
function trunk(g, cx, top, bottom, w, light = 'B', mid = 'b', dark = 'd') {
  const x0 = cx - Math.floor(w / 2);
  g.rect(x0, top, w, bottom - top + 1, mid);
  g.rect(x0, top, 1, bottom - top + 1, light);
  g.rect(x0 + w - 2, top, 2, bottom - top + 1, dark);
  // root flare
  g.rect(x0 - 2, bottom - 1, 2, 2, mid).rect(x0 + w, bottom - 1, 2, 2, dark);
  g.rect(x0 - 1, bottom - 2, 1, 1, mid).rect(x0 + w, bottom - 2, 1, 1, dark);
}

function treeOak() {
  const g = new Grid(48, 60);
  trunk(g, 24, 34, 57, 8);
  g.recolor((x, y, c) => (c === 'b' && (x === 23 || x === 25) && y % 5 === 0 ? 'd' : undefined));
  const crown = foliage(new Grid(48, 60), [
    [24, 32, 11], [11, 28, 10], [37, 28, 10], [15, 17, 10], [33, 17, 10], [24, 21, 12], [24, 9, 8],
  ]);
  // darker underside of the crown
  crown.recolor((x, y, c) => (c && c !== 'j' && y > 34 ? (c === 'l' ? 'g' : 'G') : undefined));
  g.blit(crown, 0, 0);
  // shade on the trunk just under the leaves
  g.recolor((x, y, c) => ((c === 'b' || c === 'B') && y >= 40 && y <= 42 ? 'd' : undefined));
  return g.outline('k');
}

function treePine() {
  const g = new Grid(32, 60);
  trunk(g, 16, 44, 57, 4);
  const tiers = [[16, 46, 30, 15], [16, 34, 24, 8], [16, 22, 18, 2]]; // cx, baseY, width, topY
  for (const [cx, by, w, ty] of tiers) {
    const t = new Grid(32, 60);
    t.poly([[cx, ty], [cx + w / 2, by], [cx - w / 2, by]], 'G');
    t.recolor((x, y, c) => {
      if (!c) return;
      if (y >= by - 2 && (x + (y === by - 1 ? 1 : 0)) % 3 !== 0) return 'j';
      if (x < cx - 1 - (y - ty) * 0.15) return (x + y) % 2 ? 'g' : (x < cx - 4 ? 'g' : 'G');
      if (x > cx + 3) return 'j';
    });
    // jagged needle tips along the bottom edge
    for (let x = cx - w / 2 + 1; x < cx + w / 2; x += 3) t.set(x, by, 'j');
    g.blit(t, 0, 0);
  }
  g.set(15, 3, 'l').set(14, 6, 'l').set(13, 15, 'l').set(12, 27, 'l');
  return g.outline('k');
}

function treeBirch() {
  const g = new Grid(32, 60);
  trunk(g, 16, 28, 57, 5, 'w', 'w', 'n');
  g.recolor((x, y, c) => ((c === 'w' || c === 'n') && (y * 3 + x) % 7 === 0 && y % 4 < 2 ? 'k' : undefined));
  const crown = foliage(new Grid(32, 60), [
    [16, 26, 8], [9, 21, 7], [23, 21, 7], [12, 12, 7], [20, 12, 7], [16, 6, 6], [16, 17, 8],
  ]);
  // birch leaves are lighter and more yellow-green
  crown.recolor((x, y, c) => (c === 'G' ? 'g' : c === 'g' ? 'l' : c === 'l' ? 'y' : undefined));
  g.blit(crown, 0, 0);
  return g.outline('k');
}

// A round shrub seen from the side, sitting on a flat base.
function bush(berries = false) {
  const g = new Grid(16, 16);
  foliage(g, [[5, 10, 5], [11, 10, 5], [8, 7, 5.5]]);
  g.recolor((x, y, c) => (y > 14 ? null : c && c !== 'j' && y > 11 ? 'G' : undefined));
  if (berries) for (const [x, y] of [[4, 8], [9, 5], [11, 10], [6, 11]]) g.set(x, y, 'r').set(x + 1, y, 'R');
  return g.outline('k');
}

function fenceH() {
  const g = new Grid(16, 16);
  g.rect(0, 6, 16, 2, 'n').rect(0, 11, 16, 2, 'n').rect(0, 6, 16, 1, 'w').rect(0, 11, 16, 1, 'w');
  for (const x of [1, 5, 9, 13]) g.rect(x, 3, 3, 12, 'w').set(x + 1, 2, 'w').rect(x + 2, 4, 1, 11, 'n');
  return g.outline('k');
}
// A fence running north-south, seen from the side: a column of posts.
// Fence pieces that join up: a stout corner/end post in the middle, with
// rails (and a post) running off towards each neighbouring fence tile.
// mask bits: 1 = north, 2 = east, 4 = south, 8 = west.
function fencePiece(mask) {
  if (mask === 10) return fenceH();
  if (mask === 5) return fenceV();
  const g = new Grid(16, 16);
  if (mask & 1) g.rect(7, 0, 2, 8, 'n');
  if (mask & 4) g.rect(7, 8, 2, 8, 'n');
  if (mask & 8) {
    g.rect(0, 6, 7, 2, 'n').rect(0, 11, 7, 2, 'n').rect(0, 6, 7, 1, 'w').rect(0, 11, 7, 1, 'w');
    g.rect(1, 3, 3, 12, 'w').set(2, 2, 'w').rect(3, 4, 1, 11, 'n');
  }
  if (mask & 2) {
    g.rect(9, 6, 7, 2, 'n').rect(9, 11, 7, 2, 'n').rect(9, 6, 7, 1, 'w').rect(9, 11, 7, 1, 'w');
    g.rect(12, 3, 3, 12, 'w').set(13, 2, 'w').rect(14, 4, 1, 11, 'n');
  }
  // the corner post: a little thicker, with a cap
  g.rect(6, 3, 4, 12, 'w').rect(7, 2, 2, 1, 'w').rect(9, 4, 1, 11, 'n').rect(6, 14, 4, 1, 'n');
  return g.outline('k');
}
function fenceV() {
  const g = new Grid(16, 16);
  g.rect(7, 0, 2, 16, 'n');
  g.rect(6, 4, 4, 11, 'w').set(7, 3, 'w').set(8, 3, 'w').rect(9, 4, 1, 11, 'n');
  return g.outline('k');
}

function sign() {
  const g = new Grid(16, 16);
  g.rect(7, 9, 2, 6, 'b').rect(8, 9, 1, 6, 'd');
  g.rect(1, 2, 14, 8, 'B').rect(1, 9, 14, 1, 'b').rect(14, 2, 1, 8, 'b');
  g.rect(3, 4, 6, 1, 'd').rect(3, 6, 9, 1, 'd');
  return g.outline('k');
}

// A boulder seen from the side: lit top, darker front face, flat base.
function rock() {
  const g = new Grid(16, 16);
  g.ellipse(8, 11, 6.5, 6, 'n');
  g.recolor((x, y, c) => (y > 13 ? null : c && y >= 10 ? 'N' : c && x > 10 && y > 7 ? 'N' : undefined));
  g.rect(3, 9, 10, 1, 'n');
  g.set(5, 7, 'w').set(6, 6, 'w').set(7, 6, 'w').set(5, 8, 'w');
  g.set(8, 11, 'K').set(9, 12, 'K');
  return g.outline('k');
}

// --------------------------------------------------------------------- crops
function cropSeed() {
  const g = new Grid(16, 16);
  g.ellipse(8, 9, 4, 2, 'M');
  g.set(6, 9, 'y').set(9, 8, 'y').set(10, 10, 'y');
  return g;
}
function cropSprout() {
  const g = new Grid(16, 16);
  g.line(8, 13, 8, 8, 'G');
  g.ellipse(5.5, 8, 2.5, 1.4, 'l').ellipse(10.5, 7, 2.5, 1.4, 'g');
  return g.outline('j');
}
function ripeTok() {
  const g = new Grid(16, 16);
  g.ellipse(3.5, 9, 3, 2, 'G').ellipse(12.5, 8, 3, 2, 'g');
  g.ellipse(8, 10.5, 5.5, 4, 'o');
  g.recolor((x, y, c) => (c === 'o' && (x === 6 || x === 10 || y > 12) && y > 7 ? 'O' : undefined));
  g.set(4, 9, 'y').set(5, 8, 'y');
  g.rect(7, 5, 2, 2, 'G');
  return g.outline();
}
function ripeRepa() {
  const g = new Grid(16, 16);
  g.line(8, 10, 4, 2, 'g', 2).line(8, 10, 8, 1, 'l', 2).line(8, 10, 12, 3, 'G', 2);
  g.ellipse(8, 12, 3.5, 2.5, 'o');
  g.set(7, 12, 'O').set(9, 13, 'O').set(6, 11, 'y');
  return g.outline();
}
function ripeEper() {
  const g = new Grid(16, 16);
  g.ellipse(8, 10, 6.5, 4.5, 'G');
  g.recolor((x, y, c) => (c === 'G' && y < 9 && (x + y) % 2 === 0 ? 'g' : undefined));
  for (const [x, y] of [[4, 8], [10, 7], [8, 11], [11, 11], [5, 12]]) g.rect(x, y, 2, 2, 'r').set(x, y, 'p').set(x + 1, y + 1, 'R');
  return g.outline('j');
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
  I.bed = ic((g) => {
    g.rect(1, 3, 3, 11, 'b').rect(4, 7, 11, 5, 'C').rect(4, 7, 4, 3, 'w').rect(8, 7, 7, 1, 'w');
    g.rect(4, 12, 11, 2, 'd').rect(14, 9, 1, 5, 'b');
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

// A blank white card; the game writes a smooth letter on it ("letter:T" icons).
export function letterCard(w, h) {
  const g = new Grid(w, h);
  g.rect(1, 0, w - 2, h, 'k').rect(0, 1, w, h - 2, 'k').rect(1, 1, w - 2, h - 2, 'w');
  return g.toCanvas();
}

// A white card with a big pixel letter (for the app icons).
export function letterIcon(letter) {
  // Digraphs like "Sz" get a wider card so both letters stay big.
  const gls = [...letter].map(glyph);
  const tw = textWidth(letter, 2);
  const ys = gls.flatMap((gl) => gl.px.map((p) => p[1]));
  const minY = Math.min(0, ...ys), th = (Math.max(6, ...ys) - minY + 1) * 2;
  const w = Math.max(16, tw + 6), h = Math.max(16, th + 2);
  const g = new Grid(w, h);
  g.rect(1, 0, w - 2, h, 'k').rect(0, 1, w, h - 2, 'k').rect(1, 1, w - 2, h - 2, 'w');
  let ox = Math.floor((w - tw) / 2);
  const oy = Math.floor((h - th) / 2) - minY * 2;
  for (const gl of gls) {
    for (const [x, y] of gl.px) g.rect(ox + x * 2, oy + y * 2, 2, 2, 'R');
    ox += gl.w * 2 + 2;
  }
  return g.toCanvas();
}

export function buildArt() {
  const C = (g) => g.toCanvas();
  const boy = heroFrames(P_DOWN, P_UP, P_SIDE, DOWN_STEP, SIDE_STEP, 'boy');
  const girl = heroFrames(G_DOWN, G_UP, G_SIDE, G_DOWN_STEP, G_SIDE_STEP, 'girl');
  const nagyi = Grid.from(NAGYI, 'nagyi');
  const ocsi = Grid.from(OCSI, 'ocsi');
  const ocsiWave = Grid.from(rows(OCSI, OCSI_WAVE), 'ocsiWave');
  const apa = Grid.from(APA, 'apa');
  const liza = Grid.from(LIZA, 'liza');
  const lizaWave = Grid.from(rows(LIZA, LIZA_WAVE), 'lizaWave');
  const head = (g) => new Grid(16, 16).blit(g, 0, 0);

  const grassA = grass([[2, 3], [10, 2], [6, 9], [12, 11], [1, 13]], [[8, 6], [14, 7], [4, 14]]);
  const grassB = grass([[4, 2], [11, 6], [2, 10], [9, 13]], [[13, 1], [7, 9], [15, 14]]);

  const icons = buildIcons();
  icons.nagyi = head(nagyi);
  icons.ocsi = head(ocsi);
  icons.apa = head(apa);
  icons.liza = head(liza);
  icons.boy = boy.head;
  icons.girl = girl.head;
  delete boy.head; delete girl.head;
  const art = {
    // The two heroes the child can choose from (frames per direction).
    heroes: { boy, girl },
    npcs: { apa: [C(apa)], liza: [C(liza), C(lizaWave)], nagyi: [C(nagyi)], ocsi: [C(ocsi), C(ocsiWave)] },
    tiles: {
      grass: C(grassA),
      grass2: C(grassB),
      flowers: [C(flowers(0)), C(flowers(1))],
      path: C(path()),
      field: C(fieldRough()),
      tilled: C(furrows('M', 'm', 'B')),
      wet: C(furrows('E', 'e', 'M')),
      water: [C(water(0)), C(water(2))],
      forestFloor: C(forestFloor()),
      bush: C(bush()),
      bushBerry: C(bush(true)),
      fenceH: C(fenceH()),
      fenceV: C(fenceV()),
      fence: Array.from({ length: 16 }, (_, m) => C(fencePiece(m))),
      sign: C(sign()),
      rock: C(rock()),
      cropSeed: C(cropSeed()),
      cropSprout: C(cropSprout()),
      ripe_tok: C(ripeTok()),
      ripe_repa: C(ripeRepa()),
      ripe_eper: C(ripeEper()),
    },
    edges: {
      path: mapVals(edges(['g', 'G', 'u']), C),
      water: { ...mapVals(edges(['g', 'G', 'X', 'c']), C), n: C(edge('n', ['g', 'G', 'b', 'd', 'X'])) },
      field: mapVals(edges(['g', 'G', 'M']), C),
    },
    trees: { oak: C(treeOak()), pine: C(treePine()), birch: C(treeBirch()) },
    ...toCanvases(buildBuildings({ foliage })),
    icons: {},
  };
  for (const [k, g] of Object.entries(icons)) art.icons[k] = C(g);
  return art;
}

function mapVals(o, fn) { return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fn(v)])); }
// Grids anywhere inside nested objects/arrays become canvases.
function toCanvases(v) {
  if (v instanceof Grid) return v.toCanvas();
  return Array.isArray(v) ? v.map(toCanvases) : mapVals(v, toCanvases);
}
