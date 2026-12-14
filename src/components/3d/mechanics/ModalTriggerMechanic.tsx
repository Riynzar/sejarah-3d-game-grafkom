import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Shape, type Mesh } from 'three';
import type { ApproachTarget, ExploreConfig, ReachPointConfig, RoomDef } from '../../../data/types';
import { sfx } from '../../../audio/sfx';
import { consumeAction } from '../../../store/inputState';
import { dist2D, runtime } from '../../../store/runtime';
import { useGameStore } from '../../../store/useGameStore';
import { WorldLabel } from '../world/WorldLabels';
import { INTERACT_RADIUS, mechanicRunning } from './common';

/**
 * Mekanik umum "dekati lalu buka minigame layar":
 * dipakai oleh debat/perundingan (dialogue_choice), papan operator telepon (switchboard),
 * dan ketik kilat (typing_spam). Minigame-nya sendiri ada di components/ui/minigames.
 * Ruangan selesai saat modal memanggil `solvePuzzle()`.
 */
export function ModalTriggerMechanic({
  target,
  room,
  prompt,
}: {
  target: ApproachTarget;
  room: RoomDef;
  prompt: string;
}) {
  const solvedToken = useGameStore((s) => s.puzzle.solvedToken);
  const ring = useRef<Mesh>(null);

  const label = useMemo(() => {
    if (target.kind === 'point') return target.label;
    return room.npcs.find((n) => n.id === target.npcId)?.name ?? '';
  }, [target, room.npcs]);

  useEffect(() => {
    useGameStore.getState().setProgress(0, '');
  }, []);

  useEffect(() => {
    if (solvedToken > 0) useGameStore.getState().clearRoom();
  }, [solvedToken]);

  useFrame((_, dt) => {
    if (ring.current) ring.current.rotation.z += dt * 1.2;
    if (!mechanicRunning()) return;
    const store = useGameStore.getState();
    const p = runtime.player;
    let tx: number;
    let tz: number;
    if (target.kind === 'npc') {
      const npc = runtime.npcs.get(target.npcId);
      if (!npc) return;
      tx = npc.x;
      tz = npc.z;
      store.setActiveTargets([target.npcId]);
    } else {
      [tx, tz] = target.position;
    }
    const near = dist2D(p.x, p.z, tx, tz) < INTERACT_RADIUS + 0.2;
    const action = consumeAction();
    if (near) {
      store.setInteractPrompt(`[E] ${prompt}`);
      if (action) {
        sfx.tick();
        store.setInteractPrompt(null);
        store.openPuzzle();
      }
    } else {
      store.setInteractPrompt(null);
    }
  });

  if (target.kind !== 'point') return null;
  const [x, z] = target.position;
  return (
    <group position={[x, 0, z]}>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.55, 0.72, 32]} />
        <meshBasicMaterial color="#D9A441" transparent opacity={0.85} />
      </mesh>
      <WorldLabel position={[0, 1.4, 0]} center>
        <div className="whitespace-nowrap rounded border border-brass bg-paper/95 px-2 py-0.5 font-ui text-[10px] font-semibold text-ink shadow-sm">
          {label}
        </div>
      </WorldLabel>
    </group>
  );
}

/** Ruangan tanpa minigame: langsung selesai setelah cutscene pembuka. */
export function CutsceneOnlyMechanic() {
  const seqLen = useGameStore((s) => s.seqQueue.length);
  const phase = useGameStore((s) => s.roomPhase);
  useEffect(() => {
    if (seqLen === 0 && phase === 'playing') useGameStore.getState().clearRoom();
  }, [seqLen, phase]);
  return null;
}

/** Jelajah: lihat semua benda wajib, lalu menuju titik tujuan (mis. mesin tik di museum). */
export function ExploreMechanic({ config }: { config: ExploreConfig }) {
  const inspected = useGameStore((s) => s.inspected);
  const ring = useRef<Mesh>(null);
  const seen = config.mustInspect.filter((id) => inspected.includes(id)).length;
  const total = config.mustInspect.length;
  const open = seen >= total;

  useEffect(() => {
    useGameStore.getState().setProgress(seen / (total + 1), `${seen}/${total}`);
  }, [seen, total]);

  useFrame((_, dt) => {
    if (ring.current) ring.current.rotation.z += dt * 1.2;
    if (!mechanicRunning() || !open) return;
    const store = useGameStore.getState();
    const p = runtime.player;
    const [tx, tz] = config.target.position;
    const near = dist2D(p.x, p.z, tx, tz) < INTERACT_RADIUS;
    const action = consumeAction();
    store.setInteractPrompt(near ? `[E] ${config.target.label}` : null);
    if (near && action) {
      sfx.deliver();
      store.setInteractPrompt(null);
      store.clearRoom();
    }
  });

  if (!open) return null;
  const [x, z] = config.target.position;
  return (
    <group position={[x, 0, z]}>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.6, 0.78, 32]} />
        <meshBasicMaterial color="#2E6F40" transparent opacity={0.85} />
      </mesh>
      <WorldLabel position={[0, 1.5, 0]} center>
        <div className="whitespace-nowrap rounded border border-success bg-success px-2.5 py-0.5 font-ui text-[11px] font-semibold text-paper shadow">
          {config.target.label}
        </div>
      </WorldLabel>
    </group>
  );
}

/** Mengendap menuju titik tujuan; jalur ditandai panah agar pemain tidak bingung. */
export function ReachPointMechanic({ config }: { config: ReachPointConfig }) {
  const arrows = useRef<(Mesh | null)[]>([]);
  const ring = useRef<Mesh>(null);
  const best = useRef(0);
  const startDist = useRef<number | null>(null);

  // Titik panah setiap ~0.9 unit sepanjang jalur
  const marks = useMemo(() => {
    const out: { x: number; z: number; rot: number; i: number }[] = [];
    const pts = [...config.guide, config.target.position];
    let n = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [ax, az] = pts[k];
      const [bx, bz] = pts[k + 1];
      const len = Math.hypot(bx - ax, bz - az);
      const steps = Math.max(1, Math.floor(len / 0.9));
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        out.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, rot: Math.atan2(bx - ax, bz - az), i: n++ });
      }
    }
    return out;
  }, [config]);

  useFrame((_, dt) => {
    const t = runtime.time;
    arrows.current.forEach((m, i) => {
      if (!m) return;
      const mat = m.material as { opacity: number };
      mat.opacity = 0.25 + 0.6 * Math.max(0, Math.sin(t * 4 - i * 0.55));
    });
    if (ring.current) {
      ring.current.rotation.z += dt;
      const s = 1 + Math.sin(t * 3.5) * 0.08;
      ring.current.scale.set(s, s, s);
    }
    if (!mechanicRunning()) return;
    const store = useGameStore.getState();
    const p = runtime.player;
    const [tx, tz] = config.target.position;
    const d = dist2D(p.x, p.z, tx, tz);
    if (startDist.current === null) startDist.current = Math.max(d, 1);
    const prog = Math.max(0, Math.min(0.99, 1 - d / startDist.current));
    if (prog > best.current + 0.02) {
      best.current = prog;
      store.setProgress(prog, `${Math.round(prog * 100)}%`);
    }
    if (d < (config.target.radius ?? 1.1)) {
      sfx.deliver();
      store.clearRoom();
    }
  });

  const [x, z] = config.target.position;
  return (
    <group>
      {marks.map((m) => (
        <mesh
          key={m.i}
          ref={(el) => {
            arrows.current[m.i] = el;
          }}
          position={[m.x, 0.035, m.z]}
          rotation={[-Math.PI / 2, 0, m.rot + Math.PI]}
        >
          <shapeGeometry args={[ARROW]} />
          <meshBasicMaterial color="#F2C14E" transparent opacity={0.5} depthWrite={false} />
        </mesh>
      ))}
      <group position={[x, 0, z]}>
        <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <ringGeometry args={[0.75, 0.95, 32]} />
          <meshBasicMaterial color="#2E6F40" transparent opacity={0.85} />
        </mesh>
        <WorldLabel position={[0, 1.9, 0]} center>
          <div className="whitespace-nowrap rounded border border-success bg-success px-2.5 py-0.5 font-ui text-[11px] font-semibold text-paper shadow">
            ⬇ {config.target.label}
          </div>
        </WorldLabel>
      </group>
    </group>
  );
}

/** Bentuk panah chevron kecil di lantai (menghadap +y lokal = arah jalan). */
const ARROW = (() => {
  const s = new Shape();
  s.moveTo(0, 0.28);
  s.lineTo(0.24, -0.06);
  s.lineTo(0.1, -0.06);
  s.lineTo(0, 0.08);
  s.lineTo(-0.1, -0.06);
  s.lineTo(-0.24, -0.06);
  s.closePath();
  return s;
})();
