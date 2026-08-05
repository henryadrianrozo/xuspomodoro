// Completion sounds, synthesized with the Web Audio API. No audio files, so
// nothing to fetch and nothing to cache.
//
// iOS and Safari refuse to start an AudioContext outside a user gesture, so
// unlock() is called on the first timer press and every press after it. That
// gesture is always available before a sound could ever need to play.

let ctx = null;

export function unlock() {
  if (typeof window === 'undefined') return;
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    try {
      ctx = new Ctor();
    } catch (e) {
      return;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
}

// Each voice is a 12ms attack into an exponential decay, which reads as struck
// rather than switched on.
function tone(freq, start, dur, type, peak) {
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t0 + start);
  gain.gain.linearRampToValueAtTime(peak, t0 + start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0 + start);
  osc.stop(t0 + start + dur + 0.05);
}

// Every completion sound plays this many times, spaced by the pattern's own
// length plus a gap, since a single struck tone reads as easy to miss. Not a
// fixed delay: "soft" runs about twice as long as "wood", and a fixed gap
// would either drag the short one out or crowd the long one.
const REPEATS = 3;
const REPEAT_GAP = 0.35;

// Peaks boosted roughly 1.5-1.8x from the original, single-play values. Kept
// under ~0.85 combined for any two notes overlapping in time, so raising
// these further risks clipping rather than just getting louder.
function pattern(kind) {
  if (kind === 'chime') {
    return [
      { freq: 880, start: 0, dur: 0.75, type: 'sine', peak: 0.5 },
      { freq: 1318.5, start: 0.13, dur: 0.75, type: 'sine', peak: 0.34 }
    ];
  }
  if (kind === 'wood') {
    // struck twice, 260ms apart
    return [
      { freq: 196, start: 0, dur: 0.2, type: 'triangle', peak: 0.75 },
      { freq: 392, start: 0.005, dur: 0.12, type: 'square', peak: 0.22 },
      { freq: 196, start: 0.26, dur: 0.2, type: 'triangle', peak: 0.55 }
    ];
  }
  return [
    { freq: 523.25, start: 0, dur: 0.95, type: 'sine', peak: 0.55 },
    { freq: 784, start: 0.02, dur: 0.85, type: 'sine', peak: 0.26 }
  ];
}

export function play(kind) {
  if (!ctx) return;
  const notes = pattern(kind);
  const patternDur = Math.max(...notes.map((n) => n.start + n.dur));
  for (let rep = 0; rep < REPEATS; rep++) {
    const offset = rep * (patternDur + REPEAT_GAP);
    notes.forEach((n) => tone(n.freq, n.start + offset, n.dur, n.type, n.peak));
  }
}
