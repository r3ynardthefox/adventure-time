// "Who are you?" at the start of a new game: pick the boy or the girl, then
// type a name with the phone's own keyboard (a real text field laid over the
// game screen). Every step is read aloud, so a child who can't read yet can
// follow along and a grown-up can help with the name.
import { W, H } from './game.js';
import { input } from './input.js';
import { say } from './speech.js';
import { sfx } from './audio.js';
import { PAL } from './palette.js';
import { textWidth } from './text.js';

export const MAX_NAME = 12;
const HEROES = [{ id: 'boy', word: 'Fiú', voice: 'Kisfiú' }, { id: 'girl', word: 'Lány', voice: 'Kislány' }];
const ASK_HERO = 'Ki vagy te? Kisfiú vagy kislány? Koppints a képre!';

const hit = (t, r) => t.x >= r.x && t.x < r.x + r.w && t.y >= r.y && t.y < r.y + r.h;
// Tidy what was typed: single spaces, every word with a capital letter
// ("zsófi anna" -> "Zsófi Anna"), at most MAX_NAME characters.
export function cleanName(str) {
  const n = String(str || '').replace(/[\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME).trim();
  return n.split(' ').map((w) => w.charAt(0).toLocaleUpperCase('hu-HU') + w.slice(1)).join(' ');
}

// The text field and its buttons live in index.html (#name-box).
const box = document.getElementById('name-box');
const field = document.getElementById('name-input');
const okBtn = document.getElementById('name-ok');
const backBtn = document.getElementById('name-back');
const screen = document.getElementById('screen');
let active = null; // the Create screen that owns the field right now
if (field) {
  field.maxLength = MAX_NAME;
  okBtn.addEventListener('click', () => active?.finish());
  backBtn.addEventListener('click', () => active?.backToHero());
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); active?.finish(); }
  });
  field.addEventListener('input', () => { if (active) { active.warned = false; box.classList.remove('warn'); } });
  // iOS only opens the keyboard when focus() runs inside a touch; the tap that
  // chose the hero ends with this touchend, so focus the field there.
  for (const ev of ['touchend', 'pointerup', 'click']) {
    addEventListener(ev, () => { if (active?.wantFocus) { active.wantFocus = false; field.focus(); } }, true);
  }
}

export class Create {
  // hero/name: what to start with (the previous choice when changing them).
  // onDone({ hero, name }) when finished; onBack() (optional) leaves from the
  // first screen with B.
  constructor(game, { hero, name, onDone, onBack = null }) {
    this.game = game;
    this.stage = 'hero';
    this.sel = Math.max(0, HEROES.findIndex((h) => h.id === hero));
    this.name = name || '';
    this.onDone = onDone;
    this.onBack = onBack;
    this.warned = false;
    this.wantFocus = false;
    say(ASK_HERO);
  }

  get hero() { return HEROES[this.sel].id; }

  // ------------------------------------------------------------ layout
  heroLayout() {
    const k = H >= 200 ? 3 : 2, cw = 16 * k + 12, ch = 24 * k + 24, gap = 12;
    // At least as wide as the speech bubble + "Ki vagy te?" title row.
    const pw = Math.max(2 * cw + gap + 24, 30 + textWidth('Ki vagy te?', 2) + 12), ph = ch + 44;
    const px = Math.round((W - pw) / 2), py = Math.round((H - ph) / 2);
    const cx = px + Math.round((pw - 2 * cw - gap) / 2);
    const cards = HEROES.map((h, i) => ({ x: cx + i * (cw + gap), y: py + 34, w: cw, h: ch }));
    return { k, px, py, pw, ph, cards };
  }
  // A window near the top (the keyboard covers the bottom of the phone):
  // the hero's face and "Hogy hívnak?", then the text field and buttons.
  nameLayout() {
    const pw = Math.min(W - 12, 200), ph = 112;
    const px = Math.round((W - pw) / 2), py = Math.max(4, Math.min(16, Math.round((H - ph) / 2)));
    return { px, py, pw, ph, form: { x: px + 10, y: py + 44, w: pw - 20, h: ph - 54 } };
  }

  // ------------------------------------------------------------ update
  update() {
    if (this.stage === 'hero') this.updateHero();
    else this.updateName();
  }

  updateHero() {
    if (input.pressed.left || input.pressed.right) { this.sel = 1 - this.sel; this.highlightHero(); }
    if (input.pressed.a || input.pressed.start) { this.pickHero(); return; }
    if (input.pressed.b && this.onBack) { sfx.select(); this.onBack(); return; }
    const L = this.heroLayout();
    for (const t of input.taps) {
      const i = L.cards.findIndex((c) => hit(t, c));
      if (i < 0) continue;
      if (i === this.sel) { this.pickHero(); return; }
      this.sel = i;
      this.highlightHero();
    }
  }
  highlightHero() {
    sfx.select();
    say(`${HEROES[this.sel].voice}? Ha ez vagy te, koppints rá még egyszer, vagy nyomd meg az A gombot!`);
  }
  pickHero() {
    sfx.confirm();
    this.stage = 'name';
    this.warned = false;
    this.openField();
    const v = HEROES[this.sel].voice;
    say(this.name
      ? `${v} vagy! Ez a neved: ${this.name}. Ha jó, nyomd meg a Kész gombot!`
      : `${v} vagy! Hogy hívnak? Írd be a neved, aztán nyomd meg a Kész gombot!`);
  }

  // With a keyboard or the buttons: START = done, B = back (when not typing).
  updateName() {
    if (document.activeElement === field) return;
    if (input.pressed.start || input.pressed.a) this.finish();
    else if (input.pressed.b) this.backToHero();
  }

  openField() {
    if (!field) return;
    active = this;
    field.value = this.name;
    box.classList.remove('warn');
    box.hidden = false;
    this.placeField();
    // Works straight away on a computer; on a phone the touchend handler above does it.
    this.wantFocus = true;
    try { field.focus({ preventScroll: true }); } catch (e) { field.focus(); }
    if (document.activeElement === field) this.wantFocus = false;
  }
  closeField() {
    if (!field) return;
    this.name = cleanName(field.value);
    active = null;
    this.wantFocus = false;
    field.blur();
    box.hidden = true;
    scrollTo(0, 0); // iOS may have nudged the page up for the keyboard
  }
  // Line the HTML form up with the window drawn on the canvas.
  placeField() {
    const f = this.nameLayout().form, k = screen.clientWidth / W;
    Object.assign(box.style, {
      left: `${screen.offsetLeft + f.x * k}px`,
      top: `${screen.offsetTop + f.y * k}px`,
      width: `${f.w * k}px`,
      height: `${f.h * k}px`,
    });
  }

  backToHero() {
    if (this.stage !== 'name') return;
    this.closeField();
    sfx.select();
    this.stage = 'hero';
    say(ASK_HERO);
  }
  finish() {
    if (this.stage !== 'name') return;
    const name = cleanName(field ? field.value : this.name);
    if (!name && !this.warned) {
      // A name is optional: a second press goes on without one.
      this.warned = true;
      box?.classList.add('warn');
      sfx.wrong();
      say('Még nem írtad be a neved. Írd be, vagy nyomd meg még egyszer a Kész gombot, és akkor kis kertésznek hívunk!');
      return;
    }
    this.closeField();
    sfx.confirm();
    this.onDone({ hero: this.hero, name });
  }

  // ------------------------------------------------------------ render
  render() {
    const g = this.game.g;
    g.fillStyle = 'rgba(60,66,72,0.55)';
    g.fillRect(0, 0, W, H);
    if (this.stage === 'hero') this.renderHero();
    else this.renderName();
  }

  renderHero() {
    const G = this.game, L = this.heroLayout(), t = G.t;
    G.frame(L.px, L.py, L.pw, L.ph, PAL.t);
    G.drawIcon('speech', L.px + 10, L.py + 9);
    G.textS('Ki vagy te?', L.px + 30, L.py + 10, PAL.R, PAL.n, 2);
    HEROES.forEach((h, i) => {
      const c = L.cards[i], sel = i === this.sel;
      const y = c.y - (sel ? 2 + (Math.floor(t * 4) % 2) : 0);
      if (sel) G.panel(c.x - 2, y - 2, c.w + 4, c.h + 4, PAL.o, PAL.k);
      G.panel(c.x, y, c.w, c.h, sel ? PAL.y : PAL.w, PAL.d);
      // The chosen one walks on the spot; the other one stands still.
      const F = G.art.heroes[h.id].down, img = sel ? F[[0, 1, 0, 2][Math.floor(t * 6) % 4]] : F[0];
      G.g.drawImage(img, c.x + 6, y + 4, 16 * L.k, 24 * L.k);
      G.textS(h.word, c.x + Math.round((c.w - textWidth(h.word)) / 2), y + c.h - 15, PAL.k, sel ? PAL.o : PAL.n);
    });
  }

  renderName() {
    const G = this.game, L = this.nameLayout();
    if (field && !box.hidden) this.placeField();
    G.frame(L.px, L.py, L.pw, L.ph, PAL.t);
    // The chosen hero's face (2x) and the question; the form sits below.
    G.panel(L.px + 9, L.py + 8, 36, 36, PAL.c, PAL.b);
    G.drawIcon(this.hero, L.px + 11, L.py + 10, 2);
    const q = 'Hogy hívnak?', s = Math.min(2, (L.pw - 62) / textWidth(q, 1));
    G.textS(q, L.px + 54, L.py + 26 - 7 * s / 2, PAL.R, PAL.n, s);
  }
}
