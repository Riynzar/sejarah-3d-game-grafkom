import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { CharacterLook, HistoricalEvent, PropDef } from '../../../data/types';
import { withCharacterModel } from '../../../data/characterModels';
import { lookFromAvatar } from '../../../data/avatar';
import { useGameStore } from '../../../store/useGameStore';
import { ChibiCharacter } from '../characters/ChibiCharacter';
import { RBox } from '../props/Furniture';
import { Matte } from '../props/Matte';
import { PALETTE } from '../props/palette';
import { PropRenderer } from '../props/PropRenderer';

/**
 * Latar 3D lobby: diorama Rengasdengklok pagi hari — rumah Djiauw Kie Siong, sawah, Sungai Citarum,
 * rumpun bambu, tiang bendera bambu, mobil rombongan — dengan tokoh-tokoh utama berdiri di belakang
 * tokoh pemain. Kamera berputar pelan.
 */

/** Tokoh utama yang berdiri di diorama (ID model + posisi + arah hadap). */
const CAST: { id: string; pos: [number, number]; face: number; look: CharacterLook }[] = [
  { id: 'soekarno', pos: [-0.75, -0.9], face: 10, look: { shirt: '#F4EFE4', pants: '#E6DFCE', hat: 'peci' } },
  { id: 'hatta', pos: [0.75, -0.9], face: -10, look: { shirt: '#DCD2BC', pants: '#6A5E4E', hat: 'peci' } },
  { id: 'fatmawati', pos: [-1.9, -0.6], face: 25, look: { shirt: '#E8DCC6', pants: '#6A4E3B', hat: 'kerudung' } },
  { id: 'sukarni', pos: [1.95, -0.55], face: -25, look: { shirt: '#D0C1A4', pants: '#4A433B', hat: 'headband' } },
  { id: 'wikana', pos: [2.9, 0.15], face: -40, look: { shirt: '#EFE8D8', pants: '#4E433A', hat: 'headband' } },
  { id: 'singgih', pos: [-2.95, 0.2], face: 40, look: { shirt: '#5E6B45', pants: '#4B5538', hat: 'peta_cap' } },
  { id: 'djiaw', pos: [-0.1, -2.0], face: 0, look: { shirt: '#9A8870', pants: '#4F463D', hat: 'none' } },
];

/** Properti diorama (memakai komponen yang sama dengan arena permainan). */
const PROPS: PropDef[] = [
  { type: 'house', position: [0, -3.4], color: '#A9845F' },
  { type: 'rice_field', position: [-4.3, -2.2] },
  { type: 'rice_field', position: [4.4, -2.4] },
  { type: 'bamboo_cluster', position: [-4.7, 0.6] },
  { type: 'bamboo_cluster', position: [4.9, 0.9] },
  { type: 'tree', position: [-3.2, -3.6] },
  { type: 'tree', position: [3.4, -3.8] },
  { type: 'flag_pole_bamboo', position: [2.6, -1.9] },
  { type: 'car', position: [-4.6, -0.9], rotation: 70, color: '#334239' },
  { type: 'bicycle', position: [3.9, 1.6], rotation: -20 },
  { type: 'gentong', position: [-1.6, -2.6] },
  { type: 'haystack', position: [-5.0, 2.0] },
  { type: 'chicken_coop', position: [4.6, -0.4], rotation: -30 },
  { type: 'well', position: [1.7, -2.9] },
  { type: 'cart', position: [5.1, 2.6], rotation: -60 },
];

export function LobbyDiorama({ event }: { event: HistoricalEvent }) {
  const avatar = useGameStore((s) => s.avatar);
  void event;
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ fov: 34, near: 0.2, far: 120, position: [0, 7, 16.5] }} gl={{ antialias: true }}>
      <color attach="background" args={['#F3DDB3']} />
      <fog attach="fog" args={['#F0D3A2', 60, 160]} />

      {/* Cahaya pagi keemasan dari samping */}
      <hemisphereLight args={['#FFE9C4', '#8A6B4A', 1.05]} />
      <directionalLight
        color="#FFD49A"
        intensity={2.6}
        position={[-8, 6, 5]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0005}
        shadow-radius={4}
      />
      <directionalLight color="#C9D8FF" intensity={0.5} position={[6, 4, -6]} />

      <SunDisc />
      <LobbyCamera />
      <Island hero={lookFromAvatar(avatar)} />
    </Canvas>
  );
}

function SunDisc() {
  return (
    <mesh position={[-14, 5.5, -22]}>
      <circleGeometry args={[2.4, 40]} />
      <meshBasicMaterial color="#FFE7B0" fog={false} />
    </mesh>
  );
}

/**
 * Kamera lobby agak jauh supaya seluruh pulau terlihat kecil di tengah layar penuh.
 * Di layar sempit (ponsel tegak) kamera mundur lagi agar pulau tidak terpotong.
 */
function LobbyCamera() {
  useFrame(({ camera, clock, size }) => {
    const t = clock.getElapsedTime();
    const aspect = size.width / Math.max(1, size.height);
    const far = 21 * Math.max(1, Math.pow(1.5 / aspect, 0.55));
    camera.position.x = Math.sin(t * 0.18) * far * 0.16;
    camera.position.y = far * 0.42 + Math.sin(t * 0.4) * 0.15;
    camera.position.z = far + Math.cos(t * 0.18) * 0.5;
    camera.lookAt(0, -1.6, -0.8);
  });
  return null;
}

function Island({ hero }: { hero: CharacterLook }) {
  const island = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (island.current) island.current.position.y = Math.sin(t * 0.9) * 0.04;
  });
  return (
    <group ref={island}>
      {/* Alas diorama */}
      <RBox p={[0, -0.4, -0.5]} s={[12.4, 0.75, 8.6]} c={PALETTE.teak} radius={0.25} />
      <RBox p={[0, -0.86, -0.5]} s={[11.8, 0.25, 8]} c={PALETTE.teakDark} radius={0.12} shadow={false} />
      <RBox p={[0, 0.02, -0.5]} s={[12.1, 0.16, 8.3]} c="#8E8A57" radius={0.1} />
      {/* Jalan tanah menuju rumah */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, -0.6]} receiveShadow>
        <planeGeometry args={[2.4, 6.4]} />
        <Matte color="#B49B72" roughness={1} />
      </mesh>
      {/* Sungai Citarum di depan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.115, 3.05]}>
        <planeGeometry args={[12.1, 1.1]} />
        <meshStandardMaterial color="#7FA3A6" roughness={0.25} metalness={0.1} />
      </mesh>

      <Suspense fallback={null}>
        <PropRenderer props={PROPS} />
        {CAST.map((c) => (
          <group key={c.id} position={[c.pos[0], 0.1, c.pos[1]]} rotation={[0, (c.face * Math.PI) / 180, 0]} scale={1.05}>
            <ChibiCharacter look={withCharacterModel(c.id, c.look)} showcase />
          </group>
        ))}
        {/* Tokoh pemain di depan */}
        <group position={[0, 0.1, 0.5]} scale={1.2}>
          <ChibiCharacter look={hero} showcase />
        </group>
      </Suspense>

      {/* Cincin sorot di bawah tokoh pemain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0.5]}>
        <ringGeometry args={[0.62, 0.74, 32]} />
        <meshBasicMaterial color="#B88A44" />
      </mesh>
    </group>
  );
}
