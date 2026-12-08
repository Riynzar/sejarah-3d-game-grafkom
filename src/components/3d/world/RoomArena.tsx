import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, Color, NearestFilter, RepeatWrapping, SRGBColorSpace, Vector3, type Group, type Mesh } from 'three';
import type { RoomDef, RoomTheme } from '../../../data/types';
import { dist2D, resetRuntime, runtime } from '../../../store/runtime';
import { isGamePaused, useGameStore } from '../../../store/useGameStore';
import { HistoricalNPC } from '../characters/HistoricalNPC';
import { PatrolGuard } from '../characters/PatrolGuard';
import { PlayerController } from '../characters/PlayerController';
import { WorldLabel } from './WorldLabels';
import { MechanicRouter } from '../mechanics/MechanicRouter';
import { CinematicDirector } from './CinematicDirector';
import { InspectablesLayer } from '../mechanics/InspectablesLayer';
import { propCollider } from '../props/footprints';
import { RBox } from '../props/Furniture';
import { Fence } from '../props/Outdoor';
import { PropRenderer } from '../props/PropRenderer';

const WALL_H = 2.05;
const FRONT_H = 0.36;
const WALL_T = 0.34;
const DOOR_W = 1.9;

function movingNpcIds(room: RoomDef): string[] {
  const m = room.mechanic;
  if (m.type === 'stealth_escort') return m.escortNpcIds;
  if (m.type === 'collect_deliver' && m.arrival) return [m.arrival.npcId];
  return [];
}

function setupRuntime(room: RoomDef) {
  resetRuntime();
  const [w, d] = room.size;
  runtime.bounds = [-w / 2 + 0.25, w / 2 - 0.25, -d / 2 + 0.25, d / 2 - 0.25];
  const colliders = room.props.map(propCollider).filter((c) => c !== null);
  if (room.mechanic.type === 'stealth_tune') {
    const [rx, rz] = room.mechanic.radioPosition;
    colliders.push({ minX: rx - 0.4, maxX: rx + 0.4, minZ: rz - 0.28, maxZ: rz + 0.28, blocksSight: false });
  } else if (room.mechanic.type === 'rhythm_action') {
    const [px, pz] = room.mechanic.polePosition;
    colliders.push({ minX: px - 0.4, maxX: px + 0.4, minZ: pz - 0.4, maxZ: pz + 0.4, blocksSight: false });
  }
  const moving = movingNpcIds(room);
  for (const npc of room.npcs) {
    runtime.npcs.set(npc.id, {
      x: npc.position[0],
      z: npc.position[1],
      facing: ((npc.facing ?? 0) * Math.PI) / 180,
      visible: !npc.hiddenUntilArrival,
      speed: 0,
    });
    if (!moving.includes(npc.id) && !npc.hiddenUntilArrival) {
      const [x, z] = npc.position;
      colliders.push({ minX: x - 0.32, maxX: x + 0.32, minZ: z - 0.32, maxZ: z + 0.32, blocksSight: false });
    }
  }
  runtime.colliders = colliders;
  runtime.player.x = room.playerStart[0];
  runtime.player.z = room.playerStart[1];
}

/**
 * Template ruangan 3D bergaya Minimalis Toy Diorama (Archero / Crossy Road):
 * lantai kotak-kotak halus, alas diorama membulat, pencahayaan hangat, kamera angled halus.
 */
export function RoomArena({ room }: { room: RoomDef }) {
  useState(() => {
    setupRuntime(room);
    return true;
  });

  const [w, d] = room.size;
  const exit: [number, number] = [0, -d / 2 + 0.75];

  return (
    <>
      <GameClock />
      <RoomLighting theme={room.theme} size={room.size} />
      <CameraRig />
      <CinematicDirector />

      {/* Alas panggung diorama */}
      <DioramaPlinth w={w} d={d} color={room.theme.outdoor ? '#6E5B45' : room.theme.trim} />
      <CheckerFloor w={w} d={d} color={room.theme.floor} />

      {room.theme.outdoor ? <OutdoorShell room={room} /> : <IndoorShell room={room} />}
      <ExitDoor room={room} outdoor={room.theme.outdoor} />
      <ExitTrigger exit={exit} />

      <PropRenderer props={room.props} />
      {room.npcs.map((n) => (
        <HistoricalNPC key={n.id} def={n} />
      ))}
      {room.guards?.map((g) => <PatrolGuard key={g.id} def={g} />)}

      <MechanicRouter room={room} />
      <InspectablesLayer room={room} />
      <PlayerController start={room.playerStart} look={room.playerLook} />
    </>
  );
}

/* ------------------------------------------------------------------ */

function GameClock() {
  useFrame((_, dt) => {
    if (!isGamePaused(useGameStore.getState())) runtime.time += Math.min(dt, 0.05);
  });
  return null;
}

function CameraRig() {
  const { camera, size } = useThree();
  const target = useRef(new Vector3());
  const look = useRef(new Vector3(runtime.player.x, 0, runtime.player.z));
  const initialized = useRef(false);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    if (runtime.cine.active) return; // kamera sedang dipegang CinematicDirector
    const portrait = size.width < size.height;
    const k = portrait ? 1.42 : 1;
    const px = runtime.player.x;
    const pz = runtime.player.z;
    target.current.set(px * 0.72, 11.2 * k, pz * 0.72 + 8.9 * k);
    if (!initialized.current) {
      camera.position.copy(target.current);
      look.current.set(px * 0.72, 0.2, pz * 0.72 - 0.6);
      initialized.current = true;
    }
    const a = 1 - Math.exp(-dt * 4.8);
    camera.position.lerp(target.current, a);
    look.current.lerp(new Vector3(px * 0.72, 0.2, pz * 0.72 - 0.6), a);
    camera.lookAt(look.current);
  });
  return null;
}

/** Alas blok diorama tipis di bawah lantai agar arena terasa seperti miniatur mainan. */
function DioramaPlinth({ w, d, color }: { w: number; d: number; color: string }) {
  return (
    <group>
      <RBox p={[0, -0.34, 0]} s={[w + 0.9, 0.68, d + 0.9]} c={color} radius={0.14} shadow={false} />
      <RBox p={[0, -0.72, 0]} s={[w + 1.25, 0.2, d + 1.25]} c="#3A2D24" radius={0.08} shadow={false} />
    </group>
  );
}

/** Lantai matte dengan pola kotak-kotak lembut prosedural (1 draw call). */
function CheckerFloor({ w, d, color }: { w: number; d: number; color: string }) {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 2;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const base = new Color(color);
      const alt = base.clone().offsetHSL(0, 0, -0.045);
      ctx.fillStyle = `#${base.getHexString()}`;
      ctx.fillRect(0, 0, 2, 2);
      ctx.fillStyle = `#${alt.getHexString()}`;
      ctx.fillRect(0, 0, 1, 1);
      ctx.fillRect(1, 1, 1, 1);
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.magFilter = NearestFilter;
    texture.minFilter = NearestFilter;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(w / 2.2, d / 2.2);
    return texture;
  }, [w, d, color]);

  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial map={tex} roughness={0.88} metalness={0.05} />
    </mesh>
  );
}

const LIGHTING: Record<
  RoomTheme['timeOfDay'],
  { bg: string; sky: string; ground: string; hemi: number; sun: string; sunI: number; sunPos: [number, number, number] }
> = {
  night: { bg: '#2C231E', sky: '#9B8FA8', ground: '#4D3B2E', hemi: 1.05, sun: '#FFD6A0', sunI: 0.95, sunPos: [-5, 13, 6] },
  dawn: { bg: '#3B323D', sky: '#B29EB8', ground: '#59473A', hemi: 1.05, sun: '#F7C48B', sunI: 1.35, sunPos: [8, 10, -3] },
  day: { bg: '#EFE6D1', sky: '#FFF7E6', ground: '#9A7C5C', hemi: 1.15, sun: '#FFE9C2', sunI: 2.2, sunPos: [6, 13, 7] },
  dusk: { bg: '#E6CFA8', sky: '#FFE8C7', ground: '#7D5C43', hemi: 1.05, sun: '#FFD094', sunI: 2.0, sunPos: [-6, 11, 6] },
};

function RoomLighting({ theme, size }: { theme: RoomTheme; size: [number, number] }) {
  const L = LIGHTING[theme.timeOfDay];
  const ext = Math.max(size[0], size[1]) / 2 + 4;
  const sunPos: [number, number, number] = theme.outdoor ? L.sunPos : [L.sunPos[0] * 0.45, L.sunPos[1] + 2, L.sunPos[2] * 0.55];
  return (
    <>
      <color attach="background" args={[L.bg]} />
      <fog attach="fog" args={[L.bg, 28, 56]} />
      <hemisphereLight args={[L.sky, L.ground, L.hemi]} />
      <directionalLight
        color={L.sun}
        intensity={L.sunI}
        position={sunPos}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-ext}
        shadow-camera-right={ext}
        shadow-camera-top={ext}
        shadow-camera-bottom={-ext}
        shadow-camera-near={0.5}
        shadow-camera-far={50}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      {theme.lamps?.map(([x, z], i) => (
        <pointLight
          key={i}
          color="#FFC886"
          intensity={theme.timeOfDay === 'night' || theme.timeOfDay === 'dawn' ? 9.5 : 4.2}
          distance={10}
          decay={1.4}
          position={[x, 2.6, z]}
        />
      ))}
    </>
  );
}

function IndoorShell({ room }: { room: RoomDef }) {
  const [w, d] = room.size;
  const { wall, trim } = room.theme;
  const sideLen = d + WALL_T * 2;
  const backSeg = (w - DOOR_W) / 2;
  return (
    <group>
      <WallSegment x={-(DOOR_W / 2 + backSeg / 2)} z={-d / 2 - WALL_T / 2} len={backSeg} h={WALL_H} wall={wall} trim={trim} />
      <WallSegment x={DOOR_W / 2 + backSeg / 2} z={-d / 2 - WALL_T / 2} len={backSeg} h={WALL_H} wall={wall} trim={trim} />
      <RBox p={[0, WALL_H - 0.18, -d / 2 - WALL_T / 2]} s={[DOOR_W + 0.1, 0.36, WALL_T]} c={wall} radius={0.05} />
      <WallSegment x={-w / 2 - WALL_T / 2} z={0} len={sideLen} h={WALL_H} wall={wall} trim={trim} rotate />
      <WallSegment x={w / 2 + WALL_T / 2} z={0} len={sideLen} h={WALL_H} wall={wall} trim={trim} rotate />
      {/* Pembatas depan rendah membulat */}
      <RBox p={[0, FRONT_H / 2, d / 2 + WALL_T / 2]} s={[w + WALL_T * 2, FRONT_H, WALL_T]} c={trim} radius={0.07} />
      {/* Jendela minimalis bersih */}
      {[-w / 4 - 0.5, w / 4 + 0.5].map((x) => (
        <group key={x} position={[x, 1.25, -d / 2 + 0.02]}>
          <RBox p={[0, 0, 0]} s={[1.35, 0.85, 0.08]} c={trim} radius={0.04} />
          <RBox
            p={[0, 0, 0.03]}
            s={[1.15, 0.65, 0.05]}
            c={room.theme.timeOfDay === 'night' ? '#363E52' : '#D5DEC9'}
            radius={0.03}
            shadow={false}
          />
        </group>
      ))}
    </group>
  );
}

function WallSegment({
  x,
  z,
  len,
  h,
  wall,
  trim,
  rotate,
}: {
  x: number;
  z: number;
  len: number;
  h: number;
  wall: string;
  trim: string;
  rotate?: boolean;
}) {
  const s: [number, number, number] = rotate ? [WALL_T, h, len] : [len, h, WALL_T];
  const ws: [number, number, number] = rotate ? [WALL_T + 0.05, 0.72, len] : [len, 0.72, WALL_T + 0.05];
  const cap: [number, number, number] = rotate ? [WALL_T + 0.09, 0.09, len] : [len, 0.09, WALL_T + 0.09];
  return (
    <group position={[x, 0, z]}>
      <RBox p={[0, h / 2, 0]} s={s} c={wall} radius={0.05} />
      <RBox p={[0, 0.36, 0]} s={ws} c={trim} radius={0.04} />
      <RBox p={[0, h + 0.04, 0]} s={cap} c={trim} radius={0.03} />
    </group>
  );
}

function OutdoorShell({ room }: { room: RoomDef }) {
  const [w, d] = room.size;
  const segs: { x: number; z: number; rot: number }[] = [];
  for (let x = -w / 2 + 1.5; x <= w / 2 - 1.5 + 0.01; x += 3) {
    if (Math.abs(x) > DOOR_W / 2 + 1.2) segs.push({ x, z: -d / 2 - 0.15, rot: 0 });
    segs.push({ x, z: d / 2 + 0.15, rot: 0 });
  }
  for (let z = -d / 2 + 1.5; z <= d / 2 - 1.5 + 0.01; z += 3) {
    segs.push({ x: -w / 2 - 0.15, z, rot: 90 });
    segs.push({ x: w / 2 + 0.15, z, rot: 90 });
  }
  return (
    <group>
      {segs.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]} rotation={[0, (s.rot * Math.PI) / 180, 0]}>
          <Fence />
        </group>
      ))}
    </group>
  );
}

function ExitDoor({ room, outdoor }: { room: RoomDef; outdoor: boolean }) {
  const [, d] = room.size;
  const leftLeaf = useRef<Group>(null);
  const rightLeaf = useRef<Group>(null);
  const marker = useRef<Mesh>(null);
  const cleared = useGameStore((s) => s.roomPhase === 'cleared');
  const z = -d / 2 - WALL_T / 2;
  const trim = room.theme.trim;

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const targetOpen = cleared ? 1.45 : 0;
    const a = 1 - Math.exp(-dt * 3);
    if (leftLeaf.current) leftLeaf.current.rotation.y += (targetOpen - leftLeaf.current.rotation.y) * a;
    if (rightLeaf.current) rightLeaf.current.rotation.y += (-targetOpen - rightLeaf.current.rotation.y) * a;
    if (marker.current) {
      const s = 1 + Math.sin(runtime.time * 4) * 0.06;
      marker.current.scale.set(s, s, s);
    }
  });

  const leafColor = '#5E3D28';
  const h = outdoor ? 1.25 : WALL_H - 0.36;
  return (
    <group position={[0, 0, z]}>
      <RBox
        p={[-DOOR_W / 2 - 0.1, (outdoor ? 1.45 : WALL_H) / 2, 0]}
        s={[0.22, outdoor ? 1.45 : WALL_H, WALL_T + 0.1]}
        c={outdoor ? '#9A4B36' : trim}
        radius={0.05}
      />
      <RBox
        p={[DOOR_W / 2 + 0.1, (outdoor ? 1.45 : WALL_H) / 2, 0]}
        s={[0.22, outdoor ? 1.45 : WALL_H, WALL_T + 0.1]}
        c={outdoor ? '#9A4B36' : trim}
        radius={0.05}
      />
      <group ref={leftLeaf} position={[-DOOR_W / 2, 0, 0.05]}>
        <RBox p={[DOOR_W / 4, h / 2, 0]} s={[DOOR_W / 2 - 0.02, h, 0.1]} c={leafColor} radius={0.03} />
        <RBox p={[DOOR_W / 2 - 0.14, h / 2, 0.06]} s={[0.07, 0.07, 0.05]} c="#B88A44" radius={0.02} />
      </group>
      <group ref={rightLeaf} position={[DOOR_W / 2, 0, 0.05]}>
        <RBox p={[-DOOR_W / 4, h / 2, 0]} s={[DOOR_W / 2 - 0.02, h, 0.1]} c={leafColor} radius={0.03} />
        <RBox p={[-DOOR_W / 2 + 0.14, h / 2, 0.06]} s={[0.07, 0.07, 0.05]} c="#B88A44" radius={0.02} />
      </group>
      {cleared && (
        <>
          <mesh ref={marker} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0.9]}>
            <ringGeometry args={[0.55, 0.72, 28]} />
            <meshBasicMaterial color="#2E6F40" transparent opacity={0.9} />
          </mesh>
          <WorldLabel position={[0, 1.85, 0.6]} center>
            <div className="whitespace-nowrap rounded-lg border-2 border-success bg-success px-2.5 py-0.5 font-ui text-xs font-bold text-paper shadow">
              KELUAR ↑
            </div>
          </WorldLabel>
        </>
      )}
    </group>
  );
}

function ExitTrigger({ exit }: { exit: [number, number] }) {
  const fired = useRef(false);
  useFrame(() => {
    const s = useGameStore.getState();
    if (fired.current || s.roomPhase !== 'cleared' || isGamePaused(s)) return;
    if (dist2D(runtime.player.x, runtime.player.z, exit[0], exit[1]) < 1.05) {
      fired.current = true;
      s.nextRoom();
    }
  });
  return null;
}
