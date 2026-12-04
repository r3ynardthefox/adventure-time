import { TILE as T, MAPS, groundOf, arrival, START, WAKE, FIELD_KEYS, TREE_APPLES, TREE_KINDS, CHAR_OFFSET, buildObjects } from './world.js';
import { buildArt, letterCard } from './sprites.js';
import { Create } from './create.js';
import { textWidth, wrapText, drawTextItems } from './text.js';
import { drawLogo, logoSize } from './logo.js';
import { PAL } from './palette.js';
import { input } from './input.js';
import { sfx, audioSettings, setSound, setMusic, startMusic } from './audio.js';
import { say, stopSpeech } from './speech.js';
import {
  STEPS, CROPS, GIFTS, INTRO, FREE_CHAT, OCSI_CHAT, FREE_GOAL, SLEEP_STEPS, NO_NAME,
  numberWord, numberAttr, ordinal, cap, withArticle, firstLetter, letterLine,
} from './quests.js';

// The view size in game pixels. It adapts to the phone so the screen fills
// the full width with whole-number pixel scaling (about GBA size: ~225-240
// wide, 160+ tall). ES module exports are live, so importers see updates.
export let W = 240, H = 160;
const SAVE_KEY = 'betukert-save-v1'; // the game's first name; kept so saves still load
const MAX_APPLES = 5;
const SPEED = 52; // px per second
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const IDLE_SEQ = [0, 0, 0, 0, 0, 0, 1];
const LETTER_S = 1.7; // text size of the letter on letter cards
const IDLE_WAVE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0]; // Öcsi waves twice every 3 s

// Places on the camera axis: centre a map that is smaller than the view.
const camAxis = (p, view, size) => (size <= view ? Math.round((size - view) / 2) : Math.round(clamp(p - view / 2, 0, size - view)));

function newState() {
  const field = {};
  for (const k of FIELD_KEYS) field[k] = { tilled: false, wet: false, crop: null };
  return {
    v: 1, day: 1, step: 0, hearts: 0, treeApples: MAX_APPLES,
    inv: { apple: 0, tok: 0, repa: 0, eper: 0 },
    field, map: START.map, px: START.x, py: START.y, dir: START.dir,
    sound: true, music: true,
    hero: null, name: null, // chosen at the start: 'boy' | 'girl', and a name ('' = none)
  };
}

export class Game {
  constructor(screen) {
    this.screen = screen;
    this.sctx = screen.getContext('2d');
    this.buf = document.createElement('canvas');
    this.buf.width = W;
    this.buf.height = H;
    this.g = this.buf.getContext('2d');
    this.art = buildArt();
    this.iconCache = {};
    this.textQ = []; // text to draw smooth on top of the pixel layer (see flushText)
    this.s = newState();
    this.hasSave = this.load();
    setSound(this.s.sound);
    setMusic(this.s.music);
    this.mode = 'title';
    this.t = 0;
    this.walkT = 0;
    this.moving = false;
    this.dialog = null;
    this.picker = null;
    this.create = null;
    this.timers = [];
    this.busy = 0;
    this.fadeA = 0;
    this.tween = null;
    this.banner = null;
    this.pops = [];
    this.parts = [];
    this.treeShake = 0;
    this.questFlash = 0;
    this.act = null;
    this.chatIdx = 0;
    this.ocsiIdx = 0;
    this.cam = { x: 0, y: 0 };
    this.objCache = {};
    this.appleTree = this.objectsFor('farm').find((o) => o.apples);
    this.setMap(this.s.map);
    if (this.blocked(this.s.px, this.s.py)) this.placeAt(START);
  }

  objectsFor(id) { return (this.objCache[id] ||= buildObjects(MAPS[id])); }
  setMap(id) {
    if (!MAPS[id]) id = START.map;
    this.s.map = id;
    this.M = MAPS[id];
  }
  // Put the player on a spot: { map, x, y, dir } (world.js makes these).
  placeAt({ map, x, y, dir }) {
    this.setMap(map);
    Object.assign(this.s, { px: x, py: y, dir });
  }

  setView(w, h) {
    W = w;
    H = h;
    this.buf.width = w;
    this.buf.height = h;
    const d = this.dialog;
    if (d && d.wrapped) d.wrapped = wrapText(d.lines[d.i].text, W - 14 - d.textX);
  }

  // ------------------------------------------------------------ persistence
  save() {
    // The garden is saved as a list in plot order, so moving the garden on the map never breaks a save.
    const d = { ...this.s, field: FIELD_KEYS.map((k) => this.s.field[k]) };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) { /* private mode */ }
  }
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!d || d.v !== 1) return false;
      const b = newState();
      let field = {};
      if (Array.isArray(d.field)) FIELD_KEYS.forEach((k, i) => { field[k] = d.field[i]; });
      else {
        // Older saves keyed plots by map position. The very first map was one tile
        // smaller on each side (no mapVer), so its garden moves over by one.
        const shift = d.mapVer ? 0 : 1;
        for (const [k, v] of Object.entries(d.field || {})) { const [x, y] = k.split(',').map(Number); field[`${x + shift},${y + shift}`] = v; }
        if (shift) Object.assign(d, { map: START.map, px: START.x, py: START.y, dir: START.dir });
      }
      delete d.mapVer;
      this.s = { ...b, ...d, inv: { ...b.inv, ...d.inv }, field: b.field };
      for (const k in b.field) if (field[k]) this.s.field[k] = { ...b.field[k], ...field[k] };
      return true;
    } catch (e) { return false; }
  }

  // ------------------------------------------------------------ helpers
  icon(name) {
    if (name.startsWith('letter:')) {
      // Letter cards: a pixel card with a smooth letter written on it (drawIcon).
      return (this.iconCache[name] ||= (() => {
        const l = name.slice(7);
        return letterCard(Math.max(16, textWidth(l, LETTER_S) + 6), /[ÁÉÍÓÖŐÚÜŰ]/.test(l) ? 20 : 16);
      })());
    }
    return this.art.icons[name];
  }
  curStep() { return STEPS[this.s.step] || null; }
  wait(sec) { return new Promise((r) => this.timers.push({ left: sec, r })); }
  fadeTo(to, d) { this.tween = { from: this.fadeA, to, t: 0, d }; return this.wait(d); }

  // ------------------------------------------------------------ flow
  startGame() {
    startMusic();
    // New players (and saves from before the hero choice) first say who they are.
    if (this.s.name == null) this.openCreate(() => this.welcome(), () => { this.mode = 'title'; });
    else { this.mode = 'play'; this.welcome(); }
  }
  welcome() {
    const s = this.s, st = this.curStep();
    if (!this.hasSave || (s.step === 0 && s.day === 1)) { this.showDialog(INTRO); return; }
    const lines = [{ text: `Szia, {name}! Folytassuk! ${cap(ordinal(s.day))} nap van.`, icons: ['sun', 'heart'] }];
    if (st) lines.push({ text: st.goal.text, voice: st.goal.voice, icons: st.goal.icons });
    this.showDialog(lines);
  }

  // Choose boy/girl and a name; then(…) runs when done, back(…) on B from the
  // first screen (none: there is no way back).
  // `was`: the choice to start from (by default the current one).
  openCreate(then, back = null, was = this.s) {
    this.mode = 'create';
    this.dialog = null;
    this.picker = null;
    this.create = new Create(this, {
      hero: was.hero,
      name: was.name,
      onDone: ({ hero, name }) => {
        Object.assign(this.s, { hero, name });
        this.create = null;
        this.mode = 'play';
        this.save();
        then();
      },
      onBack: back && (() => { this.create = null; back(); }),
    });
  }

  restart() {
    const { sound, music, hero, name } = this.s;
    this.s = newState();
    Object.assign(this.s, { sound, music });
    this.hasSave = false;
    this.setMap(this.s.map);
    this.save();
    // Start over from "who are you?", with the old choice ready to keep.
    this.openCreate(() => this.welcome(), null, { hero, name });
  }
  heroArt() { return this.art.heroes[this.s.hero] || this.art.heroes.boy; }

  // A game event happened; advance the quest if it completes the current step.
  emit(ev) {
    const st = this.curStep();
    if (!st || !st.done(this, ev)) return false;
    st.consume?.(this);
    this.s.step++;
    this.save();
    sfx.success();
    this.questFlash = 1.5;
    this.showDialog(st.after.map((l) => ({ portrait: 'nagyi', ...l })), () => this.autoCheck(), 0.7);
    return true;
  }
  autoCheck() {
    const st = this.curStep();
    if (st && st.done(this, null)) this.emit(null);
  }

  remindGoal() {
    const st = this.curStep();
    this.questFlash = 1.2;
    say(st ? st.goal.voice : FREE_GOAL);
  }

  // ------------------------------------------------------------ dialog
  showDialog(lines, onDone = null, delay = 0.25) {
    const name = this.s.name || NO_NAME;
    const fill = (t) => t && t.replace(/\{name\}/g, name);
    lines = lines.map((l) => (typeof l === 'string' ? { text: l } : l)).map((l) => ({ ...l, text: fill(l.text), voice: fill(l.voice) }));
    this.dialog = { lines, i: 0, onDone, delay };
    if (delay <= 0) this.startLine();
  }
  startLine() {
    const d = this.dialog, line = d.lines[d.i];
    d.shown = 0; d.ct = 0; d.revealed = 0;
    d.textX = line.portrait ? 34 : 12;
    d.wrapped = wrapText(line.text, W - 14 - d.textX);
    if (line.fanfare) sfx.fanfare();
    if (!line.count) say(line.voice || line.text, { pitch: line.pitch });
    else stopSpeech();
  }
  sayLine(line) {
    if (line.count) {
      const words = [];
      for (let i = 1; i <= line.count.n; i++) words.push(numberWord(i));
      say(cap(words.join(', ')) + '! ' + (line.count.then || ''), { pitch: line.pitch });
    } else say(line.voice || line.text, { pitch: line.pitch });
  }
  updateDialog(dt) {
    const d = this.dialog;
    if (d.delay > 0) {
      d.delay -= dt;
      if (d.delay <= 0) this.startLine();
      return;
    }
    const line = d.lines[d.i];
    d.shown = Math.min(line.text.length, d.shown + dt * 40);
    if (line.count) {
      d.ct += dt;
      while (d.revealed < line.count.n && d.ct >= (d.revealed + 1) * 0.8) {
        d.revealed++;
        sfx.pop();
        say(cap(numberWord(d.revealed)), { queue: true, pitch: line.pitch });
        if (d.revealed === line.count.n && line.count.then) say(line.count.then, { queue: true, pitch: line.pitch });
      }
    }
    const countDone = !line.count || d.revealed >= line.count.n;
    let adv = input.pressed.a, repeat = input.pressed.b;
    for (const t of input.taps) {
      if (t.x >= W - 30 && t.y >= H - 76 && t.y < H - 48) repeat = true;
      else adv = true;
    }
    if (repeat) this.sayLine(line);
    if (adv) {
      if (d.shown < line.text.length) d.shown = line.text.length;
      else if (countDone) {
        sfx.select();
        d.i++;
        if (d.i >= d.lines.length) {
          this.dialog = null;
          d.onDone?.();
        } else this.startLine();
      }
    }
  }

  // ------------------------------------------------------------ picker
  // A row of big picture cards. Tap/arrows to choose, A to confirm.
  showPicker(p) {
    this.picker = { sel: 0, cancel: true, ...p };
    if (p.prompt?.voice) say(p.prompt.voice);
  }
  pickerLayout() {
    const p = this.picker, n = p.options.length;
    const cw = n >= 4 ? 34 : 40, ch = 52, gap = 4;
    const pw = n * cw + (n - 1) * gap + 16, ph = ch + 42, px = Math.round((W - pw) / 2), py = Math.round((H - ph) / 2);
    const cards = p.options.map((o, i) => ({ x: px + 8 + i * (cw + gap), y: py + 32, w: cw, h: ch }));
    return { px, py, pw, ph, cards };
  }
  pickerHighlight() {
    sfx.select();
    say(this.picker.options[this.picker.sel].word);
  }
  pickerConfirm() {
    const p = this.picker, o = p.options[p.sel];
    sfx.confirm();
    const r = p.onPick(o.value, o);
    if (r !== false && this.picker === p) this.picker = null;
  }
  updatePicker() {
    const p = this.picker, n = p.options.length;
    if (input.pressed.left) { p.sel = (p.sel + n - 1) % n; this.pickerHighlight(); }
    if (input.pressed.right) { p.sel = (p.sel + 1) % n; this.pickerHighlight(); }
    if (input.pressed.a) { this.pickerConfirm(); return; }
    if ((input.pressed.b || input.pressed.start) && p.cancel) { this.picker = null; sfx.select(); stopSpeech(); return; }
    const L = this.pickerLayout();
    for (const t of input.taps) {
      const i = L.cards.findIndex((c) => t.x >= c.x && t.x < c.x + c.w && t.y >= c.y && t.y < c.y + c.h);
      if (i >= 0) {
        if (i === p.sel) { this.pickerConfirm(); return; }
        p.sel = i;
        this.pickerHighlight();
      } else if (p.cancel && (t.x < L.px || t.x > L.px + L.pw || t.y < L.py || t.y > L.py + L.ph)) {
        this.picker = null;
        stopSpeech();
        return;
      }
    }
  }

  openSeedPicker(f) {
    const st = this.curStep();
    const need = st?.id === 'plantT' ? 'T' : null;
    const options = Object.entries(CROPS)
      .map(([k, c]) => ({ value: k, icon: c.icon, letter: c.letter, word: c.word }))
      .sort(() => Math.random() - 0.5);
    this.showPicker({
      prompt: need
        ? { icons: ['cow', 'seed'], voice: 'Melyik mag kezdődik úgy, mint a tehén?' }
        : { icons: ['seed'], voice: 'Melyik magot ülteted el?' },
      options,
      onPick: (v) => {
        const c = CROPS[v];
        if (need && c.letter !== need) {
          sfx.wrong();
          say(`Ez ${withArticle(c.word)}. ${cap(c.word)}, tehén: nem ugyanúgy kezdődnek. Próbáld újra!`);
          return false;
        }
        f.crop = { type: v, stage: 0 };
        sfx.plant();
        say(cap(c.word) + '!');
        this.save();
        this.emit({ type: 'plant', crop: v });
        return true;
      },
    });
  }

  openMenu() {
    const s = this.s;
    const opts = () => [
      { value: 'sound', icon: s.sound ? 'speaker' : 'speakerOff', word: s.sound ? 'Hang: bekapcsolva' : 'Hang: kikapcsolva' },
      { value: 'music', icon: s.music ? 'note' : 'noteOff', word: s.music ? 'Zene: bekapcsolva' : 'Zene: kikapcsolva' },
      { value: 'hero', icon: s.hero === 'girl' ? 'girl' : 'boy', word: 'Ki vagy te?' },
      { value: 'restart', icon: 'restart', word: 'Újrakezdés' },
      { value: 'close', icon: 'check', word: 'Vissza a játékhoz' },
    ];
    this.showPicker({
      prompt: { icons: ['speaker', 'note'], voice: 'Beállítások' },
      options: opts(),
      onPick: (v) => {
        if (v === 'sound') {
          if (s.sound) say('Hang kikapcsolva');
          s.sound = !s.sound;
          setSound(s.sound);
          if (s.sound) say('Hang bekapcsolva');
        } else if (v === 'music') {
          s.music = !s.music;
          setMusic(s.music);
          say(s.music ? 'Zene bekapcsolva' : 'Zene kikapcsolva');
        } else if (v === 'hero') {
          // Change boy/girl or the name; the garden stays as it is.
          this.openCreate(
            () => this.showDialog([{ text: 'Szia, {name}!', icons: [s.hero, 'heart'] }], null, 0),
            () => { this.mode = 'play'; },
          );
          return true;
        } else if (v === 'restart') {
          this.showPicker({
            prompt: { icons: ['restart', 'cross'], voice: 'Biztosan elölről kezded? Minden elveszik.' },
            options: [
              { value: false, icon: 'cross', word: 'Nem, mégsem.' },
              { value: true, icon: 'check', word: 'Igen, elölről kezdem.' },
            ],
            onPick: (yes) => { if (yes) this.restart(); },
          });
          return true;
        } else return true;
        this.save();
        this.picker.options = opts();
        return false;
      },
    });
  }

  // ------------------------------------------------------------ world logic
  hitbox(px, py) { return { x0: px + 3, y0: py + 10, x1: px + 13, y1: py + 16 }; }
  // People stand wherever the current map puts them (only the farm, for now).
  // Whatever their height, they block the bottom half of their tile.
  npcBox(n) { return { x0: n.x + 2, y0: n.y + 8, x1: n.x + 14, y1: n.y + 16 }; }
  blocked(px, py) {
    const h = this.hitbox(px, py);
    for (const [x, y] of [[h.x0, h.y0], [h.x1 - 0.01, h.y0], [h.x0, h.y1 - 0.01], [h.x1 - 0.01, h.y1 - 0.01]]) {
      if (this.M.solid(Math.floor(x / T), Math.floor(y / T))) return true;
    }
    return (this.M.npcs || []).some((npc) => {
      const n = this.npcBox(npc);
      return h.x0 < n.x1 && h.x1 > n.x0 && h.y0 < n.y1 && h.y1 > n.y0;
    });
  }
  movePlayer(dt) {
    const s = this.s;
    let dx = 0, dy = 0;
    if (input.down.left) dx = -1; else if (input.down.right) dx = 1;
    else if (input.down.up) dy = -1; else if (input.down.down) dy = 1;
    this.moving = !!(dx || dy);
    if (!this.moving) { this.walkT = 0; return; }
    s.dir = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    this.walkT += dt;
    const step = SPEED * dt;
    const nx = s.px + dx * step, ny = s.py + dy * step;
    if (!this.blocked(nx, ny)) { s.px = nx; s.py = ny; return; }
    // Walking into a door (a house door, or a room's way out below the mat) goes through it.
    const t = this.target(), to = this.M.doorTo(t.tx, t.ty);
    if (to) { this.goThrough(to); return; }
    // Corner assist: if we are nearly lined up with a gap, slide into it.
    for (let o = 1; o <= 6; o++) {
      for (const sgn of [1, -1]) {
        const ox = dy ? o * sgn : 0, oy = dx ? o * sgn : 0;
        if (!this.blocked(s.px + ox + dx, s.py + oy + dy)) {
          const mx = Math.sign(ox) * Math.min(step, 1), my = Math.sign(oy) * Math.min(step, 1);
          if (!this.blocked(s.px + mx, s.py + my)) { s.px += mx; s.py += my; }
          return;
        }
      }
    }
  }
  feetTile() {
    const s = this.s;
    return { x: Math.floor((s.px + 8) / T), y: Math.floor((s.py + 13) / T) };
  }
  target() {
    const f = this.feetTile(), [vx, vy] = DIRV[this.s.dir];
    return { tx: f.x + vx, ty: f.y + vy };
  }
  // The person in front of the player, if any.
  facingNpc() {
    const s = this.s, [vx, vy] = DIRV[s.dir];
    const fx = s.px + 8 + vx * 10, fy = s.py + 13 + vy * 10;
    const t = this.target();
    return (this.M.npcs || []).find((npc) => {
      const n = this.npcBox(npc);
      if (fx >= n.x0 - 3 && fx <= n.x1 + 3 && fy >= n.y0 - 6 && fy <= n.y1 + 3) return true;
      return t.tx === npc.x / T && t.ty === npc.y / T;
    }) || null;
  }
  contextAction() {
    const npc = this.facingNpc();
    if (npc) return { kind: 'talk', icon: 'speech', npc: npc.id };
    const { tx, ty } = this.target();
    const to = this.M.doorTo(tx, ty);
    if (to) return { kind: 'door', icon: 'house', to };
    const f = this.M.furnAt(tx, ty);
    if (f?.bed) return { kind: 'bed', icon: 'moon' };
    if (f?.name) return { kind: 'furn', icon: 'speech', f };
    const ch = this.M.tile(tx, ty);
    if (ch === 'T') return this.s.treeApples > 0 ? { kind: 'shake', icon: 'apple' } : { kind: 'treeEmpty', icon: null };
    if (ch === 'P' || ch === 'Y' || ch === 'Q') return { kind: 'treeName', icon: 'speech', name: TREE_KINDS[ch].name };
    if (ch === 'S') return { kind: 'sign', icon: 'speech' };
    if (ch === '~') return { kind: 'pond', icon: null, tx, ty };
    if (ch === 'p') {
      const f = this.s.field[`${tx},${ty}`];
      if (!f.tilled) return { kind: 'till', icon: 'hoe', tx, ty };
      if (!f.crop) return { kind: 'plant', icon: 'seed', tx, ty };
      if (f.crop.stage >= 2) return { kind: 'harvest', icon: 'hand', tx, ty };
      if (!f.wet) return { kind: 'water', icon: 'can', tx, ty };
      return { kind: 'wet', icon: null, tx, ty };
    }
    return null;
  }
  doAction(a) {
    const s = this.s;
    const f = a.tx != null ? s.field[`${a.tx},${a.ty}`] : null;
    const wx = a.tx * T, wy = a.ty * T;
    switch (a.kind) {
      case 'talk': if (a.npc === 'ocsi') this.talkOcsi(); else this.talkNagyi(); break;
      case 'shake':
        s.treeApples--;
        s.inv.apple++;
        this.treeShake = 0.35;
        sfx.shake();
        sfx.pop();
        this.pop('apple', this.appleTree.cx - 8, this.appleTree.base - 40);
        say(cap(numberWord(s.inv.apple)) + '!');
        this.emit({ type: 'shake' });
        break;
      case 'treeEmpty':
        sfx.wrong();
        say('Elfogyott az alma. Holnap újra lesz!');
        break;
      case 'door': this.goThrough(a.to); break;
      case 'bed':
        if (this.sleepAllowed()) this.askSleep();
        else this.notSleepy();
        break;
      case 'furn': this.nameThing(a.f); break;
      case 'till':
        f.tilled = true;
        sfx.till();
        this.burst(wx + 8, wy + 10, PAL.b, 8);
        this.emit({ type: 'till' });
        break;
      case 'plant': this.openSeedPicker(f); break;
      case 'sign':
        // A first reading moment: a real word on a sign, read aloud.
        this.showDialog([{ text: 'KERT', voice: 'A táblán ez áll: kert. K, e, r, t: kert.', icons: ['letter:K', 'letter:E', 'letter:R', 'letter:T'] }], null, 0);
        break;
      case 'water':
        f.wet = true;
        sfx.water();
        this.burst(wx + 8, wy + 4, PAL.c, 10);
        this.emit({ type: 'water', crop: f.crop?.type });
        break;
      case 'wet': say('Ezt már megöntözted.'); break;
      case 'treeName': say(`Ez egy ${a.name}.`); break;
      case 'harvest': {
        const type = f.crop.type;
        f.crop = null;
        s.inv[type]++;
        sfx.harvest();
        this.pop(CROPS[type].icon, wx, wy);
        say(cap(CROPS[type].word) + '!');
        this.emit({ type: 'harvest', crop: type });
        break;
      }
      case 'pond':
        sfx.splash();
        this.burst(wx + 8, wy + 6, PAL.w, 6);
        break;
    }
    this.save();
  }
  // Rooms: every piece of furniture (and every animal) says its name and its first letter.
  nameThing(f) {
    const L = firstLetter(f.name);
    sfx.pop();
    const x = (f.tx + f.w / 2) * T - 8, y = f.wall ? f.oy - 4 : (f.ty + f.h) * T - 30;
    this.pop(`letter:${L}`, x, y);
    say(`${f.sound ? f.sound + ' ' : ''}Ez egy ${f.name}. ${letterLine(L)}`);
  }
  // Go through a door into map `to`, arriving beside the door that leads back.
  async goThrough(to) {
    this.busy++;
    sfx.select();
    await this.fadeTo(1, 0.2);
    this.placeAt(arrival(to, this.M.id));
    this.walkT = 0;
    this.save();
    await this.fadeTo(0, 0.25);
    this.busy--;
  }
  sleepAllowed() {
    const st = this.curStep();
    return !st || SLEEP_STEPS.has(st.id);
  }
  askSleep() {
    this.showPicker({
      prompt: { icons: ['moon', 'bed'], voice: 'Elmész aludni?' },
      options: [
        { value: true, icon: 'moon', word: 'Igen, megyek aludni.' },
        { value: false, icon: 'cross', word: 'Még nem.' },
      ],
      onPick: (yes) => { if (yes) this.goSleep(); },
    });
  }
  notSleepy() {
    const st = this.curStep();
    this.showDialog([
      { text: 'Még nem vagy álmos! Előbb ezt csináld:', icons: ['moon', 'cross'] },
      { text: st.goal.text, voice: st.goal.voice, icons: st.goal.icons },
    ]);
  }
  async goSleep() {
    this.busy++;
    stopSpeech();
    sfx.sleep();
    await this.fadeTo(1, 1.0);
    this.night();
    this.placeAt(WAKE);
    this.save();
    await this.wait(0.7);
    await this.fadeTo(0, 0.9);
    this.banner = { day: this.s.day, t: 0, dur: 2.2 };
    sfx.confirm();
    say(`${cap(ordinal(this.s.day))} nap.`);
    await this.wait(1.7);
    this.busy--;
    if (!this.emit({ type: 'sleep' })) {
      this.showDialog([{ text: 'Jó reggelt! Nézd meg, mi nőtt a kertben!', icons: ['sun', 'sprout'] }]);
    }
  }
  night() {
    const s = this.s;
    for (const f of Object.values(s.field)) {
      if (f.crop && f.wet && f.crop.stage < 2) f.crop.stage++;
      f.wet = false;
    }
    s.treeApples = MAX_APPLES;
    s.day++;
  }
  talkOcsi() {
    const line = OCSI_CHAT[this.ocsiIdx++ % OCSI_CHAT.length];
    this.showDialog([{ portrait: 'ocsi', pitch: 1.5, ...line }], null, 0);
  }
  talkNagyi() {
    if (this.emit({ type: 'talk' })) return;
    const st = this.curStep(), s = this.s;
    let lines;
    if (st) {
      if (st.id === 'apples' && s.inv.apple < 3) {
        const n = s.inv.apple;
        lines = [n
          ? { text: `Már van ${numberAttr(n)} almád. Még ${numberWord(3 - n)} kell!`, icons: Array(n).fill('apple').concat(['heart']) }
          : { text: 'Rázd meg a fát, és hozz három almát!', icons: ['apple', 'apple', 'apple'] }];
      } else {
        lines = [{ text: st.goal.text, voice: st.goal.voice, icons: st.goal.icons }];
      }
    } else {
      lines = [];
      for (const [k, gift] of Object.entries(GIFTS)) {
        const n = s.inv[k];
        if (!n) continue;
        s.inv[k] = 0;
        s.hearts += n;
        const tail = `${letterLine(gift.letter)} Köszönöm!`;
        if (n > 1 && n <= 8) {
          const words = [];
          for (let i = 1; i <= n; i++) words.push(numberWord(i));
          lines.push({ text: `${cap(words.join(', '))} ${gift.word}! ${tail}`, count: { icon: gift.icon, n, then: `${gift.word}! ${tail}` } });
        } else {
          lines.push({ text: `${cap(gift.word)}! ${tail}`, icons: [gift.icon, `letter:${gift.letter}`, 'heart'] });
        }
      }
      if (lines.length) { sfx.success(); this.save(); }
      else lines = [FREE_CHAT[this.chatIdx++ % FREE_CHAT.length]];
    }
    this.showDialog(lines.map((l) => ({ portrait: 'nagyi', ...l })), null, 0);
  }

  // ------------------------------------------------------------ effects
  pop(icon, x, y) { this.pops.push({ icon, x, y, t: 0 }); }
  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      this.parts.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 50, c: color, t: 0 });
    }
  }

  // ------------------------------------------------------------ update
  update(dt) {
    this.t += dt;
    for (const tm of this.timers.slice()) {
      tm.left -= dt;
      if (tm.left <= 0) { this.timers.splice(this.timers.indexOf(tm), 1); tm.r(); }
    }
    if (this.tween) {
      const tw = this.tween;
      tw.t += dt;
      this.fadeA = tw.from + (tw.to - tw.from) * Math.min(1, tw.t / tw.d);
      if (tw.t >= tw.d) this.tween = null;
    }
    this.pops = this.pops.filter((p) => (p.t += dt) < 0.9);
    this.parts = this.parts.filter((p) => {
      p.t += dt; p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      return p.t < 0.6;
    });
    if (this.banner && (this.banner.t += dt) > this.banner.dur) this.banner = null;
    this.treeShake = Math.max(0, this.treeShake - dt);
    this.questFlash = Math.max(0, this.questFlash - dt);

    if (this.mode === 'title') {
      if (input.pressed.a || input.pressed.start || input.taps.length) this.startGame();
      return;
    }
    if (this.mode === 'create') { this.moving = false; this.create.update(); return; }
    if (this.picker) { this.moving = false; this.updatePicker(); return; }
    if (this.dialog) { this.moving = false; this.updateDialog(dt); return; }
    if (this.busy > 0) { this.moving = false; return; }
    if (input.pressed.start) { this.openMenu(); return; }
    if (input.pressed.select) this.remindGoal();
    for (const t of input.taps) if (this.questBox && t.x < this.questBox.x1 && t.y > this.questBox.y0) this.remindGoal();
    this.movePlayer(dt);
    this.act = this.contextAction();
    if (input.pressed.a && this.act) this.doAction(this.act);
  }

  // ------------------------------------------------------------ render
  // Small rounded box (HUD counters, card faces).
  panel(x, y, w, h, bg = PAL.w, border = PAL.k) {
    const g = this.g;
    g.fillStyle = border;
    g.fillRect(x + 1, y, w - 2, h);
    g.fillRect(x, y + 1, w, h - 2);
    g.fillStyle = bg;
    g.fillRect(x + 1, y + 1, w - 2, h - 2);
  }
  // Big framed window (dialogs, menus): dark rim, wooden frame, cream paper.
  frame(x, y, w, h, paper = PAL.w) {
    const g = this.g;
    this.panel(x, y, w, h, PAL.B, PAL.d);
    g.fillStyle = PAL.b;
    g.fillRect(x + 2, y + h - 2, w - 4, 1);
    g.fillRect(x + w - 2, y + 2, 1, h - 4);
    this.panel(x + 3, y + 3, w - 6, h - 6, paper, PAL.b);
    g.fillStyle = PAL.Y;
    for (const [px, py] of [[x + 1, y + 1], [x + w - 2, y + 1], [x + 1, y + h - 2], [x + w - 2, y + h - 2]]) g.fillRect(px, py, 1, 1);
  }
  // Text is queued and drawn smooth at full screen resolution (flushText);
  // x, y are game pixels, y = top of a capital letter. Returns the end x.
  text(str, x, y, col = PAL.k, s = 1) { this.textQ.push({ str, x, y, col, s }); return x + textWidth(str, s); }
  // Dark ink with a soft light shadow.
  textS(str, x, y, col = PAL.k, shadow = PAL.n, s = 1) { this.textQ.push({ str, x, y, col, s, shadow }); return x + textWidth(str, s); }
  outlined(str, x, y, fill, line, s = 1) { this.textQ.push({ str, x, y, col: fill, s, outline: line }); }
  // Puts the pixel layer drawn so far on the screen, the queued text on top,
  // and starts a fresh transparent layer (so later windows cover that text).
  flushText() {
    const sc = this.sctx;
    sc.imageSmoothingEnabled = false;
    sc.drawImage(this.buf, 0, 0, this.screen.width, this.screen.height);
    if (this.textQ.length) drawTextItems(sc, this.textQ, this.screen.width / W);
    this.textQ.length = 0;
    this.g.clearRect(0, 0, W, H);
  }
  // A new window is about to be drawn over everything: text below it must go first.
  layer() { if (this.textQ.length) this.flushText(); }
  // A small down-pointing triangle, w px wide at the top.
  arrowDown(x, y, w, col) {
    this.g.fillStyle = col;
    for (let i = 0; 2 * i < w; i++) this.g.fillRect(x + i, y + i, w - 2 * i, 1);
  }
  drawIcon(name, x, y, scale = 1) {
    const img = this.icon(name);
    if (!img) return;
    x = Math.round(x); y = Math.round(y);
    const w = img.width * scale, h = img.height * scale;
    this.g.drawImage(img, x, y, w, h);
    if (name.startsWith('letter:')) {
      const l = name.slice(7), s = LETTER_S * scale;
      this.textQ.push({ str: l, x: x + (w - textWidth(l, s)) / 2, y: y + h - 2 * scale - 7 * s, col: PAL.R, s });
    }
  }

  render() {
    const g = this.g;
    g.imageSmoothingEnabled = false;
    g.fillStyle = PAL.k;
    g.fillRect(0, 0, W, H);
    if (this.mode === 'title') this.renderTitle();
    else if (this.mode === 'create') {
      this.renderWorld({ cam: { x: 8, y: 30 }, hidePlayer: true, map: 'farm' });
      this.create.render();
    } else {
      this.renderWorld();
      this.renderHUD();
      if (this.banner) { this.layer(); this.renderBanner(); }
      if (this.dialog && this.dialog.delay <= 0) { this.layer(); this.renderDialog(); }
      if (this.picker) { this.layer(); this.renderPicker(); }
    }
    if (this.fadeA > 0) {
      this.layer();
      g.fillStyle = `rgba(60,66,72,${this.fadeA})`;
      g.fillRect(0, 0, W, H);
    }
    this.flushText();
  }

  drawTile(M, tx, ty, x, y) {
    const ch = M.tile(tx, ty);
    if (ch === null) return;
    const g = this.g;
    if (M.style !== 'farm') {
      const R = this.art.room[M.style];
      const img = ch === 'W' ? (ty === 0 ? R.wallTop : R.wallLow) : ch === 'X' ? R.mat : ch === '.' ? R.floor : null;
      if (img) g.drawImage(img, x, y);
      // a blinking arrow below the door mat shows the way out
      else if (ch === 'E' && Math.floor(this.t * 2) % 2 === 0) this.arrowDown(x + 4, y + 2, 8, PAL.w);
      return;
    }
    const A = this.art.tiles, E = this.art.edges;
    const anim = Math.floor(this.t * 1.5) % 2;
    if (ch === 'B') {
      // the bottom edge is a hedge in front of the farm; elsewhere dark forest floor
      if (ty === M.h - 1) { g.drawImage(A.grass, x, y); g.drawImage(A.bush, x, y); }
      else g.drawImage(A.forestFloor, x, y);
      return;
    }
    let base = (tx * 7 + ty * 13) % 3 === 0 ? A.grass2 : A.grass;
    let f = null;
    if (ch === ',') base = A.flowers[(anim + tx) % 2];
    else if (ch === '=') base = A.path;
    else if (ch === '~') base = A.water[anim];
    else if (ch === 'p') {
      f = this.s.field[`${tx},${ty}`];
      base = !f.tilled ? A.field : f.wet ? A.wet : A.tilled;
    }
    g.drawImage(base, x, y);
    // soft borders where this ground meets grass (or land, for water)
    const kind = groundOf(ch);
    if (kind !== 'grass') {
      for (const [side, nx, ny] of [['n', 0, -1], ['s', 0, 1], ['w', -1, 0], ['e', 1, 0]]) {
        const other = groundOf(M.tile(tx + nx, ty + ny));
        if (other === null) continue;
        const show = kind === 'water' ? other !== 'water' : other === 'grass';
        if (show) g.drawImage(E[kind][side], x, y);
      }
    }
    if (ch === 'F') {
      const F = (dx, dy) => M.tile(tx + dx, ty + dy) === 'F';
      const mask = (F(0, -1) ? 1 : 0) | (F(1, 0) ? 2 : 0) | (F(0, 1) ? 4 : 0) | (F(-1, 0) ? 8 : 0);
      g.drawImage(A.fence[mask], x, y);
    } else if (ch === 'S') g.drawImage(A.sign, x, y);
    else if (ch === 'o') g.drawImage(A.rock, x, y);
    else if (ch === 'u') g.drawImage((tx + ty) % 2 ? A.bushBerry : A.bush, x, y);
    else if (f?.crop) {
      const st = f.crop.stage;
      g.drawImage(st === 0 ? A.cropSeed : st === 1 ? A.cropSprout : A['ripe_' + f.crop.type], x, y);
    }
  }

  renderWorld(opts = {}) {
    const g = this.g, s = this.s;
    const M = opts.map ? MAPS[opts.map] : this.M;
    const cx = opts.cam ? opts.cam.x : camAxis(s.px + 8, W, M.w * T);
    const cy = opts.cam ? opts.cam.y : camAxis(s.py + 16, H, M.h * T);
    this.cam = { x: cx, y: cy };
    const x0 = Math.max(0, Math.floor(cx / T)), y0 = Math.max(0, Math.floor(cy / T));
    const x1 = Math.min(M.w - 1, Math.floor((cx + W) / T)), y1 = Math.min(M.h - 1, Math.floor((cy + H) / T));
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) this.drawTile(M, tx, ty, tx * T - cx, ty * T - cy);
    }
    // things lying on the floor or hanging on the wall: drawn under everyone
    for (const o of this.objectsFor(M.id)) if (o.kind === 'decor') g.drawImage(this.propImage(o), o.px - cx, o.top - cy);
    // soft shadows on the ground under tall objects in view
    const ents = this.visibleObjects(M, cx, cy);
    g.fillStyle = 'rgba(60,66,72,0.25)';
    for (const { o } of ents) {
      if (o.kind === 'tree') {
        const w = o.img === 'oak' ? 30 : 18;
        g.fillRect(o.cx - w / 2 - cx, o.base - 4 - cy, w, 3);
        g.fillRect(o.cx - w / 2 + 3 - cx, o.base - 1 - cy, w - 6, 1);
      } else g.fillRect(o.d.tx * T + o.inset - cx, o.base - 2 - cy, o.d.w * T - o.inset * 2, 2);
    }

    // highlight the tile the A button will act on
    const a = this.act;
    if (!opts.cam && a && a.tx != null && a.kind !== 'pond' && !this.dialog && !this.picker && Math.floor(this.t * 3) % 2 === 0) {
      const x = a.tx * T - cx, y = a.ty * T - cy;
      g.fillStyle = PAL.w;
      for (const [ox, oy, w, h] of [[0, 0, 4, 1], [0, 0, 1, 4], [12, 0, 4, 1], [15, 0, 1, 4], [0, 15, 4, 1], [0, 12, 1, 4], [12, 15, 4, 1], [15, 12, 1, 4]]) g.fillRect(x + ox, y + oy, w, h);
    }

    // People: feet on the bottom of their tile, whatever their height.
    // Nagyi breathes slowly; Öcsi waves now and then.
    if (!opts.hidePlayer) for (const n of M.npcs || []) ents.push(
      { y: n.y + 16, draw: () => {
        const F = this.art.npcs[n.id], x = n.x - cx, y = n.y - cy;
        const img = F.length > 1 ? F[IDLE_WAVE[Math.floor(this.t * 4) % IDLE_WAVE.length]] : F[0];
        const bob = F.length > 1 ? 0 : Math.floor(this.t * 1.5) % 2;
        this.shadow(x, y);
        g.drawImage(img, x, y + T - img.height - bob);
      } },
    );
    if (!opts.hidePlayer) {
      ents.push({ y: s.py + 16, draw: () => {
        const P = this.heroArt()[s.dir];
        let fr = 0;
        if (this.moving) {
          const k = Math.floor(this.walkT * 8);
          fr = P.length === 3 ? [0, 1, 0, 2][k % 4] : k % 2;
        }
        const x = Math.round(s.px) - cx, y = Math.round(s.py) - cy;
        this.shadow(x, y);
        g.drawImage(P[fr], x, y - CHAR_OFFSET);
      } });
    }
    ents.sort((p, q) => p.y - q.y).forEach((e) => e.draw());

    // action hint bubble: above the head when facing sideways, beside the
    // head when facing up/down, so it never hides the tile being worked on
    if (!opts.cam && a?.icon && !this.dialog && !this.picker && !this.busy) {
      const side = s.dir === 'up' || s.dir === 'down';
      const bob = Math.floor(this.t * 3) % 2;
      const x = Math.round(s.px) - cx + (side ? 14 : -1);
      const y = Math.round(s.py) - cy - CHAR_OFFSET + (side ? -6 : -21) + bob;
      this.panel(x, y, 18, 18);
      g.fillStyle = PAL.k;
      if (side) { g.fillRect(x - 1, y + 10, 1, 3); g.fillRect(x - 2, y + 11, 1, 1); }
      else { g.fillRect(x + 8, y + 18, 3, 1); g.fillRect(x + 9, y + 19, 1, 1); }
      this.drawIcon(a.icon, x + 1, y + 1);
    }

    for (const p of this.pops) {
      if (p.t > 0.6 && Math.floor(p.t * 20) % 2) continue;
      this.drawIcon(p.icon, p.x - cx, p.y - cy - p.t * 20);
    }
    for (const p of this.parts) {
      g.fillStyle = p.c;
      g.fillRect(Math.round(p.x - cx), Math.round(p.y - cy), 1, 1);
    }
  }
  // A prop's current image. On first use the art and its position are worked
  // out once and kept on the object: centred on its footprint, standing on
  // its base line (or hanging at oy on the wall, or centred on the floor).
  propImage(o) {
    if (!o.art) {
      const d = o.d, art = this.art[o.set][d.img], img = Array.isArray(art) ? art[0] : art;
      o.art = art;
      o.px = d.tx * T + Math.round((d.w * T - img.width) / 2);
      o.top = o.kind === 'prop' ? o.base - img.height : d.wall ? d.oy : d.ty * T + Math.round((d.h * T - img.height) / 2);
      o.pw = img.width;
      o.ph = img.height;
    }
    if (!Array.isArray(o.art)) return o.art;
    // animals: mostly frame 0, now and then frame 1 (a blink, a tail swish, a peck)
    const seq = o.d.seq || IDLE_SEQ;
    return o.art[seq[Math.floor(this.t * 3 + o.d.tx * 1.7) % seq.length]];
  }
  // Tall objects in view, as depth-sortable draw calls (sorted by base line).
  visibleObjects(M, cx, cy) {
    const g = this.g, out = [];
    for (const o of this.objectsFor(M.id)) {
      if (o.kind === 'decor') continue;
      if (o.kind === 'prop') {
        const img = this.propImage(o), x = o.px - cx, y = o.top - cy;
        if (x > W || x < -o.pw || y > H || y < -o.ph) continue;
        out.push({ o, y: o.base, draw: () => g.drawImage(img, x, y) });
        continue;
      }
      const img = this.art.trees[o.img];
      const shake = o.apples && this.treeShake > 0 ? Math.round(Math.sin(this.t * 70)) : 0;
      const x = o.cx - img.width / 2 - cx + shake, y = o.base - img.height + 2 - cy;
      if (x > W || x < -img.width || y > H || y < -img.height) continue;
      out.push({ o, y: o.base, draw: () => {
        g.drawImage(img, x, y);
        if (!o.apples) return;
        for (let i = 0; i < this.s.treeApples && i < TREE_APPLES.length; i++) {
          const [ax, ay] = TREE_APPLES[i];
          g.fillStyle = PAL.k; g.fillRect(x + ax - 1, y + ay, 5, 3); g.fillRect(x + ax, y + ay - 1, 3, 5);
          g.fillStyle = PAL.r; g.fillRect(x + ax, y + ay, 3, 3);
          g.fillStyle = PAL.R; g.fillRect(x + ax + 2, y + ay + 1, 1, 2); g.fillRect(x + ax + 1, y + ay + 2, 1, 1);
          g.fillStyle = PAL.w; g.fillRect(x + ax, y + ay, 1, 1);
        }
      } });
    }
    return out;
  }

  shadow(x, y) {
    const g = this.g;
    g.fillStyle = 'rgba(60,66,72,0.28)';
    g.fillRect(x + 4, y + 13, 8, 3);
    g.fillRect(x + 3, y + 14, 10, 1);
  }

  hudBox(x, icon, str) {
    const w = 20 + textWidth(str) + 4;
    this.panel(x, 3, w, 18, PAL.w, PAL.d);
    this.drawIcon(icon, x + 1, 4);
    this.textS(str, x + 18, 9);
    return w;
  }
  renderHUD() {
    const s = this.s;
    let x = 3;
    x += this.hudBox(x, 'sun', String(s.day)) + 2;
    if (s.hearts) this.hudBox(x, 'heart', String(s.hearts));
    // inventory, top right
    let rx = W - 3;
    for (const [k, icon] of [['eper', 'strawberry'], ['repa', 'carrot'], ['tok', 'pumpkin'], ['apple', 'apple']]) {
      const n = s.inv[k];
      if (!n) continue;
      const str = String(n);
      rx -= 20 + textWidth(str) + 4;
      this.hudBox(rx, icon, str);
      rx -= 2;
    }
    // current goal as pictures, bottom left (tap or SELECT to hear it)
    const st = this.curStep();
    this.questBox = null;
    if (st && !this.dialog && !this.picker && !this.busy) {
      const icons = st.goal.icons;
      const bw = 13 + icons.length * 17 + 3, by = H - 23;
      this.panel(3, by, bw, 20, PAL.y, PAL.d);
      this.textS('!', 7, by + 7, PAL.R, PAL.w);
      icons.forEach((n, i) => {
        const bounce = this.questFlash > 0 ? Math.round(Math.abs(Math.sin(this.questFlash * 8 + i)) * -3) : 0;
        this.drawIcon(n, 14 + i * 17, by + 2 + bounce);
      });
      this.questBox = { x1: 3 + bw, y0: by };
    }
  }

  renderBanner() {
    const b = this.banner, mid = Math.round(H / 2 - 16);
    const y = Math.round(b.t < 0.3 ? -32 + (b.t / 0.3) * (mid + 32) : b.t > b.dur - 0.3 ? mid - ((b.t - (b.dur - 0.3)) / 0.3) * (mid + 32) : mid);
    const str = `${b.day}. nap`;
    const w = textWidth(str, 2) + 40;
    const x = Math.round((W - w) / 2);
    this.frame(x, y, w, 30, PAL.y);
    this.drawIcon('sun', x + 7, y + 7);
    this.textS(str, x + 28, y + 10, PAL.k, PAL.w, 2);
  }

  renderDialog() {
    const g = this.g, d = this.dialog, line = d.lines[d.i];
    const by = H - 48;
    // picture sentence above the box
    const icons = line.count ? Array(d.revealed).fill(line.count.icon) : line.icons || [];
    const slots = line.count ? line.count.n : icons.length;
    if (slots) {
      // Each picture gets its own width (letter cards like "Sz" are wider).
      const ws = Array.from({ length: slots }, (_, i) => (icons[i] || line.count?.icon) ? Math.max(16, this.icon(icons[i] || line.count.icon)?.width || 16) : 16);
      const bw = ws.reduce((a, w) => a + w + 2, 0) + 4, bx = Math.round((W - bw) / 2), iy = by - 25;
      this.panel(bx, iy, bw, 22, PAL.w, PAL.d);
      g.fillStyle = PAL.d; g.fillRect(bx + bw / 2 - 1, iy + 22, 3, 1); g.fillRect(bx + bw / 2, iy + 23, 1, 1);
      let x = bx + 4;
      for (let i = 0; i < slots; i++) {
        if (icons[i]) {
          const bounce = line.count ? 0 : Math.floor(this.t * 2 + i) % 4 === 0 ? -1 : 0;
          const h = this.icon(icons[i])?.height || 16; // taller cards (Ő) reach up
          this.drawIcon(icons[i], x, iy + 3 + bounce - (h - 16));
        } else {
          g.fillStyle = PAL.n;
          g.fillRect(x + 4, iy + 7, 8, 8);
        }
        x += ws[i] + 2;
      }
    }
    // replay-voice button
    this.panel(W - 27, by - 24, 22, 20, PAL.c, PAL.d);
    this.drawIcon('speaker', W - 24, by - 22);

    this.frame(3, by, W - 6, 46);
    if (line.portrait) {
      this.panel(9, by + 7, 20, 20, PAL.c, PAL.b);
      this.drawIcon(line.portrait, 11, by + 9);
    }
    let left = Math.floor(d.shown);
    d.wrapped.forEach((ln, i) => {
      if (left <= 0) return;
      const part = ln.slice(0, left);
      left -= ln.length + 1;
      this.textS(part, d.textX, by + 9 + i * 12);
    });
    const countDone = !line.count || d.revealed >= line.count.n;
    if (d.shown >= line.text.length && countDone && Math.floor(this.t * 3) % 2 === 0) {
      this.arrowDown(W - 18, by + 36, 7, PAL.R);
    }
  }

  renderPicker() {
    const g = this.g, p = this.picker, L = this.pickerLayout();
    g.fillStyle = 'rgba(60,66,72,0.55)';
    g.fillRect(0, 0, W, H);
    this.frame(L.px, L.py, L.pw, L.ph, PAL.t);
    const pi = p.prompt?.icons || [];
    const iw = pi.length * 18;
    pi.forEach((n, i) => this.drawIcon(n, Math.round(W / 2 - iw / 2) + i * 18 + 1, L.py + 8));
    this.panel(L.px + L.pw - 19, L.py + 7, 12, 14, PAL.w, PAL.b);
    this.textS('?', L.px + L.pw - 16, L.py + 11, PAL.R);
    p.options.forEach((o, i) => {
      const c = L.cards[i], sel = i === p.sel;
      const y = c.y - (sel ? 2 + (Math.floor(this.t * 4) % 2) : 0);
      if (sel) this.panel(c.x - 2, y - 2, c.w + 4, c.h + 4, PAL.o, PAL.k);
      this.panel(c.x, y, c.w, c.h, sel ? PAL.y : PAL.w, PAL.d);
      if (o.letter) {
        this.drawIcon(o.icon, c.x + (c.w - 32) / 2, y + 2, 2);
        const str = `${o.letter} ${o.letter.toLowerCase()}`;
        this.textS(str, c.x + Math.round((c.w - textWidth(str, 2)) / 2), y + 36, PAL.R, sel ? PAL.o : PAL.n, 2);
      } else {
        this.drawIcon(o.icon, c.x + (c.w - 32) / 2, y + (c.h - 32) / 2, 2);
      }
    });
  }

  renderTitle() {
    this.renderWorld({ cam: { x: 8, y: 30 }, hidePlayer: true, map: 'farm' });
    const g = this.g, oy = Math.max(0, Math.round((H - 160) / 2));
    g.fillStyle = 'rgba(60,66,72,0.35)';
    g.fillRect(0, 0, W, H);
    // The logo (src/logo.js) on a soft dark glow.
    const L = logoSize(W - 24), cy = oy + 4 + L.size * 0.75;
    const glow = g.createRadialGradient(W / 2, cy, 4, W / 2, cy, W * 0.55);
    glow.addColorStop(0, 'rgba(40,30,44,0.55)');
    glow.addColorStop(1, 'rgba(40,30,44,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, cy + W * 0.4);
    this.textQ.push({ draw: (ctx, k) => drawLogo(ctx, k, W / 2, oy + 4, this.t, W - 24) });
    // Öcsi, the hero (both to choose from before a game is started) and
    // Nagyi side by side at 2x, feet on one line.
    const fr = Math.floor(this.t * 2) % 2, base = oy + 124;
    const heroes = this.s.hero ? [this.heroArt()] : [this.art.heroes.boy, this.art.heroes.girl];
    const people = [
      [this.art.npcs.ocsi[fr], 0],
      ...heroes.map((h) => [h.down[fr ? 1 : 0], 0]),
      [this.art.npcs.nagyi[0], fr],
    ];
    const pw = people.length * 36 - 4;
    let x = Math.round((W - pw) / 2);
    this.drawIcon('pumpkin', x - 38, oy + 100, 2);
    this.drawIcon('letter:T', x + pw + 6, oy + 100, 2);
    for (const [img, bob] of people) { g.drawImage(img, x, base - img.height * 2 - bob, 32, img.height * 2); x += 36; }
    if (Math.floor(this.t * 2) % 2 === 0) {
      const st = this.hasSave ? 'FOLYTATÁS' : 'START';
      const w = textWidth(st) + 26;
      const x = Math.round((W - w) / 2);
      this.panel(x, oy + 134, w, 20, PAL.y, PAL.d);
      this.drawIcon('btnA', x + 3, oy + 136);
      this.textS(st, x + 21, oy + 141);
    }
    this.textS('v0.8', W - 22, H - 10, PAL.w, PAL.k);
  }
}
