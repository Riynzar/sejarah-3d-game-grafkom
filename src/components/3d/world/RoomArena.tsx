import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, type Group, type Mesh } from 'three';
import type { Partition, RoomDef, RoomTheme } from '../../../data/types';
import type { AABB } from '../../../store/runtime';
import { FlagHinge } from '../props/FlagHinge';
import { makeFloorTexture, makeWallTexture } from './surfaces';
import { dist2D, resetRuntime, runtime } from '../../../store/runtime';
import { isGamePaused, useGameStore } from '../../../store/useGameStore';
import { HistoricalNPC, NPCSeat } from '../characters/HistoricalNPC';
import { PatrolGuard } from '../characters/PatrolGuard';
import { PlayerController } from '../characters/PlayerController';
import { WorldLabel } from './WorldLabels';
import { MechanicRouter } from '../mechanics/MechanicRouter';
import { DriveMechanic } from '../mechanics/DriveMechanic';
import { CinematicDirector } from './CinematicDirector';
import { InspectablesLayer } from '../mechanics/InspectablesLayer';
import { propCollider } from '../props/footprints';
import { RBox } from '../props/Furniture';
import { Fence } from '../props/Outdoor';
import { useGLTF } from '@react-three/drei';
import { withCharacterModel } from '../../../data/characterModels';
import { PropRenderer } from '../props/PropRenderer';
import { lookFromAvatar } from '../../../data/avatar';
import { EYE_HEIGHT, ZOOM_MIN, camView, clamp, resetCameraView, useCamMode, zoomCamera } from '../../../store/cameraView';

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
  for (const part of room.theme.partitions ?? []) colliders.push(...partitionColliders(part));
  const moving = movingNpcIds(room);
  for (const npc of room.npcs) {
    runtime.npcs.set(npc.id, {
      x: npc.position[0],
      z: npc.position[1],
      facing: ((npc.facing ?? 0) * Math.PI) / 180,
      visible: !npc.hiddenUntilArrival,
      speed: 0,
    });
    if (npc.pose) runtime.pose.set(npc.id, npc.pose);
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
  const avatar = useGameStore((s) => s.avatar);
  useState(() => {
    setupRuntime(room);
    // Muat semua model tokoh ruangan ini sekaligus supaya tokoh muncul bersamaan.
    for (const n of room.npcs) {
      const url = withCharacterModel(n.model ?? n.id, n.look).model;
      if (url) useGLTF.preload(url);
    }
    const playerModel = room.playerIsRaka ? lookFromAvatar(avatar).model : room.playerLook.model;
    if (playerModel) useGLTF.preload(playerModel);
    return true;
  });

  const [w, d] = room.size;
  const exit: [number, number] = [0, -d / 2 + 0.75];

  if (room.mechanic.type === 'drive') {
    return (
      <>
        <GameClock />
        <RoomLighting theme={room.theme} size={[30, 30]} />
        <CinematicDirector />
        <DriveMechanic config={room.mechanic} room={room} />
        {room.npcs.map((n) => (
          <HistoricalNPC key={n.id} def={n} />
        ))}
      </>
    );
  }

  return (
    <>
      <GameClock />
      <RoomLighting theme={room.theme} size={room.size} />
      <CameraRig />
      <CinematicDirector />

      {/* Alas panggung diorama */}
      <DioramaPlinth w={w} d={d} color={room.theme.outdoor ? '#6E5B45' : room.theme.trim} />
      <StyledFloor w={w} d={d} theme={room.theme} />

      {room.theme.outdoor ? <OutdoorShell room={room} /> : <IndoorShell room={room} />}
      {room.theme.partitions?.map((pt, i) => <PartitionWall key={i} part={pt} theme={room.theme} />)}
      {!room.theme.hideExitDoor && <ExitDoor room={room} outdoor={room.theme.outdoor} />}
      <ExitTrigger exit={exit} />

      <PropRenderer props={room.props} />
      {room.npcs.map((n) => (
        <HistoricalNPC key={n.id} def={n} />
      ))}
      {room.npcs.map((n) => (
        <NPCSeat key={`seat-${n.id}`} def={n} />
      ))}
      {room.guards?.map((g) => <PatrolGuard key={g.id} def={g} />)}

      <MechanicRouter room={room} />
      <InspectablesLayer room={room} />
      <PlayerController start={room.playerStart} look={room.playerIsRaka ? lookFromAvatar(avatar) : room.playerLook} />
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
  const { camera, size, gl } = useThree();
  const target = useRef(new Vector3());
  const look = useRef(new Vector3(runtime.player.x, 0, runtime.player.z));
  const lookGoal = useRef(new Vector3());
  const initialized = useRef(false);
  const wasCine = useRef(false);

  // Mulai setiap ruangan dengan kamera bawaan.
  useEffect(() => resetCameraView(), []);

  // Drag mouse / geser layar untuk memutar, scroll / cubit untuk zoom.
  useEffect(() => {
    const el = gl.domElement;
    const pts = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let pinch = 0;
    const blocked = () => runtime.cine.active || isGamePaused(useGameStore.getState());
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0;
      pinch = 0;
      el.setPointerCapture?.(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX;
      prev.y = e.clientY;
      if (blocked()) return;
      if (pts.size >= 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch > 0 && d > 0) zoomCamera(pinch / d);
        pinch = d;
        return;
      }
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved < 4) return;
      camView.dragging = true;
      if (useCamMode.getState().fpv) {
        camView.fpvYaw -= dx * 0.005;
        camView.fpvPitch = clamp(camView.fpvPitch - dy * 0.004, -1.1, 0.9);
      } else {
        camView.yaw -= dx * 0.006;
        camView.pitch = clamp(camView.pitch + dy * 0.004, -0.6, 0.5);
      }
    };
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = 0;
      if (pts.size === 0) camView.dragging = false;
    };
    const wheel = (e: WheelEvent) => {
      if (blocked()) return;
      e.preventDefault();
      zoomCamera(Math.exp(e.deltaY * 0.0012));
    };
    const menu = (e: MouseEvent) => e.preventDefault();
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('contextmenu', menu);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('contextmenu', menu);
    };
  }, [gl]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    if (runtime.cine.active) {
      wasCine.current = true;
      return; // kamera sedang dipegang CinematicDirector
    }
    const px = runtime.player.x;
    const pz = runtime.player.z;

    if (useCamMode.getState().fpv) {
      // Orang pertama: kamera di mata tokoh, menghadap arah pandang.
      const yaw = camView.fpvYaw;
      const cp = Math.cos(camView.fpvPitch);
      const fx = -Math.sin(yaw) * cp;
      const fy = Math.sin(camView.fpvPitch);
      const fz = -Math.cos(yaw) * cp;
      target.current.set(px + fx * 0.12, EYE_HEIGHT, pz + fz * 0.12);
      const a = 1 - Math.exp(-dt * 22);
      camera.position.lerp(target.current, a);
      lookGoal.current.set(camera.position.x + fx, camera.position.y + fy, camera.position.z + fz);
      look.current.copy(lookGoal.current);
      camera.lookAt(look.current);
      initialized.current = true;
      return;
    }

    const portrait = size.width < size.height;
    const k = portrait ? 1.42 : 1;
    // Sudut & jarak bawaan sama seperti kamera lama: (0, 11, 9.5) dari titik tatap.
    const baseDist = Math.hypot(11 * k, 9.5 * k);
    const basePitch = Math.atan2(11, 9.5);
    const pitch = clamp(basePitch + camView.pitch, 0.25, 1.45);
    const dist = baseDist * camView.zoom;
    // Semakin dekat, titik tatap semakin tepat di tokoh (bawaan: sedikit diredam agar diorama terlihat).
    const follow = 0.72 + 0.28 * clamp((1 - camView.zoom) / (1 - ZOOM_MIN), 0, 1);
    const lx = px * follow;
    const lz = pz * follow - 0.6 * camView.zoom;
    lookGoal.current.set(lx, 0.2 + (1 - Math.min(1, camView.zoom)) * 0.6, lz);
    target.current.set(
      lx + Math.sin(camView.yaw) * Math.cos(pitch) * dist,
      lookGoal.current.y + Math.sin(pitch) * dist,
      lz + Math.cos(camView.yaw) * Math.cos(pitch) * dist,
    );
    if (!initialized.current) {
      camera.position.copy(target.current);
      look.current.copy(lookGoal.current);
      initialized.current = true;
    }
    const speed = camView.dragging ? 14 : wasCine.current ? 3.2 : 6;
    const a = 1 - Math.exp(-dt * speed);
    camera.position.lerp(target.current, a);
    look.current.lerp(lookGoal.current, a);
    if (wasCine.current && camera.position.distanceTo(target.current) < 0.05) wasCine.current = false;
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

/** Lantai bertekstur prosedural sesuai gaya ruangan (papan, tegel, parket, tanah, rumput, dll.). */
function StyledFloor({ w, d, theme }: { w: number; d: number; theme: RoomTheme }) {
  const tex = useMemo(
    () => makeFloorTexture(theme.floorStyle ?? (theme.outdoor ? 'dirt' : 'checker'), theme.floor, theme.floor2, w, d),
    [theme.floorStyle, theme.floor, theme.floor2, theme.outdoor, w, d],
  );
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial map={tex} roughness={theme.floorStyle === 'marble' ? 0.55 : 0.88} metalness={0.05} />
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
      <WallSegment x={-(DOOR_W / 2 + backSeg / 2)} z={-d / 2 - WALL_T / 2} len={backSeg} h={WALL_H} wall={wall} trim={trim} theme={room.theme} />
      <WallSegment x={DOOR_W / 2 + backSeg / 2} z={-d / 2 - WALL_T / 2} len={backSeg} h={WALL_H} wall={wall} trim={trim} theme={room.theme} />
      <RBox p={[0, WALL_H - 0.18, -d / 2 - WALL_T / 2]} s={[DOOR_W + 0.1, 0.36, WALL_T]} c={wall} radius={0.05} />
      <WallSegment x={-w / 2 - WALL_T / 2} z={0} len={sideLen} h={WALL_H} wall={wall} trim={trim} rotate theme={room.theme} />
      <WallSegment x={w / 2 + WALL_T / 2} z={0} len={sideLen} h={WALL_H} wall={wall} trim={trim} rotate theme={room.theme} />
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
  theme,
}: {
  x: number;
  z: number;
  len: number;
  h: number;
  wall: string;
  trim: string;
  rotate?: boolean;
  theme?: RoomTheme;
}) {
  const s: [number, number, number] = rotate ? [WALL_T, h, len] : [len, h, WALL_T];
  const ws: [number, number, number] = rotate ? [WALL_T + 0.05, 0.72, len] : [len, 0.72, WALL_T + 0.05];
  const cap: [number, number, number] = rotate ? [WALL_T + 0.09, 0.09, len] : [len, 0.09, WALL_T + 0.09];
  const style = theme?.wallStyle ?? 'plaster';
  const tex = useMemo(
    () => (style === 'plaster' ? null : makeWallTexture(style, wall, theme?.wall2, len, h)),
    [style, wall, theme?.wall2, len, h],
  );
  useEffect(() => () => tex?.dispose(), [tex]);
  const wainscotH = style === 'wainscot' || style === 'wood_panel' ? 0 : 0.72;
  return (
    <group position={[x, 0, z]}>
      {tex ? (
        <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={s} />
          <meshStandardMaterial map={tex} roughness={0.88} metalness={0.04} />
        </mesh>
      ) : (
        <RBox p={[0, h / 2, 0]} s={s} c={wall} radius={0.05} />
      )}
      {wainscotH > 0 && <RBox p={[0, 0.36, 0]} s={ws} c={trim} radius={0.04} />}
      <RBox p={[0, h + 0.04, 0]} s={cap} c={trim} radius={0.03} />
    </group>
  );
}

/** Kotak tumbukan sebuah sekat (dengan celah pintu). */
function partitionSegments(p: Partition): { a: [number, number]; b: [number, number] }[] {
  const [ax, az] = p.from;
  const [bx, bz] = p.to;
  if (p.door === undefined) return [{ a: [ax, az], b: [bx, bz] }];
  const dw = p.doorWidth ?? 1.3;
  const len = Math.hypot(bx - ax, bz - az);
  const t0 = Math.max(0, p.door - dw / 2 / len);
  const t1 = Math.min(1, p.door + dw / 2 / len);
  const lerp = (t: number): [number, number] => [ax + (bx - ax) * t, az + (bz - az) * t];
  const out: { a: [number, number]; b: [number, number] }[] = [];
  if (t0 > 0.001) out.push({ a: [ax, az], b: lerp(t0) });
  if (t1 < 0.999) out.push({ a: lerp(t1), b: [bx, bz] });
  return out;
}

function partitionColliders(p: Partition): AABB[] {
  return partitionSegments(p).map(({ a, b }) => ({
    minX: Math.min(a[0], b[0]) - 0.14,
    maxX: Math.max(a[0], b[0]) + 0.14,
    minZ: Math.min(a[1], b[1]) - 0.14,
    maxZ: Math.max(a[1], b[1]) + 0.14,
    blocksSight: true,
  }));
}

const PART_T = 0.2;

/** Sekat dalam ruangan (dinding tipis), dengan kusen & daun pintu yang bisa terbuka lewat flag. */
function PartitionWall({ part, theme }: { part: Partition; theme: RoomTheme }) {
  const alongX = Math.abs(part.to[0] - part.from[0]) >= Math.abs(part.to[1] - part.from[1]);
  const h = part.height ?? (alongX ? 1.25 : 1.7);
  const color = part.color ?? theme.wall;
  const segs = partitionSegments(part);
  const [ax, az] = part.from;
  const [bx, bz] = part.to;
  const len = Math.hypot(bx - ax, bz - az);
  const dw = part.doorWidth ?? 1.3;
  const door =
    part.door !== undefined ? ([ax + (bx - ax) * part.door, az + (bz - az) * part.door] as [number, number]) : null;
  return (
    <group>
      {segs.map(({ a, b }, i) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 0.05) return null;
        const cx = (a[0] + b[0]) / 2;
        const cz = (a[1] + b[1]) / 2;
        return (
          <group key={i} position={[cx, 0, cz]}>
            <RBox p={[0, h / 2, 0]} s={alongX ? [l, h, PART_T] : [PART_T, h, l]} c={color} radius={0.04} />
            <RBox p={[0, h + 0.03, 0]} s={alongX ? [l, 0.07, PART_T + 0.06] : [PART_T + 0.06, 0.07, l]} c={theme.trim} radius={0.02} />
            <RBox p={[0, 0.12, 0]} s={alongX ? [l, 0.24, PART_T + 0.04] : [PART_T + 0.04, 0.24, l]} c={theme.trim} radius={0.02} />
          </group>
        );
      })}
      {door && len > 0 && (
        <group position={[door[0], 0, door[1]]} rotation={[0, alongX ? 0 : Math.PI / 2, 0]}>
          {[-dw / 2, dw / 2].map((x) => (
            <RBox key={x} p={[x, (h + 0.35) / 2, 0]} s={[0.1, h + 0.35, PART_T + 0.08]} c={theme.trim} radius={0.03} />
          ))}
          <RBox p={[0, h + 0.3, 0]} s={[dw + 0.1, 0.1, PART_T + 0.08]} c={theme.trim} radius={0.03} />
          {part.doorFlag && (
            <FlagHinge flag={part.doorFlag} position={[-dw / 2 + 0.05, 0, 0]} open={-1.65}>
              <RBox p={[(dw - 0.1) / 2, (h + 0.25) / 2, 0]} s={[dw - 0.12, h + 0.25, 0.06]} c="#5E3D28" radius={0.03} />
              <RBox p={[dw - 0.25, (h + 0.25) / 2, 0.05]} s={[0.06, 0.06, 0.04]} c="#B88A44" radius={0.02} />
            </FlagHinge>
          )}
        </group>
      )}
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
  const kind = room.theme.fence ?? 'bamboo';
  if (kind === 'none') return null;
  return (
    <group>
      {segs.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]} rotation={[0, (s.rot * Math.PI) / 180, 0]}>
          {kind === 'bamboo' ? (
            <Fence />
          ) : kind === 'wall' ? (
            <>
              <RBox p={[0, 0.5, 0]} s={[3.02, 1.0, 0.26]} c={room.theme.wall} radius={0.04} />
              <RBox p={[0, 1.04, 0]} s={[3.04, 0.08, 0.32]} c={room.theme.trim} radius={0.03} />
            </>
          ) : kind === 'hedge' ? (
            <RBox p={[0, 0.45, 0]} s={[3.0, 0.9, 0.6]} c="#4E6B3A" radius={0.25} />
          ) : (
            <>
              <RBox p={[0, 0.4, 0]} s={[3, 0.07, 0.06]} c="#6E4B32" radius={0.02} />
              <RBox p={[0, 0.78, 0]} s={[3, 0.07, 0.06]} c="#6E4B32" radius={0.02} />
              {[-1.3, -0.65, 0, 0.65, 1.3].map((x) => (
                <RBox key={x} p={[x, 0.5, 0.04]} s={[0.12, 1.0, 0.05]} c="#8A6444" radius={0.02} />
              ))}
            </>
          )}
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
