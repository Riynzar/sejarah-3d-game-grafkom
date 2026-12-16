/**
 * Status runtime per-frame yang TIDAK reaktif (tidak memicu re-render React).
 * Dipakai bersama oleh PlayerController, PatrolGuard, HistoricalNPC, dan mekanik.
 * Murni in-memory — tidak ada persistensi.
 */

import type { Gesture, Mood, Pose } from '../data/types';

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Menghalangi garis pandang penjaga. */
  blocksSight: boolean;
}

export interface ActorState {
  x: number;
  z: number;
  facing: number;
  visible: boolean;
  /** Kecepatan saat ini (untuk animasi berjalan). */
  speed: number;
}

export interface Noise {
  x: number;
  z: number;
  time: number;
}

export const runtime = {
  /** Waktu permainan (detik, hanya bertambah saat tidak dijeda). */
  time: 0,
  player: { x: 0, z: 0, facing: 0, visible: true, speed: 0 } as ActorState,
  /** Batas lantai yang bisa dilalui [minX, maxX, minZ, maxZ]. */
  bounds: [-8, 8, -6, 6] as [number, number, number, number],
  colliders: [] as AABB[],
  npcs: new Map<string, ActorState>(),
  /** ID NPC yang ikut dalam rombongan pengawalan (ikut dideteksi penjaga). */
  escorts: [] as string[],
  /** ID tokoh yang sedang berbicara (mulutnya dianimasikan). */
  talking: new Set<string>(),
  noises: [] as Noise[],
  /** Kunci gerak pemain (mis. saat upacara bendera). */
  lockMovement: false,
  /** Tidak bisa tertangkap sebelum waktu ini (masa aman setelah reset). */
  invulnerableUntil: 0,
  /** Kamera sinematik aktif (cutscene 3D). */
  cine: {
    active: false,
    from: [0, 0, 0] as [number, number, number],
    to: [0, 0, 0] as [number, number, number],
    look: [0, 0, 0] as [number, number, number],
    lookTo: [0, 0, 0] as [number, number, number],
    t0: 0,
    dur: 1,
  },
  /** Tujuan jalan tokoh saat cutscene (berjalan walau permainan dijeda). */
  walk: new Map<string, { x: number; z: number; speed: number }>(),
  /** Pose tokoh ('lie' = berbaring, 'sit' = duduk). */
  pose: new Map<string, Pose>(),
  /** Gerakan tangan tokoh yang sedang berlangsung. */
  gesture: new Map<string, Gesture>(),
  /** Ekspresi wajah tokoh. */
  mood: new Map<string, Mood>(),
  /** Keadaan benda di adegan (pintu terbuka, dsb.). */
  flags: new Set<string>(),
  /** Mobil yang sedang dikemudikan (mekanik menyetir). */
  drive: { active: false, x: 0, z: 0, heading: 0, speed: 0, lights: true },
  /** Permintaan foto adegan (diproses CinematicDirector setelah kamera siap). */
  snapRequest: 0,
  /** ID benda lihat yang sedang dalam jangkauan (tombol aksi dipakai untuk melihatnya). */
  inspectNear: null as string | null,
  /** Status mini-game ritme (dibaca oleh RhythmMeter di DOM). */
  rhythm: { active: false, marker: 0, zoneStart: 0.4, zoneWidth: 0.2, flash: 0, flashGood: true },
};

export function stopRhythm() {
  runtime.rhythm.active = false;
  runtime.lockMovement = false;
}

export function resetRuntime() {
  runtime.time = 0;
  runtime.colliders = [];
  runtime.npcs = new Map();
  runtime.escorts = [];
  runtime.talking = new Set();
  runtime.noises = [];
  runtime.lockMovement = false;
  runtime.inspectNear = null;
  runtime.cine.active = false;
  runtime.walk = new Map();
  runtime.pose = new Map();
  runtime.gesture = new Map();
  runtime.mood = new Map();
  runtime.flags = new Set();
  runtime.drive = { active: false, x: 0, z: 0, heading: 0, speed: 0, lights: true };
  runtime.snapRequest = 0;
  runtime.invulnerableUntil = 0;
  runtime.rhythm = { active: false, marker: 0, zoneStart: 0.4, zoneWidth: 0.2, flash: 0, flashGood: true };
}

/* ----------------------------- Geometri 2D ----------------------------- */

export function dist2D(ax: number, az: number, bx: number, bz: number) {
  return Math.hypot(ax - bx, az - bz);
}

/** Dorong lingkaran (x,z,r) keluar dari semua collider. */
export function resolveCollisions(x: number, z: number, r: number): [number, number] {
  let px = x;
  let pz = z;
  for (const c of runtime.colliders) {
    const cx = Math.max(c.minX, Math.min(px, c.maxX));
    const cz = Math.max(c.minZ, Math.min(pz, c.maxZ));
    const dx = px - cx;
    const dz = pz - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2);
        px = cx + (dx / d) * r;
        pz = cz + (dz / d) * r;
      } else {
        // Pusat di dalam kotak: dorong ke sisi terdekat
        const left = px - c.minX;
        const right = c.maxX - px;
        const top = pz - c.minZ;
        const bottom = c.maxZ - pz;
        const m = Math.min(left, right, top, bottom);
        if (m === left) px = c.minX - r;
        else if (m === right) px = c.maxX + r;
        else if (m === top) pz = c.minZ - r;
        else pz = c.maxZ + r;
      }
    }
  }
  const [minX, maxX, minZ, maxZ] = runtime.bounds;
  px = Math.max(minX + r, Math.min(maxX - r, px));
  pz = Math.max(minZ + r, Math.min(maxZ - r, pz));
  return [px, pz];
}

function segmentIntersectsAABB(ax: number, az: number, bx: number, bz: number, c: AABB) {
  // Slab method
  let tmin = 0;
  let tmax = 1;
  const dx = bx - ax;
  const dz = bz - az;
  const axes: [number, number, number, number][] = [
    [ax, dx, c.minX, c.maxX],
    [az, dz, c.minZ, c.maxZ],
  ];
  for (const [o, d, mn, mx] of axes) {
    if (Math.abs(d) < 1e-9) {
      if (o < mn || o > mx) return false;
    } else {
      let t1 = (mn - o) / d;
      let t2 = (mx - o) / d;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return false;
    }
  }
  return true;
}

export function hasLineOfSight(ax: number, az: number, bx: number, bz: number) {
  for (const c of runtime.colliders) {
    if (c.blocksSight && segmentIntersectsAABB(ax, az, bx, bz, c)) return false;
  }
  return true;
}

/** Selisih sudut terpendek (radian, -PI..PI). */
export function angleDiff(a: number, b: number) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Sudut hadap (rotasi Y) dari arah (dx, dz). 0 = menghadap +z. */
export function headingOf(dx: number, dz: number) {
  return Math.atan2(dx, dz);
}

export function dampAngle(current: number, target: number, lambda: number, dt: number) {
  return current - angleDiff(current, target) * (1 - Math.exp(-lambda * dt));
}
