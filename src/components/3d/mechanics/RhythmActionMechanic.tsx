import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import type { RhythmActionConfig } from '../../../data/types';
import { sfx } from '../../../audio/sfx';
import { consumeAction } from '../../../store/inputState';
import { dist2D, headingOf, runtime } from '../../../store/runtime';
import { useGameStore } from '../../../store/useGameStore';
import { WorldLabel } from '../world/WorldLabels';
import { Box, Cyl } from '../props/Furniture';
import { Matte } from '../props/Matte';
import { PALETTE } from '../props/palette';
import { INTERACT_RADIUS, mechanicRunning } from './common';

const POLE_H = 5.4;
const FLAG_MIN_Y = 0.9;
const FLAG_MAX_Y = 4.85;

/**
 * Mekanik "Ceremony Rhythm" (Room 6: Jl. Pegangsaan Timur No. 56):
 * - Dekati tiang bambu dan tekan aksi untuk memulai pengibaran Merah Putih.
 * - Tekan tombol aksi tepat ketika penanda berada di zona hijau untuk mengerek bendera hingga puncak.
 */
export function RhythmActionMechanic({ config }: { config: RhythmActionConfig }) {
  const flagGroup = useRef<Group>(null);
  const ring = useRef<Mesh>(null);
  const flagY = useRef(FLAG_MIN_Y);
  const phase = useRef(0);
  const hits = useRef(0);
  const started = useRef(false);

  const [px, pz] = config.polePosition;

  useEffect(() => {
    const store = useGameStore.getState();
    store.setProgress(0, `0/${config.beatsRequired}`);
    runtime.rhythm = {
      active: false,
      marker: 0,
      zoneStart: 0.5 - config.zoneWidth / 2,
      zoneWidth: config.zoneWidth,
      flash: 0,
      flashGood: true,
    };
    return () => {
      runtime.rhythm.active = false;
      runtime.lockMovement = false;
    };
  }, [config.beatsRequired, config.zoneWidth]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const store = useGameStore.getState();
    const t = runtime.time;

    // Bendera naik halus & berkibar pelan
    const targetY =
      store.roomPhase === 'cleared'
        ? FLAG_MAX_Y
        : FLAG_MIN_Y + (hits.current / config.beatsRequired) * (FLAG_MAX_Y - FLAG_MIN_Y);
    flagY.current += (targetY - flagY.current) * (1 - Math.exp(-dt * 6));
    if (flagGroup.current) {
      flagGroup.current.position.y = flagY.current;
      flagGroup.current.rotation.y = Math.sin(t * 2.4) * 0.14 + 0.12;
    }
    if (ring.current) {
      const s = 1 + Math.sin(t * 3.2) * 0.06;
      ring.current.scale.set(s, s, s);
      ring.current.visible = !started.current && store.roomPhase === 'playing';
    }

    if (!mechanicRunning()) return;

    const p = runtime.player;
    const actionPressed = consumeAction();

    if (!started.current) {
      const near = dist2D(p.x, p.z, px, pz) < INTERACT_RADIUS + 0.3;
      store.setActiveTargets([]);
      store.setInteractPrompt(near ? '[E / SPASI] Kibarkan Bendera' : null);
      if (near && actionPressed) {
        started.current = true;
        runtime.lockMovement = true;
        p.facing = headingOf(px - p.x, pz - p.z);
        runtime.rhythm.active = true;
        store.setInteractPrompt(null);
        sfx.tick();
      }
      return;
    }

    // Gelombang segitiga linier (0 -> 1 -> 0) agar ketukan terasa adil & konsisten
    phase.current += dt * config.speed;
    const mod = phase.current % 2;
    runtime.rhythm.marker = mod <= 1 ? mod : 2 - mod;
    if (runtime.rhythm.flash > 0) runtime.rhythm.flash = Math.max(0, runtime.rhythm.flash - dt);

    if (actionPressed) {
      const { marker, zoneStart, zoneWidth } = runtime.rhythm;
      const inZone = marker >= zoneStart - 0.025 && marker <= zoneStart + zoneWidth + 0.025;
      runtime.rhythm.flash = 0.35;
      if (inZone) {
        hits.current += 1;
        runtime.rhythm.flashGood = true;
        sfx.hit();
        // Geser sedikit zona hijau agar ritme dinamis namun tetap nyaman
        const minS = 0.16;
        const maxS = 0.84 - zoneWidth;
        const nextZone = minS + ((hits.current * 0.37) % 1) * (maxS - minS);
        runtime.rhythm.zoneStart = nextZone;
        store.setProgress(hits.current / config.beatsRequired, `${hits.current}/${config.beatsRequired}`);

        if (hits.current >= config.beatsRequired) {
          runtime.rhythm.active = false;
          runtime.lockMovement = false;
          store.clearRoom();
        }
      } else {
        runtime.rhythm.flashGood = false;
        sfx.miss();
        store.showToast('Tepatkan penanda di zona hijau!', 'danger');
      }
    }
  });

  return (
    <group position={[px, 0, pz]}>
      {/* Umpak batu bata / tanah */}
      <Cyl p={[0, 0.12, 0]} rt={0.34} rb={0.42} h={0.24} c={PALETTE.brick} seg={8} />
      {/* Tiang bambu beruas */}
      <Cyl p={[0, POLE_H / 2, 0]} rt={0.055} rb={0.075} h={POLE_H} c={PALETTE.bamboo} seg={7} />
      {[1.1, 2.2, 3.3, 4.4].map((y) => (
        <Cyl key={y} p={[0, y, 0]} rt={0.072} rb={0.072} h={0.05} c={PALETTE.bambooDark} seg={7} />
      ))}
      {/* Ujung puncak tiang */}
      <mesh position={[0, POLE_H + 0.06, 0]} castShadow>
        <octahedronGeometry args={[0.09, 0]} />
        <Matte color={PALETTE.brass} roughness={0.75} metalness={0.15} />
      </mesh>
      {/* Tali pengerek */}
      <Box p={[0.09, POLE_H / 2, 0]} s={[0.015, POLE_H - 0.4, 0.015]} c="#C8B8A2" shadow={false} />

      {/* Bendera Merah Putih */}
      <group ref={flagGroup} position={[0.08, FLAG_MIN_Y, 0]}>
        <mesh position={[0.56, 0.18, 0]} castShadow>
          <boxGeometry args={[1.1, 0.36, 0.035]} />
          <Matte color="#A82424" roughness={0.88} metalness={0.05} />
        </mesh>
        <mesh position={[0.56, -0.18, 0]} castShadow>
          <boxGeometry args={[1.1, 0.36, 0.035]} />
          <Matte color="#FAF6EE" roughness={0.88} metalness={0.05} />
        </mesh>
      </group>

      {/* Cincin interaksi awal */}
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <ringGeometry args={[1.15, 1.32, 32]} />
        <meshBasicMaterial color="#B88A44" transparent opacity={0.85} />
      </mesh>
      <WorldLabel position={[0, 1.9, 0]} center>
        <div className="whitespace-nowrap rounded border border-brass bg-paper/95 px-2 py-0.5 font-ui text-[10px] font-semibold text-ink shadow-sm">
          Tiang Bambu Merah Putih
        </div>
      </WorldLabel>
    </group>
  );
}
