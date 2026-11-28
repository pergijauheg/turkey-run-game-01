// All sound is synthesized with the Web Audio API — no audio files, no network.
// The context is created on the first user gesture, so browsers never block it.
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

  // A short oscillator blip that slides from one frequency to another.
  function blip({ from = 440, to = 440, dur = 0.12, type = 'sine', gain = 0.16, when = 0 }) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // A burst of filtered noise (whoosh / thud).
  function noise({ dur = 0.15, gain = 0.2, freq = 800, when = 0 }) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      blip({ from: 300, to: 640, dur: 0.14, type: 'triangle', gain: 0.14 });
    },
    doubleJump() {
      blip({ from: 420, to: 820, dur: 0.14, type: 'triangle', gain: 0.13 });
    },
    corn() {
      blip({ from: 880, to: 880, dur: 0.07, type: 'sine', gain: 0.14 });
      blip({ from: 1320, to: 1320, dur: 0.1, type: 'sine', gain: 0.12, when: 0.06 });
    },
    feather() {
      [660, 880, 1100, 1320].forEach((f, i) =>
        blip({ from: f, to: f, dur: 0.09, type: 'sine', gain: 0.12, when: i * 0.07 }),
      );
    },
    thud() {
      noise({ dur: 0.22, gain: 0.3, freq: 300 });
      blip({ from: 160, to: 60, dur: 0.2, type: 'sawtooth', gain: 0.16 });
    },
    knifeWhistle() {
      blip({ from: 1500, to: 500, dur: 0.35, type: 'sine', gain: 0.07 });
    },
    gobble() {
      // Gobble-gobble: three quick low clucks.
      [0, 0.11, 0.22].forEach((when, i) => {
        blip({ from: 320 - i * 30, to: 180, dur: 0.09, type: 'square', gain: 0.09, when });
      });
    },
    farmerShout() {
      blip({ from: 220, to: 110, dur: 0.3, type: 'sawtooth', gain: 0.14 });
      blip({ from: 180, to: 90, dur: 0.25, type: 'sawtooth', gain: 0.12, when: 0.28 });
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) =>
        blip({ from: f, to: f, dur: 0.18, type: 'triangle', gain: 0.14, when: i * 0.13 }),
      );
    },
    lose() {
      [392, 330, 262, 196].forEach((f, i) =>
        blip({ from: f, to: f * 0.9, dur: 0.22, type: 'triangle', gain: 0.13, when: i * 0.16 }),
      );
    },
  };
}
