/**
 * Zustand store — 100% in-memory (tanpa backend, tanpa localStorage).
 * Refresh tab = progres kembali ke awal (disengaja).
 */
import { create } from 'zustand';
import { getEventBySlug } from '../data/eventsRegistry';
import type { HistoricalEvent, RoomDef } from '../data/types';
import { sfx, setMuted } from '../audio/sfx';

export type Screen = 'hub' | 'playing' | 'complete';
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
  carrying: string[];
  interactPrompt: string | null;
  activeTargets: string[];
  toast: Toast | null;
  muted: boolean;
  /** Indeks room yang sudah diselesaikan pada sesi ini (per peristiwa). */
  clearedRooms: Record<string, number[]>;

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
  enterRoom: (index: number) => void;
  restartRoom: () => void;
  clearRoom: () => void;
  nextRoom: () => void;
  exitToHub: () => void;
  caught: (text?: string) => void;

  setProgress: (value: number, note?: string) => void;
  setCarrying: (items: string[]) => void;
  setInteractPrompt: (text: string | null) => void;
  setActiveTargets: (ids: string[]) => void;
  showToast: (text: string, tone?: ToastTone) => void;
  toggleMute: () => void;
}

let toastSeq = 0;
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
  seenMechanics: [],

  progress: 0,
  progressNote: '',
  carrying: [],
  interactPrompt: null,
  activeTargets: [],
  toast: null,
  muted: false,
  clearedRooms: {},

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
    if (s.screen !== 'playing') return;
    if (s.readingOpen) s.closeReading();
    else if (!s.showGlobalControls && !s.showMechanicHint && !s.puzzle.open) s.openReading();
  },
  openPuzzle: () => set((s) => ({ puzzle: { ...s.puzzle, open: true } })),
  closePuzzle: () => set((s) => ({ puzzle: { ...s.puzzle, open: false } })),
  solvePuzzle: () => set((s) => ({ puzzle: { open: false, solvedToken: s.puzzle.solvedToken + 1 } })),

  startEvent: (slug) => {
    if (!getEventBySlug(slug)) return;
    set({ eventSlug: slug, screen: 'playing' });
    get().enterRoom(0);
  },

  enterRoom: (index) => {
    const event = getActiveEvent(get());
    if (!event) return;
    const room = event.rooms[index];
    if (!room) return;
    set((s) => ({
      roomIndex: index,
      roomPhase: 'playing',
      roomRunId: s.roomRunId + 1,
      resetToken: 0,
      showMechanicHint: !s.seenMechanics.includes(room.controlHint.mechanicId),
      readingOpen: false,
      readingAuto: false,
      puzzle: { open: false, solvedToken: 0 },
      progress: 0,
      progressNote: '',
      carrying: [],
      interactPrompt: null,
      activeTargets: [],
      toast: null,
    }));
  },

  restartRoom: () => get().enterRoom(get().roomIndex),

  clearRoom: () => {
    const s = get();
    if (s.roomPhase === 'cleared' || !s.eventSlug) return;
    const slug = s.eventSlug;
    const prev = s.clearedRooms[slug] ?? [];
    sfx.success();
    set({
      roomPhase: 'cleared',
      progress: 1,
      interactPrompt: null,
      activeTargets: [],
      readingOpen: true,
      readingAuto: true,
      puzzle: { ...s.puzzle, open: false },
      clearedRooms: {
        ...s.clearedRooms,
        [slug]: prev.includes(s.roomIndex) ? prev : [...prev, s.roomIndex],
      },
    });
  },

  nextRoom: () => {
    const s = get();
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
      screen: 'hub',
      readingOpen: false,
      readingAuto: false,
      showMechanicHint: false,
      puzzle: { open: false, solvedToken: 0 },
      interactPrompt: null,
      toast: null,
    }),

  caught: (text = 'Ketahuan patroli! Kembali ke titik awal.') => {
    sfx.caught();
    set((s) => ({ resetToken: s.resetToken + 1 }));
    get().showToast(text, 'danger');
  },

  setProgress: (value, note) =>
    set((s) => ({
      progress: Math.max(0, Math.min(1, value)),
      progressNote: note ?? s.progressNote,
    })),
  setCarrying: (items) => set({ carrying: items }),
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
    toastTimer = setTimeout(() => set({ toast: null }), 2800);
  },
  toggleMute: () => {
    const muted = !get().muted;
    setMuted(muted);
    set({ muted });
  },
}));

/* ------------------------------ Selectors ------------------------------ */

export function getActiveEvent(s: Pick<GameState, 'eventSlug'>): HistoricalEvent | undefined {
  return s.eventSlug ? getEventBySlug(s.eventSlug) : undefined;
}

export function getActiveRoom(s: Pick<GameState, 'eventSlug' | 'roomIndex'>): RoomDef | undefined {
  return getActiveEvent(s)?.rooms[s.roomIndex];
}

/** Permainan dijeda jika ada modal/popup yang terbuka. */
export function isGamePaused(
  s: Pick<GameState, 'screen' | 'showGlobalControls' | 'showMechanicHint' | 'readingOpen' | 'puzzle'>,
) {
  return (
    s.screen !== 'playing' || s.showGlobalControls || s.showMechanicHint || s.readingOpen || s.puzzle.open
  );
}
