let _ctx: AudioContext | null = null;
let _masterGain: GainNode | null = null;
let _muted = false;
let _currentMood: string | null = null;
let _loopTimeout: ReturnType<typeof setTimeout> | null = null;

function getCtx(): AudioContext {
  if (!_ctx) _ctx = new AudioContext();
  if (_ctx.state === "suspended") void _ctx.resume();
  return _ctx;
}

function getMaster(): GainNode {
  const c = getCtx();
  if (!_masterGain) {
    _masterGain = c.createGain();
    _masterGain.gain.value = _muted ? 0 : 0.18;
    _masterGain.connect(c.destination);
  }
  return _masterGain;
}

const SCALES: Record<string, number[]> = {
  cozy:      [261.63, 293.66, 329.63, 392.00, 440.00, 523.25],
  tense:     [277.18, 311.13, 369.99, 415.30, 466.16, 554.37],
  whimsical: [261.63, 311.13, 349.23, 392.00, 466.16, 523.25],
};
const BPM: Record<string, number> = { cozy: 72, tense: 130, whimsical: 100 };

function scheduleLoop(mood: "cozy" | "tense" | "whimsical", startAt: number) {
  const c = getCtx();
  const m = getMaster();
  const scale = SCALES[mood];
  const beat = 60 / BPM[mood];
  const bars = 4;
  const total = bars * 4;

  for (let i = 0; i < total; i++) {
    const t = startAt + i * beat;
    const freq = scale[Math.floor(Math.random() * scale.length)];

    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    osc.connect(g);
    g.connect(m);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.1, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + beat * 0.82);
    osc.start(t);
    osc.stop(t + beat);

    if (i % 2 === 0) {
      const bass = c.createOscillator();
      const bg = c.createGain();
      bass.type = "sine";
      bass.frequency.value = scale[0] * 0.5;
      bass.connect(bg);
      bg.connect(m);
      bg.gain.setValueAtTime(0.001, t);
      bg.gain.linearRampToValueAtTime(0.07, t + 0.06);
      bg.gain.exponentialRampToValueAtTime(0.001, t + beat * 1.75);
      bass.start(t);
      bass.stop(t + beat * 2);
    }
  }

  const loopMs = total * beat * 1000 - 250;
  _loopTimeout = setTimeout(() => {
    if (_currentMood === mood && !_muted) {
      scheduleLoop(mood, getCtx().currentTime);
    }
  }, loopMs);
}

export function startMusic(mood: "cozy" | "tense" | "whimsical") {
  if (_muted) return;
  if (_currentMood === mood) return;
  stopMusic();
  _currentMood = mood;
  scheduleLoop(mood, getCtx().currentTime + 0.1);
}

export function stopMusic() {
  _currentMood = null;
  if (_loopTimeout !== null) {
    clearTimeout(_loopTimeout);
    _loopTimeout = null;
  }
}

export function playSFX(type: "click" | "earn" | "levelup" | "fire" | "error" | "combo") {
  if (_muted) return;
  const c = getCtx();
  const m = getMaster();
  const now = c.currentTime;

  function tone(freq: number, vol: number, dur: number, shape: OscillatorType = "sine") {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = shape;
    osc.frequency.value = freq;
    osc.connect(g);
    g.connect(m);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.start(now);
    osc.stop(now + dur + 0.01);
    return osc;
  }

  switch (type) {
    case "click":
      tone(900, 0.06, 0.07);
      break;
    case "earn": {
      const o = tone(523, 0.12, 0.28);
      o.frequency.linearRampToValueAtTime(784, now + 0.22);
      break;
    }
    case "levelup":
      [261, 330, 392, 523].forEach((f, i) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        osc.connect(g);
        g.connect(m);
        const t = now + i * 0.1;
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.start(t);
        osc.stop(t + 0.25);
      });
      break;
    case "fire": {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 200;
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.5);
      osc.connect(g);
      g.connect(m);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.52);
      break;
    }
    case "error": {
      const o = tone(220, 0.1, 0.32, "square");
      o.frequency.exponentialRampToValueAtTime(110, now + 0.32);
      break;
    }
    case "combo":
      [660, 880, 1100].forEach((f, i) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        osc.connect(g);
        g.connect(m);
        const t = now + i * 0.12;
        g.gain.setValueAtTime(0.1, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.start(t);
        osc.stop(t + 0.25);
      });
      break;
  }
}

export function setMuted(muted: boolean) {
  _muted = muted;
  if (_masterGain) _masterGain.gain.value = muted ? 0 : 0.18;
  if (muted) stopMusic();
}
