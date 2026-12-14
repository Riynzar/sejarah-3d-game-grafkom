import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Vector3 } from 'three';
import type { Group, Mesh, Object3D } from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { CharacterLook } from '../../../data/types';

/** Tinggi model disamakan dengan karakter balok lama (sekitar 1.33 unit). */
const TARGET_HEIGHT = 1.33;

interface Props {
  look: CharacterLook & { model: string };
  getSpeed?: () => number;
  getTalking?: () => boolean;
  getSleeping?: () => boolean;
  showcase?: boolean;
  seated?: boolean;
}

/**
 * Tokoh dari file .glb (hasil Hunyuan + engsel). Animasi tetap prosedural (fungsi sin),
 * sama seperti karakter balok: bagian tubuh dicari lewat nama lalu diputar/diskalakan.
 */
export function ModelChibi({ look, getSpeed, getTalking, getSleeping, showcase = false, seated }: Props) {
  const { scene } = useGLTF(look.model);
  const root = useRef<Group>(null);
  const phase = useRef(0);
  // Offset acak supaya tokoh tidak berkedip/bergoyang serempak
  const [seed] = useState(() => Math.random() * 10);
  const clock = useRef(seed);

  const { model, fit } = useMemo(() => {
    const m = cloneSkinned(scene);
    m.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
      }
    });
    const size = new Box3().setFromObject(m).getSize(new Vector3());
    return { model: m, fit: size.y > 0 ? TARGET_HEIGHT / size.y : 1 };
  }, [scene]);

  // Bagian tubuh dicari lewat nama (sama untuk semua model tokoh)
  const parts = useRef<Record<string, Object3D | undefined>>({});
  useLayoutEffect(() => {
    const get = (n: string) => model.getObjectByName(n);
    parts.current = {
      kepala: get('Kepala'),
      mulut: get('Mulut'),
      kelopak: get('Kelopak_Mata'),
      lenganKiri: get('Lengan_Kiri'),
      lenganKanan: get('Lengan_Kanan'),
      kakiKiri: get('Kaki_Kiri'),
      kakiKanan: get('Kaki_Kanan'),
    };
  }, [model]);

  const armAmp = look.swing ?? 0.35;
  const legAmp = look.legSwing ?? armAmp;

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    clock.current += dt;
    const speed = getSpeed ? getSpeed() : 0;
    const moving = Math.min(1, speed / 2.8);
    phase.current += dt * (3.2 + speed * 2.9);
    const s = Math.sin(phase.current) * moving;
    const p = parts.current;

    if (p.kakiKiri) p.kakiKiri.rotation.x = seated ? -1.4 : s * legAmp;
    if (p.kakiKanan) p.kakiKanan.rotation.x = seated ? -1.4 : -s * legAmp;
    if (p.lenganKiri) p.lenganKiri.rotation.x = seated ? -0.45 : -s * armAmp;
    if (p.lenganKanan) p.lenganKanan.rotation.x = seated ? -0.45 : s * armAmp;

    if (root.current) {
      const idleAmp = showcase ? 0.04 : 0.02;
      const idleBob = Math.sin(clock.current * (showcase ? 3.0 : 2.2)) * idleAmp * (1 - moving);
      root.current.position.y = seated ? 0 : Math.abs(Math.sin(phase.current)) * 0.07 * moving + Math.max(0, idleBob);
      root.current.rotation.z = Math.sin(phase.current) * 0.06 * moving;
    }

    if (p.kepala) {
      p.kepala.rotation.z = showcase
        ? Math.sin(clock.current * 1.5) * 0.06
        : Math.sin(clock.current * 1.3) * 0.03 * (1 - moving);
      p.kepala.rotation.x = moving * 0.05;
    }

    // Mulut: 0.001 = tertutup (senyum asli tekstur terlihat), 0.35..1 = terbuka saat bicara
    if (p.mulut) {
      const talking = getTalking ? getTalking() : false;
      p.mulut.scale.y = talking ? 0.35 + Math.abs(Math.sin(clock.current * 14)) * 0.65 : 0.001;
    }

    // Kedipan mata tiap ~4 detik
    if (p.kelopak) {
      const blinking = getSleeping?.() || clock.current % 4.2 > 4.06;
      p.kelopak.scale.y = blinking ? 1 : 0.001;
    }
  });

  const s = (look.scale ?? 1) * fit;
  // Paha model chibi terangkat 0.16 saat duduk. Sejajarkan dengan permukaan kursi (y = 0.46).
  return (
    <group scale={s} position={[0, seated ? 0.46 - 0.16 : 0, seated ? 0.08 : 0]}>
      <group ref={root}>
        <primitive object={model} />
      </group>
    </group>
  );
}
