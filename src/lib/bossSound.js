// Small sound effects for the teacher's screen, made in the browser (no files).
const KEY = "englishgame_boss_sound";
let ctx = null;
export const soundOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const setSound = (on) => { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {} };

function tone(freq, start, length, type = "triangle", vol = 0.14, slideTo) {
  if (!soundOn()) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + length);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + length);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + length);
  } catch {}
}
export const play = {
  hit() { tone(240, 0, 0.3, "sawtooth", 0.16, 50); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12 + i * 0.09, 0.24)); },
  miss() { [330, 294, 247, 196].forEach((f, i) => tone(f, i * 0.17, 0.28, "sawtooth", 0.07)); },
  tick() { tone(520, 0, 0.09); },
  drum() { for (let i = 0; i < 26; i++) tone(95 + i * 2, i * 0.06, 0.08, "square", 0.03 + i * 0.003, 55); },
  win() { [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.32)); },
};
