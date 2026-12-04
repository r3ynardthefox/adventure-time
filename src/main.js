import { Game, W, H } from './game.js';
import { input, endFrame, bindKeyboard, bindTouch } from './input.js';
import { unlockAudio } from './audio.js';
import { unlockSpeech } from './speech.js';

const screen = document.getElementById('screen');
const area = document.getElementById('screen-area');
const bezel = document.getElementById('bezel');
const game = new Game(screen);
window.__game = game; // handy for debugging in the browser console

// Largest whole-number pixel scale that fits above the buttons, so pixels
// stay perfectly square. The buttons need about 220px below the screen.
const device = document.getElementById('device');
const CONTROLS_MIN = 220;
function resize() {
  const dpr = window.devicePixelRatio || 1;
  const cs = getComputedStyle(device), as = getComputedStyle(area);
  const pad = 2 * (parseFloat(getComputedStyle(bezel).paddingLeft) || 0);
  const innerW = device.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const innerH = device.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const aw = innerW - pad - parseFloat(as.paddingLeft) - parseFloat(as.paddingRight);
  const ah = innerH - CONTROLS_MIN - pad - parseFloat(as.paddingTop);
  const s = Math.max(1, Math.floor(Math.min((aw * dpr) / W, (ah * dpr) / H)));
  screen.width = W * s;
  screen.height = H * s;
  screen.style.width = `${(W * s) / dpr}px`;
  screen.style.height = `${(H * s) / dpr}px`;
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));
resize();

bindKeyboard();
bindTouch({
  dpad: document.getElementById('dpad'),
  buttons: document.querySelectorAll('[data-btn]'),
  canvas: screen,
  size: { w: W, h: H },
});

// iOS: sound and speech may only start from inside a user gesture.
const unlock = () => { unlockAudio(); unlockSpeech(); };
for (const ev of ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'keydown', 'click']) {
  addEventListener(ev, unlock, { passive: true });
}
// Block pinch-zoom / double-tap-zoom / long-press menus on the controls.
for (const ev of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) {
  document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) game.save(); });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.render();
  endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
