/**
 * Zustand store — tanpa backend. Sebagian kecil progres disimpan di localStorage peramban
 * (lihat `persist` di bawah): titik simpan awal babak, babak yang selesai, petunjuk kontrol
 * yang sudah dilihat, dan pengaturan suara. Sisanya tetap di memori.
 */
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { getEventBySlug } from '../data/eventsRegistry';
import type { Closeup, CutsceneStep, HistoricalEvent, InvItem, RoomDef } from '../data/types';
import { sfx, setMuted } from '../audio/sfx';
import { runtime } from './runtime';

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

/** Tanpa pending berarti awal misi. Antrean kosong berarti tinggal membaca arsip. */
export interface SaveSlot {
  pending?: SeqPhase[];
  quizAttempted?: boolean;
  slug: string;
  roomIndex: number;
  inventory: InvItem[];
  scores: Record<number, RoomScore>;
  savedAt: number;
}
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
  talk: { steps: CutsceneStep[]; index: number; closeup?: Closeup } | null;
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
  /** Titik simpan untuk tombol Lanjutkan (null = tidak ada permainan yang belum selesai). */
  save: SaveSlot | null;
  completedScores: Record<string, Record<number, RoomScore>>;
  replay: boolean;
  replayRoom: (slug: string, index: number) => void;

  /** Nama pemain (menggantikan "Raka" di semua dialog). */
  playerName: string;
  /** Antrian sajian babak yang sedang berjalan; kosong = bermain bebas. */
  seqQueue: SeqPhase[];
  /** Indeks langkah cutscene (intro/outro) yang sedang tampil. */
  stepIndex: number;
  journalOpen: boolean;
  /** Skor per babak untuk peristiwa aktif. */
  scores: Record<number, RoomScore>;
  /** Kesalahan pada percobaan babak saat ini. */
  mistakes: number;

  setPlayerName: (name: string) => void;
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
  /** Lanjutkan dari awal misi atau tahap penutup yang belum selesai. */
  resumeGame: () => void;
  /** Hapus progres peristiwa ini lalu mulai dari babak pertama. */
  newGame: (slug: string) => void;
  enterRoom: (index: number, opts?: { skipIntro?: boolean; pending?: SeqPhase[] }) => void;
  restartRoom: () => void;
  clearRoom: () => void;
  nextRoom: () => void;
  exitToHub: () => void;
  caught: (text?: string) => void;

  setProgress: (value: number, note?: string) => void;
  setCarrying: (items: InvItem[]) => void;
  openTalk: (steps: CutsceneStep[], closeup?: Closeup) => void;
  advanceTalk: () => void;
  closeTalk: () => void;
  markInspected: (id: string) => void;
  setInspectPrompt: (text: string | null) => void;
  setInteractPrompt: (text: string | null) => void;
  setActiveTargets: (ids: string[]) => void;
  showToast: (text: string, tone?: ToastTone) => void;
  toggleMute: () => void;
}

/** localStorage yang tidak melempar error (mode privat, kuota penuh, dsb.): gagal = tidak tersimpan. */
const safeStorage: StateStorage = {
  getItem: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* abaikan */
    }
  },
  removeItem: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* abaikan */
    }
  },
};

let toastSeq = 0;
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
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
  seenMechanics: [],

  progress: 0,
  progressNote: '',
  carrying: [],
  inventory: [],
  talk: null,
  inspected: [],
  inspectPrompt: null,
  interactPrompt: null,
  activeTargets: [],
  toast: null,
  muted: false,
  clearedRooms: {},
  save: null,
  completedScores: {},
  replay: false,

  playerName: 'Raka',
  seqQueue: [],
  stepIndex: 0,
  journalOpen: false,
  scores: {},
  mistakes: 0,

  setPlayerName: (name) => {
    const clean = name.replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 16);
    set({ playerName: clean || 'Raka' });
  },

  advanceSequence: () => {
    const s = get();
    const room = getActiveRoom(s);
    const phase = s.seqQueue[0];
    if (!room || !phase) return;
    const steps = phase === 'intro' ? room.intro : phase === 'outro' ? room.outro : undefined;
    if (steps && s.stepIndex < steps.length - 1) {
      set({ stepIndex: s.stepIndex + 1 });
      return;
    }
    finishPhase(set, get);
  },

  skipCutscene: () => {
    const s = get();
    const phase = s.seqQueue[0];
    if (phase === 'intro' || phase === 'outro') finishPhase(set, get);
  },

  answerQuiz: (correct) => {
    const s = get();
    if (!s.replay && s.save?.quizAttempted) return;
    const prev = s.scores[s.roomIndex] ?? { quiz: false, mistakes: s.mistakes };
    const scores = { ...s.scores, [s.roomIndex]: { ...prev, quiz: correct } };
    set({ scores, save: s.replay || !s.save ? s.save : { ...s.save, scores, quizAttempted: true } });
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
    set({ eventSlug: slug, screen: 'playing', scores: {}, inventory: [], replay: false });
    get().enterRoom(0);
  },

  resumeGame: () => {
    const sv = get().save;
    const event = sv ? getEventBySlug(sv.slug) : undefined;
    if (!sv || !event || !event.rooms[sv.roomIndex]) {
      set({ save: null });
      return;
    }
    set({ eventSlug: sv.slug, screen: 'playing', inventory: sv.inventory, scores: sv.scores, replay: false });
    get().enterRoom(sv.roomIndex, { pending: sv.pending });
  },

  replayRoom: (slug, index) => {
    const event = getEventBySlug(slug);
    if (!event?.rooms[index] || !get().clearedRooms[slug]?.includes(index)) return;
    const inventory = event.rooms.slice(0, index).reduce<InvItem[]>(inventoryAfter, []);
    set({ eventSlug: slug, screen: 'playing', inventory, scores: {}, replay: true, showGlobalControls: false });
    get().enterRoom(index);
  },

  newGame: (slug) => {
    const { [slug]: _dropped, ...rest } = get().clearedRooms;
    void _dropped;
    set({ save: null, clearedRooms: rest });
    get().startEvent(slug);
  },

  enterRoom: (index, opts) => {
    const event = getActiveEvent(get());
    if (!event) return;
    const room = event.rooms[index];
    if (!room) return;
    const cleared = opts?.pending !== undefined;
    const queue: SeqPhase[] = opts?.pending ?? [];
    if (!cleared && !opts?.skipIntro) {
      if (room.transitionIn) queue.push('transition');
      if (room.place) queue.push('card');
      if (room.intro?.length) queue.push('intro');
    }
    if (!cleared && room.mission) queue.push('mission');
    set((s) => ({
      seqQueue: queue,
      stepIndex: 0,
      journalOpen: false,
      mistakes: cleared ? s.scores[index]?.mistakes ?? 0 : 0,
      roomIndex: index,
      roomPhase: cleared ? 'cleared' : 'playing',
      roomRunId: s.roomRunId + 1,
      resetToken: 0,
      showMechanicHint:
        !cleared && queue.length === 0 && room.mechanic.type !== 'cutscene_only' && !s.seenMechanics.includes(room.controlHint.mechanicId),
      readingOpen: cleared && queue.length === 0,
      readingAuto: cleared && queue.length === 0,
      puzzle: { open: false, solvedToken: 0 },
      progress: cleared ? 1 : 0,
      progressNote: '',
      carrying: [],
      talk: null,
      inspected: [],
      inspectPrompt: null,
      interactPrompt: null,
      activeTargets: [],
      toast: null,
    }));
    const now = get();
    if (now.eventSlug && !now.replay && !cleared)
      set({
        save: { slug: now.eventSlug, roomIndex: index, inventory: now.inventory, scores: now.scores, savedAt: Date.now() },
      });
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
    const inventory = room ? inventoryAfter(s.inventory, room) : s.inventory;
    const scores = { ...s.scores, [s.roomIndex]: { quiz: false, mistakes: s.mistakes } };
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
      scores,
      save: s.replay ? s.save : { slug, roomIndex: s.roomIndex, inventory, scores, pending: queue, savedAt: Date.now() },
      readingOpen: queue.length === 0,
      readingAuto: queue.length === 0,
      puzzle: { ...s.puzzle, open: false },
      clearedRooms: {
        ...s.clearedRooms,
        [slug]: prev.includes(s.roomIndex) ? prev : [...prev, s.roomIndex],
      },
    });
  },

  nextRoom: () => {
    const s = get();
    if (s.replay) return s.exitToHub();
    const event = getActiveEvent(s);
    if (!event) return;
    if (s.roomIndex >= event.rooms.length - 1) {
      set({
        screen: 'complete', save: null, readingOpen: false, readingAuto: false, interactPrompt: null,
        completedScores: { ...s.completedScores, [event.slug]: s.scores },
      });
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
  openTalk: (steps, closeup) => {
    if (steps.length === 0 && !closeup) return;
    set({ talk: { steps, index: 0, closeup }, inspectPrompt: null });
  },
  advanceTalk: () => {
    const t = get().talk;
    if (!t) return;
    if (t.index < t.steps.length - 1) set({ talk: { ...t, index: t.index + 1 } });
    else get().closeTalk();
  },
  closeTalk: () => {
    runtimeTalkingReset();
    set({ talk: null });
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
  },
    }),
    {
      name: 'sejarah3d-save',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({
        save: s.save, completedScores: s.completedScores, clearedRooms: s.clearedRooms,
        seenMechanics: s.seenMechanics, muted: s.muted,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.muted) setMuted(true);
      },
    },
  ),
);


type SetFn = (partial: Partial<GameState> | ((s: GameState) => Partial<GameState>)) => void;

function inventoryAfter(items: InvItem[], room: RoomDef) {
  const result = items.filter((it) => !room.consumes?.includes(it.id));
  for (const item of room.grants ?? []) {
    if (!result.some((it) => it.id === item.id)) result.push(item);
  }
  return result;
}

/** Tutup fase sajian saat ini dan lanjut ke fase berikutnya (atau mulai bermain / buka arsip). */
function finishPhase(set: SetFn, get: () => GameState) {
  const s = get();
  const room = getActiveRoom(s);
  const rest = s.seqQueue.slice(1);
  const save = s.roomPhase === 'cleared' && !s.replay && s.save ? { ...s.save, pending: rest } : s.save;
  runtimeTalkingReset();
  if (rest.length > 0) {
    set({ save, seqQueue: rest, stepIndex: 0 });
    return;
  }
  if (s.roomPhase === 'cleared') {
    set({ save, seqQueue: [], stepIndex: 0, readingOpen: true, readingAuto: true });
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
