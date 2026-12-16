import { Howl } from 'howler';
import { VOICE_CLIPS } from './voiceClips';
import { runtime } from '../store/runtime';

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

/* ------------------------------------------------------------------ */
/* Pemutar suara: satu saluran dialog + satu saluran sapaan (bark)    */
/* ------------------------------------------------------------------ */

export type VoiceChannel = 'dialog' | 'bark';

export interface SpeakOptions {
  volume?: number;
  /** false = jangan potong suara lain (dipakai sapaan). */
  interrupt?: boolean;
  /** 'bark' = sapaan saat didekati: tidak memotong dialog, dan dilewati bila dialog sedang diputar. */
  channel?: VoiceChannel;
  /** ID tokoh di runtime ('player' / ID NPC) yang mulutnya digerakkan selama suara diputar. */
  actor?: string;
}

/** Rekaman yang sudah dimuat (dipakai ulang, tidak dibuat & dibuang tiap kalimat). */
const clipCache = new Map<string, Howl>();
const MAX_CACHE = 60;

function clipFor(id: string): Howl {
  let h = clipCache.get(id);
  if (h) {
    clipCache.delete(id);
    clipCache.set(id, h); // urutan LRU
    return h;
  }
  h = new Howl({ src: [`${import.meta.env.BASE_URL}audio/vo/${id}.mp3`], preload: true, html5: false });
  clipCache.set(id, h);
  if (clipCache.size > MAX_CACHE) {
    const [oldId, old] = clipCache.entries().next().value as [string, Howl];
    if (old !== current?.howl) {
      old.unload();
      clipCache.delete(oldId);
    }
  }
  return h;
}

/** Muat lebih dulu rekaman untuk kalimat-kalimat yang akan diputar (mis. cutscene babak ini). */
export function prefetchVoices(lines: { text: string; who: string }[]) {
  for (const l of lines) {
    const id = VOICE_CLIPS[`${l.who}|${clean(l.text)}`];
    if (id) clipFor(id);
  }
}

interface Playing {
  channel: VoiceChannel;
  howl?: Howl;
  soundId?: number;
  actor?: string;
  token: number;
  timer?: ReturnType<typeof setTimeout>;
}
let current: Playing | null = null;
let token = 0;
let last = { key: '', at: 0 };

function clean(text: string) {
  return text.replace(/[“”"*★]/g, '').replace(/\s+/g, ' ').trim();
}

function setTalking(actor: string | undefined, on: boolean) {
  if (!actor) return;
  if (on) runtime.talking.add(actor);
  else runtime.talking.delete(actor);
}

function finish(p: Playing | null) {
  if (!p) return;
  if (p.timer) clearTimeout(p.timer);
  setTalking(p.actor, false);
  if (current === p) current = null;
}

export function stopSpeaking() {
  const p = current;
  current = null;
  token += 1;
  if (p?.howl && p.soundId !== undefined) p.howl.stop(p.soundId);
  finish(p);
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

/** Apakah dialog (bukan sapaan) sedang diputar. */
export function isDialogPlaying() {
  return current?.channel === 'dialog';
}

/** Perkiraan lama bicara (untuk animasi mulut bila suara dimatikan / tidak tersedia). */
function estimateMs(text: string) {
  return Math.min(9000, 900 + text.length * 55);
}

/**
 * Bacakan teks dengan suara tokoh `who` (ID tokoh, 'narrator', atau 'radio').
 * Rekaman ElevenLabs dipakai bila ada; jika tidak, suara peramban (Web Speech API).
 * Mulut tokoh `opts.actor` bergerak tepat selama suara diputar.
 */
export function speak(text: string, who = 'narrator', opts: SpeakOptions = {}) {
  const c = clean(text);
  if (!c) return;
  const channel = opts.channel ?? 'dialog';
  const key = `${channel}|${who}|${c}`;
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  // Efek React bisa terpanggil dua kali (StrictMode): abaikan permintaan kembar yang berdekatan
  if (last.key === key && nowMs - last.at < 500) return;
  last = { key, at: nowMs };

  if (channel === 'bark' && current) return; // sapaan tidak memotong suara lain
  stopSpeaking();
  const myToken = ++token;
  const p: Playing = { channel, actor: opts.actor, token: myToken };
  current = p;
  setTalking(p.actor, true);

  const silent = muted || !enabled || typeof window === 'undefined';
  if (silent) {
    p.timer = setTimeout(() => finish(p), estimateMs(c));
    return;
  }
  const vol = (opts.volume ?? 1) * (channel === 'bark' ? 0.8 : 1);

  const id = VOICE_CLIPS[`${who}|${c}`];
  if (id) {
    const h = clipFor(id);
    p.howl = h;
    const start = () => {
      if (current !== p || p.token !== token) return;
      h.volume(vol);
      p.soundId = h.play();
      h.once('end', () => finish(p), p.soundId);
      h.once('stop', () => finish(p), p.soundId);
    };
    if (h.state() === 'loaded') start();
    else {
      h.once('load', start);
      h.once('loaderror', () => {
        if (current === p) speakTts(c, who, vol, p);
      });
      if (h.state() === 'unloaded') h.load();
    }
    // Jaga-jaga bila event 'end' tidak datang (tab di latar, dsb.)
    p.timer = setTimeout(() => finish(p), estimateMs(c) + 6000);
    return;
  }
  speakTts(c, who, vol, p);
}

/** Suara peramban. Kalimat panjang dipecah per kalimat (Chrome memotong ucapan > ±15 detik). */
function speakTts(c: string, who: string, vol: number, p: Playing) {
  if (!('speechSynthesis' in window)) {
    p.timer = setTimeout(() => finish(p), estimateMs(c));
    return;
  }
  const synth = window.speechSynthesis;
  const parts = c.match(/[^.!?…]+[.!?…]*\s*/g)?.map((x) => x.trim()).filter(Boolean) ?? [c];
  const make = (part: string) => {
    const u = new SpeechSynthesisUtterance(part);
    if (who === 'radio') {
      u.lang = 'en-GB';
      u.voice = pickVoice('en', false) ?? null;
      u.pitch = 0.8;
      u.rate = 0.9;
    } else {
      const pr = PROFILES[who] ?? PROFILES.narrator;
      u.lang = 'id-ID';
      const v = pickVoice('id', !!pr.female);
      if (v) u.voice = v;
      u.pitch = Math.max(0.1, Math.min(2, pr.pitch));
      u.rate = pr.rate;
    }
    u.volume = vol;
    return u;
  };
  const us = parts.map(make);
  const lastU = us[us.length - 1];
  lastU.onend = () => finish(p);
  lastU.onerror = () => finish(p);
  // Chrome kadang mengabaikan speak() tepat setelah cancel(): beri jeda singkat
  setTimeout(() => {
    if (current !== p) return;
    us.forEach((u) => synth.speak(u));
  }, 60);
  p.timer = setTimeout(() => finish(p), estimateMs(c) * 1.6 + 4000);
}
