/**
 * Avatar berbasis model John Doe / Jane Doe (public/models/karakter/john_doe.glb, jane_doe.glb).
 * Dipakai untuk:
 *  1. tokoh yang belum punya model asli (warna diambil dari `look` tokoh), dan
 *  2. avatar pemain yang bisa diubah di Edit Skin.
 * Nama varian & slot warna mengikuti scripts/buat-john-jane-doe.mjs.
 */
export type Gender = 'l' | 'p';
export type HairStyle = 'pendek' | 'jabrik' | 'belah' | 'panjang' | 'kuncir' | 'sanggul' | 'kerudung' | 'botak';
export type TopStyle = 'seragam' | 'kaos' | 'kemeja' | 'batik' | 'jaket' | 'kebaya';
export type BottomStyle = 'pendek' | 'panjang' | 'rok' | 'sarung';
export type ShoeStyle = 'sneaker' | 'sandal' | 'boot' | 'pantofel';
export type AccStyle = 'kacamata' | 'peci' | 'topi' | 'topi_militer' | 'ikat_kepala' | 'dasi' | 'syal' | 'ransel' | 'selempang';

export interface AvatarConfig {
  gender: Gender;
  skin: string;
  hair: HairStyle;
  hairColor: string;
  top: TopStyle;
  topColor: string;
  /** Warna aksen baju (motif batik, kerah, dasi, ikat kepala). */
  accent: string;
  bottom: BottomStyle;
  bottomColor: string;
  shoes: ShoeStyle;
  shoesColor: string;
  acc: AccStyle[];
  accColor: string;
}

/** Model Edit Skin lengkap (hanya dipakai bila AVATAR_SHOP = true). Buat ulang dengan `node scripts/buat-john-jane-doe.mjs`. */
export const AVATAR_MODEL: Record<Gender, string> = {
  l: `${import.meta.env.BASE_URL}models/karakter/john_doe.glb`,
  p: `${import.meta.env.BASE_URL}models/karakter/jane_doe.glb`,
};

/**
 * Sementara: Edit Skin (toko bintang, rambut, baju, aksesori) dimatikan. Pemain hanya memilih
 * avatar laki-laki (Raka) atau perempuan (Rani), model Hunyuan anak SD. Ubah ke `true` untuk
 * mengaktifkan lagi editor lengkap dengan model John/Jane Doe.
 */
export const AVATAR_SHOP = false;
export const SIMPLE_AVATAR_MODEL: Record<Gender, string> = {
  l: `${import.meta.env.BASE_URL}models/karakter/raka.glb`,
  p: `${import.meta.env.BASE_URL}models/karakter/rani.glb`,
};
export const SIMPLE_AVATAR_PORTRAIT: Record<Gender, string> = {
  l: `${import.meta.env.BASE_URL}portraits/raka.png`,
  p: `${import.meta.env.BASE_URL}portraits/rani.png`,
};

/* ------------------------------ Pilihan gratis ------------------------------ */

export const SKIN_TONES = ['#F3D2B3', '#E8C09A', '#D9A87E', '#C18B62', '#A0704C', '#7B5236'];
export const HAIR_COLORS = ['#1E1814', '#3B2A1E', '#6B4A2E', '#A0703C', '#5A5A5A', '#C9C3B8'];
export const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'pendek', label: 'Pendek' },
  { id: 'jabrik', label: 'Jabrik' },
  { id: 'belah', label: 'Belah samping' },
  { id: 'panjang', label: 'Panjang' },
  { id: 'kuncir', label: 'Kuncir' },
  { id: 'sanggul', label: 'Sanggul' },
  { id: 'kerudung', label: 'Kerudung' },
  { id: 'botak', label: 'Plontos' },
];
export const CLOTH_COLORS = ['#F2EFE6', '#B3261E', '#1F3A5F', '#2E6F40', '#D9A441', '#6B4A2E', '#4E433A', '#2B2B2B', '#8E5CA8', '#E58A6B'];

/* ------------------------------ Toko (ditukar bintang) ------------------------------ */

export type ShopSlot = 'top' | 'bottom' | 'shoes' | 'acc';
export interface ShopItem {
  slot: ShopSlot;
  id: string;
  label: string;
  icon: string;
  /** Harga dalam bintang. 0 = dimiliki sejak awal. */
  price: number;
}

export const SHOP: ShopItem[] = [
  { slot: 'top', id: 'seragam', label: 'Seragam sekolah', icon: '👔', price: 0 },
  { slot: 'top', id: 'kaos', label: 'Kaos', icon: '👕', price: 2 },
  { slot: 'top', id: 'kemeja', label: 'Kemeja', icon: '🥼', price: 3 },
  { slot: 'top', id: 'batik', label: 'Batik', icon: '🎽', price: 4 },
  { slot: 'top', id: 'kebaya', label: 'Kebaya', icon: '👘', price: 4 },
  { slot: 'top', id: 'jaket', label: 'Jaket', icon: '🧥', price: 5 },
  { slot: 'bottom', id: 'pendek', label: 'Celana pendek', icon: '🩳', price: 0 },
  { slot: 'bottom', id: 'rok', label: 'Rok', icon: '👗', price: 0 },
  { slot: 'bottom', id: 'panjang', label: 'Celana panjang', icon: '👖', price: 2 },
  { slot: 'bottom', id: 'sarung', label: 'Sarung', icon: '🧣', price: 3 },
  { slot: 'shoes', id: 'sneaker', label: 'Sepatu kets', icon: '👟', price: 0 },
  { slot: 'shoes', id: 'sandal', label: 'Sandal', icon: '🩴', price: 1 },
  { slot: 'shoes', id: 'pantofel', label: 'Pantofel', icon: '👞', price: 3 },
  { slot: 'shoes', id: 'boot', label: 'Sepatu bot', icon: '🥾', price: 3 },
  { slot: 'acc', id: 'dasi', label: 'Dasi', icon: '👔', price: 1 },
  { slot: 'acc', id: 'kacamata', label: 'Kacamata bulat', icon: '👓', price: 2 },
  { slot: 'acc', id: 'topi', label: 'Topi', icon: '🧢', price: 2 },
  { slot: 'acc', id: 'syal', label: 'Syal', icon: '🧣', price: 2 },
  { slot: 'acc', id: 'ikat_kepala', label: 'Ikat kepala merah putih', icon: '🎗️', price: 2 },
  { slot: 'acc', id: 'peci', label: 'Peci', icon: '🎩', price: 3 },
  { slot: 'acc', id: 'ransel', label: 'Ransel', icon: '🎒', price: 3 },
  { slot: 'acc', id: 'selempang', label: 'Selempang', icon: '🎖️', price: 4 },
  { slot: 'acc', id: 'topi_militer', label: 'Topi PETA', icon: '🪖', price: 6 },
];

export const FREE_ITEMS = SHOP.filter((i) => i.price === 0).map((i) => `${i.slot}:${i.id}`);

export const DEFAULT_AVATAR: AvatarConfig = {
  gender: 'l',
  skin: SKIN_TONES[1],
  hair: 'pendek',
  hairColor: HAIR_COLORS[0],
  top: 'seragam',
  topColor: '#F2EFE6',
  accent: '#B3261E',
  bottom: 'pendek',
  bottomColor: '#B3261E',
  shoes: 'sneaker',
  shoesColor: '#2B211A',
  acc: ['ransel'],
  accColor: '#6B4A2E',
};

/** Avatar awal untuk pemain perempuan (seragam SD, rok merah, rambut kuncir). */
export const DEFAULT_AVATAR_P: AvatarConfig = { ...DEFAULT_AVATAR, gender: 'p', hair: 'kuncir', bottom: 'rok' };

/* ------------------------------ Tokoh tanpa model asli ------------------------------ */

import type { CharacterLook } from './types';

/** Ubah `look` lama (warna baju, topi, aksesori) menjadi avatar John/Jane Doe. */
export function avatarFromLook(look: CharacterLook, gender: Gender): AvatarConfig {
  const hat = look.hat ?? 'none';
  const acc: AccStyle[] = [];
  let accColor = look.hatColor ?? '#2B2B2B';
  if (hat === 'peci' || hat === 'blangkon') acc.push('peci');
  if (hat === 'army_cap' || hat === 'peta_cap') acc.push('topi_militer');
  if (hat === 'headband') acc.push('ikat_kepala');
  if (look.accessory === 'glasses' || look.accessory === 'glasses_tie') {
    acc.push('kacamata');
    if (!acc.includes('peci') && !acc.includes('topi_militer')) accColor = '#2B2B2B';
  }
  if (look.accessory === 'tie' || look.accessory === 'glasses_tie') acc.push('dasi');
  const kerudung = hat === 'kerudung';
  return {
    gender,
    skin: look.skin ?? SKIN_TONES[1],
    hair: kerudung ? 'kerudung' : gender === 'p' ? 'sanggul' : 'pendek',
    hairColor: kerudung ? (look.hatColor ?? '#EDE3D0') : HAIR_COLORS[0],
    top: gender === 'p' ? 'kebaya' : 'kemeja',
    topColor: look.shirt,
    accent: hat === 'headband' ? '#B3261E' : '#5A2A22',
    bottom: gender === 'p' ? 'sarung' : 'panjang',
    bottomColor: look.pants,
    shoes: 'pantofel',
    shoesColor: '#2B211A',
    acc,
    accColor,
  };
}

/** `look` untuk pemain (Raka) dari avatar Edit Skin. */
export function lookFromAvatar(a: AvatarConfig): CharacterLook {
  if (!AVATAR_SHOP)
    return {
      shirt: '#F7F5EF',
      pants: '#B3261E',
      scale: 0.82,
      model: SIMPLE_AVATAR_MODEL[a.gender],
      swing: 0.45,
      legSwing: a.gender === 'p' ? 0.15 : 0.45,
    };
  return {
    shirt: a.topColor,
    pants: a.bottomColor,
    skin: a.skin,
    scale: 0.82,
    model: AVATAR_MODEL[a.gender],
    avatar: a,
    swing: 0.45,
    legSwing: 0.45,
  };
}
