import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { runtime } from '../../../store/runtime';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, MeshStandardMaterial, Vector3 } from 'three';
import type { Group, Mesh, Object3D } from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { CharacterLook } from '../../../data/types';
import { limbPose } from '../world/pose';
import { applyAvatar } from './avatar';

/** Tinggi model disamakan dengan karakter balok lama (sekitar 1.33 unit). */
const TARGET_HEIGHT = 1.33;

interface Props {
  look: CharacterLook & { model: string };
  getSpeed?: () => number;
  getTalking?: () => boolean;
  getSleeping?: () => boolean;
  showcase?: boolean;
  /** ID tokoh di runtime (untuk pose duduk, gestur, dan ekspresi). */
  actorId?: string;
}

/**
 * Tokoh dari file .glb (hasil Hunyuan + engsel). Animasi tetap prosedural (fungsi sin),
 * sama seperti karakter balok: bagian tubuh dicari lewat nama lalu diputar/diskalakan.
 */
export function ModelChibi({ look, getSpeed, getTalking, getSleeping, showcase = false, actorId }: Props) {
  const { scene } = useGLTF(look.model);
  const root = useRef<Group>(null);
  const phase = useRef(0);
  // Offset acak supaya tokoh tidak berkedip/bergoyang serempak
  const [seed] = useState(() => Math.random() * 10);
  const clock = useRef(seed);

  const avatarKey = look.avatar ? JSON.stringify(look.avatar) : '';
  const { model, fit } = useMemo(() => {
    const m = cloneSkinned(scene);
    if (look.avatar) applyAvatar(m, look.avatar);
    if (look.statue) {
      const stone = new MeshStandardMaterial({ color: look.skin ?? '#C4BFB5', roughness: 0.85, metalness: 0.05 });
      m.traverse((o) => {
        const mesh = o as Mesh;
        if (!mesh.isMesh) return;
        if (mesh.name === 'Mulut_Dalam' || mesh.name === 'Gigi' || mesh.name === 'Lidah' || mesh.name === 'Kelopak' || mesh.name === 'Bulu_Mata') mesh.visible = false;
        else mesh.material = stone;
      });
    }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- avatarKey mewakili isi look.avatar
  }, [scene, avatarKey, look.statue, look.skin]);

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
    if (look.statue) return;
    const dt = Math.min(rawDt, 0.05);
    clock.current += dt;
    const speed = getSpeed ? getSpeed() : 0;
    const moving = Math.min(1, speed / 2.8);
    phase.current += dt * (3.2 + speed * 2.9);
    const s = Math.sin(phase.current) * moving;
    const p = parts.current;

    const lp = actorId ? limbPose(actorId, clock.current, dt) : null;
    const sit = lp?.sit ?? 0;
    const legSit = -1.45 * sit;
    if (p.kakiKiri) p.kakiKiri.rotation.x = s * legAmp * (1 - sit) + legSit;
    if (p.kakiKanan) p.kakiKanan.rotation.x = -s * legAmp * (1 - sit) + legSit;
    const aw = lp?.arm ?? 0;
    if (p.lenganKiri) {
      p.lenganKiri.rotation.x = -s * armAmp * (1 - aw) + (lp ? lp.armLX * aw : 0);
      p.lenganKiri.rotation.z = lp ? lp.armLZ * aw : 0;
    }
    if (p.lenganKanan) {
      p.lenganKanan.rotation.x = s * armAmp * (1 - aw) + (lp ? lp.armRX * aw : 0);
      p.lenganKanan.rotation.z = lp ? lp.armRZ * aw : 0;
    }

    if (root.current) {
      const idleAmp = showcase ? 0.04 : 0.02;
      const idleBob = Math.sin(clock.current * (showcase ? 3.0 : 2.2)) * idleAmp * (1 - moving) * (1 - sit);
      root.current.position.y = Math.abs(Math.sin(phase.current)) * 0.07 * moving + Math.max(0, idleBob) + (lp?.hop ?? 0);
      root.current.rotation.z = Math.sin(phase.current) * 0.06 * moving;
      root.current.rotation.x = lp?.lean ?? 0;
    }

    if (p.kepala) {
      p.kepala.rotation.z =
        (showcase ? Math.sin(clock.current * 1.5) * 0.06 : Math.sin(clock.current * 1.3) * 0.03 * (1 - moving)) + (lp?.headZ ?? 0);
      p.kepala.rotation.x = moving * 0.05 + (lp?.headX ?? 0);
      p.kepala.rotation.y = lp?.headY ?? 0;
    }

    // Mulut: 0.001 = tertutup (senyum asli tekstur terlihat), 0.35..1 = terbuka saat bicara
    if (p.mulut) {
      const talking = getTalking ? getTalking() : false;
      p.mulut.scale.y = talking ? 0.35 + Math.abs(Math.sin(clock.current * 14)) * 0.65 : 0.001;
    }

    // Kedipan mata tiap ~4 detik
    if (p.kelopak) {
      const blinking = getSleeping?.() || (actorId ? runtime.pose.get(actorId) === 'lie' : false) || clock.current % 4.2 > 4.06;
      p.kelopak.scale.y = blinking ? 1 : 0.001;
    }
  });

  const s = (look.scale ?? 1) * fit;
  return (
    <group scale={s}>
      <group ref={root}>
        <primitive object={model} />
      </group>
    </group>
  );
}
