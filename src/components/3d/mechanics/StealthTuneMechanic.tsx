import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh, MeshStandardMaterial } from 'three';
import type { StealthTuneConfig } from '../../../data/types';
import { sfx } from '../../../audio/sfx';
import { setRadio, stopRadio } from '../../../audio/engine';
import { consumeAction, isActionHeld } from '../../../store/inputState';
import { dist2D, runtime } from '../../../store/runtime';
import { useGameStore } from '../../../store/useGameStore';
import { TubeRadio } from '../props/Furniture';
import { INTERACT_RADIUS, mechanicRunning } from './common';

const BARS = 6;

/**
 * Mekanik "Signal Tuning & Stealth":
 * dekati radio tanpa terlihat patroli, lalu TAHAN tombol aksi untuk menyetel frekuensi hingga sinyal penuh.
 * Melepas tombol membuat sinyal perlahan memudar; tertangkap patroli mengurangi setengah kemajuan.
 */
export function StealthTuneMechanic({ config }: { config: StealthTuneConfig }) {
  const progress = useRef(0);
  const lastSent = useRef(-1);
  const tickAcc = useRef(0);
  const dial = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);
  const bars = useRef<(MeshStandardMaterial | null)[]>([]);
  const resetToken = useGameStore((s) => s.resetToken);
  const [rx, rz] = config.radioPosition;

  useEffect(() => {
    if (resetToken > 0) progress.current *= 0.5;
  }, [resetToken]);

  useEffect(() => () => stopRadio(), []);

  const solvedToken = useGameStore((s) => s.puzzle.solvedToken);
  useEffect(() => {
    if (solvedToken > 0) useGameStore.getState().clearRoom();
  }, [solvedToken]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const store = useGameStore.getState();
    const running = mechanicRunning();
    const near = dist2D(runtime.player.x, runtime.player.z, rx, rz) < INTERACT_RADIUS;
    const tuning = running && near && isActionHeld();

    if (running) {
      if (config.dial && progress.current >= 0.99) {
        if (near && consumeAction()) store.openPuzzle();
      } else if (tuning) {
        progress.current = Math.min(1, progress.current + dt / config.tuneDuration);
        tickAcc.current += dt;
        if (tickAcc.current > 0.22) {
          tickAcc.current = 0;
          sfx.tick();
        }
      } else {
        progress.current = Math.max(0, progress.current - dt * 0.06);
      }
      store.setInteractPrompt(
        near
          ? config.dial && progress.current >= 0.99
            ? '[E] Putar frekuensi radio'
            : tuning
              ? config.dial
                ? 'Menyalakan radio… tahan terus!'
                : 'Menyetel… tahan terus!'
              : config.dial
                ? '[SPASI / E] Tahan — Nyalakan Radio'
                : '[SPASI / E] Tahan — Setel Radio'
          : null,
      );
      store.setActiveTargets([]);
      if (Math.abs(progress.current - lastSent.current) > 0.01) {
        lastSent.current = progress.current;
        store.setProgress(progress.current, `${Math.round(progress.current * 100)}%`);
      }
      if (progress.current >= 1) {
        if (config.dial) {
          // Radio menyala → minigame putar frekuensi
          progress.current = 0.999;
          if (!store.puzzle.open) store.openPuzzle();
        } else store.clearRoom();
      }
    }

    // Suara radio: makin dekat makin keras, makin lama disetel makin jelas
    if (!store.puzzle.open) {
      const d = dist2D(runtime.player.x, runtime.player.z, rx, rz);
      const prox = Math.max(0, 1 - d / 8);
      if (store.roomPhase === 'playing') setRadio(prox * (0.35 + progress.current * 0.65), progress.current * 0.45);
      else stopRadio();
    }

    // Visual: jarum skala, batang sinyal, cincin jangkauan
    if (dial.current) {
      const jitter = tuning ? Math.sin(runtime.time * 40) * 0.01 : 0;
      dial.current.position.x = -0.2 + progress.current * 0.4 + jitter;
    }
    bars.current.forEach((m, i) => {
      if (!m) return;
      const lit = progress.current >= (i + 1) / BARS - 0.001;
      m.color.set(lit ? '#2E6F40' : '#5C4B3E');
      m.emissiveIntensity = lit ? 0.25 : 0;
    });
    if (ring.current) {
      const s = 1 + Math.sin(runtime.time * 3) * 0.05;
      ring.current.scale.set(s, s, s);
      ring.current.visible = store.roomPhase === 'playing';
    }
  });

  return (
    <group position={[rx, 0, rz]}>
      <TubeRadio dialRef={dial} />
      {/* Indikator batang sinyal di atas radio */}
      <group position={[0, 1.35, 0]}>
        {Array.from({ length: BARS }, (_, i) => (
          <mesh key={i} position={[-0.3 + i * 0.12, (i + 1) * 0.04, 0]}>
            <boxGeometry args={[0.08, (i + 1) * 0.08, 0.08]} />
            <meshStandardMaterial
              ref={(m) => {
                bars.current[i] = m;
              }}
              color="#5C4B3E"
              emissive="#2E6F40"
              emissiveIntensity={0}
              roughness={0.85}
              metalness={0.08}
              flatShading
            />
          </mesh>
        ))}
      </group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[INTERACT_RADIUS - 0.12, INTERACT_RADIUS, 40]} />
        <meshBasicMaterial color="#B88A44" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}
