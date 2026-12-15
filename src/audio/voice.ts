import { Howl } from 'howler';
import { VOICE_CLIPS } from './voiceClips';

/**
 * Suara tokoh: utamanya rekaman ElevenLabs di public/audio/vo/ (lihat voiceClips.ts).
 * Baris yang tidak punya rekaman dibacakan memakai Web Speech API (suara bawaan peramban/Windows, bahasa Indonesia).
 * Setiap tokoh punya nada & kecepatan berbeda. Bila peramban tidak punya suara bahasa Indonesia,
 * dipakai suara bawaan apa saja.
 */

interface Profile {
  pitch: number;
  rate: number;
  female?: boolean;
}

const PROFILES: Record<string, Profile> = {
  narrator: { pitch: 0.95, rate: 0.95 },
  raka: { pitch: 1.55, rate: 1.05 },
  soekarno: { pitch: 0.8, rate: 0.92 },
  hatta: { pitch: 0.95, rate: 0.9 },
  sjahrir: { pitch: 1.0, rate: 1.0 },
  wikana: { pitch: 1.1, rate: 1.1 },
  sukarni: { pitch: 1.05, rate: 1.08 },
  chaerul: { pitch: 0.9, rate: 1.05 },
  darwis: { pitch: 1.15, rate: 1.05 },
  soebardjo: { pitch: 0.85, rate: 0.9 },
  singgih: { pitch: 0.85, rate: 1.0 },
  djiaw: { pitch: 0.75, rate: 0.88 },
  maeda: { pitch: 0.7, rate: 0.85 },
  nishimura: { pitch: 0.6, rate: 0.85 },
  latief: { pitch: 0.85, rate: 1.0 },
  sayuti: { pitch: 1.0, rate: 1.0 },
  diah: { pitch: 1.05, rate: 1.0 },
  subeno: { pitch: 0.8, rate: 0.95 },
  sudiro: { pitch: 1.05, rate: 1.0 },
  suhud: { pitch: 0.9, rate: 1.0 },
  wilopo: { pitch: 1.0, rate: 1.0 },
  pemuda_umum: { pitch: 1.15, rate: 1.1 },
  fatmawati: { pitch: 1.25, rate: 0.95, female: true },
  trimurti: { pitch: 1.15, rate: 0.95, female: true },
  pemandu: { pitch: 1.3, rate: 1.0, female: true },
};

let muted = false;
let enabled = true;
let voices: SpeechSynthesisVoice[] = [];

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  voices = window.speechSynthesis.getVoices();
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

const FEMALE = /gadis|damayanti|google bahasa|female|wanita|siti/i;
const MALE = /ardi|andika|male|pria/i;

function pickVoice(lang: string, female: boolean): SpeechSynthesisVoice | undefined {
  const pool = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  if (pool.length === 0) return undefined;
  const pref = pool.find((v) => (female ? FEMALE : MALE).test(v.name));
  return pref ?? pool[0];
}

export function setVoiceMuted(m: boolean) {
  muted = m;
  if (m) stopSpeaking();
}

export function setVoiceEnabled(on: boolean) {
  enabled = on;
  if (!on) stopSpeaking();
}

let currentClip: Howl | null = null;

function stopClip() {
  if (currentClip) {
    currentClip.stop();
    currentClip.unload();
    currentClip = null;
  }
}

export function stopSpeaking() {
  stopClip();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

/** Putar rekaman ElevenLabs bila ada untuk baris ini. Mengembalikan false bila tidak ada. */
function playClip(clean: string, who: string, opts: { volume?: number; interrupt?: boolean }): boolean {
  const id = VOICE_CLIPS[`${who}|${clean}`];
  if (!id) return false;
  if (opts.interrupt !== false) stopSpeaking();
  const clip = new Howl({
    src: [`${import.meta.env.BASE_URL}audio/vo/${id}.mp3`],
    volume: opts.volume ?? 1,
    html5: false,
    onend: () => {
      if (currentClip === clip) {
        clip.unload();
        currentClip = null;
      }
    },
  });
  currentClip = clip;
  clip.play();
  return true;
}

/** Bacakan teks dengan suara tokoh `who` (ID tokoh, 'narrator', atau 'radio'). */
export function speak(text: string, who = 'narrator', opts: { volume?: number; interrupt?: boolean } = {}) {
  if (muted || !enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const clean = text.replace(/[“”"*★]/g, '').replace(/\s+/g, ' ').trim();
  if (!clean) return;
  if (playClip(clean, who, opts)) return;
  const synth = window.speechSynthesis;
  if (opts.interrupt !== false) synth.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  if (who === 'radio') {
    u.lang = 'en-GB';
    u.voice = pickVoice('en', false) ?? null;
    u.pitch = 0.8;
    u.rate = 0.9;
  } else {
    const p = PROFILES[who] ?? PROFILES.narrator;
    u.lang = 'id-ID';
    const v = pickVoice('id', !!p.female);
    if (v) u.voice = v;
    // Suara perempuan bawaan dipakai untuk semua bila hanya ada satu suara: atur nada agar tetap beda
    u.pitch = Math.max(0.1, Math.min(2, p.pitch));
    u.rate = p.rate;
  }
  u.volume = opts.volume ?? 1;
  synth.speak(u);
}
