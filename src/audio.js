// Chiptune sound effects and background music, all synthesized with Web Audio.
// iOS only allows audio after a user gesture: call unlockAudio() from a
// touch/key handler.

export const audioSettings = { sound: true, music: true };

let ac = null, master, sfxBus, musicBus;
const MUSIC_LEVEL = 0.55, MUSIC_DUCKED = 0.15;

export function unlockAudio() {
  try {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = audioSettings.sound ? 0.9 : 0;
      master.connect(ac.destination);
      sfxBus = ac.createGain();
      sfxBus.gain.value = 0.55;
      sfxBus.connect(master);
      musicBus = ac.createGain();
      musicBus.gain.value = 0;
      musicBus.connect(master);
      // Safari 17+: play through the silent switch like a media app.
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ignore */ }
      if (wantMusic) startMusic();
    }
    if (ac.state !== 'running') ac.resume();
    const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource();
    s.buffer = b; s.connect(ac.destination); s.start(0);
  } catch (e) { /* audio is optional */ }
}

const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
const ready = () => ac && ac.state === 'running' && audioSettings.sound;

function tone(m, start, dur, { type = 'square', vol = 0.25, slide = 0, bus = sfxBus, at = null } = {}) {
  const t = at ?? ac.currentTime + start;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(mf(m), t);
  if (slide) o.frequency.exponentialRampToValueAtTime(mf(m + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus);
  o.start(t); o.stop(t + dur + 0.05);
}

function noise(start, dur, { vol = 0.3, freq = 1000, type = 'bandpass' } = {}) {
  const t = ac.currentTime + start;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(sfxBus);
  src.start(t);
}

export const sfx = {
  select() { if (ready()) tone(84, 0, 0.05, { vol: 0.1 }); },
  confirm() { if (!ready()) return; tone(76, 0, 0.07, { vol: 0.15 }); tone(84, 0.07, 0.1, { vol: 0.15 }); },
  pop() { if (ready()) tone(72, 0, 0.12, { type: 'triangle', vol: 0.4, slide: 12 }); },
  till() { if (!ready()) return; noise(0, 0.15, { freq: 400, vol: 0.6 }); tone(45, 0, 0.1, { type: 'triangle', vol: 0.4 }); },
  plant() { if (!ready()) return; tone(67, 0, 0.08, { type: 'triangle', vol: 0.4 }); tone(74, 0.08, 0.12, { type: 'triangle', vol: 0.4 }); },
  water() {
    if (!ready()) return;
    noise(0, 0.5, { freq: 2500, vol: 0.25, type: 'highpass' });
    tone(91, 0.1, 0.06, { type: 'sine', vol: 0.15 }); tone(95, 0.25, 0.06, { type: 'sine', vol: 0.15 });
  },
  harvest() { if (ready()) [72, 76, 79, 84].forEach((m, i) => tone(m, i * 0.07, 0.12, { vol: 0.15 })); },
  // so-mi-so-do: the Kodály "so-mi" call, as a reward chime.
  success() {
    if (!ready()) return;
    [[79, 0], [76, 0.18], [79, 0.36], [84, 0.54]].forEach(([m, t]) => {
      tone(m, t, 0.35, { type: 'triangle', vol: 0.3 });
      tone(m + 12, t, 0.2, { type: 'sine', vol: 0.08 });
    });
  },
  fanfare() {
    if (!ready()) return;
    [[72, 0], [76, 0.12], [79, 0.24], [84, 0.36], [79, 0.6], [84, 0.72]].forEach(([m, t], i) =>
      tone(m, t, i === 5 ? 0.6 : 0.15, { vol: 0.14 }));
  },
  wrong() { if (!ready()) return; tone(64, 0, 0.15, { type: 'triangle', vol: 0.3 }); tone(60, 0.16, 0.25, { type: 'triangle', vol: 0.3 }); },
  sleep() { if (ready()) [79, 76, 72, 67].forEach((m, i) => tone(m, i * 0.3, 0.5, { type: 'sine', vol: 0.3 })); },
  shake() { if (ready()) noise(0, 0.25, { freq: 3000, vol: 0.2 }); },
  splash() { if (ready()) noise(0, 0.3, { freq: 1500, vol: 0.3 }); },
};

// ----------------------------------------------------------------- music
// An original 8-bar tune on the pentatonic do-re-mi-so-la, the scale
// Hungarian first graders sing in Kodály-based music lessons.
const BEAT = 0.5;
const MELODY = [
  [67, 1], [67, 1], [64, 1], [64, 1], [67, 1], [67, 1], [64, 2],
  [69, 1], [69, 1], [67, 1], [67, 1], [64, 1], [62, 1], [60, 2],
  [64, 1], [64, 1], [62, 1], [62, 1], [60, 1], [62, 1], [64, 1], [67, 1],
  [69, 1], [67, 1], [64, 1], [62, 1], [60, 4],
];
const BASS = [[48, 55], [48, 55], [53, 48], [43, 48], [48, 43], [48, 55], [53, 43], [48, 48]];
const EVENTS = [];
{
  let b = 0;
  for (const [m, d] of MELODY) { EVENTS.push({ beat: b, m, dur: d * BEAT * 0.9, mel: true }); b += d; }
  BASS.forEach((bar, i) => bar.forEach((m, j) => EVENTS.push({ beat: i * 4 + j * 2, m, dur: 2 * BEAT * 0.85, mel: false })));
  EVENTS.sort((a, b2) => a.beat - b2.beat);
}
const LOOP_BEATS = 34; // two beats of rest between repeats

let wantMusic = false, timer = null, loopStart = 0, idx = 0, ducked = false;

function schedule() {
  if (!ac) return;
  while (true) {
    const ev = EVENTS[idx];
    const t = loopStart + ev.beat * BEAT;
    if (t > ac.currentTime + 0.4) break;
    if (t >= ac.currentTime - 0.05) {
      if (ev.mel) tone(ev.m, 0, ev.dur, { type: 'square', vol: 0.05, bus: musicBus, at: t });
      else tone(ev.m, 0, ev.dur, { type: 'triangle', vol: 0.12, bus: musicBus, at: t });
    }
    idx++;
    if (idx >= EVENTS.length) { idx = 0; loopStart += LOOP_BEATS * BEAT; }
  }
}

export function startMusic() {
  wantMusic = true;
  if (!ac || timer || !audioSettings.music) return;
  loopStart = ac.currentTime + 0.2; idx = 0;
  musicBus.gain.setTargetAtTime(ducked ? MUSIC_DUCKED : MUSIC_LEVEL, ac.currentTime, 0.3);
  timer = setInterval(schedule, 100);
}
export function stopMusic() {
  wantMusic = false;
  if (timer) { clearInterval(timer); timer = null; }
  if (ac) musicBus.gain.setTargetAtTime(0, ac.currentTime, 0.1);
}
export function setMusic(on) {
  audioSettings.music = on;
  if (on) startMusic(); else stopMusic();
}
export function setSound(on) {
  audioSettings.sound = on;
  if (ac) master.gain.setTargetAtTime(on ? 0.9 : 0, ac.currentTime, 0.05);
}
// Lower the music while the narrator speaks so children can hear the words.
export function duck(on) {
  ducked = on;
  if (ac && timer) musicBus.gain.setTargetAtTime(on ? MUSIC_DUCKED : MUSIC_LEVEL, ac.currentTime, 0.15);
}
