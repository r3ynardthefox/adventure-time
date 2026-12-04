// Unified input: on-screen Game Boy style buttons (touch), keyboard, and taps
// on the game screen. The game reads `input.down` (held) and
// `input.pressed` (went down this frame).
export const input = { down: {}, pressed: {}, taps: [] };
// Keys typed into a text field (the name) are not game buttons.
const typing = (e) => e.target instanceof HTMLInputElement;

function press(b) { if (!input.down[b]) input.pressed[b] = true; input.down[b] = true; }
function release(b) { input.down[b] = false; }

export function endFrame() {
  input.pressed = {};
  input.taps.length = 0;
}

const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'a', KeyJ: 'a', Space: 'a', KeyX: 'b', KeyK: 'b',
  Enter: 'start', ShiftLeft: 'select', ShiftRight: 'select', Backspace: 'select',
};

export function bindKeyboard() {
  addEventListener('keydown', (e) => {
    const b = KEYS[e.code];
    if (!b || typing(e)) return;
    e.preventDefault();
    if (!e.repeat) press(b);
  });
  addEventListener('keyup', (e) => {
    const b = KEYS[e.code];
    if (!b || typing(e)) return;
    e.preventDefault();
    release(b);
  });
  addEventListener('blur', () => { for (const k in input.down) input.down[k] = false; });
}

export function bindTouch({ dpad, buttons, canvas, size }) {
  const dirs = ['up', 'down', 'left', 'right'];
  let dpadPointer = null;
  const setDir = (d) => {
    for (const k of dirs) (k === d ? press : release)(k);
    dpad.dataset.dir = d || '';
  };
  // The whole D-pad is one touch zone: direction = angle from its centre,
  // so a finger can slide between directions (forgiving for small hands).
  const dirFrom = (e) => {
    const r = dpad.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < r.width * 0.1) return null;
    return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  };
  dpad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dpadPointer = e.pointerId;
    try { dpad.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    setDir(dirFrom(e));
  });
  dpad.addEventListener('pointermove', (e) => { if (e.pointerId === dpadPointer) setDir(dirFrom(e)); });
  const endDpad = (e) => { if (e.pointerId !== dpadPointer) return; dpadPointer = null; setDir(null); };
  dpad.addEventListener('pointerup', endDpad);
  dpad.addEventListener('pointercancel', endDpad);
  dpad.addEventListener('lostpointercapture', endDpad);

  for (const el of buttons) {
    const b = el.dataset.btn;
    let pid = null;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      pid = e.pointerId;
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      press(b);
      el.classList.add('active');
    });
    const up = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      release(b);
      el.classList.remove('active');
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    input.taps.push({ x: ((e.clientX - r.left) / r.width) * size.w, y: ((e.clientY - r.top) / r.height) * size.h });
  });
}
