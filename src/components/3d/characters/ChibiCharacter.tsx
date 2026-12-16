import { Component, Suspense, useRef } from 'react';
import { runtime } from '../../../store/runtime';
import type { ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type { Group } from 'three';
import type { CharacterLook } from '../../../data/types';
import { Matte } from '../props/Matte';
import { PALETTE } from '../props/palette';
import { ModelChibi } from './ModelChibi';
import { limbPose } from '../world/pose';

interface Props {
  look: CharacterLook;
  /** Fungsi pembaca kecepatan saat ini (dipanggil di dalam useFrame untuk animasi waddle). */
  getSpeed?: () => number;
  /** Aktifkan bobbing idle sedikit lebih ceria (mis. untuk panggung Lobby 3D). */
  showcase?: boolean;
  /** Fungsi pembaca apakah tokoh sedang berbicara (menggerakkan mulut model .glb). */
  getTalking?: () => boolean;
  /** ID tokoh di runtime (pose duduk, gestur, ekspresi). */
  actorId?: string;
  /** Mata terpejam (mis. tokoh sedang pingsan/tidur). */
  getSleeping?: () => boolean;
}

const SKIN = '#E5BE9E';

/**
 * Karakter 3D bergaya Cute Blocky Chibi (toy-like, gaya Archero / Crossy Road):
 * - Proporsi kepala kotak membulat besar (~45% tinggi tubuh) menggunakan `RoundedBox`.
 * - Wajah simpel & ekspresif: mata oval sedikit mengilap + alis kotak (tanpa hidung/mulut rumit).
 * - Animasi berjalan waddle + bounce lucu, serta idle bobbing + kedip ringan.
 */
/**
 * Pilih tampilan karakter: model .glb jika `look.model` ada, jika tidak pakai karakter balok.
 * Selama model .glb dimuat, karakter balok ditampilkan sebagai pengganti sementara.
 */
export function ChibiCharacter(props: Props) {
  const { look } = props;
  if (look.model) {
    return (
      <ModelErrorBoundary fallback={<BlockChibi {...props} />}>
        <Suspense fallback={<BlockChibi {...props} />}>
          <ModelChibi
            look={{ ...look, model: look.model }}
            getSpeed={props.getSpeed}
            getTalking={props.getTalking}
            getSleeping={props.getSleeping}
            showcase={props.showcase}
            actorId={props.actorId}
          />
        </Suspense>
      </ModelErrorBoundary>
    );
  }
  return <BlockChibi {...props} />;
}

/** Jika file .glb gagal dimuat (hilang/rusak), tampilkan karakter balok alih-alih membuat game error. */
class ModelErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.error('Model tokoh gagal dimuat, memakai karakter balok:', err);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function BlockChibi({ look, getSpeed, getSleeping, showcase = false, actorId }: Props) {
  const root = useRef<Group>(null);
  const head = useRef<Group>(null);
  const eyes = useRef<Group>(null);
  const legL = useRef<Group>(null);
  const legR = useRef<Group>(null);
  const armL = useRef<Group>(null);
  const armR = useRef<Group>(null);
  const phase = useRef(0);
  const clock = useRef(0);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    clock.current += dt;
    const speed = getSpeed ? getSpeed() : 0;
    const moving = Math.min(1, speed / 2.8);
    phase.current += dt * (3.2 + speed * 2.9);

    const swing = Math.sin(phase.current) * 0.85 * moving;
    const lp = actorId ? limbPose(actorId, clock.current, dt) : null;
    const sit = lp?.sit ?? 0;
    const aw = lp?.arm ?? 0;
    if (legL.current) legL.current.rotation.x = swing * (1 - sit) - 1.45 * sit;
    if (legR.current) legR.current.rotation.x = -swing * (1 - sit) - 1.45 * sit;
    if (armL.current) {
      armL.current.rotation.x = -swing * 0.9 * (1 - aw) + (lp ? lp.armLX * aw : 0);
      armL.current.rotation.z = 0.14 + (lp ? lp.armLZ * aw : 0);
    }
    if (armR.current) {
      armR.current.rotation.x = swing * 0.9 * (1 - aw) + (lp ? lp.armRX * aw : 0);
      armR.current.rotation.z = -0.14 + (lp ? lp.armRZ * aw : 0);
    }

    if (root.current) {
      const idleAmp = showcase ? 0.045 : 0.022;
      const idleBob = Math.sin(clock.current * (showcase ? 3.0 : 2.2)) * idleAmp * (1 - moving);
      const walkBounce = Math.abs(Math.sin(phase.current)) * 0.1 * moving;
      root.current.position.y = walkBounce + Math.max(0, idleBob) * (1 - sit) + (lp?.hop ?? 0);
      // Waddle kiri-kanan lucu saat berjalan
      root.current.rotation.z = Math.sin(phase.current) * 0.085 * moving;
      root.current.rotation.x = lp?.lean ?? 0;
    }

    if (head.current) {
      const tilt = showcase
        ? Math.sin(clock.current * 1.5) * 0.06
        : Math.sin(clock.current * 1.3) * 0.03 * (1 - moving);
      head.current.rotation.z = tilt + (lp?.headZ ?? 0);
      head.current.rotation.x = moving * 0.06 + (lp?.headX ?? 0);
      head.current.rotation.y = lp?.headY ?? 0;
    }

    // Kedipan mata ringan tiap ~4 detik
    if (eyes.current) {
      const blinkCycle = clock.current % 4.2;
      const blinking = getSleeping?.() || (actorId ? runtime.pose.get(actorId) === 'lie' : false) || blinkCycle > 4.06;
      eyes.current.scale.y = blinking ? 0.14 : 1;
    }
  });

  const skin = look.skin ?? SKIN;
  const s = look.scale ?? 1;
  const hatColor = look.hatColor ?? PALETTE.black;
  const stern = look.mood === 'stern';
  const hasGlasses = look.accessory === 'glasses' || look.accessory === 'glasses_tie';
  const hasTie = look.accessory === 'tie' || look.accessory === 'glasses_tie';

  return (
    <group scale={s}>
      <group ref={root}>
        {/* Kaki pendek membulat */}
        <group ref={legL} position={[-0.125, 0.27, 0]}>
          <RoundedBox args={[0.17, 0.24, 0.19]} radius={0.055} smoothness={3} position={[0, -0.11, 0]} castShadow>
            <Matte color={look.pants} />
          </RoundedBox>
          <RoundedBox args={[0.18, 0.08, 0.24]} radius={0.03} smoothness={2} position={[0, -0.23, 0.03]} castShadow>
            <Matte color={PALETTE.black} />
          </RoundedBox>
        </group>
        <group ref={legR} position={[0.125, 0.27, 0]}>
          <RoundedBox args={[0.17, 0.24, 0.19]} radius={0.055} smoothness={3} position={[0, -0.11, 0]} castShadow>
            <Matte color={look.pants} />
          </RoundedBox>
          <RoundedBox args={[0.18, 0.08, 0.24]} radius={0.03} smoothness={2} position={[0, -0.23, 0.03]} castShadow>
            <Matte color={PALETTE.black} />
          </RoundedBox>
        </group>

        {/* Badan kotak membulat pendek */}
        <RoundedBox args={[0.48, 0.44, 0.34]} radius={0.095} smoothness={3} position={[0, 0.48, 0]} castShadow receiveShadow>
          <Matte color={look.shirt} />
        </RoundedBox>
        {/* Detail kerah / dasi simpel */}
        {hasTie && (
          <group position={[0, 0.52, 0.172]}>
            <mesh castShadow>
              <boxGeometry args={[0.075, 0.22, 0.02]} />
              <Matte color="#5A2424" />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <boxGeometry args={[0.11, 0.05, 0.025]} />
              <Matte color="#5A2424" />
            </mesh>
          </group>
        )}

        {/* Lengan pendek lucu */}
        <group ref={armL} position={[-0.31, 0.62, 0]} rotation={[0, 0, 0.14]}>
          <RoundedBox args={[0.14, 0.26, 0.15]} radius={0.055} smoothness={3} position={[0, -0.11, 0]} castShadow>
            <Matte color={look.shirt} />
          </RoundedBox>
          <mesh position={[0, -0.25, 0]} castShadow>
            <sphereGeometry args={[0.068, 8, 8]} />
            <Matte color={skin} />
          </mesh>
        </group>
        <group ref={armR} position={[0.31, 0.62, 0]} rotation={[0, 0, -0.14]}>
          <RoundedBox args={[0.14, 0.26, 0.15]} radius={0.055} smoothness={3} position={[0, -0.11, 0]} castShadow>
            <Matte color={look.shirt} />
          </RoundedBox>
          <mesh position={[0, -0.25, 0]} castShadow>
            <sphereGeometry args={[0.068, 8, 8]} />
            <Matte color={skin} />
          </mesh>
        </group>

        {/* Kepala kubus membulat besar (~45% total tinggi karakter) */}
        <group ref={head} position={[0, 1.02, 0]}>
          <RoundedBox args={[0.66, 0.62, 0.58]} radius={0.15} smoothness={4} castShadow receiveShadow>
            <Matte color={skin} />
          </RoundedBox>

          {/* Dua mata oval hitam sedikit mengilap + kilau putih kecil */}
          <group ref={eyes} position={[0, 0.01, 0.29]}>
            {[-0.135, 0.135].map((x) => (
              <group key={x} position={[x, 0, 0]}>
                <mesh scale={[1, 1.35, 0.5]}>
                  <sphereGeometry args={[0.052, 12, 10]} />
                  <meshStandardMaterial color="#1B1613" roughness={0.22} metalness={0.1} />
                </mesh>
                {/* Titik kilau mata */}
                <mesh position={[0.016, 0.025, 0.022]}>
                  <sphereGeometry args={[0.014, 6, 6]} />
                  <meshBasicMaterial color="#FAF6EE" />
                </mesh>
              </group>
            ))}
          </group>

          {/* Alis kotak kecil yang ekspresif */}
          <mesh position={[-0.135, 0.125, 0.295]} rotation={[0, 0, stern ? -0.26 : 0.06]}>
            <boxGeometry args={[0.12, 0.032, 0.028]} />
            <Matte color="#2A211B" />
          </mesh>
          <mesh position={[0.135, 0.125, 0.295]} rotation={[0, 0, stern ? 0.26 : -0.06]}>
            <boxGeometry args={[0.12, 0.032, 0.028]} />
            <Matte color="#2A211B" />
          </mesh>

          {/* Rona pipi hangat halus untuk karakter ramah */}
          {!stern &&
            [-0.21, 0.21].map((x) => (
              <mesh key={x} position={[x, -0.065, 0.292]}>
                <circleGeometry args={[0.042, 10]} />
                <meshBasicMaterial color="#D98F7C" transparent opacity={0.45} />
              </mesh>
            ))}

          {/* Kacamata bulat tipis (ciri khas Soekarno & Hatta) */}
          {hasGlasses && (
            <group position={[0, 0.01, 0.305]}>
              {[-0.135, 0.135].map((x) => (
                <mesh key={x} position={[x, 0, 0]}>
                  <torusGeometry args={[0.095, 0.013, 8, 20]} />
                  <Matte color="#3A2D24" roughness={0.75} metalness={0.15} />
                </mesh>
              ))}
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[0.08, 0.018, 0.018]} />
                <Matte color="#3A2D24" roughness={0.75} metalness={0.15} />
              </mesh>
            </group>
          )}

          <ChibiHat style={look.hat ?? 'none'} color={hatColor} />
        </group>
      </group>
    </group>
  );
}

function ChibiHat({ style, color }: { style: CharacterLook['hat']; color: string }) {
  switch (style) {
    case 'peci':
      return (
        <group position={[0, 0.32, 0]}>
          <RoundedBox args={[0.58, 0.22, 0.52]} radius={0.055} smoothness={3} castShadow>
            <Matte color={color} roughness={0.82} />
          </RoundedBox>
        </group>
      );

    case 'headband':
      // Ikat kepala Merah-Putih khas Golongan Muda + simpul belakang
      return (
        <group>
          {/* Rambut kotak lembut */}
          <RoundedBox args={[0.68, 0.2, 0.6]} radius={0.07} smoothness={3} position={[0, 0.24, -0.01]} castShadow>
            <Matte color="#2A221D" />
          </RoundedBox>
          {/* Pita Merah (atas) & Putih (bawah) */}
          <RoundedBox args={[0.7, 0.06, 0.62]} radius={0.025} smoothness={2} position={[0, 0.19, 0]} castShadow>
            <Matte color="#A82424" />
          </RoundedBox>
          <RoundedBox args={[0.7, 0.055, 0.62]} radius={0.025} smoothness={2} position={[0, 0.135, 0]} castShadow>
            <Matte color="#FAF6EE" />
          </RoundedBox>
          {/* Simpul kain di belakang kepala */}
          <RoundedBox
            args={[0.08, 0.18, 0.04]}
            radius={0.018}
            smoothness={2}
            position={[-0.06, 0.07, -0.32]}
            rotation={[0.35, 0, -0.25]}
            castShadow
          >
            <Matte color="#A82424" />
          </RoundedBox>
          <RoundedBox
            args={[0.08, 0.18, 0.04]}
            radius={0.018}
            smoothness={2}
            position={[0.06, 0.07, -0.32]}
            rotation={[0.35, 0, 0.25]}
            castShadow
          >
            <Matte color="#FAF6EE" />
          </RoundedBox>
        </group>
      );

    case 'blangkon':
      return (
        <group position={[0, 0.24, 0]}>
          <RoundedBox args={[0.68, 0.22, 0.6]} radius={0.09} smoothness={3} castShadow>
            <Matte color={color || '#6E4E34'} />
          </RoundedBox>
          <RoundedBox args={[0.7, 0.06, 0.62]} radius={0.025} smoothness={2} position={[0, -0.07, 0]} castShadow>
            <Matte color="#B88A44" />
          </RoundedBox>
          {/* Mondolan belakang */}
          <mesh position={[0, -0.02, -0.32]} castShadow>
            <sphereGeometry args={[0.11, 10, 8]} />
            <Matte color={color || '#6E4E34'} />
          </mesh>
        </group>
      );

    case 'army_cap':
    case 'peta_cap':
      return (
        <group position={[0, 0.29, 0]}>
          <RoundedBox args={[0.64, 0.2, 0.58]} radius={0.06} smoothness={3} castShadow>
            <Matte color={color} />
          </RoundedBox>
          {/* Visor kotak depan */}
          <RoundedBox
            args={[0.48, 0.045, 0.24]}
            radius={0.02}
            smoothness={2}
            position={[0, -0.075, 0.34]}
            rotation={[0.15, 0, 0]}
            castShadow
          >
            <Matte color={style === 'army_cap' ? '#4B5036' : '#3C462D'} />
          </RoundedBox>
          {/* Lencana kuningan kecil di depan topi */}
          <mesh position={[0, 0.0, 0.3]}>
            <boxGeometry args={[0.08, 0.08, 0.02]} />
            <Matte color={PALETTE.brass} />
          </mesh>
          {/* Kain pelindung leher khas tentara Jepang */}
          {style === 'army_cap' && (
            <RoundedBox
              args={[0.56, 0.26, 0.05]}
              radius={0.02}
              smoothness={2}
              position={[0, -0.22, -0.29]}
              rotation={[-0.18, 0, 0]}
              castShadow
            >
              <Matte color={color} />
            </RoundedBox>
          )}
        </group>
      );

    case 'helmet':
      return (
        <mesh position={[0, 0.2, 0]} castShadow>
          <sphereGeometry args={[0.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <Matte color={color} />
        </mesh>
      );

    case 'kerudung':
      return (
        <group position={[0, 0.04, -0.03]}>
          <RoundedBox args={[0.72, 0.66, 0.6]} radius={0.17} smoothness={4} castShadow>
            <Matte color={color} />
          </RoundedBox>
          <RoundedBox args={[0.58, 0.26, 0.4]} radius={0.09} smoothness={3} position={[0, -0.34, -0.04]} castShadow>
            <Matte color={color} />
          </RoundedBox>
        </group>
      );

    default:
      // Rambut chibi kotak lembut + jambul kecil
      return (
        <group position={[0, 0.25, -0.01]}>
          <RoundedBox args={[0.68, 0.22, 0.6]} radius={0.08} smoothness={3} castShadow>
            <Matte color="#2A221D" />
          </RoundedBox>
          <RoundedBox args={[0.18, 0.09, 0.14]} radius={0.04} smoothness={2} position={[-0.14, 0.12, 0.16]} castShadow>
            <Matte color="#2A221D" />
          </RoundedBox>
        </group>
      );
  }
}
