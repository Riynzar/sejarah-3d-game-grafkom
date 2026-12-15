/**
 * Input terpadu PC (keyboard) + Mobile (joystick virtual & tombol sentuh).
 * Non-reaktif: dibaca setiap frame oleh PlayerController dan modul mekanik.
 */
import { isGamePaused, useGameStore } from './useGameStore';
import { runtime, stopRhythm } from './runtime';

export const input = {
  /** Arah keyboard (-1..1). */
  keyX: 0,
  keyZ: 0,
  /** Arah joystick virtual (-1..1). */
  joyX: 0,
  joyZ: 0,
  actionHeldKey: false,
  actionHeldTouch: false,
  actionQueued: 0,
  secondaryQueued: 0,
};

const pressed = new Set<string>();

export function isActionHeld() {
  return input.actionHeldKey || input.actionHeldTouch;
}

/** True satu kali untuk setiap penekanan tombol aksi. */
export function consumeAction() {
  // Saat pemain di dekat benda lihat, tombol aksi dipakai untuk melihat benda itu
  if (runtime.inspectNear) return false;
  if (input.actionQueued > 0) {
    input.actionQueued = 0;
    return true;
  }
  return false;
}

/** Tombol aksi untuk melihat benda (dipakai InspectablesLayer). */
export function consumeInspectAction() {
  if (input.actionQueued > 0) {
    input.actionQueued = 0;
    return true;
  }
  return false;
}

export function consumeSecondary() {
  if (input.secondaryQueued > 0) {
    input.secondaryQueued = 0;
    return true;
  }
  return false;
}

export function clearQueuedInput() {
  input.actionQueued = 0;
  input.secondaryQueued = 0;
}

export function releaseAllInput() {
  pressed.clear();
  input.keyX = 0;
  input.keyZ = 0;
  input.joyX = 0;
  input.joyZ = 0;
  input.actionHeldKey = false;
  input.actionHeldTouch = false;
  clearQueuedInput();
}

/** Tekan tombol aksi dari sumber sentuh. */
export function pressTouchAction(down: boolean) {
  input.actionHeldTouch = down;
  if (down && !isGamePaused(useGameStore.getState())) input.actionQueued++;
}

export function pressTouchSecondary() {
  if (!isGamePaused(useGameStore.getState())) input.secondaryQueued++;
}

function recomputeAxes() {
  const left = pressed.has('KeyA') || pressed.has('ArrowLeft');
  const right = pressed.has('KeyD') || pressed.has('ArrowRight');
  const up = pressed.has('KeyW') || pressed.has('ArrowUp');
  const down = pressed.has('KeyS') || pressed.has('ArrowDown');
  input.keyX = (right ? 1 : 0) - (left ? 1 : 0);
  input.keyZ = (down ? 1 : 0) - (up ? 1 : 0);
  input.actionHeldKey = pressed.has('Space') || pressed.has('KeyE');
}

const MOVE_KEYS = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
]);

const GAME_KEYS = new Set([
  ...MOVE_KEYS,
  'Space', 'KeyE', 'KeyF', 'KeyB',
]);

/** Pasang listener keyboard global. Mengembalikan fungsi pelepas. */
export function attachKeyboard() {
  const onDown = (e: KeyboardEvent) => {
    if (e.code === 'Escape' && runtime.rhythm.active && !isGamePaused(useGameStore.getState())) {
      clearQueuedInput();
      stopRhythm();
      return;
    }
    if (!GAME_KEYS.has(e.code)) return;
    const state = useGameStore.getState();
    if (state.screen !== 'playing') return;
    const target = e.target as HTMLElement | null;
    const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
    if (typing) return;

    if (e.code === 'KeyB') {
      if (!e.repeat) state.toggleReading();
      return;
    }

    const paused = isGamePaused(state);
    if (paused) {
      // Catat arah yang ditahan saat mulai misi. PlayerController tetap diam selama jeda.
      if ((state.showMechanicHint || state.seqQueue[0] === 'mission') && MOVE_KEYS.has(e.code)) {
        pressed.add(e.code);
        recomputeAxes();
      }
      return;
    }

    e.preventDefault();
    // Lepas fokus tombol HUD agar Spasi tidak "mengeklik" tombol tersebut
    if (target && target.tagName === 'BUTTON') target.blur();

    if (!pressed.has(e.code) && !e.repeat) {
      if (e.code === 'Space' || e.code === 'KeyE') input.actionQueued++;
      if (e.code === 'KeyF') input.secondaryQueued++;
    }
    pressed.add(e.code);
    recomputeAxes();
  };
  const onUp = (e: KeyboardEvent) => {
    if (!pressed.has(e.code)) return;
    pressed.delete(e.code);
    recomputeAxes();
  };
  const onBlur = () => releaseAllInput();

  window.addEventListener('keydown', onDown);
  window.addEventListener('keyup', onUp);
  window.addEventListener('blur', onBlur);
  return () => {
    window.removeEventListener('keydown', onDown);
    window.removeEventListener('keyup', onUp);
    window.removeEventListener('blur', onBlur);
  };
}
