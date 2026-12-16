/**
 * Sudut pandang kamera arena yang bisa diatur pemain:
 * - mode ikuti (default): kamera miring dari atas, bisa diputar (drag), dimiringkan, dan di-zoom;
 * - mode orang pertama: kamera di mata tokoh, mengikuti arah pandang dan gerak tokoh.
 * Nilai mutable dibaca setiap frame oleh CameraRig & PlayerController; mode disimpan di store kecil
 * supaya tombol HUD ikut berubah.
 */
import { create } from 'zustand';
import { runtime } from './runtime';

export const ZOOM_MIN = 0.45;
export const ZOOM_MAX = 1.8;
/** Tinggi mata tokoh (model chibi setinggi ~1.33). */
export const EYE_HEIGHT = 1.05;

export const camView = {
  /** Putaran kamera mengelilingi tokoh (radian, 0 = dari arah depan diorama). */
  yaw: 0,
  /** Tambahan kemiringan dari sudut bawaan (radian). */
  pitch: 0,
  /** Pengali jarak kamera (kecil = lebih dekat). */
  zoom: 1,
  /** Arah pandang mode orang pertama. */
  fpvYaw: 0,
  fpvPitch: -0.12,
  /** Sedang di-drag (kamera dibuat lebih responsif). */
  dragging: false,
};

interface CamModeState {
  fpv: boolean;
  setFpv: (fpv: boolean) => void;
}

export const useCamMode = create<CamModeState>((set) => ({
  fpv: false,
  setFpv: (fpv) => set({ fpv }),
}));

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Arah pandang (yaw kamera) → sudut hadap tokoh (lihat headingOf). */
export const facingFromYaw = (yaw: number) => yaw + Math.PI;

export function zoomCamera(factor: number) {
  if (useCamMode.getState().fpv) return;
  camView.zoom = clamp(camView.zoom * factor, ZOOM_MIN, ZOOM_MAX);
}

export function setFirstPerson(on: boolean) {
  if (on) {
    camView.fpvYaw = runtime.player.facing - Math.PI;
    camView.fpvPitch = -0.12;
  }
  useCamMode.getState().setFpv(on);
}

/** Kembalikan kamera ke setelan bawaan. */
export function resetCameraView() {
  camView.yaw = 0;
  camView.pitch = 0;
  camView.zoom = 1;
  camView.dragging = false;
  useCamMode.getState().setFpv(false);
}

/**
 * Putar arah input (layar) menjadi arah dunia sesuai sudut kamera,
 * supaya "maju" selalu berarti menjauhi kamera.
 */
export function inputToWorld(mx: number, mz: number): [number, number] {
  const yaw = useCamMode.getState().fpv ? camView.fpvYaw : camView.yaw;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return [mx * c + mz * s, -mx * s + mz * c];
}
