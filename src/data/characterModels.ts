import type { CharacterLook } from './types';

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
  // Model sementara — ganti file .glb-nya bila model asli sudah jadi
  raka: { file: 'raka.glb', placeholder: true },
  sayuti: { file: 'sayuti.glb', placeholder: true },
  darwis: { file: 'darwis.glb', placeholder: true },
  sudiro: { file: 'sudiro.glb', placeholder: true },
  suhud: { file: 'suhud.glb', placeholder: true },
  wilopo: { file: 'wilopo.glb', placeholder: true },
  diah: { file: 'diah.glb', placeholder: true },
  pemandu: { file: 'pemandu.glb', placeholder: true },
  subeno: { file: 'subeno.glb', placeholder: true },
  trimurti: { file: 'trimurti.glb', placeholder: true },
  pemuda_umum: { file: 'pemuda_umum.glb', placeholder: true },
};

const PORTRAIT_BASE = `${import.meta.env.BASE_URL}portraits/`;

/** Potret wajah tokoh (PNG transparan) untuk kotak dialog. */
export function portraitOf(id: string | undefined): string | undefined {
  if (!id || !CHARACTER_MODELS[id]) return undefined;
  return `${PORTRAIT_BASE}${id}.png`;
}

/** Tambahkan model 3D ke `look` jika tokoh dengan ID ini punya model. */
export function withCharacterModel(id: string, look: CharacterLook): CharacterLook {
  const m = CHARACTER_MODELS[id];
  if (!m) return look;
  return { ...look, model: BASE + m.file, swing: m.swing ?? look.swing, legSwing: m.legSwing ?? look.legSwing };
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
  if (npcId && CHARACTER_MODELS[npcId]) return npcId;
  const key = speaker.trim().toLowerCase();
  const alias = SPEAKER_ALIASES[speaker] ?? SPEAKER_ALIASES[key];
  if (alias) return alias;
  return CHARACTER_MODELS[key] ? key : undefined;
}
