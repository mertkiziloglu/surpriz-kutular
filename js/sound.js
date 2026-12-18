// Web Audio ile üretilen kısa efekt sesleri (dosya indirmeden).
let context = null;
let enabled = true;

function getContext() {
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!context && AudioCtor) context = new AudioCtor();
  if (context?.state === 'suspended') context.resume();
  return context;
}

function tone({ frequency, start = 0, duration = 0.18, type = 'triangle', volume = 0.12 }) {
  const ctx = getContext();
  if (!ctx) return;
  const at = ctx.currentTime + start;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, at);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(at);
  oscillator.stop(at + duration + 0.05);
}

function play(notes) {
  if (!enabled) return;
  notes.forEach((note) => tone(note));
}

function arpeggio(frequencies, type = 'triangle') {
  return frequencies.map((frequency, index) => ({ frequency, type, start: index * 0.09, duration: 0.24 }));
}

function ringPattern() {
  return [0, 0.14, 0.55, 0.69].map((start) => ({
    frequency: 880,
    start,
    duration: 0.11,
    type: 'square',
    volume: 0.05,
  }));
}

export const sounds = {
  click: () => play([{ frequency: 660, duration: 0.08 }]),
  good: () => play(arpeggio([523, 659, 784])),
  bad: () => play(arpeggio([392, 311, 247], 'sine')),
  bonus: () => play(arpeggio([784, 988, 1175, 1568])),
  ring: () => play(ringPattern()),
  win: () => play(arpeggio([523, 659, 784, 1047, 1319])),
};

export function toggleSound() {
  enabled = !enabled;
  return enabled;
}
