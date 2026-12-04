// On-screen text in a smooth, rounded font (not pixel art). The game is drawn
// in small "game pixels" and scaled up; text is drawn afterwards, straight onto
// the full-resolution screen, so letters stay sharp and round at any size.
// Positions and sizes are in game pixels: y is the top of a capital letter,
// s = 1 is the normal size (capitals about 7 px tall), 2 and 3 are bigger.
export const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Arial Rounded MT Bold", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const SIZE = 10; // font size in game px for s = 1
const CAP = 0.7; // capital height / font size (close enough for these fonts)
const font = (px, weight) => `${weight} ${px}px ${FONT}`;

const m = document.createElement('canvas').getContext('2d');
const widths = new Map();
// Bigger text is a little bolder.
export const weightFor = (s) => (s >= 2 ? 700 : 600);
export function textWidth(str, s = 1, weight = weightFor(s)) {
  const key = `${weight}|${str}`;
  let w = widths.get(key);
  if (w === undefined) {
    if (widths.size > 800) widths.clear();
    m.font = font(100, weight);
    w = m.measureText(str).width / 100;
    widths.set(key, w);
  }
  return Math.ceil(w * SIZE * s);
}

export function wrapText(str, maxW, s = 1) {
  const lines = [];
  let cur = '';
  for (const w of str.split(' ')) {
    const test = cur ? cur + ' ' + w : w;
    if (textWidth(test, s) <= maxW || !cur) cur = test;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

// Draws queued text items onto the screen canvas; k = screen px per game px.
// Item: { str, x, y, col, s, shadow?, outline?, weight? } or { draw(ctx, k) }
export function drawTextItems(ctx, items, k) {
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  for (const t of items) {
    if (t.draw) { ctx.save(); t.draw(ctx, k); ctx.restore(); continue; } // custom drawing (the logo)
    const px = SIZE * t.s * k, x = t.x * k, y = (t.y + SIZE * CAP * t.s) * k;
    ctx.font = font(px, t.weight || weightFor(t.s));
    if (t.outline) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(2, 1.6 * t.s * k);
      ctx.strokeStyle = t.outline;
      ctx.strokeText(t.str, x, y);
    }
    if (t.shadow) {
      const d = Math.max(1, Math.round(0.5 * t.s * k));
      ctx.fillStyle = t.shadow;
      ctx.fillText(t.str, x + d, y + d);
    }
    ctx.fillStyle = t.col;
    ctx.fillText(t.str, x, y);
  }
}
