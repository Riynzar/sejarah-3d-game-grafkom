import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import type { CharacterLook, Vec2 } from '../../../data/types';
import { input } from '../../../store/inputState';
import { dampAngle, headingOf, resolveCollisions, runtime } from '../../../store/runtime';
import { isGamePaused, useGameStore } from '../../../store/useGameStore';
import { ChibiCharacter } from './ChibiCharacter';
import { MoodEmote } from './MoodEmote';
import { applyPose } from '../world/pose';
import { footstep } from '../../../audio/engine';
import { getActiveRoom } from '../../../store/useGameStore';
import { camView, facingFromYaw, inputToWorld, useCamMode } from '../../../store/cameraView';

const SPEED = 4.2;
const RADIUS = 0.32;

interface Props {
  start: Vec2;
  look: CharacterLook;
}

/**
 * Kontrol karakter utama.
 * PC: WASD / Panah. Mobile: joystick virtual (lihat MobileControls) — keduanya digabung di `input`.
 */
export function PlayerController({ start, look }: Props) {
  const group = useRef<Group>(null);
  const body = useRef<Group>(null);
  const ring = useRef<Mesh>(null);
  const stepAcc = useRef(0);
  const resetToken = useGameStore((s) => s.resetToken);

  // Posisi awal & reset saat tertangkap
  useEffect(() => {
    runtime.player.x = start[0];
    runtime.player.z = start[1];
    runtime.player.facing = Math.PI; // menghadap ke dalam ruangan (-z)
    runtime.player.speed = 0;
    runtime.invulnerableUntil = runtime.time + 1.5;
    if (group.current) {
      group.current.position.set(start[0], 0, start[1]);
      group.current.rotation.y = Math.PI;
    }
  }, [start, resetToken]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const p = runtime.player;
    const paused = isGamePaused(useGameStore.getState());

    let mx = input.keyX + input.joyX;
    let mz = input.keyZ + input.joyZ;
    const len = Math.hypot(mx, mz);
    if (len > 1) {
      mx /= len;
      mz /= len;
    }
    const magnitude = Math.min(1, len);
    // Arah input mengikuti sudut kamera (maju = menjauhi kamera / searah pandangan).
    [mx, mz] = inputToWorld(mx, mz);
    const fpv = useCamMode.getState().fpv;

    applyPose('player', body.current, dt);
    const cineWalking = runtime.walk.has('player');
    if (cineWalking || runtime.pose.get('player') === 'lie' || runtime.pose.get('player') === 'sit') {
      // digerakkan oleh cutscene
    } else if (paused || runtime.lockMovement || magnitude < 0.08) {
      p.speed = Math.max(0, p.speed - dt * 20);
    } else {
      const [nx, nz] = resolveCollisions(p.x + mx * SPEED * dt, p.z + mz * SPEED * dt, RADIUS);
      const moved = Math.hypot(nx - p.x, nz - p.z);
      p.x = nx;
      p.z = nz;
      p.speed = moved / dt;
      if (!fpv) p.facing = dampAngle(p.facing, headingOf(mx, mz), 14, dt);
    }
    // Orang pertama: tokoh selalu menghadap arah pandang kamera.
    if (fpv && !cineWalking) p.facing = dampAngle(p.facing, facingFromYaw(camView.fpvYaw), 20, dt);

    // Langkah kaki: satu bunyi setiap ~0.7 unit jarak tempuh
    if (p.speed > 0.6) {
      stepAcc.current += p.speed * dt;
      if (stepAcc.current > 0.7) {
        stepAcc.current = 0;
        const room = getActiveRoom(useGameStore.getState());
        footstep(room?.theme.outdoor ? (room.theme.floor === '#869463' ? 'grass' : 'stone') : 'wood');
      }
    }

    const g = group.current;
    if (g) {
      g.position.set(p.x, 0, p.z);
      g.rotation.y = p.facing;
      // Berkedip saat masa aman setelah reset
      const blinking = runtime.time < runtime.invulnerableUntil;
      g.visible = !blinking || Math.floor(runtime.time * 10) % 2 === 0;
    }
    // Sembunyikan badan sendiri saat orang pertama (kecuali kamera sinematik sedang aktif).
    if (body.current) body.current.visible = !fpv || runtime.cine.active;
    if (ring.current) ring.current.visible = !fpv || runtime.cine.active;
  });

  return (
    <group ref={group}>
      {/* Cincin penanda pemain (kuningan) */}
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.42, 0.52, 24]} />
        <meshBasicMaterial color="#B88A44" transparent opacity={0.85} />
      </mesh>
      <group ref={body}>
        <ChibiCharacter look={look} getSpeed={() => runtime.player.speed} getTalking={() => runtime.talking.has('player')} actorId="player" />
        <MoodEmote id="player" />
      </group>
    </group>
  );
}
