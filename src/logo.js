// The title logo, "KALANDRA FEL!": chunky cartoon letters on a bouncy arch,
// each tilted a little and bobbing slowly, with a thick dark outline, a 3D
// extruded shadow and a gold-to-orange fill; "FEL!" smaller and green,
// tucked under the end at an angle. Drawn on the smooth text layer (full
// screen resolution); positions are in game pixels.
// Font: Luckiest Guy by Astigmatic, Apache License 2.0 (fonts/).
const FACE = 'LuckiestGuy';
let ready = false;
if (typeof FontFace !== 'undefined') {
  new FontFace(FACE, 'url(fonts/LuckiestGuy-Regular.ttf)').load()
    .then((f) => { document.fonts.add(f); ready = true; })
    .catch(() => { /* the fallback font is fine */ });
}
const family = () => (ready ? `"${FACE}"` : '"Arial Rounded MT Bold", ui-rounded, system-ui, sans-serif');

const INK = '#3a2a3a', DEPTH = '#7a4a42';
const GOLD = ['#fbeaa0', '#efc062', '#d98845'];
const LEAF = ['#e2f2b4', '#a9d27e', '#5f9457'];

// One word along an arch. Returns its box (game px) for placing other parts.
function word(ctx, k, str, { cx, base, size, arc, tilt = 0, t, colors, depth }) {
  ctx.font = `${size * k}px ${family()}`;
  const letters = [...str].map((ch) => ({ ch, w: ctx.measureText(ch).width / k }));
  const gap = -size * 0.03;
  const total = letters.reduce((s, l) => s + l.w + gap, -gap);
  let x = cx - total / 2;
  ctx.lineJoin = 'round';
  // Draw back to front in two passes so outlines never cut into a neighbour.
  const placed = letters.map((l, i) => {
    const u = (x + l.w / 2 - cx) / (total / 2); // -1 .. 1 across the word
    const y = base - arc * (1 - u * u) + Math.sin(t * 2.2 + i * 0.9) * 0.7;
    const rot = tilt + Math.atan(2 * arc * u / (total / 2)) * 0.9 + (i % 2 ? 0.05 : -0.04);
    const p = { ...l, x, y, rot };
    x += l.w + gap;
    return p;
  });
  const each = (fn) => placed.forEach((p) => {
    ctx.save();
    ctx.translate((p.x + p.w / 2) * k, p.y * k);
    ctx.rotate(p.rot);
    fn(p);
    ctx.restore();
  });
  const ox = (p) => (-p.w / 2) * k;
  // 1. extruded 3D block below-right, outlined
  each((p) => {
    ctx.lineWidth = size * 0.2 * k;
    ctx.strokeStyle = INK;
    ctx.fillStyle = DEPTH;
    for (let d = depth; d >= 1; d--) {
      ctx.strokeText(p.ch, ox(p) + d * 0.35 * k, d * 0.6 * k);
      ctx.fillText(p.ch, ox(p) + d * 0.35 * k, d * 0.6 * k);
    }
  });
  // 2. thick outline, then the gradient face, then a thin shine on top
  each((p) => {
    ctx.lineWidth = size * 0.2 * k;
    ctx.strokeStyle = INK;
    ctx.strokeText(p.ch, ox(p), 0);
    const gr = ctx.createLinearGradient(0, -size * 0.75 * k, 0, 0);
    gr.addColorStop(0, colors[0]);
    gr.addColorStop(0.5, colors[1]);
    gr.addColorStop(1, colors[2]);
    ctx.fillStyle = gr;
    ctx.fillText(p.ch, ox(p), 0);
    ctx.lineWidth = Math.max(1, size * 0.035 * k);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.strokeText(p.ch, ox(p) - 0.25 * k, -0.35 * k);
  });
  return { x0: cx - total / 2, x1: cx + total / 2, w: total };
}

// Draws the whole logo centred on cx; top is roughly `top`.
export function drawLogo(ctx, k, cx, top, t, maxW) {
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  const { size } = logoSize(maxW);
  const main = word(ctx, k, 'KALANDRA', { cx, base: top + size * 0.95, size, arc: size * 0.28, t, colors: GOLD, depth: 4 });
  word(ctx, k, 'FEL!', { cx: main.x1 - size * 1.05, base: top + size * 1.7, size: size * 0.72, arc: 0, tilt: -0.12, t: t + 1.3, colors: LEAF, depth: 3 });
}

// The main word's size and width, for laying out things around the logo.
const measure = document.createElement('canvas').getContext('2d');
const perCache = {};
export function logoSize(maxW) {
  const fam = family();
  const per = (perCache[fam] ||= (measure.font = `100px ${fam}`, measure.measureText('KALANDRA').width / 100));
  const size = Math.min(34, (maxW / per) * 0.95);
  return { size, width: size * per };
}
