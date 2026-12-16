import type { Gesture, Mood } from '../../../data/types';
import { runtime } from '../../../store/runtime';

/** Nilai pose yang dihaluskan per tokoh: berbaring (0..1) dan duduk (0..1). */
const lieValue = new Map<string, number>();
const sitValue = new Map<string, number>();
/** Bobot gestur (0..1) dan gestur terakhir, supaya lengan turun perlahan saat gestur selesai. */
const gestureWeight = new Map<string, { w: number; g: Gesture; t: number }>();

/** Tinggi angkat badan saat duduk di kursi (kursi otomatis berskala 0.82). */
export const SIT_LIFT = 0.17;

function smooth(map: Map<string, number>, id: string, target: number, dt: number, rate = 3.2) {
  let v = map.get(id) ?? target;
  v += (target - v) * Math.min(1, dt * rate);
  if (Math.abs(target - v) < 0.002) v = target;
  map.set(id, v);
  return v;
}

/** Terapkan pose berbaring/duduk/berdiri ke grup tubuh tokoh (dipanggil di useFrame tokoh). */
export function applyPose(id: string, body: { rotation: { x: number }; position: { y: number; z: number } } | null, dt: number) {
  if (!body) return;
  const pose = runtime.pose.get(id);
  const lie = smooth(lieValue, id, pose === 'lie' ? 1 : 0, dt);
  const sit = smooth(sitValue, id, pose === 'sit' ? 1 : 0, dt, 2.6);
  body.rotation.x = (-Math.PI / 2) * lie;
  body.position.y = 0.16 * lie + SIT_LIFT * sit;
  body.position.z = -0.06 * sit;
}

export function sitAmount(id: string) {
  return sitValue.get(id) ?? 0;
}

export interface LimbPose {
  /** Rotasi kaki (x) saat duduk; dicampur dengan ayunan jalan memakai `sit`. */
  sit: number;
  /** Override lengan: bobot 0..1 dan sudut x/z lengan kiri & kanan. */
  arm: number;
  armLX: number;
  armRX: number;
  armLZ: number;
  armRZ: number;
  /** Tambahan rotasi kepala. */
  headX: number;
  headY: number;
  headZ: number;
  /** Condong badan ke depan (rad) & lompatan kecil (unit). */
  lean: number;
  hop: number;
}

const out: LimbPose = { sit: 0, arm: 0, armLX: 0, armRX: 0, armLZ: 0, armRZ: 0, headX: 0, headY: 0, headZ: 0, lean: 0, hop: 0 };

/**
 * Pose tangan, kepala, dan badan dari gestur + ekspresi (runtime.gesture / runtime.mood).
 * `clock` = waktu lokal tokoh (detik). Nilai dikembalikan di objek yang sama (jangan disimpan).
 */
export function limbPose(id: string, clock: number, dt: number): LimbPose {
  out.sit = sitAmount(id);
  const g = runtime.gesture.get(id) ?? 'none';
  let gw = gestureWeight.get(id);
  if (!gw) {
    gw = { w: 0, g: 'none', t: 0 };
    gestureWeight.set(id, gw);
  }
  if (g !== 'none') {
    if (gw.g !== g) gw.t = clock;
    gw.g = g;
  }
  gw.w += ((g !== 'none' ? 1 : 0) - gw.w) * Math.min(1, dt * 6);
  const k = clock - gw.t;
  out.arm = gw.w;
  out.armLX = 0;
  out.armRX = 0;
  out.armLZ = 0;
  out.armRZ = 0;
  out.headX = 0;
  out.headY = 0;
  out.headZ = 0;
  out.lean = 0;
  out.hop = 0;
  switch (gw.g) {
    case 'point':
      out.armRX = -1.45;
      out.armRZ = -0.1;
      break;
    case 'fist':
      // Mengepal & mengacung sambil mengentak
      out.armRX = -2.55 + Math.sin(k * 9) * 0.22;
      out.armRZ = -0.15;
      out.lean = 0.08;
      break;
    case 'grab':
      out.armLX = -1.35;
      out.armRX = -1.35;
      out.armLZ = 0.25;
      out.armRZ = -0.25;
      out.lean = 0.12;
      break;
    case 'give':
      out.armRX = -1.15;
      out.armLX = -0.9;
      out.lean = 0.1;
      break;
    case 'type':
      out.armLX = -1.05 + Math.sin(k * 22) * 0.14;
      out.armRX = -1.05 + Math.sin(k * 22 + 1.7) * 0.14;
      out.armLZ = 0.2;
      out.armRZ = -0.2;
      out.headX = 0.18;
      break;
    case 'write':
      out.armRX = -0.95 + Math.sin(k * 14) * 0.08;
      out.armRZ = 0.15 + Math.sin(k * 7) * 0.12;
      out.headX = 0.22;
      break;
    case 'wave':
      out.armRX = -2.7;
      out.armRZ = -0.25 + Math.sin(k * 8) * 0.35;
      break;
    case 'camera':
      out.armLX = -1.7;
      out.armRX = -1.7;
      out.armLZ = 0.45;
      out.armRZ = -0.45;
      break;
    case 'bow':
      out.lean = 0.45;
      out.headX = 0.15;
      break;
    case 'nod':
      out.headX = Math.max(0, Math.sin(k * 7)) * 0.28;
      break;
    case 'shake':
      out.headY = Math.sin(k * 10) * 0.35;
      break;
    default:
      break;
  }
  if (gw.g === 'nod' || gw.g === 'shake' || gw.g === 'bow') {
    // Gestur kepala tidak memakai lengan
    out.headX *= gw.w;
    out.headY *= gw.w;
    out.lean *= gw.w;
    out.arm = 0;
  } else {
    out.lean *= gw.w;
    out.headX *= gw.w;
  }
  applyMood(runtime.mood.get(id) ?? 'neutral', clock);
  return out;
}

function applyMood(m: Mood, t: number) {
  switch (m) {
    case 'angry':
      out.headX += 0.1;
      out.headZ += Math.sin(t * 31) * 0.025;
      out.lean += 0.06;
      break;
    case 'happy':
      out.hop += Math.max(0, Math.sin(t * 6)) * 0.04;
      out.headZ += Math.sin(t * 3) * 0.08;
      break;
    case 'surprised':
      out.headX -= 0.16;
      out.lean -= 0.06;
      break;
    case 'sad':
      out.headX += 0.28;
      break;
    case 'thinking':
      out.headZ += 0.18;
      out.headX -= 0.06;
      break;
    case 'worried':
      out.headY += Math.sin(t * 2.4) * 0.12;
      out.headX += 0.08;
      break;
    case 'determined':
      out.headX -= 0.08;
      break;
    default:
      break;
  }
}
