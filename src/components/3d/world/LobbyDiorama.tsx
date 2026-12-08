import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { HistoricalEvent } from '../../../data/types';
import { ChibiCharacter } from '../characters/ChibiCharacter';
import { Cyl, RBox, TubeRadio } from '../props/Furniture';
import { Matte } from '../props/Matte';
import { Crate, Tree } from '../props/Outdoor';
import { PALETTE } from '../props/palette';

/**
 * Background 3D Live Diorama untuk Game Lobby (`HomeHub.tsx`).
 * Memperlihatkan karakter utama chibi 3D berdiri (idle bobbing) di atas pulau diorama
 * mini bertema peristiwa yang sedang dipilih, dengan kamera angled yang bergerak pelan.
 */
export function LobbyDiorama({ event }: { event: HistoricalEvent }) {
  const heroLook = event.rooms[0]?.playerLook ?? {
    shirt: '#EFE8D8',
    pants: '#4E433A',
    hat: 'headband',
  };
  const floorTone = event.rooms[event.rooms.length - 1]?.theme.floor ?? '#869463';

  return (
    <Canvas shadows dpr={[1, 2]} camera={{ fov: 36, near: 0.2, far: 80, position: [0, 3.6, 6.8] }} gl={{ antialias: true }}>
      <color attach="background" args={['#F4EFE6']} />
      <fog attach="fog" args={['#F4EFE6', 14, 30]} />

      {/* Pencahayaan hangat lembut bergaya diorama mainan */}
      <hemisphereLight args={['#FFF7E6', '#A08362', 1.2]} />
      <directionalLight
        color="#FFE7BF"
        intensity={2.1}
        position={[5.5, 9, 6]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
        shadow-radius={4}
      />

      <LobbyCamera />
      <DioramaIsland heroLook={heroLook} floorTone={floorTone} />
    </Canvas>
  );
}

function LobbyCamera() {
  useFrame(({ camera, clock }) => {
    const t = clock.getElapsedTime();
    camera.position.x = Math.sin(t * 0.35) * 1.2;
    camera.position.y = 3.7 + Math.sin(t * 0.5) * 0.12;
    camera.position.z = 7.4 + Math.cos(t * 0.35) * 0.3;
    // Posisikan pulau & bendera di tengah-atas agar tidak tertutup tombol bawah maupun terpotong atas
    camera.lookAt(0, 0.72, 0);
  });
  return null;
}

function DioramaIsland({
  heroLook,
  floorTone,
}: {
  heroLook: HistoricalEvent['rooms'][number]['playerLook'];
  floorTone: string;
}) {
  const island = useRef<Group>(null);
  const flag = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (island.current) {
      island.current.position.y = Math.sin(t * 1.1) * 0.06;
      island.current.rotation.y = Math.sin(t * 0.28) * 0.08;
    }
    if (flag.current) {
      flag.current.rotation.y = Math.sin(t * 2.8) * 0.18 + 0.15;
    }
  });

  return (
    <group ref={island} position={[0, 0, 0]}>
      {/* Panggung pulau diorama kotak membulat */}
      <RBox p={[0, -0.35, 0]} s={[5.2, 0.65, 4.6]} c={PALETTE.teak} radius={0.2} />
      <RBox p={[0, -0.74, 0]} s={[4.7, 0.22, 4.1]} c={PALETTE.teakDark} radius={0.12} shadow={false} />
      {/* Permukaan atas diorama */}
      <RBox p={[0, 0.02, 0]} s={[4.95, 0.18, 4.35]} c={floorTone} radius={0.09} />
      {/* Karpet panggung kecil di bawah karakter */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0.45]} receiveShadow>
        <circleGeometry args={[1.05, 28]} />
        <Matte color="#E8DEC8" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.125, 0.45]}>
        <ringGeometry args={[0.92, 1.05, 28]} />
        <meshBasicMaterial color="#B88A44" />
      </mesh>

      {/* Karakter utama chibi berdiri & bobbing */}
      <group position={[0, 0.11, 0.45]} scale={1.26}>
        <ChibiCharacter look={heroLook} showcase />
      </group>

      {/* Properti ikonik minimalis di sekitar panggung */}
      <group position={[-1.45, 0.11, -0.45]} rotation={[0, 0.45, 0]} scale={0.9}>
        <TubeRadio />
      </group>

      <group position={[-1.75, 0.11, -1.35]} scale={0.68}>
        <Tree />
      </group>

      <group position={[1.55, 0.11, 0.7]} rotation={[0, -0.35, 0]} scale={0.72}>
        <Crate />
      </group>

      {/* Tiang bambu & Bendera Merah Putih mini berkibar */}
      <group position={[1.45, 0.11, -0.85]}>
        <Cyl p={[0, 0.1, 0]} rt={0.26} rb={0.32} h={0.2} c={PALETTE.brick} seg={10} />
        <Cyl p={[0, 1.28, 0]} rt={0.048} rb={0.062} h={2.4} c={PALETTE.bamboo} seg={8} />
        <mesh position={[0, 2.52, 0]} castShadow>
          <sphereGeometry args={[0.075, 8, 8]} />
          <Matte color={PALETTE.brass} />
        </mesh>
        <group ref={flag} position={[0.06, 2.12, 0]}>
          <RBox p={[0.42, 0.13, 0]} s={[0.82, 0.26, 0.04]} c="#A82424" radius={0.02} />
          <RBox p={[0.42, -0.13, 0]} s={[0.82, 0.26, 0.04]} c="#FAF6EE" radius={0.02} />
        </group>
      </group>
    </group>
  );
}
