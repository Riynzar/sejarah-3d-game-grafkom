import { isGamePaused, useGameStore } from '../../../store/useGameStore';

/** True jika mekanik boleh berjalan pada frame ini (tidak dijeda & misi belum selesai). */
export function mechanicRunning() {
  const s = useGameStore.getState();
  return !isGamePaused(s) && s.roomPhase === 'playing';
}

export const INTERACT_RADIUS = 1.9;
