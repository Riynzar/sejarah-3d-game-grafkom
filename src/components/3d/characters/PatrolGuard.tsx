import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide, type Group, type MeshBasicMaterial } from 'three';
import type { GuardDef } from '../../../data/types';
import { angleDiff, dampAngle, dist2D, hasLineOfSight, headingOf, runtime } from '../../../store/runtime';
import { isGamePaused, useGameStore } from '../../../store/useGameStore';
import { ChibiCharacter } from './ChibiCharacter';
import { modelUrl } from '../../../data/characterModels';
import { WorldLabel } from '../world/WorldLabels';
import { Box } from '../props/Furniture';

const GUARD_LOOK = {
  model: modelUrl('utusan_jepang'),
  shirt: '#6E754E',
  pants: '#585E3E',
  hat: 'army_cap',
  hatColor: '#6E754E',
  mood: 'stern',
} as const;
const DANGER = '#A82424';

type Mode = 'patrol' | 'distracted';

/**
 * NPC patroli dengan kerucut penglihatan (stealth).
 * - Berjalan mengikuti `path` (loop) dan berhenti sejenak di tiap titik.
 * - Teralihkan oleh suara lemparan batu (runtime.noises) dalam radius 7.
 * - Menangkap pemain/rombongan bila terlihat ±0.35 detik tanpa terhalang properti tinggi.
 */
export function PatrolGuard({ def }: { def: GuardDef }) {
  const group = useRef<Group>(null);
  const coneMat = useRef<MeshBasicMaterial>(null);
  const alertTag = useRef<HTMLDivElement>(null);
  const resetToken = useGameStore((s) => s.resetToken);

  const viewDistance = def.viewDistance ?? 5;
  const halfAngle = (((def.viewAngle ?? 70) / 2) * Math.PI) / 180;
  const speed = def.speed ?? 1.6;
  const pauseTime = def.pause ?? 1.2;

  const st = useRef({
    x: 0,
    z: 0,
    facing: 0,
    speed: 0,
    wp: 1 % def.path.length,
    pause: 0,
    mode: 'patrol' as Mode,
    distractUntil: 0,
    tx: 0,
    tz: 0,
    lastNoise: 0,
    suspicion: 0,
    sweep: 0,
    base: 0,
  });

  useEffect(() => {
    const [x, z] = def.path[0];
    const [nx, nz] = def.path[1 % def.path.length];
    Object.assign(st.current, {
      x,
      z,
      facing: headingOf(nx - x, nz - z),
      speed: 0,
      wp: 1 % def.path.length,
      pause: 0,
      mode: 'patrol',
      distractUntil: 0,
      suspicion: 0,
      lastNoise: runtime.time,
    });
  }, [def, resetToken]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    const g = group.current;
    if (!g) return;
    const state = useGameStore.getState();
    const paused = isGamePaused(state) || state.roomPhase === 'cleared';

    if (!paused) {
      const t = runtime.time;

      // 1) Dengar suara lemparan batu
      for (const n of runtime.noises) {
        if (n.time > s.lastNoise) {
          s.lastNoise = n.time;
          if (dist2D(n.x, n.z, s.x, s.z) < 7) {
            s.mode = 'distracted';
            s.distractUntil = t + 3.4;
            s.tx = n.x;
            s.tz = n.z;
          }
        }
      }

      // 2) Gerak
      let moveX = 0;
      let moveZ = 0;
      let targetFacing = s.facing;
      if (s.mode === 'distracted') {
        const dx = s.tx - s.x;
        const dz = s.tz - s.z;
        const d = Math.hypot(dx, dz);
        targetFacing = headingOf(dx, dz);
        if (d > 1.6) {
          moveX = (dx / d) * speed * 0.8;
          moveZ = (dz / d) * speed * 0.8;
        }
        if (t > s.distractUntil) s.mode = 'patrol';
      } else {
        const [wx, wz] = def.path[s.wp];
        const dx = wx - s.x;
        const dz = wz - s.z;
        const d = Math.hypot(dx, dz);
        if (s.pause > 0) {
          // Menoleh kiri-kanan saat berhenti
          s.pause -= dt;
          s.sweep += dt;
          targetFacing = s.base + Math.sin(s.sweep * 2) * 0.7;
          if (s.pause <= 0) s.wp = (s.wp + 1) % def.path.length;
        } else if (d < 0.08) {
          s.pause = pauseTime;
          s.base = s.facing;
          s.sweep = 0;
        } else {
          targetFacing = headingOf(dx, dz);
          const step = Math.min(d, speed * dt);
          moveX = (dx / d) * (step / dt);
          moveZ = (dz / d) * (step / dt);
        }
      }
      s.x += moveX * dt;
      s.z += moveZ * dt;
      s.speed = Math.hypot(moveX, moveZ);
      s.facing = dampAngle(s.facing, targetFacing, s.mode === 'distracted' ? 8 : 5, dt);

      // 3) Deteksi pemain & rombongan
      let seen = false;
      const targets: { x: number; z: number }[] = [runtime.player];
      for (const id of runtime.escorts) {
        const e = runtime.npcs.get(id);
        if (e?.visible) targets.push(e);
      }
      for (const tg of targets) {
        const dx = tg.x - s.x;
        const dz = tg.z - s.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.9) {
          seen = true;
          break;
        }
        if (d > viewDistance) continue;
        if (Math.abs(angleDiff(headingOf(dx, dz), s.facing)) > halfAngle) continue;
        if (hasLineOfSight(s.x, s.z, tg.x, tg.z)) {
          seen = true;
          break;
        }
      }
      if (seen && t >= runtime.invulnerableUntil) {
        s.suspicion += dt / 0.35;
      } else {
        s.suspicion = Math.max(0, s.suspicion - dt * 1.5);
      }
      if (s.suspicion >= 1) {
        s.suspicion = 0;
        state.caught();
      }
    }

    g.position.set(s.x, 0, s.z);
    g.rotation.y = s.facing;
    if (coneMat.current) coneMat.current.opacity = 0.2 + Math.min(1, s.suspicion) * 0.35;
    if (alertTag.current) {
      const tag = s.suspicion > 0.15 ? '!' : s.mode === 'distracted' ? '?' : '';
      alertTag.current.textContent = tag;
      alertTag.current.style.opacity = tag ? '1' : '0';
    }
  });

  return (
    <group ref={group}>
      {/* Kerucut penglihatan (menghadap +z lokal) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <circleGeometry args={[viewDistance, 24, Math.PI / 2 - halfAngle, halfAngle * 2]} />
        <meshBasicMaterial ref={coneMat} color={DANGER} transparent opacity={0.22} side={DoubleSide} depthWrite={false} />
      </mesh>
      <ChibiCharacter look={GUARD_LOOK} getSpeed={() => st.current.speed} />
      {/* Senapan kecil di punggung */}
      <Box p={[0.14, 0.58, -0.24]} s={[0.06, 0.65, 0.06]} c="#3E342A" r={[0, 0, 0.35]} />
      <WorldLabel position={[0, 1.9, 0]} center>
        <div
          ref={alertTag}
          style={{ opacity: 0 }}
          className="flex h-6 w-6 items-center justify-center rounded-full border border-danger bg-paper font-display text-sm font-bold text-danger shadow"
        />
      </WorldLabel>
    </group>
  );
}
