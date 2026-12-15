import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh, MeshBasicMaterial } from 'three';
import type { RoomDef, StealthEscortConfig } from '../../../data/types';
import { sfx } from '../../../audio/sfx';
import { consumeSecondary } from '../../../store/inputState';
import { dampAngle, dist2D, headingOf, resolveCollisions, runtime } from '../../../store/runtime';
import { useGameStore } from '../../../store/useGameStore';
import { WorldLabel } from '../world/WorldLabels';
import { Matte } from '../props/Matte';
import { mechanicRunning } from './common';

const THROW_DIST = 4.4;
const THROW_FLIGHT = 0.38;

interface StoneState {
  active: boolean;
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  t: number;
}

interface RippleState {
  active: boolean;
  x: number;
  z: number;
  t: number;
}

/**
 * Mekanik "Stealth Escort" (Room 3: Perjalanan Menuju Rengasdengklok):
 * - Pandu Soekarno & Mohammad Hatta mengikuti pemain menuju zona aman di ujung jalan.
 * - Tekan F (atau tombol Aksi Sekunder di mobile) untuk melempar batu ke arah hadap pemain
 *   guna mengalihkan perhatian penjaga Jepang.
 */
export function StealthEscortMechanic({ config, room }: { config: StealthEscortConfig; room: RoomDef }) {
  const stoneMesh = useRef<Mesh>(null);
  const rippleMesh = useRef<Mesh>(null);
  const rippleMat = useRef<MeshBasicMaterial>(null);
  const zoneRing = useRef<Mesh>(null);

  const cooldownUntil = useRef(0);
  const lastHudUpdate = useRef(0);
  const stone = useRef<StoneState>({ active: false, startX: 0, startZ: 0, endX: 0, endZ: 0, t: 0 });
  const ripple = useRef<RippleState>({ active: false, x: 0, z: 0, t: 0 });

  const resetToken = useGameStore((s) => s.resetToken);
  const startDist = dist2D(
    room.playerStart[0],
    room.playerStart[1],
    config.exitZone.position[0],
    config.exitZone.position[1],
  );

  // Daftarkan rombongan pengawalan & reset posisi bila tertangkap
  useEffect(() => {
    runtime.escorts = config.escortNpcIds;
    for (const id of config.escortNpcIds) {
      const def = room.npcs.find((n) => n.id === id);
      const st = runtime.npcs.get(id);
      if (def && st) {
        st.x = def.position[0];
        st.z = def.position[1];
        st.facing = Math.PI;
        st.speed = 0;
      }
    }
    stone.current.active = false;
    ripple.current.active = false;
    cooldownUntil.current = 0;
    return () => {
      runtime.escorts = [];
    };
  }, [config.escortNpcIds, room.npcs, resetToken]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const store = useGameStore.getState();
    const t = runtime.time;

    if (zoneRing.current) {
      const s = 1 + Math.sin(t * 3.2) * 0.05;
      zoneRing.current.scale.set(s, s, s);
      zoneRing.current.visible = store.roomPhase === 'playing';
    }

    if (!mechanicRunning()) return;

    const p = runtime.player;

    // 1) Rombongan mengikuti pemain secara berantai
    let leaderX = p.x;
    let leaderZ = p.z;
    for (const id of config.escortNpcIds) {
      const npc = runtime.npcs.get(id);
      if (!npc) continue;
      const dx = leaderX - npc.x;
      const dz = leaderZ - npc.z;
      const d = Math.hypot(dx, dz);
      const keepDist = 1.15;
      if (d > keepDist) {
        const followSpeed = d > 3.2 ? 4.8 : 3.9;
        const step = Math.min(d - keepDist, followSpeed * dt);
        const [nx, nz] = resolveCollisions(npc.x + (dx / d) * step, npc.z + (dz / d) * step, 0.28);
        npc.speed = Math.hypot(nx - npc.x, nz - npc.z) / dt;
        npc.x = nx;
        npc.z = nz;
        npc.facing = dampAngle(npc.facing, headingOf(dx, dz), 10, dt);
      } else {
        npc.speed = Math.max(0, npc.speed - dt * 15);
      }
      leaderX = npc.x;
      leaderZ = npc.z;
    }

    // 2) Lempar batu pengalih perhatian (tombol F / aksi sekunder)
    if (consumeSecondary()) {
      if (t >= cooldownUntil.current) {
        const [minX, maxX, minZ, maxZ] = runtime.bounds;
        const tx = Math.max(minX + 0.5, Math.min(maxX - 0.5, p.x + Math.sin(p.facing) * THROW_DIST));
        const tz = Math.max(minZ + 0.5, Math.min(maxZ - 0.5, p.z + Math.cos(p.facing) * THROW_DIST));
        stone.current = { active: true, startX: p.x, startZ: p.z, endX: tx, endZ: tz, t: 0 };
        cooldownUntil.current = t + config.stoneCooldown;
        sfx.throw();
      } else {
        store.showToast('Menyiapkan batu berikutnya…', 'info');
      }
    }

    // Animasi batu melayang
    if (stone.current.active && stoneMesh.current) {
      stone.current.t += dt / THROW_FLIGHT;
      const u = Math.min(1, stone.current.t);
      const sx = stone.current.startX + (stone.current.endX - stone.current.startX) * u;
      const sz = stone.current.startZ + (stone.current.endZ - stone.current.startZ) * u;
      const sy = 1.1 * (1 - u) + Math.sin(u * Math.PI) * 1.4 + 0.1;
      stoneMesh.current.visible = true;
      stoneMesh.current.position.set(sx, sy, sz);
      stoneMesh.current.rotation.x += dt * 10;
      if (u >= 1) {
        stone.current.active = false;
        stoneMesh.current.visible = false;
        sfx.thud();
        runtime.noises.push({ x: stone.current.endX, z: stone.current.endZ, time: runtime.time });
        if (runtime.noises.length > 8) runtime.noises.shift();
        ripple.current = { active: true, x: stone.current.endX, z: stone.current.endZ, t: 0 };
      }
    } else if (stoneMesh.current) {
      stoneMesh.current.visible = false;
    }

    // Animasi gelombang suara batu
    if (ripple.current.active && rippleMesh.current && rippleMat.current) {
      ripple.current.t += dt / 1.1;
      const u = ripple.current.t;
      if (u >= 1) {
        ripple.current.active = false;
        rippleMesh.current.visible = false;
      } else {
        rippleMesh.current.visible = true;
        rippleMesh.current.position.set(ripple.current.x, 0.05, ripple.current.z);
        const s = 0.5 + u * 5.2;
        rippleMesh.current.scale.set(s, s, s);
        rippleMat.current.opacity = (1 - u) * 0.75;
      }
    } else if (rippleMesh.current) {
      rippleMesh.current.visible = false;
    }

    // 3) Progres & pengecekan zona aman
    const [ex, ez] = config.exitZone.position;
    const playerDist = dist2D(p.x, p.z, ex, ez);
    const escortsInZone = config.escortNpcIds.every((id) => {
      const n = runtime.npcs.get(id);
      return n ? dist2D(n.x, n.z, ex, ez) < config.exitZone.radius + 1.5 : true;
    });

    if (t - lastHudUpdate.current > 0.12) {
      lastHudUpdate.current = t;
      const prog = Math.max(0, Math.min(0.95, 1 - playerDist / Math.max(1, startDist)));
      const cdLeft = Math.max(0, cooldownUntil.current - t);
      const stoneNote = cdLeft > 0.05 ? `Batu [F]: ${cdLeft.toFixed(1)}d` : 'Batu [F]: Siap';
      store.setProgress(prog, stoneNote);
      store.setInteractPrompt(
        playerDist < config.exitZone.radius && !escortsInZone
          ? 'Tunggu Soekarno & Hatta memasuki zona aman…'
          : null,
      );
    }

    if (playerDist < config.exitZone.radius && escortsInZone) {
      store.setInteractPrompt(null);
      store.clearRoom();
    }
  });

  const [ex, ez] = config.exitZone.position;
  return (
    <group>
      {/* Batu yang dilempar */}
      <mesh ref={stoneMesh} visible={false} castShadow>
        <dodecahedronGeometry args={[0.13, 0]} />
        <Matte color="#7C7266" roughness={0.9} />
      </mesh>
      {/* Gelombang suara pendaratan batu */}
      <mesh ref={rippleMesh} visible={false} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.82, 0.96, 32]} />
        <meshBasicMaterial ref={rippleMat} color="#B88A44" transparent opacity={0.7} />
      </mesh>
      {/* Zona aman tujuan pengawalan */}
      <group position={[ex, 0, ez]}>
        <mesh ref={zoneRing} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
          <ringGeometry args={[config.exitZone.radius - 0.14, config.exitZone.radius, 36]} />
          <meshBasicMaterial color="#2E6F40" transparent opacity={0.85} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
          <circleGeometry args={[config.exitZone.radius - 0.14, 36]} />
          <meshBasicMaterial color="#2E6F40" transparent opacity={0.14} />
        </mesh>
        <WorldLabel position={[0, 1.35, 0]} center>
          <div className="whitespace-nowrap rounded border border-success bg-paper/95 px-2 py-0.5 font-ui text-[10px] font-semibold text-success shadow-sm">
            Gerbang Aman Rengasdengklok
          </div>
        </WorldLabel>
      </group>
    </group>
  );
}
