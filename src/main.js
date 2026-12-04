import { Game, W, H } from './game.js';
import { input, endFrame, bindKeyboard, bindTouch } from './input.js';
import { unlockAudio } from './audio.js';
import { unlockSpeech } from './speech.js';

const screen = document.getElementById('screen');
const area = document.getElementById('screen-area');
const game = new Game(screen);
window.__game = game; // handy for debugging in the browser console
window.__input = input; // lets automated tests press buttons

// Fill the full width of the phone with perfectly square pixels: pick a
// whole-number scale, then let the game's view width match the device
// exactly (iPhone 13 mini: 1125 device px = 225 game px x 5). The view grows
// taller (up to square) into the space above the buttons.
const device = document.getElementById('device');
const CONTROLS_MIN = 220; // CSS px the buttons need
const MIN_W = 220, MIN_H = 160, MAX_W = 320;
function resize() {
  const dpr = window.devicePixelRatio || 1;
  const cs = getComputedStyle(device);
  const innerW = device.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const innerH = device.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const devW = Math.floor(innerW * dpr), devH = Math.floor((innerH - CONTROLS_MIN) * dpr);
  let s = Math.max(1, Math.floor(devW / MIN_W));
  while (s > 1 && devH / s < MIN_H) s--;
  const w = Math.min(MAX_W, Math.floor(devW / s));
  const h = Math.max(MIN_H, Math.min(w, Math.floor(devH / s)));
  game.setView(w, h);
  screen.width = w * s;
  screen.height = h * s;
  screen.style.width = `${(w * s) / dpr}px`;
  screen.style.height = `${(h * s) / dpr}px`;
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));
resize();

bindKeyboard();
bindTouch({
  dpad: document.getElementById('dpad'),
  buttons: document.querySelectorAll('[data-btn]'),
  canvas: screen,
  size: { get w() { return W; }, get h() { return H; } },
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
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  game.update(dt);
  game.render();
  endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
