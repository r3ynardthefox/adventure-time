// Narration with the browser's built-in text-to-speech (iOS ships a free
// Hungarian voice). Children who cannot read yet hear every line.
// Later: replace with recorded audio for letter sounds (TTS says letter
// *names*, e.g. "té", not the sound "t").
import { audioSettings, duck } from './audio.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voice = null, unlocked = false, token = 0;

function pickVoice() {
  if (!synth) return;
  const vs = synth.getVoices();
  voice = vs.find((v) => /^hu([-_]|$)/i.test(v.lang)) || null;
}
if (synth) {
  pickVoice();
  if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice);
}

export const hasHungarianVoice = () => !!voice;

function utter(text, pitch = 1.08) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'hu-HU';
  if (voice) u.voice = voice;
  u.rate = 0.9;
  u.pitch = pitch;
  u.onstart = () => duck(true);
  u.onend = u.onerror = () => { if (!synth.pending) duck(false); };
  return u;
}

// pitch: a higher voice for small children (Öcsi).
export function say(text, { queue = false, pitch } = {}) {
  if (!synth || !audioSettings.sound || !text) return;
  const u = utter(text, pitch);
  if (queue) { synth.speak(u); return; }
  const my = ++token;
  if (synth.speaking || synth.pending) {
    synth.cancel();
    // Safari sometimes drops an utterance spoken right after cancel().
    setTimeout(() => { if (my === token) synth.speak(u); }, 80);
  } else {
    synth.speak(u);
  }
}

export function stopSpeech() {
  token++;
  if (synth) synth.cancel();
  duck(false);
}

// Must run inside a touch/key handler once, so iOS allows speech later.
export function unlockSpeech() {
  if (!synth || unlocked) return;
  unlocked = true;
  pickVoice();
  synth.speak(utter('Kalandra fel!'));
}
