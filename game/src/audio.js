// Tiny generated sounds: no audio files, everything is synthesized so the
// game stays offline and self-contained. Clicks have weight, locks land
// with a thunk, and escaping resolves on a small major arpeggio.

let context = null;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, length, type = "sine", gain = 0.12) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const t = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

function noiseBurst(start, length, gain = 0.08) {
  const ctx = ensureContext();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(ctx.currentTime + start);
}

export const sounds = {
  click() { tone(660, 0, 0.07, "triangle", 0.06); },
  examine() { tone(440, 0, 0.12, "sine", 0.05); tone(554, 0.07, 0.14, "sine", 0.04); },
  key() { tone(880, 0, 0.06, "square", 0.03); },
  dial() { noiseBurst(0, 0.08, 0.05); tone(330, 0, 0.08, "triangle", 0.05); },
  wrong() { tone(160, 0, 0.22, "sawtooth", 0.05); tone(147, 0.1, 0.26, "sawtooth", 0.05); },
  pickup() { tone(784, 0, 0.1, "triangle", 0.08); tone(1046, 0.08, 0.16, "triangle", 0.08); },
  unlock() {
    noiseBurst(0, 0.14, 0.12);
    tone(196, 0, 0.3, "triangle", 0.14);
    tone(392, 0.09, 0.34, "triangle", 0.1);
    tone(587, 0.18, 0.4, "sine", 0.09);
  },
  crank() { noiseBurst(0, 0.1, 0.06); tone(262, 0, 0.12, "triangle", 0.06); tone(349, 0.1, 0.12, "triangle", 0.06); },
  escape() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.55, "triangle", 0.1));
    noiseBurst(0.1, 0.5, 0.04);
  },
};
