/**
 * Zustand store. Progres (babak terakhir, skor, tas, nama, mekanik yang sudah dikenal)
 * disimpan otomatis di penyimpanan peramban lewat ./save.ts, jadi bisa dilanjutkan setelah tab ditutup.
 */
import { create } from 'zustand';
import { getEventBySlug } from '../data/eventsRegistry';
import type { Closeup, CutsceneStep, HistoricalEvent, InvItem, RoomDef } from '../data/types';
import { sfx, setMuted } from '../audio/sfx';
import { stopSpeaking } from '../audio/voice';
import { runtime } from './runtime';
import { clearSave, loadSave, writeSave, type EventSave } from './save';
import { SHOP, type AvatarConfig } from '../data/avatar';

const initialSave = loadSave();
setMuted(initialSave.muted);

function runtimeTalkingReset() {
  runtime.talking.clear();
}

export type Screen = 'hub' | 'playing' | 'complete';
/** Urutan sajian di setiap babak: transisi → kartu tempat → cutscene → pembuka misi → main → cutscene sesudah → kuis. */
export type SeqPhase = 'transition' | 'card' | 'intro' | 'mission' | 'outro' | 'quiz';

export interface RoomScore {
  /** Kuis dijawab benar pada percobaan pertama. */
  quiz: boolean;
  /** Jumlah kesalahan (ketahuan, salah pilih, dsb.). */
  mistakes: number;
}

/** Satu bintang kuis hanya tersedia jika bagian ini punya kuis. */
export function maxStars(room: RoomDef) {
  if (room.mechanic.type === 'cutscene_only') return 0;
  return room.quiz ? 3 : 2;
}

/** Bintang per babak: 1 (selesai) + 1 (tanpa kesalahan) + 1 (kuis benar). */
export function starsOf(score: RoomScore | undefined) {
  if (!score) return 0;
  return 1 + (score.mistakes === 0 ? 1 : 0) + (score.quiz ? 1 : 0);
}

/** Ganti `{nama}` dengan nama pemain. */
export function fmtName(text: string, name: string) {
  return text.split('{nama}').join(name);
}
export type RoomPhase = 'playing' | 'cleared';

export type ToastTone = 'info' | 'danger' | 'success';

export interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}

export interface PuzzleState {
  open: boolean;
  /** Dinaikkan setiap kali susunan berhasil (dibaca mekanik untuk menyelesaikan room). */
  solvedToken: number;
}

interface GameState {
  screen: Screen;
  eventSlug: string | null;
  roomIndex: number;
  roomPhase: RoomPhase;
  /** Dinaikkan setiap kali room dimulai/diulang — dipakai sebagai React key untuk remount scene. */
  roomRunId: number;
  /** Dinaikkan saat pemain tertangkap — pemain & mekanik kembali ke posisi awal. */
  resetToken: number;

  showGlobalControls: boolean;
  showMechanicHint: boolean;
  readingOpen: boolean;
  /** Arsip dibuka otomatis karena misi selesai. */
  readingAuto: boolean;
  puzzle: PuzzleState;
  seenMechanics: string[];

  progress: number;
  progressNote: string;
  /** Barang yang sedang dibawa di babak ini (tampil di tas). */
  carrying: InvItem[];
  /** Tas: barang yang terbawa antar-babak. */
  inventory: InvItem[];
  /** Dialog/close-up yang sedang tampil di tengah permainan. */
  talk: { steps: CutsceneStep[]; index: number; closeup?: Closeup; seq: number; onDone?: () => void } | null;
  /** Hasil foto adegan (efek cekrek kamera). */
  photo: { url: string; caption: string } | null;
  setPhoto: (p: { url: string; caption: string } | null) => void;

  /** Benda yang sudah dilihat di babak ini. */
  inspected: string[];
  /** Ajakan interaksi benda lihat (prioritas di atas interactPrompt). */
  inspectPrompt: string | null;
  interactPrompt: string | null;
  activeTargets: string[];
  toast: Toast | null;
  muted: boolean;
  /** Indeks room yang sudah diselesaikan (per peristiwa). Disimpan di localStorage. */
  clearedRooms: Record<string, number[]>;

  /** Nama pemain (menggantikan "Raka" di semua dialog). */
  playerName: string;
  /** Antrian sajian babak yang sedang berjalan; kosong = bermain bebas. */
  seqQueue: SeqPhase[];
  /** Indeks langkah cutscene (intro/outro) yang sedang tampil. */
  stepIndex: number;
  journalOpen: boolean;
  /** Progres tersimpan per peristiwa (untuk tombol "Lanjutkan"). */
  saves: Record<string, EventSave>;
  /** Skor per babak untuk peristiwa aktif. */
  scores: Record<number, RoomScore>;
  /** Kesalahan pada percobaan babak saat ini. */
  mistakes: number;

  setPlayerName: (name: string) => void;
  /** Nama sudah diisi (layar nama pertama kali tidak muncul lagi). */
  nameSet: boolean;
  avatar: AvatarConfig;
  /** Barang kustomisasi yang dimiliki ("slot:id"). */
  owned: string[];
  bestStars: Record<string, Record<number, number>>;
  starsSpent: number;
  skinOpen: boolean;
  openSkin: () => void;
  closeSkin: () => void;
  /** Simpan nama & avatar dari Edit Skin / layar nama pertama. */
  saveProfile: (name: string, avatar: AvatarConfig) => void;
  /** Beli barang dengan bintang. Mengembalikan false bila bintang kurang. */
  buyItem: (key: string) => boolean;
  advanceSequence: () => void;
  skipCutscene: () => void;
  answerQuiz: (correct: boolean) => void;
  addMistake: () => void;
  openJournal: () => void;
  closeJournal: () => void;

  openGlobalControls: () => void;
  closeGlobalControls: () => void;
  closeMechanicHint: () => void;
  openReading: () => void;
  closeReading: () => void;
  toggleReading: () => void;
  openPuzzle: () => void;
  closePuzzle: () => void;
  solvePuzzle: () => void;

  startEvent: (slug: string) => void;
  /** Lanjutkan peristiwa dari babak yang tersimpan. */
  continueEvent: (slug: string) => void;
  /** Lompat ke babak yang sudah pernah diselesaikan. */
  jumpToRoom: (slug: string, index: number) => void;
  /** Sedang main ulang satu babak dari Daftar Babak: simpanan tidak berubah, selesai → kembali ke lobby. */
  replay: boolean;
  replayRoom: (slug: string, index: number) => void;
  /** Hapus semua progres tersimpan. */
  resetProgress: () => void;
  enterRoom: (index: number, opts?: { skipIntro?: boolean }) => void;
  restartRoom: () => void;
  clearRoom: () => void;
  nextRoom: () => void;
  exitToHub: () => void;
  caught: (text?: string) => void;

  setProgress: (value: number, note?: string) => void;
  setCarrying: (items: InvItem[]) => void;
  openTalk: (steps: CutsceneStep[], closeup?: Closeup, onDone?: () => void) => void;
  advanceTalk: () => void;
  closeTalk: () => void;
  markInspected: (id: string) => void;
  setInspectPrompt: (text: string | null) => void;
  setInteractPrompt: (text: string | null) => void;
  setActiveTargets: (ids: string[]) => void;
  showToast: (text: string, tone?: ToastTone) => void;
  toggleMute: () => void;
}

let toastSeq = 0;
let talkSeq = 0;
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'hub',
  eventSlug: null,
  roomIndex: 0,
  roomPhase: 'playing',
  roomRunId: 0,
  resetToken: 0,

  // Popup arahan kontrol muncul SETIAP kali webgame dibuka
  showGlobalControls: true,
  showMechanicHint: false,
  readingOpen: false,
  readingAuto: false,
  puzzle: { open: false, solvedToken: 0 },
  seenMechanics: initialSave.seenMechanics,

  progress: 0,
  progressNote: '',
  carrying: [],
  inventory: [],
  talk: null,
  photo: null,
  setPhoto: (photo) => set({ photo }),
  inspected: [],
  inspectPrompt: null,
  interactPrompt: null,
  activeTargets: [],
  toast: null,
  muted: initialSave.muted,
  clearedRooms: initialSave.clearedRooms,
  saves: initialSave.events,

  playerName: initialSave.playerName,
  nameSet: initialSave.nameSet,
  avatar: initialSave.avatar,
  owned: initialSave.owned,
  bestStars: initialSave.bestStars,
  starsSpent: initialSave.starsSpent,
  skinOpen: false,
  replay: false,
  openSkin: () => set({ skinOpen: true }),
  closeSkin: () => set({ skinOpen: false }),
  saveProfile: (name, avatar) => {
    get().setPlayerName(name);
    set({ nameSet: true, avatar });
    persist(get);
  },
  buyItem: (key) => {
    const s = get();
    if (s.owned.includes(key)) return true;
    const item = SHOP.find((i) => `${i.slot}:${i.id}` === key);
    if (!item || starBalance(s) < item.price) return false;
    set({ owned: [...s.owned, key], starsSpent: s.starsSpent + item.price });
    persist(get);
    sfx.success();
    return true;
  },
  seqQueue: [],
  stepIndex: 0,
  journalOpen: false,
  scores: {},
  mistakes: 0,

  setPlayerName: (name) => {
    const clean = name.replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 16);
    set({ playerName: clean || 'Raka' });
    persist(get);
  },

  advanceSequence: () => {
    const s = get();
    const room = getActiveRoom(s);
    const phase = s.seqQueue[0];
    if (!room || !phase) return;
    const steps = phase === 'intro' ? room.intro : phase === 'outro' ? room.outro : undefined;
    if (steps && s.stepIndex < steps.length - 1) {
      set({ stepIndex: s.stepIndex + 1, photo: null });
      return;
    }
    finishPhase(set, get);
  },

  skipCutscene: () => {
    const s = get();
    const phase = s.seqQueue[0];
    if (phase === 'intro' || phase === 'outro') {
      stopSpeaking();
      finishPhase(set, get);
    }
  },

  answerQuiz: (correct) => {
    const s = get();
    const prev = s.scores[s.roomIndex] ?? { quiz: false, mistakes: s.mistakes };
    set({ scores: { ...s.scores, [s.roomIndex]: { ...prev, quiz: correct } } });
    recordStars(set, get);
    if (get().replay) persist(get);
    else saveEvent(set, get, {});
  },

  addMistake: () => set((s) => ({ mistakes: s.mistakes + 1 })),
  openJournal: () => set({ journalOpen: true }),
  closeJournal: () => set({ journalOpen: false }),

  openGlobalControls: () => set({ showGlobalControls: true }),
  closeGlobalControls: () => set({ showGlobalControls: false }),
  closeMechanicHint: () => {
    const room = getActiveRoom(get());
    set((s) => ({
      showMechanicHint: false,
      seenMechanics:
        room && !s.seenMechanics.includes(room.controlHint.mechanicId)
          ? [...s.seenMechanics, room.controlHint.mechanicId]
          : s.seenMechanics,
    }));
    persist(get);
  },
  openReading: () => set({ readingOpen: true, readingAuto: false }),
  closeReading: () => set({ readingOpen: false, readingAuto: false }),
  toggleReading: () => {
    const s = get();
    if (s.screen !== 'playing' || s.talk || s.readingAuto) return;
    if (s.readingOpen) s.closeReading();
    else if (!s.showGlobalControls && !s.showMechanicHint && !s.puzzle.open && s.seqQueue.length === 0 && !s.journalOpen)
      s.openReading();
  },
  openPuzzle: () => set((s) => ({ puzzle: { ...s.puzzle, open: true } })),
  closePuzzle: () => set((s) => ({ puzzle: { ...s.puzzle, open: false } })),
  solvePuzzle: () => set((s) => ({ puzzle: { open: false, solvedToken: s.puzzle.solvedToken + 1 } })),

  startEvent: (slug) => {
    if (!getEventBySlug(slug)) return;
    const { [slug]: _old, ...others } = get().saves;
    set({ eventSlug: slug, screen: 'playing', scores: {}, inventory: [], saves: others, replay: false });
    get().enterRoom(0);
  },

  continueEvent: (slug) => {
    const event = getEventBySlug(slug);
    const sv = get().saves[slug];
    if (!event || !sv || sv.completed) return get().startEvent(slug);
    const index = Math.max(0, Math.min(event.rooms.length - 1, sv.roomIndex));
    set({ eventSlug: slug, screen: 'playing', scores: sv.scores ?? {}, inventory: inventoryBefore(event, index), replay: false });
    get().enterRoom(index);
  },

  jumpToRoom: (slug, index) => get().replayRoom(slug, index),

  replayRoom: (slug, index) => {
    const event = getEventBySlug(slug);
    const s = get();
    if (!event || !event.rooms[index] || !(s.clearedRooms[slug] ?? []).includes(index)) return;
    set({
      eventSlug: slug,
      screen: 'playing',
      scores: s.saves[slug]?.scores ?? {},
      inventory: inventoryBefore(event, index),
      replay: true,
      showGlobalControls: false,
    });
    get().enterRoom(index);
  },

  resetProgress: () => {
    clearSave();
    set({ saves: {}, clearedRooms: {}, seenMechanics: [], scores: {}, inventory: [] });
    persist(get);
  },

  enterRoom: (index, opts) => {
    const event = getActiveEvent(get());
    if (!event) return;
    const room = event.rooms[index];
    if (!room) return;
    const queue: SeqPhase[] = [];
    if (!opts?.skipIntro) {
      if (room.transitionIn) queue.push('transition');
      if (room.place) queue.push('card');
      if (room.intro?.length) queue.push('intro');
    }
    if (room.mission) queue.push('mission');
    set((s) => ({
      seqQueue: queue,
      stepIndex: 0,
      journalOpen: false,
      mistakes: 0,
      roomIndex: index,
      roomPhase: 'playing',
      roomRunId: s.roomRunId + 1,
      resetToken: 0,
      showMechanicHint:
        queue.length === 0 && room.mechanic.type !== 'cutscene_only' && !s.seenMechanics.includes(room.controlHint.mechanicId),
      readingOpen: false,
      readingAuto: false,
      puzzle: { open: false, solvedToken: 0 },
      progress: 0,
      progressNote: '',
      carrying: [],
      talk: null,
      photo: null,
      inspected: [],
      inspectPrompt: null,
      interactPrompt: null,
      activeTargets: [],
      toast: null,
    }));
    if (get().replay) return;
    const prevSave = get().saves[get().eventSlug ?? ''];
    saveEvent(set, get, { roomIndex: Math.max(prevSave?.roomIndex ?? 0, index) });
  },

  restartRoom: () => get().enterRoom(get().roomIndex, { skipIntro: true }),

  clearRoom: () => {
    const s = get();
    if (s.roomPhase === 'cleared' || !s.eventSlug) return;
    const slug = s.eventSlug;
    const prev = s.clearedRooms[slug] ?? [];
    sfx.success();
    const room = getActiveRoom(s);
    const queue: SeqPhase[] = [];
    if (room?.outro?.length) queue.push('outro');
    if (room?.quiz) queue.push('quiz');
    let inventory = s.inventory.filter((it) => !room?.consumes?.includes(it.id));
    for (const g of room?.grants ?? []) if (!inventory.some((it) => it.id === g.id)) inventory = [...inventory, g];
    set({
      inventory,
      carrying: [],
      talk: null,
      inspectPrompt: null,
      roomPhase: 'cleared',
      progress: 1,
      interactPrompt: null,
      activeTargets: [],
      seqQueue: queue,
      stepIndex: 0,
      scores: { ...s.scores, [s.roomIndex]: { quiz: false, mistakes: s.mistakes } },
      readingOpen: queue.length === 0,
      readingAuto: queue.length === 0,
      puzzle: { ...s.puzzle, open: false },
      clearedRooms: {
        ...s.clearedRooms,
        [slug]: prev.includes(s.roomIndex) ? prev : [...prev, s.roomIndex],
      },
    });
    recordStars(set, get);
    // Titik simpan: babak ini tuntas, "Lanjutkan" membuka babak berikutnya
    const total = getActiveEvent(s)?.rooms.length ?? 0;
    // Mengulang babak lama (lewat "Pilih Babak") tidak memundurkan titik "Lanjutkan".
    const prevSave = s.saves[slug];
    if (s.replay) return persist(get);
    if (s.roomIndex + 1 >= total) saveEvent(set, get, { completed: true });
    else saveEvent(set, get, { roomIndex: Math.max(prevSave?.roomIndex ?? 0, s.roomIndex + 1) });
  },

  nextRoom: () => {
    const s = get();
    if (s.replay) return s.exitToHub();
    const event = getActiveEvent(s);
    if (!event) return;
    if (s.roomIndex >= event.rooms.length - 1) {
      set({ screen: 'complete', readingOpen: false, readingAuto: false, interactPrompt: null });
    } else {
      get().enterRoom(s.roomIndex + 1);
    }
  },

  exitToHub: () =>
    set({
      replay: false,
      screen: 'hub',
      readingOpen: false,
      readingAuto: false,
      showMechanicHint: false,
      puzzle: { open: false, solvedToken: 0 },
      interactPrompt: null,
      toast: null,
      seqQueue: [],
      journalOpen: false,
    }),

  caught: (text = 'Ketahuan patroli! Kembali ke titik awal.') => {
    sfx.caught();
    set((s) => ({ resetToken: s.resetToken + 1, mistakes: s.mistakes + 1 }));
    get().showToast(text, 'danger');
  },

  setProgress: (value, note) =>
    set((s) => ({
      progress: Math.max(0, Math.min(1, value)),
      progressNote: note ?? s.progressNote,
    })),
  setCarrying: (items) => set({ carrying: items }),
  openTalk: (steps, closeup, onDone) => {
    if (steps.length === 0 && !closeup) {
      onDone?.();
      return;
    }
    talkSeq += 1;
    set({ talk: { steps, index: 0, closeup, seq: talkSeq, onDone }, inspectPrompt: null });
  },
  advanceTalk: () => {
    const t = get().talk;
    if (!t) return;
    if (t.index < t.steps.length - 1) set({ talk: { ...t, index: t.index + 1 } });
    else get().closeTalk();
  },
  closeTalk: () => {
    stopSpeaking();
    runtimeTalkingReset();
    const done = get().talk?.onDone;
    set({ talk: null, photo: null });
    done?.();
  },
  markInspected: (id) => {
    const s = get();
    if (!s.inspected.includes(id)) set({ inspected: [...s.inspected, id] });
  },
  setInspectPrompt: (text) => {
    if (get().inspectPrompt !== text) set({ inspectPrompt: text });
  },
  setInteractPrompt: (text) => {
    if (get().interactPrompt !== text) set({ interactPrompt: text });
  },
  setActiveTargets: (ids) => {
    const cur = get().activeTargets;
    if (cur.length === ids.length && cur.every((v, i) => v === ids[i])) return;
    set({ activeTargets: ids });
  },
  showToast: (text, tone = 'info') => {
    toastSeq += 1;
    set({ toast: { id: toastSeq, text, tone } });
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => set({ toast: null }), Math.max(2800, text.length * 60));
  },
  toggleMute: () => {
    const muted = !get().muted;
    setMuted(muted);
    set({ muted });
    persist(get);
  },
}));


type SetFn = (partial: Partial<GameState> | ((s: GameState) => Partial<GameState>)) => void;

/** Tulis keadaan yang perlu disimpan ke penyimpanan peramban. */
function persist(get: () => GameState) {
  const s = get();
  writeSave({
    version: 1,
    playerName: s.playerName,
    muted: s.muted,
    seenMechanics: s.seenMechanics,
    clearedRooms: s.clearedRooms,
    events: s.saves,
    nameSet: s.nameSet,
    avatar: s.avatar,
    owned: s.owned,
    bestStars: s.bestStars,
    starsSpent: s.starsSpent,
  });
}

/** Simpan bintang terbaik babak yang sedang dimainkan. */
function recordStars(set: SetFn, get: () => GameState) {
  const s = get();
  if (!s.eventSlug) return;
  const now = starsOf(s.scores[s.roomIndex]);
  const per = s.bestStars[s.eventSlug] ?? {};
  if ((per[s.roomIndex] ?? 0) >= now) return;
  set({ bestStars: { ...s.bestStars, [s.eventSlug]: { ...per, [s.roomIndex]: now } } });
}

/** Total bintang terkumpul (terbaik per babak) dikurangi yang sudah dibelanjakan. */
export function starBalance(s: Pick<GameState, 'bestStars' | 'starsSpent'>) {
  let total = 0;
  for (const per of Object.values(s.bestStars)) for (const v of Object.values(per)) total += v;
  return Math.max(0, total - s.starsSpent);
}

/** Isi tas saat memasuki babak `index`: semua barang dari babak sebelumnya yang belum terpakai. */
function inventoryBefore(event: HistoricalEvent, index: number): InvItem[] {
  let inv: InvItem[] = [];
  for (const room of event.rooms.slice(0, index)) {
    inv = inv.filter((it) => !room.consumes?.includes(it.id));
    for (const g of room.grants ?? []) if (!inv.some((it) => it.id === g.id)) inv = [...inv, g];
  }
  return inv;
}

/** Perbarui progres tersimpan peristiwa aktif (skor & tas diambil dari keadaan sekarang). */
function saveEvent(set: SetFn, get: () => GameState, patch: Partial<EventSave>) {
  const s = get();
  if (!s.eventSlug) return;
  const prev = s.saves[s.eventSlug];
  const next: EventSave = {
    roomIndex: patch.roomIndex ?? prev?.roomIndex ?? s.roomIndex,
    completed: patch.completed ?? prev?.completed ?? false,
    scores: s.scores,
    inventory: s.inventory,
    updatedAt: Date.now(),
  };
  set({ saves: { ...s.saves, [s.eventSlug]: next } });
  persist(get);
}

/** Tutup fase sajian saat ini dan lanjut ke fase berikutnya (atau mulai bermain / buka arsip). */
function finishPhase(set: SetFn, get: () => GameState) {
  const s = get();
  const room = getActiveRoom(s);
  const rest = s.seqQueue.slice(1);
  runtimeTalkingReset();
  set({ photo: null });
  if (rest.length > 0) {
    set({ seqQueue: rest, stepIndex: 0 });
    return;
  }
  if (s.roomPhase === 'cleared') {
    set({ seqQueue: [], stepIndex: 0, readingOpen: true, readingAuto: true });
  } else {
    set({
      seqQueue: [],
      stepIndex: 0,
      showMechanicHint:
        !!room && room.mechanic.type !== 'cutscene_only' && !s.seenMechanics.includes(room.controlHint.mechanicId),
    });
  }
}

/* ------------------------------ Selectors ------------------------------ */

export function getActiveEvent(s: Pick<GameState, 'eventSlug'>): HistoricalEvent | undefined {
  return s.eventSlug ? getEventBySlug(s.eventSlug) : undefined;
}

export function getActiveRoom(s: Pick<GameState, 'eventSlug' | 'roomIndex'>): RoomDef | undefined {
  return getActiveEvent(s)?.rooms[s.roomIndex];
}

/** Permainan dijeda jika ada modal/popup yang terbuka. */
export function isGamePaused(
  s: Pick<
    GameState,
    'screen' | 'showGlobalControls' | 'showMechanicHint' | 'readingOpen' | 'puzzle' | 'seqQueue' | 'journalOpen' | 'talk'
  >,
) {
  return (
    s.screen !== 'playing' ||
    s.showGlobalControls ||
    s.showMechanicHint ||
    s.readingOpen ||
    s.puzzle.open ||
    s.seqQueue.length > 0 ||
    s.journalOpen ||
    s.talk !== null
  );
}

// Akses store dari konsol peramban saat pengembangan (untuk uji cepat: window.__game.getState()).
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as unknown as { __game: typeof useGameStore }).__game = useGameStore;
}
