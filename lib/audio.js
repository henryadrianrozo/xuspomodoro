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

export function play(kind) {
  if (!ctx) return;
  if (kind === 'chime') {
    tone(880, 0, 0.75, 'sine', 0.3);
    tone(1318.5, 0.13, 0.75, 'sine', 0.2);
  } else if (kind === 'wood') {
    // struck twice, 260ms apart
    tone(196, 0, 0.2, 'triangle', 0.45);
    tone(392, 0.005, 0.12, 'square', 0.12);
    tone(196, 0.26, 0.2, 'triangle', 0.3);
  } else {
    tone(523.25, 0, 0.95, 'sine', 0.34);
    tone(784, 0.02, 0.85, 'sine', 0.14);
  }
}
