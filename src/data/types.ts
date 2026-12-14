/**
 * Kontrak data untuk seluruh peristiwa sejarah.
 * Setiap peristiwa baru (via skill @gamesejarah) WAJIB mematuhi interface di file ini.
 */

/** Koordinat lantai [x, z] di dalam ruangan (pusat ruangan = [0, 0], +z mengarah ke kamera). */
export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

/** Kamera sinematik: bergerak dari `from` ke `to` sambil menatap `look` → `lookTo`. */
export interface CameraShot {
  from: Vec3;
  to?: Vec3;
  look: Vec3;
  lookTo?: Vec3;
  /** Lama gerak kamera (detik). */
  duration?: number;
}

/** Gerakan tokoh di dalam cutscene 3D. `actor` = 'player' atau ID NPC. */
export interface ActorAction {
  actor: string;
  /** Pindah langsung ke posisi ini. */
  teleport?: Vec2;
  /** Berjalan ke posisi ini. */
  moveTo?: Vec2;
  speed?: number;
  /** Langsung berbaring atau bangun dengan animasi. */
  pose?: 'lie' | 'stand';
  /** Arah hadap (derajat, 0 = menghadap +z / ke kamera). */
  face?: number;
  /** Sembunyikan / tampilkan tokoh. */
  visible?: boolean;
}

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
  /** Path model 3D (.glb) tokoh. Jika diisi, karakter balok diganti model ini. */
  model?: string;
  /** Besar ayunan lengan untuk model .glb (radian, default 0.35). */
  swing?: number;
  /** Besar ayunan kaki untuk model .glb (radian, default sama dengan swing). */
  legSwing?: number;
}

export interface NPCDef {
  /** Ucapan singkat (bersuara) saat pemain mendekat. */
  barks?: string[];
  id: string;
  name: string;
  /** Keterangan singkat di bawah nama, mis. "Golongan Tua". */
  role?: string;
  position: Vec2;
  /** Arah hadap dalam derajat (0 = menghadap kamera / +z). */
  facing?: number;
  /** Duduk menghadap arah kursi selama berada di ruangan ini. */
  seated?: boolean;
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

export interface RadioDialConfig {
  /** Frekuensi yang harus ditemukan berurutan (0–100). */
  stations: number[];
  /** Potongan siaran yang makin jelas di setiap stasiun. */
  broadcast: string[];
  /** Kalimat siaran dalam bahasa aslinya (dibacakan suara radio). */
  voice?: string;
}

export interface StealthTuneConfig {
  type: 'stealth_tune';
  /** Posisi radio tabung. */
  radioPosition: Vec2;
  /** Detik menahan aksi hingga sinyal penuh. */
  tuneDuration: number;
  progressLabel: string;
  /** Setelah radio menyala, buka minigame putar frekuensi (seperti membuka brankas). */
  dial?: RadioDialConfig;
}

export interface CollectItemDef {
  id: string;
  label: string;
  /** Info singkat yang tampil saat item diambil (menggantikan "Diperoleh: …"). */
  note?: string;
  /** Ikon di tas (emoji). */
  icon?: string;
  /** Dialog yang diputar saat item diambil (mis. pendapat tokoh, penjelasan benda). */
  dialog?: CutsceneStep[];
  /** Tampilan dekat benda saat dialog diputar. */
  closeup?: Closeup;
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

/** Benda di peta yang hanya dilihat (tidak masuk tas, tidak hilang dari peta). */
export interface InspectableDef {
  id: string;
  label: string;
  position: Vec2;
  dialog: CutsceneStep[];
  closeup?: Closeup;
}

/** Tampilan dekat (close-up) benda: dokumen bertulisan, foto, atau benda. */
export type Closeup =
  | { kind: 'document'; title: string; text: string; style?: 'typed' | 'hand' | 'print' }
  | { kind: 'photo'; art: LatarArt; caption: string }
  | { kind: 'object'; icon: string; caption: string };

/** Barang di tas yang terbawa ke babak berikutnya. */
export interface InvItem {
  id: string;
  label: string;
  icon: string;
}

/** Mengendap menuju titik tujuan (mis. pintu), dipandu tanda panah di jalan. */
export interface ReachPointConfig {
  type: 'reach_point';
  target: { position: Vec2; label: string; radius?: number };
  /** Titik-titik jalur yang ditandai panah (dari awal ke tujuan). */
  guide: Vec2[];
  progressLabel: string;
}

/** Jelajah: lihat benda-benda wajib, lalu menuju titik tujuan. */
export interface ExploreConfig {
  type: 'explore';
  /** ID inspectable yang wajib dilihat sebelum titik tujuan terbuka. */
  mustInspect: string[];
  target: { position: Vec2; label: string };
  progressLabel: string;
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

/** Target yang didekati pemain untuk membuka modal minigame (NPC atau titik). */
export type ApproachTarget = { kind: 'npc'; npcId: string } | { kind: 'point'; position: Vec2; label: string };

export interface ChoiceOption {
  text: string;
  /** Pilihan yang sesuai sejarah / menenangkan. */
  good: boolean;
  /** Tanggapan setelah pilihan dipilih. */
  reply: string;
  replySpeaker: string;
}

export interface ChoiceRound {
  /** Kalimat lawan bicara sebelum pemain memilih. */
  speaker: string;
  line: string;
  options: ChoiceOption[];
}

/** Debat / perundingan: pilih kalimat yang tepat di beberapa putaran. */
export interface DialogueChoiceConfig {
  type: 'dialogue_choice';
  target: ApproachTarget;
  title: string;
  rounds: ChoiceRound[];
  /** Jika diisi, tampil meter (mis. "Kepercayaan Wikana") yang naik/turun mengikuti pilihan. */
  meterLabel?: string;
  progressLabel: string;
}

export interface SwitchboardLine {
  id: string;
  label: string;
  number: string;
}

export interface SwitchboardStep {
  /** Instruksi yang tampil di papan. */
  prompt: string;
  correctLineId: string;
  speaker: string;
  reply: string;
}

/** Papan operator telepon: sambungkan kabel ke nomor yang tepat. */
export interface SwitchboardConfig {
  type: 'switchboard';
  target: ApproachTarget;
  lines: SwitchboardLine[];
  steps: SwitchboardStep[];
  /** Petunjuk buku telepon. */
  phonebook: string[];
  progressLabel: string;
}

export interface TypingChange {
  before: string;
  after: string;
  /** Pilihan pengecoh untuk kuis perubahan. */
  decoy: string;
}

/** Ketik kilat (spam): tekan tombol berulang hingga naskah selesai sebelum fajar. */
export interface TypingSpamConfig {
  type: 'typing_spam';
  target: ApproachTarget;
  text: string;
  /** Batas waktu dalam detik. */
  timeLimit: number;
  /** Karakter yang muncul per ketukan. */
  charsPerPress: number;
  changes: TypingChange[];
  progressLabel: string;
}

/** Ruangan tanpa minigame (mis. epilog): selesai setelah cutscene pembuka. */
export interface CutsceneOnlyConfig {
  type: 'cutscene_only';
  progressLabel: string;
}

export type MechanicConfig =
  | StealthTuneConfig
  | CollectDeliverConfig
  | StealthEscortConfig
  | PuzzleAssembleConfig
  | RhythmActionConfig
  | DialogueChoiceConfig
  | SwitchboardConfig
  | TypingSpamConfig
  | CutsceneOnlyConfig
  | ExploreConfig
  | ReachPointConfig;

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

/* ------------------------------------------------------------------ */
/* Cutscene, kartu tempat, transisi, kuis (v2)                          */
/* ------------------------------------------------------------------ */

/**
 * Langkah cutscene. Teks boleh memuat `{nama}` (diganti nama pemain).
 * - `latar`: narasi layar penuh bergaya ilustrasi (cutscene latar belakang).
 * - `line`: dialog tokoh di atas adegan 3D (cutscene dialog). `npcId` menggerakkan mulut tokoh.
 * - `monolog`: suara hati pemain (Raka / nama pemain).
 * - `journal`: halaman Jurnal untuk berpindah ke tokoh asli.
 */
export type CutsceneStep =
  | { kind: 'latar'; text: string; art?: LatarArt; caption?: string }
  | { kind: 'line'; speaker: string; text: string; npcId?: string; recorded?: boolean }
  | { kind: 'monolog'; text: string }
  | { kind: 'journal'; character: string; text: string }
  | {
      /** Adegan 3D dengan kamera sinematik (bukan dari atas). Bisa berisi dialog atau hanya gambar. */
      kind: 'shot';
      camera: CameraShot;
      actions?: ActorAction[];
      speaker?: string;
      npcId?: string;
      text?: string;
      /** Teks berupa suara hati pemain. */
      monolog?: boolean;
      /** Keterangan kecil di pojok layar. */
      caption?: string;
      /** Maju otomatis setelah sekian detik (untuk adegan tanpa teks). */
      hold?: number;
    };

/** Ilustrasi sederhana untuk cutscene latar (digambar dengan CSS/SVG). */
export type LatarArt =
  | 'museum'
  | 'colonial'
  | 'radio'
  | 'meeting'
  | 'night_house'
  | 'rice_field'
  | 'village'
  | 'empty_chairs'
  | 'telephone'
  | 'typewriter'
  | 'flag'
  | 'photo'
  | 'newspaper';

export interface PlaceCard {
  name: string;
  address: string;
  time: string;
  /** Keadaan tempat itu sekarang. */
  now: string;
  /** Posisi pin di peta mini (0–1, kiri-atas = 0,0). */
  pin: [number, number];
}

export type TransitionKind =
  | 'timewarp_back'
  | 'timewarp_forward'
  | 'sound_bridge'
  | 'street_lamps'
  | 'wall_clock'
  | 'map_route'
  | 'split_screen'
  | 'sunset'
  | 'door'
  | 'dawn_window'
  | 'photo'
  | 'journal';

export interface TransitionDef {
  kind: TransitionKind;
  /** Kalimat narasi singkat selama transisi. */
  caption: string;
  /** Cap tanggal di Jurnal, mis. "15 Agustus 1945". */
  stamp: string;
}

export interface QuizDef {
  question: string;
  options: string[];
  /** Indeks jawaban benar; -1 = pertanyaan refleksi (semua jawaban diterima). */
  answer: number;
  explain: string;
}

export interface RoomDef {
  id: string;
  /** Label babak, mis. "Prolog", "Babak 3", "Babak 8 · 2/2". */
  babak?: string;
  /** 'now' = masa kini (tanpa filter sepia). */
  era?: 'now' | 'past';
  place?: PlaceCard;
  transitionIn?: TransitionDef;
  /** Cutscene pembuka (latar + dialog). */
  intro?: CutsceneStep[];
  /** Kalimat pembuka misi (tampil sebelum minigame dimulai). */
  mission?: string;
  /** Cutscene sesudah misi. */
  outro?: CutsceneStep[];
  quiz?: QuizDef;
  /** true = pemain mengendalikan Raka (nama & tampilan mengikuti pemain). */
  playerIsRaka?: boolean;
  /** Benda yang bisa dilihat (close-up + dialog), tetap di peta. */
  inspectables?: InspectableDef[];
  /** Barang yang masuk tas saat babak ini selesai (dipakai di babak berikutnya). */
  grants?: InvItem[];
  /** ID barang di tas yang terpakai (hilang) saat babak ini selesai. */
  consumes?: string[];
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
