// All sound is synthesised with WebAudio: no audio files, no network.
// A gobble is a fast falling sawtooth blip, a cluck is a short square
// chirp, a thud is filtered noise, the escape fanfare is four rising notes.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, freq) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    unlock() {
      ensure();
    },
    gobble() {
      tone(520, 0.09, 'sawtooth', 0.12, 260);
      setTimeout(() => tone(620, 0.08, 'sawtooth', 0.1, 300), 70);
    },
    jump() {
      tone(300, 0.14, 'sine', 0.14, 620);
    },
    cluck() {
      tone(880, 0.06, 'square', 0.07, 700);
    },
    feather() {
      tone(660, 0.1, 'triangle', 0.14, 990);
      setTimeout(() => tone(990, 0.14, 'triangle', 0.12, 1320), 90);
    },
    thud() {
      noise(0.22, 0.3, 320);
      tone(140, 0.2, 'sine', 0.22, 60);
    },
    caught() {
      tone(392, 0.22, 'sawtooth', 0.14, 370);
      setTimeout(() => tone(311, 0.24, 'sawtooth', 0.14, 280), 200);
      setTimeout(() => tone(233, 0.5, 'sawtooth', 0.16, 110), 420);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.16), i * 130));
    },
    click() {
      tone(700, 0.05, 'square', 0.06, 650);
    },
  };
}
