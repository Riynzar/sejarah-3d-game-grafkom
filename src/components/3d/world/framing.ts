import type { CameraShot, Vec3 } from '../../../data/types';
import { runtime, type ActorState } from '../../../store/runtime';
import { speakerId } from '../../../data/characterModels';
import { getActiveRoom, useGameStore } from '../../../store/useGameStore';

/**
 * Penataan kamera otomatis untuk cutscene:
 *  - shot dialog dua tokoh (kamera di samping bahu lawan bicara, wajah pembicara terlihat),
 *  - shot satu tokoh (monolog),
 *  - "rapikan" kamera yang ditulis manual: tidak menembus kepala tokoh, tidak keluar ruangan,
 *    dan sudut atas/bawah dibatasi supaya proporsi tokoh di layar wajar.
 * Tokoh setinggi ±1.33; kepala di ±1.0–1.3.
 */

const EYE = 1.3; // tinggi kamera setara mata
const HEAD = 0.98; // titik bidik: sedikit di bawah wajah → tokoh tampil di atas kotak dialog
const MAX_UP = (8 * Math.PI) / 180;
const MAX_DOWN = (42 * Math.PI) / 180;
const ACTOR_R = 0.55; // jarak minimum kamera ke badan tokoh

export function actorOf(id: string): ActorState | undefined {
  return id === 'player' ? runtime.player : runtime.npcs.get(id);
}

function visibleActors(): [string, ActorState][] {
  const out: [string, ActorState][] = [];
  if (runtime.player.visible) out.push(['player', runtime.player]);
  runtime.npcs.forEach((st, id) => st.visible && out.push([id, st]));
  return out;
}

function insideCollider(x: number, z: number, pad = 0.15) {
  return runtime.colliders.some((c) => x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad);
}

/** Hukuman bila kamera terlalu dekat benda (dinding, atap, pohon): layar tertutup bidang gelap. */
function nearProps(x: number, z: number) {
  let pen = 0;
  for (const c of runtime.colliders) {
    const dx = Math.max(c.minX - x, 0, x - c.maxX);
    const dz = Math.max(c.minZ - z, 0, z - c.maxZ);
    const d = Math.hypot(dx, dz);
    if (d < 1.0) pen += (1.0 - d) * 3;
  }
  return Math.min(pen, 6);
}

/** Banyaknya penghalang (benda / tokoh lain) di garis kamera → sasaran. */
function occluders(cx: number, cz: number, tx: number, tz: number, ignore: string[]) {
  let n = 0;
  const steps = 10;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = cx + (tx - cx) * t;
    const z = cz + (tz - cz) * t;
    // Dekat kamera: benda apa pun menghalangi (pohon, tiang, pagar); jauh: hanya yang menutup pandangan
    const near = t < 0.45;
    if (runtime.colliders.some((c) => (near || c.blocksSight) && x > c.minX - 0.1 && x < c.maxX + 0.1 && z > c.minZ - 0.1 && z < c.maxZ + 0.1))
      n += near ? 2 : 1;
  }
  for (const [id, st] of visibleActors()) {
    if (ignore.includes(id)) continue;
    // jarak titik tokoh ke ruas garis
    const dx = tx - cx;
    const dz = tz - cz;
    const len2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((st.x - cx) * dx + (st.z - cz) * dz) / len2));
    if (t < 0.08 || t > 0.95) continue;
    const px = cx + dx * t;
    const pz = cz + dz * t;
    if (Math.hypot(st.x - px, st.z - pz) < 0.38) n += 2;
  }
  return n;
}

function inBounds(x: number, z: number, margin = 0.25) {
  const [x0, x1, z0, z1] = runtime.bounds;
  // sisi depan (+z) terbuka pada diorama, kamera boleh sedikit keluar
  return x > x0 + margin && x < x1 - margin && z > z0 + margin && z < z1 + 2.5;
}

function clampBounds(x: number, z: number): [number, number] {
  const [x0, x1, z0, z1] = runtime.bounds;
  return [Math.max(x0 + 0.3, Math.min(x1 - 0.3, x)), Math.max(z0 + 0.3, Math.min(z1 + 2.5, z))];
}

/** Dorong titik kamera keluar dari badan tokoh mana pun. */
function pushOutOfActors(p: Vec3): Vec3 {
  let [x, y, z] = p;
  if (y > 1.9) return p;
  for (const [, st] of visibleActors()) {
    const dx = x - st.x;
    const dz = z - st.z;
    const d = Math.hypot(dx, dz);
    if (d < ACTOR_R) {
      const k = (ACTOR_R - d) / (d || 1);
      x += (d ? dx : 0.01) * k;
      z += (d ? dz : 0.01) * k;
    }
  }
  return [x, y, z];
}

/** Batasi sudut atas/bawah: ubah tinggi titik bidik, bukan posisi kamera. */
function clampPitch(from: Vec3, look: Vec3): Vec3 {
  const h = Math.hypot(look[0] - from[0], look[2] - from[2]) || 0.001;
  const pitch = Math.atan2(look[1] - from[1], h);
  if (pitch > MAX_UP) return [look[0], from[1] + Math.tan(MAX_UP) * h, look[2]];
  if (pitch < -MAX_DOWN) return [look[0], from[1] - Math.tan(MAX_DOWN) * h, look[2]];
  return look;
}

/** Rapikan shot manual (adegan tanpa dialog, mis. pemandangan pembuka). */
/** Geser kamera mendekati titik bidik sampai tidak berada di dalam / menempel benda. */
function clearOfProps(p: Vec3, look: Vec3): Vec3 {
  if (p[1] > 2.6) return p;
  let [x, y, z] = p;
  for (let i = 0; i < 12 && insideCollider(x, z, 0.35); i++) {
    x += (look[0] - x) * 0.12;
    z += (look[2] - z) * 0.12;
    y += (look[1] - y) * 0.05;
  }
  return [x, y, z];
}

export function sanitizeShot(c: CameraShot): Required<CameraShot> {
  const from = pushOutOfActors(clearOfProps(c.from, c.look));
  const to = pushOutOfActors(clearOfProps(c.to ?? c.from, c.lookTo ?? c.look));
  return {
    from,
    to,
    look: clampPitch(from, c.look),
    lookTo: clampPitch(to, c.lookTo ?? c.look),
    duration: c.duration ?? 2.5,
  };
}

function headHeight(id: string) {
  const pose = runtime.pose.get(id);
  if (pose === 'lie') return 0.28;
  if (pose === 'sit') return 0.72;
  return HEAD;
}

/**
 * Shot dialog: `speaker` berbicara kepada `listener`.
 * Kamera selalu berjarak tetap dari PEMBICARA (±2.6 m), di arah lawan bicara yang diputar 20–50°,
 * jadi wajah pembicara tampil besar dari depan. Bila lawan bicara dekat, bahunya ikut terlihat
 * di tepi layar; bila jauh, ia berada di belakang kamera dan shot menjadi close-up pembicara.
 */
export function dialogShot(speaker: string, listener: string | null): Required<CameraShot> | null {
  const S = actorOf(speaker);
  if (!S) return null;
  const L = listener ? actorOf(listener) : undefined;
  const sh = headHeight(speaker);

  if (!L) return singleShot(speaker);

  const ax = L.x - S.x;
  const az = L.z - S.z;
  const sep = Math.hypot(ax, az) || 0.001;
  const ux = ax / sep;
  const uz = az / sep;

  let best: { score: number; shot: Required<CameraShot> } | null = null;
  for (const side of [1, -1]) {
    for (const deg of [28, 18, 38, 50]) {
      for (const dist of [2.6, 3.0, 2.3]) {
        const a = ((deg * Math.PI) / 180) * side;
        const dx = ux * Math.cos(a) - uz * Math.sin(a);
        const dz = ux * Math.sin(a) + uz * Math.cos(a);
        let cx = S.x + dx * dist;
        let cz = S.z + dz * dist;
        let score = 0;
        if (!inBounds(cx, cz)) {
          [cx, cz] = clampBounds(cx, cz);
          score -= 3;
        }
        if (insideCollider(cx, cz, 0.45)) continue;
        // lawan bicara tidak boleh menutupi wajah pembicara (dihitung oleh occluders), tokoh lain juga tidak
        score -= occluders(cx, cz, S.x, S.z, [speaker]) * 2;
        score -= nearProps(cx, cz);
        // lawan bicara yang terlalu dekat ke kamera memenuhi layar
        const dL = Math.hypot(L.x - cx, L.z - cz);
        if (dL < 1.1) score -= 3;
        // kepala/topi lawan bicara di depan kamera tidak boleh menutupi pembicara
        const dS = Math.hypot(S.x - cx, S.z - cz) || 1;
        const cosA = ((L.x - cx) * (S.x - cx) + (L.z - cz) * (S.z - cz)) / ((dL || 1) * dS);
        if (dL < dS && cosA > Math.cos((24 * Math.PI) / 180)) score -= 4;
        // kamera di depan wajah pembicara
        const front = Math.sin(S.facing) * (cx - S.x) + Math.cos(S.facing) * (cz - S.z);
        score += front > 0.3 ? 1 : -3;
        score += cz > S.z ? 0.6 : 0; // sisi depan diorama lebih lapang
        score -= Math.abs(dist - 2.6) * 0.4;
        score -= Math.abs(deg - 28) * 0.012;
        const eye = Math.max(sh + 0.22, EYE);
        const from: Vec3 = pushOutOfActors([cx, eye, cz]);
        // bidik wajah pembicara, sedikit digeser ke arah lawan bicara supaya komposisi seimbang
        const look: Vec3 = [S.x + ux * 0.12, sh - 0.1, S.z + uz * 0.12];
        const to: Vec3 = pushOutOfActors([cx - dx * 0.15, eye - 0.02, cz - dz * 0.15]);
        const shot = { from, to, look: clampPitch(from, look), lookTo: clampPitch(to, look), duration: 4 };
        if (!best || score > best.score) best = { score, shot };
      }
    }
  }
  return best && best.score > -9 ? best.shot : singleShot(speaker);
}

/** Shot satu tokoh (monolog / tanpa lawan bicara): dari depan-samping, setinggi mata. */
export function singleShot(id: string): Required<CameraShot> | null {
  const S = actorOf(id);
  if (!S) return null;
  const sh = headHeight(id);
  const lying = runtime.pose.get(id) === 'lie';
  let best: { score: number; shot: Required<CameraShot> } | null = null;
  for (const deg of [25, -25, 45, -45, 0, 65, -65]) {
    for (const dist of lying ? [2.0, 2.5] : [2.7, 3.2, 2.3]) {
      const a = S.facing + (deg * Math.PI) / 180;
      let cx = S.x + Math.sin(a) * dist;
      let cz = S.z + Math.cos(a) * dist;
      let score = 0;
      if (!inBounds(cx, cz)) {
        [cx, cz] = clampBounds(cx, cz);
        score -= 3;
      }
      if (insideCollider(cx, cz, 0.45)) continue;
      score -= occluders(cx, cz, S.x, S.z, [id]) * 2;
      score -= nearProps(cx, cz);
      score += cz > S.z ? 0.5 : 0;
      score -= Math.abs(deg) * 0.005;
      const eye = lying ? 0.95 : Math.max(sh + 0.1, EYE);
      const from: Vec3 = pushOutOfActors([cx, eye, cz]);
      const look: Vec3 = [S.x, sh - 0.1, S.z];
      const to: Vec3 = pushOutOfActors([S.x + Math.sin(a) * (dist - 0.25), eye - 0.02, S.z + Math.cos(a) * (dist - 0.25)]);
      const shot = { from, to, look: clampPitch(from, look), lookTo: clampPitch(to, look), duration: 4 };
      if (!best || score > best.score) best = { score, shot };
    }
  }
  return best?.shot ?? null;
}

/** Lawan bicara: pemain bila ada di dekat, jika tidak tokoh terdekat. */
export function pickListener(speaker: string): string | null {
  const S = actorOf(speaker);
  if (!S) return null;
  let best: string | null = null;
  let bd = 7;
  for (const [id, st] of visibleActors()) {
    if (id === speaker) continue;
    let d = Math.hypot(st.x - S.x, st.z - S.z);
    if (id === 'player' && speaker !== 'player') d -= 1.5; // utamakan pemain sebagai lawan bicara
    if (d < bd) {
      bd = d;
      best = id;
    }
  }
  return best;
}

/** Jauhkan tokoh yang saling tumpang-tindih (tidak berlaku untuk yang duduk). */
export function separateActors(dt: number) {
  const list = visibleActors().filter(([id]) => runtime.pose.get(id) !== 'sit');
  const MIN = 0.72;
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i][1];
      const b = list[j][1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const d = Math.hypot(dx, dz);
      if (d >= MIN) continue;
      const push = Math.min((MIN - d) / 2, dt * 2.5);
      const nx = d > 0.001 ? dx / d : 1;
      const nz = d > 0.001 ? dz / d : 0;
      const aFixed = list[i][0] === 'player' && runtime.walk.has('player') === false && runtime.pose.get('player') === 'lie';
      if (!aFixed) {
        a.x -= nx * push;
        a.z -= nz * push;
      }
      b.x += nx * push;
      b.z += nz * push;
    }
  }
}

/**
 * Aktor di peta untuk seorang pembicara: NPC bila ada di ruangan, 'player' bila pembicaranya
 * adalah tokoh yang sedang dimainkan (Raka, atau tokoh asli seperti Wikana), selain itu undefined.
 */
export function resolveActor(speaker: string | undefined, npcId?: string): string | undefined {
  if (speaker === '{nama}') return 'player';
  const id = npcId ?? (speaker ? speakerId(speaker) : undefined);
  if (!id) return undefined;
  if (runtime.npcs.has(id)) return id;
  const room = getActiveRoom(useGameStore.getState());
  const playerChar = room ? (room.playerIsRaka ? 'raka' : speakerId(room.playerName)) : undefined;
  if (id === playerChar || id === 'raka') return 'player';
  return undefined;
}
