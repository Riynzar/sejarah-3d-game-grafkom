/** Properti interior bergaya Toy Diorama (bentuk bersih, kotak membulat, matte lembut). */
import type { Ref } from 'react';
import type { Mesh } from 'three';
import { RoundedBox } from '@react-three/drei';
import { Matte } from './Matte';
import { PALETTE } from './palette';

type V3 = [number, number, number];

export function Box({ p, s, c, r, shadow = true }: { p: V3; s: V3; c: string; r?: V3; shadow?: boolean }) {
  return (
    <mesh position={p} rotation={r} castShadow={shadow} receiveShadow>
      <boxGeometry args={s} />
      <Matte color={c} />
    </mesh>
  );
}

export function RBox({
  p,
  s,
  c,
  r,
  radius = 0.06,
  shadow = true,
}: {
  p: V3;
  s: V3;
  c: string;
  r?: V3;
  radius?: number;
  shadow?: boolean;
}) {
  return (
    <RoundedBox args={s} radius={radius} smoothness={3} position={p} rotation={r} castShadow={shadow} receiveShadow>
      <Matte color={c} />
    </RoundedBox>
  );
}

export function Cyl({
  p,
  rt,
  rb,
  h,
  c,
  seg = 10,
  r,
}: {
  p: V3;
  rt: number;
  rb: number;
  h: number;
  c: string;
  seg?: number;
  r?: V3;
}) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <cylinderGeometry args={[rt, rb, h, seg]} />
      <Matte color={c} />
    </mesh>
  );
}

function Legs({ w, d, h, c, inset = 0.1 }: { w: number; d: number; h: number; c: string; inset?: number }) {
  const x = w / 2 - inset;
  const z = d / 2 - inset;
  return (
    <>
      {[
        [-x, -z],
        [x, -z],
        [-x, z],
        [x, z],
      ].map(([lx, lz], i) => (
        <RBox key={i} p={[lx, h / 2, lz]} s={[0.09, h, 0.09]} c={c} radius={0.03} />
      ))}
    </>
  );
}

export function Desk({ color = PALETTE.teak }: { color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.72, 0]} s={[1.55, 0.1, 0.78]} c={color} radius={0.04} />
      <Legs w={1.55} d={0.78} h={0.68} c={PALETTE.teakDark} />
      <RBox p={[-0.38, 0.8, 0.04]} s={[0.36, 0.05, 0.28]} c={PALETTE.paper} r={[0, 0.18, 0]} radius={0.02} />
    </group>
  );
}

/** Meja bundar bergaya mainan hangat. */
export function Table({ color = PALETTE.teak }: { color?: string }) {
  return (
    <group>
      <Cyl p={[0, 0.72, 0]} rt={0.62} rb={0.62} h={0.1} c={color} seg={16} />
      <Cyl p={[0, 0.36, 0]} rt={0.1} rb={0.14} h={0.68} c={PALETTE.teakDark} seg={10} />
      <Cyl p={[0, 0.05, 0]} rt={0.38} rb={0.42} h={0.08} c={PALETTE.teakDark} seg={12} />
    </group>
  );
}

export function LongTable({ color = PALETTE.teak }: { color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.72, 0]} s={[2.9, 0.12, 1.1]} c={color} radius={0.05} />
      <RBox p={[0, 0.79, 0]} s={[2.45, 0.025, 0.56]} c={PALETTE.white} radius={0.01} shadow={false} />
      <Legs w={2.9} d={1.1} h={0.68} c={PALETTE.teakDark} inset={0.18} />
      <Cyl p={[-0.55, 0.88, 0]} rt={0.07} rb={0.09} h={0.16} c={PALETTE.brass} />
    </group>
  );
}

export function Chair({ color = PALETTE.teakDark }: { color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.42, 0]} s={[0.46, 0.08, 0.46]} c={color} radius={0.03} />
      <Legs w={0.46} d={0.46} h={0.4} c={color} inset={0.05} />
      <RBox p={[0, 0.72, -0.19]} s={[0.46, 0.52, 0.07]} c={color} radius={0.03} />
    </group>
  );
}

export function Cabinet({ color = PALETTE.teakDark }: { color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.82, 0]} s={[0.92, 1.64, 0.54]} c={color} radius={0.07} />
      {[0.42, 0.86, 1.3].map((y) => (
        <group key={y}>
          <RBox p={[0, y, 0.265]} s={[0.74, 0.32, 0.04]} c={PALETTE.teak} radius={0.02} />
          <RBox p={[0, y, 0.295]} s={[0.18, 0.05, 0.03]} c={PALETTE.brass} radius={0.015} />
        </group>
      ))}
    </group>
  );
}

export function Shelf({ color = PALETTE.teakDark, jars = false }: { color?: string; jars?: boolean }) {
  const itemColors = jars
    ? ['#9DAE9A', '#D1BC8C', '#A7B5B0', '#B89A78']
    : ['#8B2626', '#B88A44', '#4E6B3A', '#6B4A3A'];
  return (
    <group>
      <RBox p={[0, 0.9, -0.18]} s={[1.56, 1.8, 0.08]} c={color} radius={0.03} />
      <RBox p={[-0.75, 0.9, 0]} s={[0.08, 1.8, 0.44]} c={color} radius={0.03} />
      <RBox p={[0.75, 0.9, 0]} s={[0.08, 1.8, 0.44]} c={color} radius={0.03} />
      {[0.18, 0.72, 1.26, 1.76].map((y, row) => (
        <group key={y}>
          <RBox p={[0, y, 0]} s={[1.54, 0.06, 0.44]} c={PALETTE.teak} radius={0.02} />
          {row < 3 &&
            [-0.46, 0, 0.46].map((x, i) =>
              jars ? (
                <Cyl key={x} p={[x, y + 0.16, 0.02]} rt={0.1} rb={0.11} h={0.26} c={itemColors[(i + row) % 4]} seg={10} />
              ) : (
                <RBox key={x} p={[x, y + 0.19, 0.02]} s={[0.24, 0.3, 0.28]} c={itemColors[(i + row) % 4]} radius={0.03} />
              ),
            )}
        </group>
      ))}
    </group>
  );
}

/** Radio tabung retro lucu (kotak membulat + tombol kuningan + antena kecil). */
export function TubeRadio({ dialRef }: { dialRef?: Ref<Mesh> }) {
  return (
    <group>
      {/* Kaki pendek radio */}
      <Legs w={0.7} d={0.44} h={0.22} c={PALETTE.teakDark} inset={0.07} />
      {/* Bodi kayu bulat manis */}
      <RBox p={[0, 0.62, 0]} s={[0.76, 0.76, 0.46]} c={PALETTE.teak} radius={0.1} />
      {/* Speaker kain hangat */}
      <RBox p={[0, 0.74, 0.22]} s={[0.56, 0.34, 0.04]} c="#9A886A" radius={0.04} />
      {/* Panel skala frekuensi */}
      <RBox p={[0, 0.46, 0.22]} s={[0.54, 0.13, 0.04]} c="#EFE0B4" radius={0.03} />
      <mesh ref={dialRef} position={[0, 0.46, 0.25]}>
        <boxGeometry args={[0.025, 0.12, 0.02]} />
        <Matte color="#8B2626" />
      </mesh>
      {/* Tombol putar kuningan */}
      <Cyl p={[-0.18, 0.33, 0.23]} rt={0.05} rb={0.05} h={0.06} c={PALETTE.brass} r={[Math.PI / 2, 0, 0]} />
      <Cyl p={[0.18, 0.33, 0.23]} rt={0.05} rb={0.05} h={0.06} c={PALETTE.brass} r={[Math.PI / 2, 0, 0]} />
      {/* Antena kecil miring */}
      <Cyl p={[0.22, 1.18, -0.05]} rt={0.015} rb={0.022} h={0.48} c={PALETTE.oldMetal} r={[0, 0, -0.22]} />
      <mesh position={[0.28, 1.4, -0.05]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <Matte color={PALETTE.brass} />
      </mesh>
    </group>
  );
}

export function Typewriter() {
  return (
    <group>
      <RBox p={[0, 0.7, 0]} s={[1.25, 0.1, 0.74]} c={PALETTE.teak} radius={0.04} />
      <Legs w={1.25} d={0.74} h={0.66} c={PALETTE.teakDark} />
      {/* Mesin tik mainan */}
      <RBox p={[0, 0.84, 0.04]} s={[0.52, 0.16, 0.38]} c="#3C3732" radius={0.04} />
      <Cyl p={[0, 0.96, -0.08]} rt={0.055} rb={0.055} h={0.62} c="#2B2724" r={[0, 0, Math.PI / 2]} />
      <RBox p={[0, 1.1, -0.1]} s={[0.34, 0.24, 0.02]} c={PALETTE.paper} r={[-0.22, 0, 0]} radius={0.01} />
    </group>
  );
}

export function LabBench() {
  return (
    <group>
      <RBox p={[0, 0.84, 0]} s={[2.3, 0.1, 0.86]} c="#DDD6C5" radius={0.04} />
      <RBox p={[0, 0.42, 0]} s={[2.16, 0.78, 0.76]} c={PALETTE.teakDark} radius={0.05} />
      {[-0.65, 0, 0.65].map((x, i) => (
        <Cyl key={x} p={[x, 1.02, 0]} rt={0.06} rb={0.1} h={0.26} c={i % 2 ? '#A7B5B0' : '#D4C08A'} seg={10} />
      ))}
    </group>
  );
}

export function Bed() {
  return (
    <group>
      <RBox p={[0, 0.28, 0]} s={[1.95, 0.24, 1.1]} c={PALETTE.teak} radius={0.06} />
      <RBox p={[0, 0.47, 0]} s={[1.82, 0.18, 0.98]} c={PALETTE.white} radius={0.07} />
      <RBox p={[-0.68, 0.6, 0]} s={[0.38, 0.14, 0.72]} c="#EAE0CE" radius={0.06} />
      <RBox p={[-0.96, 0.56, 0]} s={[0.1, 0.78, 1.12]} c={PALETTE.teakDark} radius={0.04} />
    </group>
  );
}

export function Rug({ color = '#8B2626' }: { color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.015, 0]} s={[3.1, 0.03, 2.05]} c={color} radius={0.014} shadow={false} />
      <RBox p={[0, 0.022, 0]} s={[2.6, 0.025, 1.55]} c="#B88A44" radius={0.01} shadow={false} />
      <RBox p={[0, 0.026, 0]} s={[2.38, 0.025, 1.35]} c={color} radius={0.01} shadow={false} />
    </group>
  );
}

export function Plant() {
  return (
    <group>
      <Cyl p={[0, 0.22, 0]} rt={0.24} rb={0.18} h={0.42} c={PALETTE.brick} seg={10} />
      <mesh position={[0, 0.64, 0]} castShadow>
        <sphereGeometry args={[0.34, 10, 8]} />
        <Matte color={PALETTE.leaf} />
      </mesh>
      <mesh position={[0.16, 0.82, 0.06]} castShadow>
        <sphereGeometry args={[0.2, 10, 8]} />
        <Matte color={PALETTE.leafDark} />
      </mesh>
    </group>
  );
}

export function PaperStack() {
  return (
    <group>
      <RBox p={[0, 0.06, 0]} s={[0.36, 0.12, 0.28]} c={PALETTE.paper} radius={0.02} />
    </group>
  );
}

export function Microphone() {
  return (
    <group>
      <Cyl p={[0, 0.04, 0]} rt={0.2} rb={0.22} h={0.08} c={PALETTE.oldMetal} />
      <Cyl p={[0, 0.72, 0]} rt={0.03} rb={0.03} h={1.36} c={PALETTE.oldMetal} />
      <RBox p={[0, 1.44, 0]} s={[0.16, 0.22, 0.12]} c="#3A3632" radius={0.04} />
    </group>
  );
}
