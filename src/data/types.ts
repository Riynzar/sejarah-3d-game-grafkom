/**
 * Kontrak data untuk seluruh peristiwa sejarah.
 * Setiap peristiwa baru (via skill @gamesejarah) WAJIB mematuhi interface di file ini.
 */

/** Koordinat lantai [x, z] di dalam ruangan (pusat ruangan = [0, 0], +z mengarah ke kamera). */
export type Vec2 = [number, number];

export type TimeOfDay = 'night' | 'dawn' | 'day' | 'dusk';

export type HatStyle = 'peci' | 'army_cap' | 'peta_cap' | 'helmet' | 'kerudung' | 'headband' | 'blangkon' | 'none';

export type AccessoryStyle = 'glasses' | 'tie' | 'glasses_tie' | 'none';

/** Palet & aksesoris karakter Cute Blocky Chibi (toy-like). */
export interface CharacterLook {
  shirt: string;
  pants: string;
  skin?: string;
  hat?: HatStyle;
  hatColor?: string;
  /** Aksesoris ikonik simpel (kacamata bulat, dasi, dsb.). */
  accessory?: AccessoryStyle;
  /** Ekspresi alis (mis. 'stern' untuk penjaga patroli). */
  mood?: 'friendly' | 'stern';
  /** Tinggi relatif (1 = normal, 0.7 = anak-anak). */
  scale?: number;
}

export interface NPCDef {
  id: string;
  name: string;
  /** Keterangan singkat di bawah nama, mis. "Golongan Tua". */
  role?: string;
  position: Vec2;
  /** Arah hadap dalam derajat (0 = menghadap kamera / +z). */
  facing?: number;
  look: CharacterLook;
  /** NPC dekoratif tidak memiliki interaksi dan tidak menampilkan label. */
  decorative?: boolean;
  /** Jika true, NPC tidak muncul sampai dipicu mekanik (mis. kedatangan Soebardjo). */
  hiddenUntilArrival?: boolean;
}

export interface GuardDef {
  id: string;
  /** Titik-titik patroli (loop). */
  path: Vec2[];
  speed?: number;
  viewDistance?: number;
  /** Lebar sudut pandang total, dalam derajat. */
  viewAngle?: number;
  /** Lama berhenti di tiap titik patroli (detik). */
  pause?: number;
}

export type PropType =
  | 'desk'
  | 'table'
  | 'long_table'
  | 'chair'
  | 'cabinet'
  | 'shelf'
  | 'jar_shelf'
  | 'radio'
  | 'typewriter'
  | 'lamp_post'
  | 'crate'
  | 'barrel'
  | 'bamboo_cluster'
  | 'tree'
  | 'house'
  | 'fence'
  | 'car'
  | 'rug'
  | 'plant'
  | 'lab_bench'
  | 'bed'
  | 'microphone'
  | 'gate'
  | 'paper_stack';

export interface PropDef {
  type: PropType;
  position: Vec2;
  /** Rotasi Y dalam derajat. */
  rotation?: number;
  scale?: number;
  /** Warna utama opsional (default mengikuti tema). */
  color?: string;
  /** Matikan collider (untuk properti dekoratif yang bisa dilewati). */
  noCollide?: boolean;
}

export interface RoomTheme {
  outdoor: boolean;
  timeOfDay: TimeOfDay;
  floor: string;
  wall: string;
  /** Warna aksen (list dinding, kusen, pagar). */
  trim: string;
  /** Posisi lampu pijar hangat (untuk adegan malam/dalam ruangan). */
  lamps?: Vec2[];
}

/* ------------------------------------------------------------------ */
/* Konfigurasi mekanik interaktif (modular, lihat components/3d/mechanics) */
/* ------------------------------------------------------------------ */

export interface StealthTuneConfig {
  type: 'stealth_tune';
  /** Posisi radio tabung. */
  radioPosition: Vec2;
  /** Detik menahan aksi hingga sinyal penuh. */
  tuneDuration: number;
  progressLabel: string;
}

export interface CollectItemDef {
  id: string;
  label: string;
  /** Item tergeletak di lantai, atau dipegang NPC (ambil dengan aksi di dekat NPC). */
  source: { kind: 'floor'; position: Vec2 } | { kind: 'npc'; npcId: string };
}

export interface HazardConfig {
  label: string;
  count: number;
  speed: number;
  radius: number;
}

export interface ArrivalConfig {
  npcId: string;
  from: Vec2;
  to: Vec2;
  /** Pesan yang muncul ketika NPC tiba. */
  message: string;
}

export interface CollectDeliverConfig {
  type: 'collect_deliver';
  items: CollectItemDef[];
  /** Tujuan penyerahan: NPC tertentu atau titik di ruangan (mis. meja perundingan). */
  deliverTo: { kind: 'npc'; npcId: string } | { kind: 'point'; position: Vec2; label: string };
  hazards?: HazardConfig;
  /** NPC yang datang setelah semua item terkumpul (penyerahan baru bisa dilakukan setelah NPC tiba). */
  arrival?: ArrivalConfig;
  progressLabel: string;
}

export interface StealthEscortConfig {
  type: 'stealth_escort';
  escortNpcIds: string[];
  /** Zona gerbang keluar yang harus dicapai bersama rombongan. */
  exitZone: { position: Vec2; radius: number };
  stoneCooldown: number;
  progressLabel: string;
}

export interface PuzzlePieceDef {
  id: string;
  /** Potongan teks yang akan disusun. */
  text: string;
  fromNpcId: string;
  /** Urutan benar (0-based). */
  order: number;
}

export interface PuzzleAssembleConfig {
  type: 'puzzle_assemble';
  pieces: PuzzlePieceDef[];
  /** NPC di meja mesin tik tempat potongan disusun. */
  assembleNpcId: string;
  progressLabel: string;
}

export interface RhythmActionConfig {
  type: 'rhythm_action';
  /** Posisi tiang bambu bendera. */
  polePosition: Vec2;
  /** Jumlah ketukan tepat yang dibutuhkan hingga bendera di puncak. */
  beatsRequired: number;
  /** Kecepatan indikator (siklus per detik). */
  speed: number;
  /** Lebar zona hijau (0-1). */
  zoneWidth: number;
  progressLabel: string;
}

export type MechanicConfig =
  | StealthTuneConfig
  | CollectDeliverConfig
  | StealthEscortConfig
  | PuzzleAssembleConfig
  | RhythmActionConfig;

export type MechanicType = MechanicConfig['type'];

/* ------------------------------------------------------------------ */

export interface ControlHint {
  /** ID unik konsep mekanik — dipakai untuk mendeteksi apakah panduan sudah pernah tampil di sesi ini. */
  mechanicId: string;
  mechanicName: string;
  /** Subjudul super ringkas (maks 4-6 kata). */
  summary: string;
  /** Daftar kontrol ringkas PC: pasangan [tombol, 2-3 kata aksi]. */
  pcInstruction: [string, string][];
  /** Daftar kontrol ringkas Mobile: pasangan [ikon/tombol, 2-3 kata aksi]. */
  mobileInstruction: [string, string][];
}

export interface HistoricalReading {
  title: string;
  /** Narasi sejarah objektif (tanpa istilah game). Boleh lebih dari satu paragraf. */
  body: string[];
  /** Minimal 1 referensi kredibel. */
  source: string[];
}

export interface RoomDef {
  id: string;
  title: string;
  dateLabel: string;
  location: string;
  /** Instruksi misi singkat yang tampil di HUD. */
  objective: string;
  playerName: string;
  playerLook: CharacterLook;
  playerStart: Vec2;
  /** Ukuran ruangan [lebar, kedalaman]. */
  size: [number, number];
  theme: RoomTheme;
  props: PropDef[];
  npcs: NPCDef[];
  guards?: GuardDef[];
  mechanic: MechanicConfig;
  controlHint: ControlHint;
  historicalReading: HistoricalReading;
}

export interface HistoricalEvent {
  slug: string;
  title: string;
  /** Tahun/rentang untuk ditampilkan di kartu Home Hub. */
  year: string;
  period: string;
  /** Deskripsi 1 kalimat untuk kartu Home Hub. */
  description: string;
  rooms: RoomDef[];
}
