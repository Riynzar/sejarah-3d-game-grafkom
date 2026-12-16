import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Object3D, Vector3, type Group, type Mesh, type SpotLight } from 'three';
import type { DriveConfig, DriveObstacle, RoomDef } from '../../../data/types';
import { sceneFx } from '../../../audio/engine';
import { consumeSecondary, input } from '../../../store/inputState';
import { runtime } from '../../../store/runtime';
import { useGameStore } from '../../../store/useGameStore';
import { Car, House, LampPost, Tree, BambooCluster } from '../props/Outdoor';
import { Cart, Haystack, RiceField, TextPlane } from '../props/Furniture2';
import { Cyl, RBox } from '../props/Furniture';
import { Matte } from '../props/Matte';
import { WorldLabel } from '../world/WorldLabels';
import { mechanicRunning } from './common';

const LANE = 1.6;
const ROAD_HALF = 2.7;
const START_Z = 2;
const CRUISE = 6;
const MAX_SPEED = 10.5;
const CAR_HW = 0.72;
const CAR_HD = 1.55;

interface Obs {
  def: DriveObstacle;
  x: number;
  z: number;
  /** Setengah lebar & kedalaman kotak tumbukan. */
  hw: number;
  hd: number;
  active: boolean;
  warned: boolean;
  hit: boolean;
}

function makeObstacles(cfg: DriveConfig): Obs[] {
  return cfg.obstacles.map((def) => {
    const x = (def.lane ?? 0) * LANE;
    const z = -def.at;
    switch (def.kind) {
      case 'pothole':
        return { def, x, z, hw: 0.45, hd: 0.4, active: false, warned: false, hit: false };
      case 'cart':
        return { def, x, z, hw: 0.6, hd: 1.3, active: false, warned: false, hit: false };
      case 'buffalo':
        return { def, x: -3.4, z, hw: 0.7, hd: 0.45, active: false, warned: false, hit: false };
      case 'truck':
        return { def, x, z, hw: 0.8, hd: 1.8, active: false, warned: false, hit: false };
      case 'barrier':
        return { def, x, z, hw: 0.7, hd: 0.3, active: false, warned: false, hit: false };
      case 'checkpoint':
        return { def, x: 0, z, hw: 1.0, hd: 1.8, active: false, warned: false, hit: false };
    }
  });
}

/** Pemandangan pinggir jalan (pohon, bambu, sawah, rumah) yang dibuat sekali dengan acak berbenih. */
function useScenery(length: number) {
  return useMemo(() => {
    let s = 12345;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const items: { kind: 'tree' | 'bamboo' | 'field' | 'house' | 'hay' | 'lamp'; x: number; z: number; r: number }[] = [];
    for (let z = -4; z > -length - 20; z -= 5 + rnd() * 3) {
      const city = z > -45;
      for (const side of [-1, 1]) {
        const roll = rnd();
        const x = side * (ROAD_HALF + 1.4 + rnd() * 3.5);
        if (city) {
          if (roll < 0.35) items.push({ kind: 'lamp', x: side * (ROAD_HALF + 0.5), z, r: 0 });
          else if (roll < 0.7) items.push({ kind: 'house', x: side * (ROAD_HALF + 4.2), z, r: side > 0 ? -90 : 90 });
          else items.push({ kind: 'tree', x, z, r: 0 });
        } else if (roll < 0.35) items.push({ kind: 'field', x: side * (ROAD_HALF + 2.6), z, r: 0 });
        else if (roll < 0.6) items.push({ kind: 'tree', x, z, r: 0 });
        else if (roll < 0.8) items.push({ kind: 'bamboo', x, z, r: 0 });
        else if (roll < 0.9) items.push({ kind: 'hay', x, z, r: 0 });
        else items.push({ kind: 'house', x: side * (ROAD_HALF + 4.5), z, r: side > 0 ? -90 : 90 });
      }
    }
    return items;
  }, [length]);
}

/**
 * Mekanik menyetir (Babak 4): bawa mobil rombongan dari Jakarta ke Rengasdengklok menjelang subuh.
 * A/D = belok, W = gas, S = rem, F = matikan/nyalakan lampu. Hindari lubang, gerobak, kerbau, truk patroli,
 * dan lewati pos jaga dengan lampu mati & pelan-pelan saat sorot lampu menyapu jalan.
 */
export function DriveMechanic({ config, room }: { config: DriveConfig; room: RoomDef }) {
  const { camera } = useThree();
  const car = useRef<Group>(null);
  const spot = useRef<SpotLight>(null);
  const spotTarget = useMemo(() => new Object3D(), []);
  const obsRefs = useRef<(Group | null)[]>([]);
  const beams = useRef<(Mesh | null)[]>([]);
  const obstacles = useRef<Obs[]>(makeObstacles(config));
  const st = useRef({ x: 0, z: START_Z, speed: 0, lights: true, hits: 0, saveZ: START_Z, invuln: 0, shake: 0, started: false, lastHud: 0 });
  const camPos = useRef(new Vector3(0, 4, START_Z + 8));
  const camLook = useRef(new Vector3(0, 0.5, START_Z - 4));
  const scenery = useScenery(config.length);
  const endZ = -config.length;

  useEffect(() => {
    runtime.drive.active = true;
    useGameStore.getState().setProgress(0, 'Lampu: NYALA [F]');
    return () => {
      runtime.drive.active = false;
    };
  }, []);

  const resetTo = (z: number) => {
    const s = st.current;
    s.x = 0;
    s.z = z;
    s.speed = 0;
    s.hits = 0;
    s.invuln = runtime.time + 1.5;
    obstacles.current = makeObstacles(config).map((o) => (o.z > z - 2 ? { ...o, hit: true, warned: true } : o));
  };

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    const t = runtime.time;
    const store = useGameStore.getState();
    const running = mechanicRunning();

    if (running && !s.started) {
      s.started = true;
      sceneFx('engine_rev');
      // Rombongan sudah di dalam mobil
      for (const n of room.npcs) {
        const a = runtime.npcs.get(n.id);
        if (a && Math.abs(a.z - START_Z) < 7) a.visible = false;
      }
    }

    if (running) {
      if (consumeSecondary()) {
        s.lights = !s.lights;
        sceneFx('dial');
        store.showToast(s.lights ? 'Lampu dinyalakan.' : 'Lampu dimatikan — jalan pelan-pelan.', 'info');
      }
      const steer = Math.max(-1, Math.min(1, input.keyX + input.joyX));
      const throttle = -(input.keyZ + input.joyZ); // atas = gas
      const target = throttle > 0.2 ? MAX_SPEED : throttle < -0.2 ? 1.2 : CRUISE;
      s.speed += (target - s.speed) * Math.min(1, dt * (throttle < -0.2 ? 2.6 : 1.1));
      s.x = Math.max(-ROAD_HALF + 0.75, Math.min(ROAD_HALF - 0.75, s.x + steer * dt * (2.2 + s.speed * 0.32)));
      s.z -= s.speed * dt;

      // Rintangan
      for (let i = 0; i < obstacles.current.length; i++) {
        const o = obstacles.current[i];
        const ahead = s.z - o.z;
        if (!o.active && ahead < 30) o.active = true;
        if (o.active) {
          if (o.def.kind === 'cart') o.z -= 1.4 * dt;
          if (o.def.kind === 'truck') o.z += 7.5 * dt;
          if (o.def.kind === 'buffalo') o.x = Math.sin((t - i) * 0.55) * 3.4;
        }
        if (!o.warned && ahead < 22 && ahead > 0) {
          o.warned = true;
          if (o.def.kind === 'checkpoint') store.showToast('Pos jaga Jepang di depan! Matikan lampu [F] dan pelan-pelan [S] saat lampu sorot lewat.', 'danger');
          else if (o.def.kind === 'truck') store.showToast('Truk patroli dari arah depan! Menepi!', 'danger');
          else if (o.def.kind === 'buffalo') store.showToast('Kerbau menyeberang!', 'info');
        }
        if (o.def.kind === 'checkpoint') {
          const beamX = Math.sin(t * 0.9 + i) * 2.6;
          const inZone = Math.abs(s.z - o.z) < 1.9;
          const lit = inZone && Math.abs(s.x - beamX) < 1.15;
          if (lit && (s.lights || s.speed > 3.6) && t > s.invuln) {
            store.caught(s.lights ? 'Tersorot! Lampu mobil terlihat penjaga. Ulang dari pos terakhir.' : 'Terlalu kencang — penjaga mendengar mesin! Ulang dari pos terakhir.');
            resetTo(s.saveZ);
            return;
          }
          if (!o.hit && s.z < o.z - 2.2) {
            o.hit = true;
            s.saveZ = o.z - 3;
            store.showToast('Pos jaga terlewati!', 'success');
          }
          continue;
        }
        if (o.hit || t < s.invuln) continue;
        const overlapX = Math.abs(s.x - o.x) < CAR_HW + o.hw;
        const overlapZ = Math.abs(s.z - o.z) < CAR_HD + o.hd;
        let blocked = overlapX && overlapZ;
        if (o.def.kind === 'barrier') blocked = overlapZ && Math.abs(s.x - o.x) > 0.95;
        if (o.def.kind === 'pothole' && blocked && s.speed < 4.2) {
          o.hit = true;
          store.showToast('Pelan-pelan lewat lubang. Bagus!', 'success');
          continue;
        }
        if (blocked) {
          o.hit = true;
          s.hits += 1;
          s.speed *= 0.25;
          s.shake = 0.5;
          s.invuln = t + 1.0;
          sceneFx('crash');
          store.addMistake();
          if (s.hits >= config.maxHits) {
            store.caught('Mobil terguncang terlalu keras! Ulang dari pos terakhir.');
            resetTo(s.saveZ);
            return;
          }
          store.showToast(`Guncangan! Penumpang kaget (${s.hits}/${config.maxHits}).`, 'danger');
        }
      }

      // Simpan titik ulang tiap sepertiga perjalanan
      const third = config.length / 3;
      if (-s.z > -s.saveZ + third) s.saveZ = s.z;

      if (s.z <= endZ) {
        s.speed = 0;
        sceneFx('car');
        store.clearRoom();
      }

      if (t - s.lastHud > 0.15) {
        s.lastHud = t;
        const prog = Math.max(0, Math.min(0.99, (START_Z - s.z) / (START_Z - endZ)));
        store.setProgress(prog, `Lampu ${s.lights ? 'NYALA' : 'MATI'} [F] · Guncangan ${s.hits}/${config.maxHits}`);
      }
    }

    // Posisi mobil & lampu
    runtime.player.x = s.x;
    runtime.player.z = s.z;
    runtime.drive.x = s.x;
    runtime.drive.z = s.z;
    runtime.drive.speed = s.speed;
    runtime.drive.lights = s.lights;
    if (car.current) {
      car.current.position.set(s.x, 0, s.z);
      const steerTilt = running ? (input.keyX + input.joyX) * -0.08 : 0;
      car.current.rotation.set(0, Math.PI / 2 + steerTilt, Math.sin(t * 20) * 0.01 * Math.min(1, s.speed));
      if (s.shake > 0) {
        s.shake -= dt;
        car.current.position.y = Math.abs(Math.sin(t * 40)) * 0.12 * s.shake;
      }
    }
    if (spot.current) {
      spot.current.intensity = s.lights ? 32 : 0;
      spotTarget.position.set(s.x, 0, s.z - 8);
      spotTarget.updateMatrixWorld();
    }

    // Rintangan bergerak & sorot lampu
    obstacles.current.forEach((o, i) => {
      const g = obsRefs.current[i];
      if (g) {
        g.position.set(o.def.kind === 'checkpoint' ? 0 : o.x, 0, o.z);
        if (o.def.kind === 'buffalo') g.rotation.y = Math.cos((t - i) * 0.55) > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      const b = beams.current[i];
      if (b) b.position.x = Math.sin(t * 0.9 + i) * 2.6;
    });

    // Kamera kejar dari belakang (kecuali sedang cutscene)
    if (!runtime.cine.active) {
      const wantPos = new Vector3(s.x * 0.6, 3.6, s.z + 7.2);
      const wantLook = new Vector3(s.x * 0.8, 0.6, s.z - 5);
      const a = 1 - Math.exp(-dt * 5);
      camPos.current.lerp(wantPos, a);
      camLook.current.lerp(wantLook, a);
      camera.position.copy(camPos.current);
      camera.lookAt(camLook.current);
    }
  });

  const roadLen = config.length + 30;
  return (
    <group>
      {/* Tanah, jalan, garis tengah */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -roadLen / 2 + 12]} receiveShadow>
        <planeGeometry args={[60, roadLen + 30]} />
        <Matte color="#5E6B45" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -roadLen / 2 + 12]} receiveShadow>
        <planeGeometry args={[ROAD_HALF * 2, roadLen + 30]} />
        <Matte color="#6A6257" />
      </mesh>
      {Array.from({ length: Math.floor(roadLen / 4) }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 10 - i * 4]}>
          <planeGeometry args={[0.12, 1.6]} />
          <meshBasicMaterial color="#D8CDB4" transparent opacity={0.55} />
        </mesh>
      ))}

      {/* Titik berangkat: rumah di Jakarta */}
      <group position={[-5.6, 0, 6]} rotation={[0, Math.PI / 2, 0]}>
        <House flag="rumah_pintu" />
      </group>
      <group position={[3.6, 0, 4]}>
        <LampPost />
      </group>

      {scenery.map((it, i) => (
        <group key={i} position={[it.x, 0, it.z]} rotation={[0, (it.r * Math.PI) / 180, 0]}>
          {it.kind === 'tree' && <Tree />}
          {it.kind === 'bamboo' && <BambooCluster />}
          {it.kind === 'field' && <RiceField />}
          {it.kind === 'hay' && <Haystack />}
          {it.kind === 'lamp' && <LampPost />}
          {it.kind === 'house' && (
            <group scale={0.7}>
              <House />
            </group>
          )}
        </group>
      ))}

      {/* Gerbang tujuan */}
      <group position={[0, 0, endZ - 1]}>
        {[-3.2, 3.2].map((x) => (
          <RBox key={x} p={[x, 1.3, 0]} s={[0.4, 2.6, 0.4]} c="#9A4B36" radius={0.05} />
        ))}
        <TextPlane text={config.destination} w={6.0} h={0.7} p={[0, 2.5, 0.22]} bg="#2E3B33" fg="#F1E3B8" font="bold 60px Georgia, serif" />
        <WorldLabel position={[0, 3.4, 0]} center>
          <div className="whitespace-nowrap rounded border border-success bg-success px-2.5 py-0.5 font-ui text-[11px] font-semibold text-paper shadow">
            Tujuan: {config.destination}
          </div>
        </WorldLabel>
      </group>

      {/* Rintangan */}
      {obstacles.current.map((o, i) => (
        <group
          key={i}
          ref={(g) => {
            obsRefs.current[i] = g;
          }}
          position={[o.x, 0, o.z]}
        >
          <ObstacleMesh kind={o.def.kind} gapLane={o.def.lane ?? 0} beamRef={(m) => (beams.current[i] = m)} />
        </group>
      ))}

      {/* Mobil rombongan */}
      <group ref={car} position={[0, 0, START_Z]} rotation={[0, Math.PI / 2, 0]}>
        <group scale={0.92}>
          <Car color="#2F3A33" flag="car_door" />
        </group>
      </group>
      <primitive object={spotTarget} />
      <DriveSpot spotRef={spot} target={spotTarget} st={st} />
    </group>
  );
}

function DriveSpot({
  spotRef,
  target,
  st,
}: {
  spotRef: React.RefObject<SpotLight | null>;
  target: Object3D;
  st: React.RefObject<{ x: number; z: number }>;
}) {
  useFrame(() => {
    const s = st.current;
    if (spotRef.current && s) spotRef.current.position.set(s.x, 1.0, s.z - 1.4);
  });
  return <spotLight ref={spotRef} color="#FFE3A8" intensity={32} distance={22} angle={0.5} penumbra={0.5} decay={1.2} target={target} />;
}

function ObstacleMesh({
  kind,
  gapLane,
  beamRef,
}: {
  kind: DriveObstacle['kind'];
  gapLane: number;
  beamRef: (m: Mesh | null) => void;
}) {
  switch (kind) {
    case 'pothole':
      return (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
            <circleGeometry args={[0.55, 14]} />
            <meshStandardMaterial color="#2C2722" roughness={0.6} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.02, 0.05]}>
            <circleGeometry args={[0.3, 12]} />
            <meshStandardMaterial color="#5B6F7A" roughness={0.15} metalness={0.2} />
          </mesh>
        </group>
      );
    case 'cart':
      return (
        <group rotation={[0, Math.PI / 2, 0]}>
          <Cart />
          {/* Sapi penarik */}
          <group position={[1.9, 0, 0]}>
            <RBox p={[0, 0.6, 0]} s={[1.0, 0.55, 0.5]} c="#B9A27E" radius={0.18} />
            <RBox p={[0.6, 0.78, 0]} s={[0.36, 0.32, 0.32]} c="#B9A27E" radius={0.1} />
            {[-0.32, 0.32].flatMap((x) => [-0.16, 0.16].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.2, z]} rt={0.06} rb={0.06} h={0.4} c="#8E7A5C" />))}
          </group>
        </group>
      );
    case 'buffalo':
      return (
        <group>
          <RBox p={[0, 0.7, 0]} s={[1.3, 0.7, 0.66]} c="#4A4440" radius={0.22} />
          <RBox p={[0.78, 0.86, 0]} s={[0.46, 0.4, 0.42]} c="#4A4440" radius={0.12} />
          <mesh position={[0.86, 1.12, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.3, 0.05, 6, 12, Math.PI]} />
            <Matte color="#D9D0BE" />
          </mesh>
          {[-0.4, 0.4].flatMap((x) => [-0.2, 0.2].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.22, z]} rt={0.08} rb={0.08} h={0.44} c="#3A3532" />))}
        </group>
      );
    case 'truck':
      return (
        <group rotation={[0, -Math.PI / 2, 0]}>
          <RBox p={[-0.5, 1.05, 0]} s={[2.6, 1.3, 1.6]} c="#4F5536" radius={0.1} />
          <RBox p={[1.35, 0.85, 0]} s={[1.1, 1.0, 1.5]} c="#5E6542" radius={0.12} />
          <RBox p={[1.6, 1.15, 0]} s={[0.5, 0.35, 1.3]} c="#3D4540" radius={0.05} />
          {[-1.1, 0.2, 1.4].flatMap((x) => [-0.8, 0.8].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.32, z]} rt={0.32} rb={0.32} h={0.22} c="#1E1A17" seg={12} r={[Math.PI / 2, 0, 0]} />))}
          {[-0.5, 0.5].map((z) => (
            <mesh key={z} position={[1.92, 0.75, z]}>
              <sphereGeometry args={[0.11, 8, 8]} />
              <meshStandardMaterial color="#FFF1C2" emissive="#FFD980" emissiveIntensity={1.5} />
            </mesh>
          ))}
        </group>
      );
    case 'barrier': {
      const lanes = [-1, 0, 1].filter((l) => l !== gapLane);
      return (
        <group position={[-gapLane * LANE, 0, 0]}>
          {lanes.map((l) => (
            <group key={l} position={[l * LANE, 0, 0]}>
              <RBox p={[0, 0.55, 0]} s={[1.4, 0.16, 0.1]} c="#E8E0CE" radius={0.03} />
              <RBox p={[0, 0.85, 0]} s={[1.4, 0.16, 0.1]} c="#B3261E" radius={0.03} />
              {[-0.6, 0.6].map((x) => (
                <RBox key={x} p={[x, 0.5, 0]} s={[0.1, 1.0, 0.3]} c="#6E4B32" radius={0.02} />
              ))}
              <Cyl p={[0, 0.4, 0.45]} rt={0.28} rb={0.28} h={0.8} c="#5E5A52" seg={12} />
            </group>
          ))}
        </group>
      );
    }
    case 'checkpoint':
      return (
        <group>
          {/* Pos jaga + menara lampu sorot */}
          <group position={[ROAD_HALF + 1.6, 0, 0]}>
            <RBox p={[0, 0.9, 0]} s={[1.6, 1.8, 1.4]} c="#7A6F55" radius={0.06} />
            <RBox p={[0, 1.95, 0]} s={[2.0, 0.16, 1.8]} c="#4E4A40" radius={0.04} />
            <Cyl p={[-1.1, 1.6, 0]} rt={0.07} rb={0.09} h={3.2} c="#4E4A40" />
            <Cyl p={[-1.1, 3.25, 0]} rt={0.22} rb={0.16} h={0.3} c="#2B2724" r={[0, 0, -0.9]} />
          </group>
          <RBox p={[-ROAD_HALF - 0.6, 0.55, 0]} s={[0.3, 1.1, 0.3]} c="#E8E0CE" radius={0.03} />
          {/* Sinar lampu sorot yang menyapu jalan */}
          <mesh ref={beamRef} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.15, 24]} />
            <meshBasicMaterial color="#FFF0B0" transparent opacity={0.55} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[ROAD_HALF * 2, 3.8]} />
            <meshBasicMaterial color="#B3261E" transparent opacity={0.12} depthWrite={false} />
          </mesh>
          <WorldLabel position={[ROAD_HALF + 1.6, 2.6, 0]} center>
            <div className="whitespace-nowrap rounded bg-danger px-2 py-0.5 font-ui text-[10px] font-bold text-paper">Pos Jaga</div>
          </WorldLabel>
        </group>
      );
  }
}
