/**
 * Simpan progres di penyimpanan peramban (localStorage), bukan cookie:
 * cookie dibatasi ±4 KB dan ikut terkirim ke server di setiap permintaan,
 * sedangkan localStorage tetap di perangkat pemain dan muat lebih banyak.
 * Data hilang bila pemain menghapus data situs / memakai mode penyamaran.
 */
import type { InvItem } from '../data/types';
import { DEFAULT_AVATAR, FREE_ITEMS, type AvatarConfig } from '../data/avatar';

const KEY = 'sejarah3d.save.v1';

export interface SavedScore {
  quiz: boolean;
  mistakes: number;
}

export interface EventSave {
  /** Babak yang akan dimainkan saat "Lanjutkan". */
  roomIndex: number;
  scores: Record<number, SavedScore>;
  inventory: InvItem[];
  /** Seluruh babak sudah tamat. */
  completed: boolean;
  updatedAt: number;
}

export interface SaveData {
  version: 1;
  playerName: string;
  muted: boolean;
  seenMechanics: string[];
  clearedRooms: Record<string, number[]>;
  events: Record<string, EventSave>;
  /** Nama sudah diisi pemain (layar nama hanya muncul sekali). */
  nameSet: boolean;
  /** Tampilan avatar pemain (Edit Skin). */
  avatar: AvatarConfig;
  /** Barang kustomisasi yang dimiliki, format "slot:id". */
  owned: string[];
  /** Bintang terbaik per babak: { slug: { indexBabak: bintang } }. */
  bestStars: Record<string, Record<number, number>>;
  /** Bintang yang sudah dibelanjakan di Edit Skin. */
  starsSpent: number;
}

const EMPTY: SaveData = {
  version: 1,
  playerName: 'Raka',
  muted: false,
  seenMechanics: [],
  clearedRooms: {},
  events: {},
  nameSet: false,
  avatar: DEFAULT_AVATAR,
  owned: FREE_ITEMS,
  bestStars: {},
  starsSpent: 0,
};

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null; // diblokir peramban (mis. pengaturan privasi ketat)
  }
}

export function loadSave(): SaveData {
  const raw = storage()?.getItem(KEY);
  if (!raw) return { ...EMPTY };
  try {
    const d = JSON.parse(raw) as Partial<SaveData>;
    if (d.version !== 1) return { ...EMPTY };
    return {
      ...EMPTY,
      ...d,
      seenMechanics: Array.isArray(d.seenMechanics) ? d.seenMechanics : [],
      clearedRooms: d.clearedRooms ?? {},
      events: d.events ?? {},
      avatar: { ...DEFAULT_AVATAR, ...(d.avatar ?? {}) },
      owned: Array.from(new Set([...FREE_ITEMS, ...(Array.isArray(d.owned) ? d.owned : [])])),
      bestStars: d.bestStars ?? {},
      starsSpent: typeof d.starsSpent === 'number' ? d.starsSpent : 0,
    };
  } catch {
    return { ...EMPTY };
  }
}

export function writeSave(data: SaveData) {
  try {
    storage()?.setItem(KEY, JSON.stringify(data));
  } catch {
    /* penyimpanan penuh atau diblokir: permainan tetap jalan tanpa simpan */
  }
}

export function clearSave() {
  try {
    storage()?.removeItem(KEY);
  } catch {
    /* abaikan */
  }
}
