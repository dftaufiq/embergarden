// Tiny WebAudio beeps: plant, water, harvest, bell, frost. No audio files,
// everything is synthesised, and silence is the default until the first key.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      try {
        context = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, dur, type, gain) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  return {
    plant() { tone(420, 0.12, 'triangle', 0.07); },
    water() { tone(880, 0.18, 'sine', 0.05); tone(660, 0.22, 'sine', 0.04); },
    harvest() { tone(523, 0.1, 'triangle', 0.08); setTimeout(() => tone(784, 0.14, 'triangle', 0.08), 90); },
    bell() { tone(1046, 0.5, 'sine', 0.09); setTimeout(() => tone(784, 0.6, 'sine', 0.07), 160); },
    frost() { tone(196, 0.4, 'sawtooth', 0.04); },
    error() { tone(160, 0.15, 'square', 0.04); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
  };
}
