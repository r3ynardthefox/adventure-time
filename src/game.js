import { TILE as T, MAPS, DOORS, groundOf, firstLetter, PLAYER_START, BED_SPOT, NAGYI_POS, TREE_APPLES, TREE_KINDS, CHAR_OFFSET, buildObjects } from './world.js';
import { buildArt, letterIcon } from './sprites.js';
import { drawText, textWidth, wrapText } from './font.js';
import { PAL } from './palette.js';
import { input } from './input.js';
import { sfx, audioSettings, setSound, setMusic, startMusic } from './audio.js';
import { say, stopSpeech } from './speech.js';
import {
  STEPS, CROPS, GIFTS, INTRO, FREE_CHAT, FREE_GOAL, SLEEP_STEPS,
  numberWord, numberAttr, ordinal, cap, withArticle,
} from './quests.js';

// The view size in game pixels. It adapts to the phone so the screen fills
// the full width with whole-number pixel scaling (about GBA size: ~225-240
// wide, 160+ tall). ES module exports are live, so importers see updates.
export let W = 240, H = 160;
const SAVE_KEY = 'betukert-save-v1';
const MAX_APPLES = 5;
const SPEED = 52; // px per second
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// Map layout version: bump when the farm map changes so old saves are moved over.
const MAP_VER = 2;
// Places on the camera axis: centre a map that is smaller than the view.
const camAxis = (p, view, size) => (size <= view ? Math.round((size - view) / 2) : Math.round(clamp(p - view / 2, 0, size - view)));

function newState() {
  const field = {}, farm = MAPS.farm;
  for (let y = 0; y < farm.h; y++) for (let x = 0; x < farm.w; x++) {
    if (farm.tile(x, y) === 'p') field[`${x},${y}`] = { tilled: false, wet: false, crop: null };
  }
  return {
    v: 1, mapVer: MAP_VER, day: 1, step: 0, hearts: 0, treeApples: MAX_APPLES,
    inv: { apple: 0, tok: 0, repa: 0, eper: 0 },
    field, map: 'farm', px: PLAYER_START.x, py: PLAYER_START.y, dir: 'down',
    sound: true, music: true,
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
    this.cam = { x: 0, y: 0 };
    this.objCache = {};
    this.appleTree = this.objectsFor('farm').find((o) => o.apples);
    this.setMap(this.s.map);
    if (this.blocked(this.s.px, this.s.py)) this.placeAt('farm', PLAYER_START.x, PLAYER_START.y, 'down');
  }

  objectsFor(id) { return (this.objCache[id] ||= buildObjects(MAPS[id])); }
  setMap(id) {
    if (!MAPS[id]) id = 'farm';
    this.s.map = id;
    this.M = MAPS[id];
  }
  placeAt(id, px, py, dir) {
    this.setMap(id);
    Object.assign(this.s, { px, py, dir });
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
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.s)); } catch (e) { /* private mode */ }
  }
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!d || d.v !== 1) return false;
      const b = newState();
      if (d.mapVer !== MAP_VER) {
        // the first map was one tile smaller on each side: move the garden over, start by the house
        const moved = {};
        for (const [k, v] of Object.entries(d.field || {})) { const [x, y] = k.split(',').map(Number); moved[`${x + 1},${y + 1}`] = v; }
        Object.assign(d, { field: moved, mapVer: MAP_VER, map: 'farm', px: PLAYER_START.x, py: PLAYER_START.y, dir: 'down' });
      }
      this.s = { ...b, ...d, inv: { ...b.inv, ...d.inv }, field: b.field };
      for (const k in b.field) if (d.field?.[k]) this.s.field[k] = { ...b.field[k], ...d.field[k] };
      return true;
    } catch (e) { return false; }
  }

  // ------------------------------------------------------------ helpers
  icon(name) {
    if (name.startsWith('letter:')) return (this.iconCache[name] ||= letterIcon(name.slice(7)));
    return this.art.icons[name];
  }
  curStep() { return STEPS[this.s.step] || null; }
  wait(sec) { return new Promise((r) => this.timers.push({ left: sec, r })); }
  fadeTo(to, d) { this.tween = { from: this.fadeA, to, t: 0, d }; return this.wait(d); }

  // ------------------------------------------------------------ flow
  startGame() {
    this.mode = 'play';
    startMusic();
    if (this.hasSave) {
      const st = this.curStep();
      const lines = [{ text: `Szia! Folytassuk! ${cap(ordinal(this.s.day))} nap van.`, icons: ['sun', 'heart'] }];
      if (st) lines.push({ text: st.goal.text, voice: st.goal.voice, icons: st.goal.icons });
      this.showDialog(lines);
    } else {
      this.showDialog(INTRO);
    }
  }

  restart() {
    const { sound, music } = this.s;
    this.s = newState();
    this.s.sound = sound;
    this.s.music = music;
    this.setMap('farm');
    this.save();
    this.showDialog(INTRO);
  }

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
    this.dialog = { lines: lines.map((l) => (typeof l === 'string' ? { text: l } : l)), i: 0, onDone, delay };
    if (delay <= 0) this.startLine();
  }
  startLine() {
    const d = this.dialog, line = d.lines[d.i];
    d.shown = 0; d.ct = 0; d.revealed = 0;
    d.textX = line.portrait ? 34 : 12;
    d.wrapped = wrapText(line.text, W - 14 - d.textX);
    if (line.fanfare) sfx.fanfare();
    if (!line.count) say(line.voice || line.text);
    else stopSpeech();
  }
  sayLine(line) {
    if (line.count) {
      const words = [];
      for (let i = 1; i <= line.count.n; i++) words.push(numberWord(i));
      say(cap(words.join(', ')) + '! ' + (line.count.then || ''));
    } else say(line.voice || line.text);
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
        say(cap(numberWord(d.revealed)), { queue: true });
        if (d.revealed === line.count.n && line.count.then) say(line.count.then, { queue: true });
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
  nagyiBox() { return { x0: NAGYI_POS.x + 2, y0: NAGYI_POS.y + 8, x1: NAGYI_POS.x + 14, y1: NAGYI_POS.y + 16 }; }
  nagyiHere() { return this.M.id === 'farm'; }
  blocked(px, py) {
    const h = this.hitbox(px, py);
    for (const [x, y] of [[h.x0, h.y0], [h.x1 - 0.01, h.y0], [h.x0, h.y1 - 0.01], [h.x1 - 0.01, h.y1 - 0.01]]) {
      if (this.M.solid(Math.floor(x / T), Math.floor(y / T))) return true;
    }
    if (!this.nagyiHere()) return false;
    const n = this.nagyiBox();
    return h.x0 < n.x1 && h.x1 > n.x0 && h.y0 < n.y1 && h.y1 > n.y0;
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
    // Walking into a door goes inside; walking down off the door mat goes out.
    if (dy < 0) {
      const t = this.target(), door = DOORS[this.M.tile(t.tx, t.ty)];
      if (door?.to) { this.enterDoor(door.to); return; }
    }
    if (dy > 0 && this.onMat()) { this.leaveRoom(); return; }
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
  onMat() {
    const e = this.M.entry, f = this.feetTile();
    return !!e && f.x === e.tx && f.y === e.ty;
  }
  facingNagyi() {
    if (!this.nagyiHere()) return false;
    const s = this.s, [vx, vy] = DIRV[s.dir];
    const fx = s.px + 8 + vx * 10, fy = s.py + 13 + vy * 10;
    const n = this.nagyiBox();
    if (fx >= n.x0 - 3 && fx <= n.x1 + 3 && fy >= n.y0 - 6 && fy <= n.y1 + 3) return true;
    const t = this.target();
    return t.tx === NAGYI_POS.x / T && t.ty === NAGYI_POS.y / T;
  }
  contextAction() {
    if (this.facingNagyi()) return { kind: 'talk', icon: 'speech' };
    const { tx, ty } = this.target();
    if (!this.M.outdoor) {
      if (this.onMat() && this.s.dir === 'down') return { kind: 'exit', icon: 'house' };
      const f = this.M.furnAt(tx, ty);
      if (!f) return null;
      if (f.bed) return { kind: 'bed', icon: 'moon' };
      return { kind: 'furn', icon: 'speech', f };
    }
    const ch = this.M.tile(tx, ty);
    if (DOORS[ch]) return DOORS[ch].to ? { kind: 'enter', icon: 'house', to: DOORS[ch].to } : { kind: 'closed', icon: 'speech', text: DOORS[ch].closed };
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
      case 'talk': this.talkNagyi(); break;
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
      case 'enter': this.enterDoor(a.to); break;
      case 'exit': this.leaveRoom(); break;
      case 'closed': sfx.wrong(); say(a.text); break;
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
  // Rooms: every piece of furniture says its name and its first letter.
  nameThing(f) {
    const L = firstLetter(f.name);
    sfx.pop();
    const x = (f.tx + f.w / 2) * T - 8, y = f.wall ? f.oy - 4 : (f.ty + f.h) * T - 30;
    this.pop(`letter:${L}`, x, y);
    say(`${f.cat ? 'Miau! ' : ''}Ez egy ${f.name}. ${L} betűvel kezdődik.`);
  }
  async warp(id, tx, ty, dir) {
    this.busy++;
    sfx.select();
    await this.fadeTo(1, 0.2);
    this.placeAt(id, tx * T, ty * T, dir);
    this.walkT = 0;
    this.save();
    await this.fadeTo(0, 0.25);
    this.busy--;
  }
  enterDoor(id) {
    const e = MAPS[id].entry;
    this.warp(id, e.tx, e.ty, 'up');
  }
  leaveRoom() {
    const x = this.M.exitTo;
    this.warp(x.map, x.tx, x.ty, 'down');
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
    this.placeAt('home', BED_SPOT.x, BED_SPOT.y, 'down');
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
        const tail = `${gift.letter} betűvel kezdődik. Köszönöm!`;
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
  text(str, x, y, col = PAL.k, s = 1) { return drawText(this.g, str, x, y, col, s); }
  // Handheld-RPG style text: dark ink with a soft light shadow.
  textS(str, x, y, col = PAL.k, shadow = PAL.n, s = 1) {
    drawText(this.g, str, x + s, y + s, shadow, s);
    return drawText(this.g, str, x, y, col, s);
  }
  outlined(str, x, y, fill, line, s = 1) {
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) drawText(this.g, str, x + ox * s, y + oy * s, line, s);
    drawText(this.g, str, x, y, fill, s);
  }
  drawIcon(name, x, y, scale = 1) {
    const img = this.icon(name);
    if (img) this.g.drawImage(img, Math.round(x), Math.round(y), img.width * scale, img.height * scale);
  }

  render() {
    const g = this.g;
    g.imageSmoothingEnabled = false;
    g.fillStyle = PAL.k;
    g.fillRect(0, 0, W, H);
    if (this.mode === 'title') this.renderTitle();
    else {
      this.renderWorld();
      this.renderHUD();
      if (this.banner) this.renderBanner();
      if (this.dialog && this.dialog.delay <= 0) this.renderDialog();
      if (this.picker) this.renderPicker();
    }
    if (this.fadeA > 0) {
      g.fillStyle = `rgba(60,66,72,${this.fadeA})`;
      g.fillRect(0, 0, W, H);
    }
    const sc = this.sctx;
    sc.imageSmoothingEnabled = false;
    sc.drawImage(this.buf, 0, 0, this.screen.width, this.screen.height);
  }

  drawTile(M, tx, ty, x, y) {
    const ch = M.tile(tx, ty);
    if (ch === null) return;
    const A = this.art.tiles, E = this.art.edges, g = this.g;
    if (!M.outdoor) {
      const R = this.art.room[M.style];
      g.drawImage(ch === 'W' ? (ty === 0 ? R.wallTop : R.wallLow) : ch === 'X' ? R.mat : R.floor, x, y);
      return;
    }
    const tileAt = M.tile;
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
        const other = groundOf(tileAt(tx + nx, ty + ny));
        if (other === null) continue;
        const show = kind === 'water' ? other !== 'water' : other === 'grass';
        if (show) g.drawImage(E[kind][side], x, y);
      }
    }
    if (ch === 'F') {
      const F = (dx, dy) => tileAt(tx + dx, ty + dy) === 'F';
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
    const x0 = Math.floor(cx / T), y0 = Math.floor(cy / T);
    for (let ty = y0; ty <= y0 + Math.ceil(H / T); ty++) {
      for (let tx = x0; tx <= x0 + Math.ceil(W / T); tx++) this.drawTile(M, tx, ty, tx * T - cx, ty * T - cy);
    }
    // soft shadows on the ground under tall objects
    g.fillStyle = 'rgba(60,66,72,0.25)';
    for (const o of this.objectsFor(M.id)) {
      if (o.kind === 'tree') {
        const w = o.img === 'oak' ? 30 : 18;
        g.fillRect(o.cx - w / 2 - cx, o.base - 4 - cy, w, 3);
        g.fillRect(o.cx - w / 2 + 3 - cx, o.base - 1 - cy, w - 6, 1);
      } else if (o.kind === 'building') {
        g.fillRect(o.b.tx * T + 4 - cx, o.base - 2 - cy, o.b.w * T - 8, 2);
      } else {
        g.fillRect(o.f.tx * T + 2 - cx, o.base - 2 - cy, o.f.w * T - 4, 2);
      }
    }
    if (!M.outdoor) {
      // rugs on the floor, pictures and windows on the wall
      for (const f of M.furniture) {
        if (!f.flat && !f.wall) continue;
        const img = this.art.furn[f.img];
        const x = f.tx * T + Math.round((f.w * T - img.width) / 2) - cx;
        g.drawImage(img, x, (f.wall ? f.oy : f.ty * T + Math.round((f.h * T - img.height) / 2)) - cy);
      }
      // a blinking arrow under the door mat shows the way out
      if (Math.floor(this.t * 2) % 2 === 0) {
        const ax = M.entry.tx * T + 8 - cx, ay = (M.entry.ty + 1) * T + 2 - cy;
        g.fillStyle = PAL.w;
        for (let i = 0; i < 4; i++) g.fillRect(ax - 4 + i, ay + i, 8 - i * 2, 1);
      }
    }

    // highlight the tile the A button will act on
    const a = this.act;
    if (!opts.cam && a && a.tx != null && a.kind !== 'pond' && !this.dialog && !this.picker && Math.floor(this.t * 3) % 2 === 0) {
      const x = a.tx * T - cx, y = a.ty * T - cy;
      g.fillStyle = PAL.w;
      for (const [ox, oy, w, h] of [[0, 0, 4, 1], [0, 0, 1, 4], [12, 0, 4, 1], [15, 0, 1, 4], [0, 15, 4, 1], [0, 12, 1, 4], [12, 15, 4, 1], [15, 12, 1, 4]]) g.fillRect(x + ox, y + oy, w, h);
    }

    const ents = this.visibleObjects(M, cx, cy);
    if (!opts.hidePlayer && M.id === 'farm') ents.push(
      { y: NAGYI_POS.y + 16, draw: () => {
        const x = NAGYI_POS.x - cx, y = NAGYI_POS.y - cy;
        this.shadow(x, y);
        g.drawImage(this.art.nagyi, x, y - CHAR_OFFSET - (Math.floor(this.t * 1.5) % 2));
      } },
    );
    if (!opts.hidePlayer) {
      ents.push({ y: s.py + 16, draw: () => {
        const P = this.art.player[s.dir];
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
  // Tall objects in view, as depth-sortable draw calls (sorted by base line).
  visibleObjects(M, cx, cy) {
    const g = this.g, out = [];
    for (const o of this.objectsFor(M.id)) {
      if (o.kind === 'building' || o.kind === 'furn') {
        const d = o.b || o.f;
        const img = o.b ? this.art.buildings[d.img] : this.art.furn[d.img];
        const x = d.tx * T + Math.round((d.w * T - img.width) / 2) - cx, y = o.base - img.height - cy;
        if (x > W || x < -img.width || y > H || y < -img.height) continue;
        out.push({ y: o.base, draw: () => g.drawImage(img, x, y) });
        continue;
      }
      const img = this.art.trees[o.img];
      const shake = o.apples && this.treeShake > 0 ? Math.round(Math.sin(this.t * 70)) : 0;
      const x = o.cx - img.width / 2 - cx + shake, y = o.base - img.height + 2 - cy;
      if (x > W || x < -img.width || y > H || y < -img.height) continue;
      out.push({ y: o.base, draw: () => {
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
      const bw = slots * 18 + 6, bx = Math.round((W - bw) / 2), iy = by - 25;
      this.panel(bx, iy, bw, 22, PAL.w, PAL.d);
      g.fillStyle = PAL.d; g.fillRect(bx + bw / 2 - 1, iy + 22, 3, 1); g.fillRect(bx + bw / 2, iy + 23, 1, 1);
      for (let i = 0; i < slots; i++) {
        if (icons[i]) {
          const bounce = line.count ? 0 : Math.floor(this.t * 2 + i) % 4 === 0 ? -1 : 0;
          this.drawIcon(icons[i], bx + 4 + i * 18, iy + 3 + bounce);
        } else {
          g.fillStyle = PAL.n;
          g.fillRect(bx + 8 + i * 18, iy + 7, 8, 8);
        }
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
      const ax = W - 18, ay = by + 36;
      g.fillStyle = PAL.R;
      g.fillRect(ax, ay, 7, 1); g.fillRect(ax + 1, ay + 1, 5, 1); g.fillRect(ax + 2, ay + 2, 3, 1); g.fillRect(ax + 3, ay + 3, 1, 1);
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
    const title = 'BETŰKERT';
    const tw = textWidth(title, 3) + 24;
    const tx = Math.round((W - tw) / 2);
    this.frame(tx, oy + 10, tw, 36, PAL.y);
    this.textS(title, tx + 12, oy + 21, PAL.R, PAL.o, 3);
    const sub = 'Kertészkedj és tanulj!';
    this.outlined(sub, Math.round((W - textWidth(sub)) / 2), oy + 52, PAL.w, PAL.k);
    const fr = Math.floor(this.t * 2) % 2;
    g.drawImage(this.art.player.down[fr ? 1 : 0], W / 2 - 40, oy + 66, 32, 48);
    g.drawImage(this.art.nagyi, W / 2 + 8, oy + 66 - fr, 32, 48);
    this.drawIcon('pumpkin', W / 2 - 72, oy + 96, 2);
    this.drawIcon('letter:T', W / 2 + 48, oy + 96, 2);
    if (Math.floor(this.t * 2) % 2 === 0) {
      const st = this.hasSave ? 'FOLYTATÁS' : 'START';
      const w = textWidth(st) + 26;
      const x = Math.round((W - w) / 2);
      this.panel(x, oy + 134, w, 20, PAL.y, PAL.d);
      this.drawIcon('btnA', x + 3, oy + 136);
      this.textS(st, x + 21, oy + 141);
    }
    this.textS('v0.6', W - 22, H - 10, PAL.w, PAL.k);
  }
}
