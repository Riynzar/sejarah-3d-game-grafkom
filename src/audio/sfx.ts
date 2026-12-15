/**
 * Efek suara prosedural via Howler — nada disintesis menjadi WAV data URI di memori,
 * jadi tidak ada file audio eksternal yang perlu diunduh.
 */
import { Howl, Howler } from 'howler';
import { setAudioMuted } from './engine';
import { setVoiceMuted } from './voice';

type Wave = 'sine' | 'triangle' | 'square';

interface Note {
  freq: number;
  /** Durasi (detik). */
  dur: number;
  /** Frekuensi akhir untuk glide (opsional). */
  to?: number;
}

const SAMPLE_RATE = 22050;

function synth(notes: Note[], wave: Wave, volume: number): string {
  const total = notes.reduce((t, n) => t + n.dur, 0);
  const length = Math.floor(total * SAMPLE_RATE);
  const data = new Int16Array(length);
  let offset = 0;
  let phase = 0;
  for (const n of notes) {
    const count = Math.floor(n.dur * SAMPLE_RATE);
    for (let i = 0; i < count && offset + i < length; i++) {
      const t = i / count;
      const f = n.to ? n.freq + (n.to - n.freq) * t : n.freq;
      phase += (2 * Math.PI * f) / SAMPLE_RATE;
      let v: number;
      if (wave === 'sine') v = Math.sin(phase);
      else if (wave === 'triangle') v = (2 / Math.PI) * Math.asin(Math.sin(phase));
      else v = Math.sin(phase) >= 0 ? 0.6 : -0.6;
      // Envelope attack/decay singkat agar tidak "klik"
      const env = Math.min(1, i / (SAMPLE_RATE * 0.008)) * Math.pow(1 - t, 1.6);
      data[offset + i] = Math.max(-1, Math.min(1, v * env * volume)) * 32767;
    }
    offset += count;
  }
  return toWavDataUri(data);
}

function toWavDataUri(samples: Int16Array): string {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) view.setInt16(44 + i * 2, samples[i], true);
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

const recipes = {
  pickup: () => synth([{ freq: 660, dur: 0.07 }, { freq: 990, dur: 0.12 }], 'triangle', 0.5),
  deliver: () => synth([{ freq: 523, dur: 0.08 }, { freq: 659, dur: 0.08 }, { freq: 784, dur: 0.16 }], 'triangle', 0.5),
  success: () =>
    synth(
      [{ freq: 523, dur: 0.1 }, { freq: 659, dur: 0.1 }, { freq: 784, dur: 0.1 }, { freq: 1046, dur: 0.32 }],
      'triangle',
      0.5,
    ),
  caught: () => synth([{ freq: 330, dur: 0.12, to: 260 }, { freq: 220, dur: 0.28, to: 150 }], 'square', 0.28),
  hit: () => synth([{ freq: 880, dur: 0.09 }], 'sine', 0.55),
  miss: () => synth([{ freq: 180, dur: 0.16, to: 140 }], 'square', 0.25),
  tick: () => synth([{ freq: 1400, dur: 0.025 }], 'sine', 0.18),
  throw: () => synth([{ freq: 500, dur: 0.12, to: 900 }], 'sine', 0.25),
  thud: () => synth([{ freq: 120, dur: 0.12, to: 70 }], 'triangle', 0.6),
  bump: () => synth([{ freq: 300, dur: 0.1, to: 200 }], 'triangle', 0.4),
} satisfies Record<string, () => string>;

type SfxName = keyof typeof recipes;

const cache = new Map<SfxName, Howl>();

function play(name: SfxName) {
  try {
    let h = cache.get(name);
    if (!h) {
      h = new Howl({ src: [recipes[name]()], format: ['wav'], volume: 0.6 });
      cache.set(name, h);
    }
    h.play();
  } catch {
    /* audio opsional — abaikan bila browser menolak */
  }
}

export const sfx = {
  pickup: () => play('pickup'),
  deliver: () => play('deliver'),
  success: () => play('success'),
  caught: () => play('caught'),
  hit: () => play('hit'),
  miss: () => play('miss'),
  tick: () => play('tick'),
  throw: () => play('throw'),
  thud: () => play('thud'),
  bump: () => play('bump'),
};

export function setMuted(muted: boolean) {
  Howler.mute(muted);
  setAudioMuted(muted);
  setVoiceMuted(muted);
}
