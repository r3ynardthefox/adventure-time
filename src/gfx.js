// Tiny pixel-art toolkit: a palette-indexed grid with shape helpers and an
// automatic outline pass. Sprites are either typed as strings or drawn with
// these helpers, then baked to <canvas> once at startup.
import { PAL } from './palette.js';

const RGB = {};
for (const [k, hex] of Object.entries(PAL)) {
  const n = parseInt(hex.slice(1), 16);
  RGB[k] = [n >> 16, (n >> 8) & 255, n & 255];
}

function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export class Grid {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.d = new Array(w * h).fill(null);
  }

  static from(rows, name = '') {
    const w = Math.max(...rows.map((r) => r.length));
    const g = new Grid(w, rows.length);
    rows.forEach((r, y) => {
      if (r.length !== w) console.warn(`sprite ${name}: row ${y} has ${r.length} chars, expected ${w}`);
      for (let x = 0; x < r.length; x++) if (r[x] !== '.' && r[x] !== ' ') g.set(x, y, r[x]);
    });
    return g;
  }

  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) { return this.inside(x, y) ? this.d[y * this.w + x] : null; }
  set(x, y, c) {
    x = Math.floor(x); y = Math.floor(y);
    if (this.inside(x, y)) this.d[y * this.w + x] = c;
    return this;
  }
  each(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) fn(x, y, this.d[y * this.w + x]); }
  recolor(fn) {
    this.each((x, y, c) => { const v = fn(x, y, c); if (v !== undefined) this.d[y * this.w + x] = v; });
    return this;
  }
  rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c);
    return this;
  }
  ellipse(cx, cy, rx, ry, c) {
    this.each((x, y) => {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) this.set(x, y, c);
    });
    return this;
  }
  circle(cx, cy, r, c) { return this.ellipse(cx, cy, r, r, c); }
  poly(pts, c) {
    this.each((x, y) => { if (inPoly(x + 0.5, y + 0.5, pts)) this.set(x, y, c); });
    return this;
  }
  line(x0, y0, x1, y1, c, t = 1) {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    const o = Math.floor((t - 1) / 2);
    let err = dx + dy;
    for (;;) {
      this.rect(x0 - o, y0 - o, t, t, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  }
  // Adds a 1px outline around every filled shape (4-neighbourhood).
  outline(c = 'k') {
    const add = [];
    this.each((x, y, v) => {
      if (v) return;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) add.push([x, y]);
    });
    add.forEach(([x, y]) => this.set(x, y, c));
    return this;
  }
  copy() { const g = new Grid(this.w, this.h); g.d = this.d.slice(); return g; }
  flipX() {
    const g = new Grid(this.w, this.h);
    this.each((x, y, c) => g.set(this.w - 1 - x, y, c));
    return g;
  }
  blit(src, ox, oy) {
    src.each((x, y, c) => { if (c) this.set(ox + x, oy + y, c); });
    return this;
  }
  toCanvas() {
    const cv = document.createElement('canvas');
    cv.width = this.w;
    cv.height = this.h;
    const cx = cv.getContext('2d');
    const img = cx.createImageData(this.w, this.h);
    this.d.forEach((c, i) => {
      if (!c) return;
      const rgb = RGB[c];
      if (!rgb) { console.warn('unknown palette key', c); return; }
      img.data[i * 4] = rgb[0];
      img.data[i * 4 + 1] = rgb[1];
      img.data[i * 4 + 2] = rgb[2];
      img.data[i * 4 + 3] = 255;
    });
    cx.putImageData(img, 0, 0);
    return cv;
  }
}
