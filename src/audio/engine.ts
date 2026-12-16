/**
 * Mesin audio prosedural (Web Audio API): suara latar, musik pelan, langkah kaki, dan desis radio.
 * Semua bunyi disintesis di peramban — tidak ada file audio yang perlu diunduh.
 */

export type AmbienceKind = 'museum' | 'night_out' | 'night_in' | 'day_out' | 'day_in' | 'dawn';
export type Mood = 'calm' | 'tense' | 'solemn';
export type Surface = 'wood' | 'stone' | 'grass';

let ctx: AudioContext | null = null;
let master: GainNode;
let musicBus: GainNode;
let ambBus: GainNode;
let fxBus: GainNode;
let noiseBuf: AudioBuffer;
let muted = false;

/** Panggil dari aksi pengguna (klik) — peramban hanya mengizinkan audio setelah interaksi. */
export function initAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(ctx.destination);
      musicBus = ctx.createGain();
      musicBus.gain.value = 0.55;
      musicBus.connect(master);
      ambBus = ctx.createGain();
      ambBus.gain.value = 0.9;
      ambBus.connect(master);
      fxBus = ctx.createGain();
      fxBus.gain.value = 0.9;
      fxBus.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

export function setAudioMuted(m: boolean) {
  muted = m;
  if (ctx) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05);
}

function noiseSource() {
  const src = ctx!.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  return src;
}

/* ------------------------------ Suara latar ------------------------------ */

interface Layer {
  stop: () => void;
}
let current: { key: string; layers: Layer[] } | null = null;

function loopNoise(type: BiquadFilterType, freq: number, q: number, gain: number, lfoRate = 0, lfoDepth = 0): Layer {
  const c = ctx!;
  const src = noiseSource();
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.value = 0;
  g.gain.setTargetAtTime(gain, c.currentTime, 1.2);
  src.connect(f).connect(g).connect(ambBus);
  let lfo: OscillatorNode | null = null;
  if (lfoRate > 0) {
    lfo = c.createOscillator();
    lfo.frequency.value = lfoRate;
    const lg = c.createGain();
    lg.gain.value = lfoDepth;
    lfo.connect(lg).connect(g.gain);
    lfo.start();
  }
  src.start();
  return {
    stop: () => {
      g.gain.setTargetAtTime(0, c.currentTime, 0.5);
      setTimeout(() => {
        src.stop();
        lfo?.stop();
      }, 2500);
    },
  };
}

/** Bunyi pendek berulang acak (jangkrik, burung, jam dinding). */
function scheduler(fn: () => void, minGap: number, maxGap: number): Layer {
  let alive = true;
  let id = 0;
  const next = () => {
    if (!alive) return;
    fn();
    id = window.setTimeout(next, (minGap + Math.random() * (maxGap - minGap)) * 1000);
  };
  id = window.setTimeout(next, Math.random() * maxGap * 1000);
  return {
    stop: () => {
      alive = false;
      clearTimeout(id);
    },
  };
}

function cricket(vol: number) {
  const c = ctx!;
  const t = c.currentTime;
  const o = c.createOscillator();
  o.frequency.value = 4300 + Math.random() * 500;
  const g = c.createGain();
  g.gain.value = 0;
  o.connect(g).connect(ambBus);
  const pulses = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < pulses; i++) {
    const s = t + i * 0.07;
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime(vol, s + 0.012);
    g.gain.linearRampToValueAtTime(0, s + 0.045);
  }
  o.start(t);
  o.stop(t + pulses * 0.07 + 0.05);
}

function bird(vol: number) {
  const c = ctx!;
  const t = c.currentTime;
  const notes = 2 + Math.floor(Math.random() * 4);
  for (let i = 0; i < notes; i++) {
    const o = c.createOscillator();
    o.type = 'sine';
    const s = t + i * (0.09 + Math.random() * 0.06);
    const base = 2200 + Math.random() * 1600;
    o.frequency.setValueAtTime(base, s);
    o.frequency.exponentialRampToValueAtTime(base * (0.7 + Math.random() * 0.7), s + 0.08);
    const g = c.createGain();
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime(vol, s + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.09);
    o.connect(g).connect(ambBus);
    o.start(s);
    o.stop(s + 0.1);
  }
}

function clockTick(vol: number) {
  const c = ctx!;
  for (let i = 0; i < 4; i++) {
    const s = c.currentTime + i * 1.0;
    const o = c.createOscillator();
    o.type = 'square';
    o.frequency.value = i % 2 ? 1900 : 1500;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, s);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.025);
    o.connect(g).connect(ambBus);
    o.start(s);
    o.stop(s + 0.03);
  }
}

/** Musik latar pelan: akor pad lembut yang berganti setiap beberapa detik. */
function pad(mood: Mood): Layer {
  const c = ctx!;
  const prog: Record<Mood, number[][]> = {
    calm: [
      [220, 261.6, 329.6],
      [174.6, 220, 261.6],
      [196, 246.9, 293.7],
      [164.8, 207.7, 246.9],
    ],
    tense: [
      [146.8, 174.6, 220],
      [138.6, 164.8, 207.7],
      [146.8, 174.6, 233.1],
      [130.8, 155.6, 196],
    ],
    solemn: [
      [196, 246.9, 293.7],
      [164.8, 196, 246.9],
      [174.6, 220, 261.6],
      [196, 246.9, 293.7],
    ],
  };
  const chords = prog[mood];
  const out = c.createGain();
  out.gain.value = 0;
  out.gain.setTargetAtTime(mood === 'tense' ? 0.05 : 0.04, c.currentTime, 2);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = mood === 'tense' ? 700 : 1100;
  lp.connect(out).connect(musicBus);
  const oscs = [0, 1, 2].map((i) => {
    const o = c.createOscillator();
    o.type = 'triangle';
    o.frequency.value = chords[0][i];
    o.detune.value = (i - 1) * 6;
    o.connect(lp);
    o.start();
    return o;
  });
  // denyut pelan untuk suasana tegang
  let pulse: Layer | null = null;
  if (mood === 'tense') {
    pulse = scheduler(() => {
      const t = c.currentTime;
      const o = c.createOscillator();
      o.frequency.setValueAtTime(70, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.25);
      const g = c.createGain();
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(musicBus);
      o.start(t);
      o.stop(t + 0.32);
    }, 1.6, 1.7);
  }
  let idx = 0;
  const timer = window.setInterval(() => {
    idx = (idx + 1) % chords.length;
    oscs.forEach((o, i) => o.frequency.setTargetAtTime(chords[idx][i], c.currentTime, 0.8));
  }, 7000);
  return {
    stop: () => {
      clearInterval(timer);
      pulse?.stop();
      out.gain.setTargetAtTime(0, c.currentTime, 0.6);
      setTimeout(() => oscs.forEach((o) => o.stop()), 3000);
    },
  };
}

/** Ganti suara latar sesuai tempat & suasana babak. */
export function setAmbience(kind: AmbienceKind | null, mood: Mood = 'calm') {
  if (!ctx) return;
  const key = `${kind}-${mood}`;
  if (current?.key === key) return;
  current?.layers.forEach((l) => l.stop());
  current = null;
  if (!kind) return;
  const layers: Layer[] = [pad(mood)];
  switch (kind) {
    case 'museum':
      layers.push(loopNoise('bandpass', 500, 0.8, 0.035, 0.15, 0.015)); // gumam pengunjung
      layers.push(loopNoise('lowpass', 200, 0.5, 0.02));
      break;
    case 'night_out':
      layers.push(loopNoise('lowpass', 380, 0.4, 0.05, 0.08, 0.025)); // angin malam
      layers.push(scheduler(() => cricket(0.02), 0.4, 1.4));
      layers.push(scheduler(() => cricket(0.012), 0.6, 2));
      break;
    case 'night_in':
      layers.push(loopNoise('lowpass', 160, 0.5, 0.03));
      layers.push(scheduler(() => cricket(0.008), 1, 2.6));
      layers.push(scheduler(() => clockTick(0.012), 4, 4));
      break;
    case 'day_out':
      layers.push(loopNoise('lowpass', 500, 0.4, 0.035, 0.1, 0.015));
      layers.push(scheduler(() => bird(0.02), 1.2, 4));
      break;
    case 'day_in':
      layers.push(loopNoise('lowpass', 220, 0.5, 0.03));
      layers.push(scheduler(() => bird(0.008), 3, 7));
      break;
    case 'dawn':
      layers.push(loopNoise('lowpass', 300, 0.4, 0.03));
      layers.push(scheduler(() => bird(0.015), 1.5, 4));
      layers.push(scheduler(() => cricket(0.006), 1, 3));
      break;
  }
  current = { key, layers };
}

/* ------------------------------ Langkah kaki ------------------------------ */

export function footstep(surface: Surface) {
  if (!ctx || muted) return;
  const c = ctx;
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = surface === 'grass' ? 900 : surface === 'stone' ? 1800 : 420;
  f.Q.value = surface === 'wood' ? 2.2 : 1.1;
  const g = c.createGain();
  const vol = surface === 'grass' ? 0.12 : 0.2;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (surface === 'grass' ? 0.12 : 0.08));
  src.connect(f).connect(g).connect(fxBus);
  src.start(t, Math.random() * 1.5);
  src.stop(t + 0.15);
}

/* ------------------------------ Radio ------------------------------ */

let radio: { noiseGain: GainNode; voiceGain: GainNode; stop: () => void } | null = null;

/**
 * Desis radio + "suara penyiar" samar.
 * @param loudness 0..1 seberapa keras radio terdengar (jarak pemain)
 * @param clarity 0..1 seberapa jelas siaran (0 = hanya desis)
 */
export function setRadio(loudness: number, clarity: number) {
  if (!ctx) return;
  const c = ctx;
  if (!radio) {
    const src = noiseSource();
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2600;
    bp.Q.value = 0.6;
    const noiseGain = c.createGain();
    noiseGain.gain.value = 0;
    src.connect(bp).connect(noiseGain).connect(fxBus);
    // Suara penyiar tiruan: gelombang gergaji bernada naik-turun lewat filter "formant"
    const osc = c.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 130;
    const jitter = c.createOscillator();
    jitter.frequency.value = 3.3;
    const jg = c.createGain();
    jg.gain.value = 28;
    jitter.connect(jg).connect(osc.frequency);
    const f1 = c.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 850;
    f1.Q.value = 3;
    const syll = c.createOscillator();
    syll.frequency.value = 4.2;
    const sg = c.createGain();
    sg.gain.value = 0.5;
    const voiceGain = c.createGain();
    voiceGain.gain.value = 0;
    const env = c.createGain();
    env.gain.value = 0.5;
    syll.connect(sg).connect(env.gain);
    osc.connect(f1).connect(env).connect(voiceGain).connect(fxBus);
    src.start();
    osc.start();
    jitter.start();
    syll.start();
    radio = {
      noiseGain,
      voiceGain,
      stop: () => {
        noiseGain.gain.setTargetAtTime(0, c.currentTime, 0.2);
        voiceGain.gain.setTargetAtTime(0, c.currentTime, 0.2);
        setTimeout(() => {
          src.stop();
          osc.stop();
          jitter.stop();
          syll.stop();
        }, 1200);
      },
    };
  }
  const l = Math.max(0, Math.min(1, loudness));
  const cl = Math.max(0, Math.min(1, clarity));
  radio.noiseGain.gain.setTargetAtTime(l * 0.09 * (1 - cl * 0.8), c.currentTime, 0.08);
  radio.voiceGain.gain.setTargetAtTime(l * 0.06 * cl, c.currentTime, 0.08);
}

export function stopRadio() {
  radio?.stop();
  radio = null;
}

/* ------------------------------ Efek adegan ------------------------------ */

export type SceneFx = 'door' | 'car' | 'shutter' | 'thud' | 'paper' | 'crowd' | 'key' | 'bell' | 'dial' | 'ring' | 'crash' | 'engine_rev';

function burst(t0: number, dur: number, freq: number, q: number, gain: number, type: BiquadFilterType = 'bandpass') {
  const src = noiseSource();
  const f = ctx!.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  src.connect(f).connect(g).connect(fxBus);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

function tone(t0: number, dur: number, freq: number, gain: number, type: OscillatorType = 'sine', to?: number) {
  const o = ctx!.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  o.connect(g).connect(fxBus);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

/** Bunyi efek adegan yang disintesis (pintu, mobil, cekrek kamera, mesin tik, telepon). */
export function sceneFx(kind: SceneFx) {
  if (!ctx) return;
  const t = ctx.currentTime;
  switch (kind) {
    case 'door':
      tone(t, 0.6, 180, 0.12, 'sawtooth', 120);
      burst(t + 0.55, 0.18, 260, 1.2, 0.5, 'lowpass');
      break;
    case 'car':
    case 'engine_rev':
      tone(t, 1.6, 55, 0.22, 'sawtooth', kind === 'engine_rev' ? 110 : 70);
      tone(t, 1.6, 82, 0.1, 'square', kind === 'engine_rev' ? 150 : 90);
      burst(t, 1.4, 160, 0.8, 0.18, 'lowpass');
      break;
    case 'shutter':
      burst(t, 0.05, 3200, 2, 0.7);
      burst(t + 0.09, 0.06, 2200, 2, 0.6);
      tone(t + 0.12, 0.25, 1800, 0.05, 'sine', 900);
      break;
    case 'thud':
      tone(t, 0.25, 110, 0.5, 'triangle', 60);
      break;
    case 'paper':
      burst(t, 0.35, 4200, 0.7, 0.25, 'highpass');
      break;
    case 'crowd':
      burst(t, 2.2, 700, 0.4, 0.2);
      burst(t + 0.3, 2.0, 1100, 0.5, 0.12);
      break;
    case 'key':
      burst(t, 0.035, 2600, 3, 0.55);
      tone(t, 0.04, 140, 0.25, 'triangle');
      break;
    case 'bell':
      tone(t, 0.9, 2100, 0.18, 'sine');
      tone(t, 0.9, 3150, 0.08, 'sine');
      break;
    case 'dial':
      burst(t, 0.02, 3000, 4, 0.35);
      break;
    case 'ring':
      for (let i = 0; i < 2; i++) {
        tone(t + i * 0.42, 0.34, 440, 0.12, 'sine');
        tone(t + i * 0.42, 0.34, 480, 0.12, 'sine');
      }
      break;
    case 'crash':
      burst(t, 0.5, 600, 0.6, 0.8, 'lowpass');
      burst(t + 0.02, 0.3, 2400, 1, 0.4);
      tone(t, 0.3, 90, 0.4, 'triangle', 50);
      break;
  }
}
