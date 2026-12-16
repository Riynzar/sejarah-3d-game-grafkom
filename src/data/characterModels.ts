import type { CharacterLook } from './types';
import { AVATAR_MODEL, avatarFromLook, type Gender } from './avatar';

interface CharacterModel {
  file: string;
  /** Ayunan lengan (radian). Model yang belum pose A memakai ayunan kecil. */
  swing?: number;
  /** Ayunan kaki (radian). */
  legSwing?: number;
  /** true = model sementara (dibuat scripts/buat-model-placeholder.mjs), tinggal ditimpa file aslinya. */
  placeholder?: boolean;
}

const BASE = `${import.meta.env.BASE_URL}models/karakter/`;

/**
 * Model 3D tokoh sejarah per ID NPC (lihat data/events/*.ts).
 * Semua model memakai nama bagian yang sama (Kepala, Lengan_Kiri, Kaki_Kanan, Mulut, Kelopak_Mata, ...),
 * jadi model bisa diganti cukup dengan menimpa file .glb-nya.
 */
export const CHARACTER_MODELS: Record<string, CharacterModel> = {
  soekarno: { file: 'soekarno.glb' },
  hatta: { file: 'hatta.glb' },
  wikana: { file: 'wikana.glb' },
  sukarni: { file: 'sukarni.glb' },
  chaerul: { file: 'chaerul.glb' },
  soebardjo: { file: 'soebardjo.glb' },
  singgih: { file: 'singgih.glb' },
  fatmawati: { file: 'fatmawati.glb', legSwing: 0.15 },
  sjahrir: { file: 'sjahrir.glb' },
  maeda: { file: 'maeda.glb' },
  nishimura: { file: 'nishimura.glb' },
  djiaw: { file: 'djiaw.glb' },
  latief: { file: 'latief.glb' },
  sayuti: { file: 'sayuti.glb' },
  darwis: { file: 'darwis.glb' },
  sudiro: { file: 'sudiro.glb' },
  suhud: { file: 'suhud.glb' },
  wilopo: { file: 'wilopo.glb' },
  diah: { file: 'diah.glb' },
  subeno: { file: 'subeno.glb' },
  mendur: { file: 'mendur.glb' },
  kunto: { file: 'kunto.glb' },
  pemuda_umum: { file: 'pemuda_umum.glb' },
  // Figuran: model pemuda yang sama dengan warna baju berbeda.
  pemuda_b: { file: 'pemuda_b.glb' },
  pemuda_c: { file: 'pemuda_c.glb' },
  teman_l: { file: 'teman_l.glb' },
  teman_p: { file: 'teman_p.glb', legSwing: 0.15 },
  ibu_b: { file: 'ibu_b.glb', legSwing: 0.15 },
  tua_a: { file: 'tua_a.glb' },
  tua_b: { file: 'tua_b.glb' },
  petugas_hotel: { file: 'petugas_hotel.glb' },
  utusan_jepang: { file: 'utusan_jepang.glb' },
  pemandu: { file: 'pemandu.glb' },
  trimurti: { file: 'trimurti.glb', legSwing: 0.15 },
};

const PORTRAIT_BASE = `${import.meta.env.BASE_URL}portraits/`;

/**
 * Tokoh yang BELUM punya model asli → memakai placeholder John Doe (l) / Jane Doe (p),
 * diwarnai sesuai `look` tokohnya. Bila model asli sudah jadi: tambahkan ke CHARACTER_MODELS
 * di atas dan hapus dari daftar ini.
 */
export const PLACEHOLDER_TOKOH: Record<string, Gender> = {};

/** Potret statis (PNG) hanya ada untuk tokoh dengan model asli. Lainnya dibuat saat main (lihat usePortrait). */
export function portraitOf(id: string | undefined): string | undefined {
  if (!id || !CHARACTER_MODELS[id]) return undefined;
  return `${PORTRAIT_BASE}${id}.png`;
}

/** Jenis kelamin placeholder untuk ID tokoh tanpa model (tebakan dari kerudung bila tidak terdaftar). */
export function placeholderGender(id: string, look?: CharacterLook): Gender {
  return PLACEHOLDER_TOKOH[id] ?? (look?.hat === 'kerudung' ? 'p' : 'l');
}

/**
 * Tambahkan model 3D ke `look`: model asli bila ada, jika tidak John/Jane Doe berwarna sesuai `look`.
 * `allowPlaceholder: false` untuk figuran dekoratif yang sengaja tetap karakter balok (patung, kerumunan).
 */
export function withCharacterModel(id: string, look: CharacterLook, allowPlaceholder = true): CharacterLook {
  if (look.model || look.avatar) return look;
  const m = CHARACTER_MODELS[id];
  if (m) return { ...look, model: BASE + m.file, swing: m.swing ?? look.swing, legSwing: m.legSwing ?? look.legSwing };
  if (!allowPlaceholder) return look;
  const g = placeholderGender(id, look);
  return { ...look, model: AVATAR_MODEL[g], avatar: avatarFromLook(look, g), swing: 0.4, legSwing: 0.4 };
}

/** Nama pembicara di dialog yang tidak sama dengan ID model. */
const SPEAKER_ALIASES: Record<string, string> = {
  '{nama}': 'raka',
  'shodancho singgih': 'singgih',
  'cudanco subeno': 'subeno',
  'a. soebardjo': 'soebardjo',
  'achmad soebardjo': 'soebardjo',
  'moh. hatta': 'hatta',
  'laks. maeda': 'maeda',
  'mayjen nishimura': 'nishimura',
  'djiauw kie siong': 'djiaw',
  'chaerul saleh': 'chaerul',
  'sutan sjahrir': 'sjahrir',
  'sayuti melik': 'sayuti',
  'b.m. diah': 'diah',
  's.k. trimurti': 'trimurti',
  'latief hendraningrat': 'latief',
  'pemandu museum': 'pemandu',
  'para pemuda': 'pemuda_umum',
  'pemuda barisan pelopor': 'pemuda_umum',
};

/** ID tokoh untuk potret dialog: dari npcId, lalu dari nama pembicara. */
export function speakerId(speaker: string, npcId?: string): string | undefined {
  const known = (id: string) => !!(CHARACTER_MODELS[id] || PLACEHOLDER_TOKOH[id]);
  if (npcId && known(npcId)) return npcId;
  const key = speaker.trim().toLowerCase();
  const alias = SPEAKER_ALIASES[speaker] ?? SPEAKER_ALIASES[key] ?? EXTRA_SPEAKERS[key];
  if (alias) return alias;
  return known(key) ? key : undefined;
}

/** Pembicara yang tidak tampil sebagai NPC di peta, tapi tetap diberi potret John/Jane Doe. */
const EXTRA_SPEAKERS: Record<string, string> = {
  'petugas hotel': 'petugas_hotel',
  'utusan jepang': 'utusan_jepang',
  'jusuf kunto': 'kunto',
  'frans mendur': 'mendur',
  'darwis': 'darwis',
};

/** Tampilan tokoh yang tidak muncul sebagai NPC (dipakai untuk potret placeholder). */
export const EXTRA_LOOKS: Record<string, CharacterLook> = {
  petugas_hotel: { shirt: '#EFEAE0', pants: '#2B2B2B', hat: 'none', accessory: 'tie' },
  utusan_jepang: { shirt: '#6B6A4E', pants: '#55543E', hat: 'army_cap', hatColor: '#6B6A4E' },
  kunto: { shirt: '#CFC0A3', pants: '#4A433B', hat: 'headband' },
  mendur: { shirt: '#D8CDB5', pants: '#4B443B', hat: 'none', accessory: 'glasses' },
  subeno: { shirt: '#5E6B45', pants: '#4B5538', hat: 'peta_cap', hatColor: '#5E6B45' },
  trimurti: { shirt: '#E8DCC6', pants: '#5A4232', hat: 'kerudung', hatColor: '#EDE3D0' },
};

/** URL file .glb untuk ID tokoh (undefined bila belum ada model). */
export function modelUrl(id: string): string | undefined {
  const m = CHARACTER_MODELS[id];
  return m ? BASE + m.file : undefined;
}
