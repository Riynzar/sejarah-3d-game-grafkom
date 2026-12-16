/** Properti eksterior bergaya Toy Diorama (bentuk bersih, bulat lembut, matte). */
import { Matte } from './Matte';
import { PALETTE } from './palette';
import { Cyl, RBox } from './Furniture';
import { FlagHinge } from './FlagHinge';

export function LampPost() {
  return (
    <group>
      <Cyl p={[0, 0.14, 0]} rt={0.16} rb={0.2} h={0.26} c={PALETTE.oldMetal} />
      <Cyl p={[0, 1.4, 0]} rt={0.06} rb={0.07} h={2.5} c={PALETTE.oldMetal} />
      <RBox p={[0, 2.75, 0]} s={[0.36, 0.1, 0.36]} c={PALETTE.oldMetal} radius={0.04} />
      <mesh position={[0, 2.58, 0]}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color="#F6DFAC" emissive="#E8B868" emissiveIntensity={0.55} roughness={0.8} metalness={0.05} />
      </mesh>
    </group>
  );
}

export function Crate() {
  return (
    <group>
      <RBox p={[0, 0.45, 0]} s={[0.92, 0.9, 0.92]} c={PALETTE.teakLight} radius={0.07} />
      <RBox p={[0, 0.45, 0.45]} s={[0.84, 0.12, 0.04]} c={PALETTE.teakDark} radius={0.02} />
      <RBox p={[0, 0.45, -0.45]} s={[0.84, 0.12, 0.04]} c={PALETTE.teakDark} radius={0.02} />
    </group>
  );
}

export function Barrel() {
  return (
    <group>
      <Cyl p={[0, 0.48, 0]} rt={0.34} rb={0.34} h={0.96} c={PALETTE.teak} seg={12} />
      <Cyl p={[0, 0.24, 0]} rt={0.355} rb={0.355} h={0.07} c={PALETTE.oldMetal} seg={12} />
      <Cyl p={[0, 0.72, 0]} rt={0.355} rb={0.355} h={0.07} c={PALETTE.oldMetal} seg={12} />
    </group>
  );
}

/** Rumpun bambu & semak membulat lucu. */
export function BambooCluster() {
  const stalks: [number, number, number, number][] = [
    [0, 0, 2.7, 0.05],
    [0.28, 0.18, 2.3, -0.07],
    [-0.26, 0.14, 2.5, 0.08],
    [0.08, -0.28, 2.9, -0.04],
  ];
  return (
    <group>
      <mesh position={[0, 0.32, 0]} castShadow>
        <sphereGeometry args={[0.58, 10, 8]} />
        <Matte color={PALETTE.leafDark} />
      </mesh>
      {stalks.map(([x, z, h, tilt], i) => (
        <group key={i} position={[x, 0, z]} rotation={[tilt, 0, tilt * 0.5]}>
          <Cyl p={[0, h / 2, 0]} rt={0.06} rb={0.075} h={h} c={i % 2 ? PALETTE.bamboo : PALETTE.bambooDark} seg={8} />
          <mesh position={[0.08, h - 0.1, 0]} castShadow>
            <sphereGeometry args={[0.38, 10, 8]} />
            <Matte color={i % 2 ? PALETTE.leaf : PALETTE.leafDark} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Pohon diorama membulat & hangat. */
export function Tree() {
  return (
    <group>
      <Cyl p={[0, 0.78, 0]} rt={0.16} rb={0.22} h={1.56} c="#765339" seg={8} />
      <mesh position={[0, 1.95, 0]} castShadow>
        <sphereGeometry args={[0.92, 12, 10]} />
        <Matte color={PALETTE.leaf} />
      </mesh>
      <mesh position={[0.52, 1.72, 0.25]} castShadow>
        <sphereGeometry args={[0.56, 10, 8]} />
        <Matte color={PALETTE.leafDark} />
      </mesh>
      <mesh position={[-0.48, 2.15, -0.18]} castShadow>
        <sphereGeometry args={[0.54, 10, 8]} />
        <Matte color="#5F7E46" />
      </mesh>
    </group>
  );
}

/** Rumah mainan era 1945 (bersih & membulat). */
export function House({ color = PALETTE.plaster, flag }: { color?: string; flag?: string }) {
  return (
    <group>
      <RBox p={[0, 0.12, 0.2]} s={[5.2, 0.24, 4.3]} c="#B0A28C" radius={0.06} />
      <RBox p={[0, 1.25, -0.25]} s={[4.5, 2.2, 3.1]} c={color} radius={0.1} />
      <RBox p={[0, 0.45, -0.25]} s={[4.56, 0.5, 3.16]} c={PALETTE.brick} radius={0.06} />
      {/* Pintu & jendela */}
      <RBox p={[0, 1.0, 1.27]} s={[0.84, 1.56, 0.04]} c="#2A1E15" radius={0.02} shadow={false} />
      <FlagHinge flag={flag} position={[-0.42, 0, 1.33]} open={-1.6}>
        <RBox p={[0.42, 1.0, 0]} s={[0.84, 1.56, 0.08]} c={PALETTE.teakDark} radius={0.04} />
        <RBox p={[0.72, 1.0, 0.06]} s={[0.07, 0.07, 0.05]} c={PALETTE.brass} radius={0.02} />
      </FlagHinge>
      <RBox p={[-1.4, 1.4, 1.3]} s={[0.76, 0.76, 0.08]} c="#4B5B5A" radius={0.06} />
      <RBox p={[1.4, 1.4, 1.3]} s={[0.76, 0.76, 0.08]} c="#4B5B5A" radius={0.06} />
      {/* Tiang teras */}
      {[-2.2, 2.2].map((x) => (
        <Cyl key={x} p={[x, 1.25, 2.0]} rt={0.11} rb={0.11} h={2.2} c={PALETTE.white} />
      ))}
      {/* Atap limasan */}
      <mesh position={[0, 3.1, 0.15]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[3.8, 1.5, 4]} />
        <Matte color={PALETTE.roofTile} roughness={0.88} />
      </mesh>
      <RBox p={[0, 2.38, 0.15]} s={[5.3, 0.16, 4.4]} c={PALETTE.teakDark} radius={0.06} />
    </group>
  );
}

export function Fence() {
  return (
    <group>
      <RBox p={[0, 0.34, 0]} s={[3, 0.08, 0.08]} c={PALETTE.bambooDark} radius={0.03} />
      <RBox p={[0, 0.72, 0]} s={[3, 0.08, 0.08]} c={PALETTE.bambooDark} radius={0.03} />
      {[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map((x) => (
        <Cyl key={x} p={[x, 0.5, 0.04]} rt={0.06} rb={0.065} h={0.96} c={PALETTE.bamboo} seg={8} />
      ))}
    </group>
  );
}

/** Sedan retro 1945 kotak membulat lucu. */
export function Car({ color = '#334239', flag }: { color?: string; flag?: string }) {
  return (
    <group>
      {/* Pintu belakang kiri (sisi +z) yang bisa terbuka saat adegan masuk mobil */}
      <FlagHinge flag={flag} position={[-0.95, 0, 0.75]} open={1.25}>
        <RBox p={[0.42, 0.78, 0]} s={[0.84, 0.72, 0.06]} c={color} radius={0.04} />
        <RBox p={[0.42, 1.04, 0.01]} s={[0.62, 0.24, 0.05]} c="#6A7872" radius={0.03} />
      </FlagHinge>
      <RBox p={[0, 0.58, 0]} s={[3.2, 0.58, 1.48]} c={color} radius={0.14} />
      <RBox p={[-0.12, 1.06, 0]} s={[1.65, 0.52, 1.28]} c={color} radius={0.14} />
      <RBox p={[-0.12, 1.07, 0.63]} s={[1.38, 0.32, 0.05]} c="#6A7872" radius={0.03} />
      <RBox p={[-0.12, 1.07, -0.63]} s={[1.38, 0.32, 0.05]} c="#6A7872" radius={0.03} />
      <RBox p={[0.7, 1.07, 0]} s={[0.05, 0.32, 1.05]} c="#6A7872" radius={0.03} />
      {/* Lampu depan bulat */}
      <Cyl p={[1.6, 0.68, 0.46]} rt={0.11} rb={0.11} h={0.08} c="#EFE0B4" r={[0, 0, Math.PI / 2]} />
      <Cyl p={[1.6, 0.68, -0.46]} rt={0.11} rb={0.11} h={0.08} c="#EFE0B4" r={[0, 0, Math.PI / 2]} />
      {[
        [1.0, 0.72],
        [-1.0, 0.72],
        [1.0, -0.72],
        [-1.0, -0.72],
      ].map(([x, z]) => (
        <Cyl key={`${x}${z}`} p={[x, 0.3, z]} rt={0.31} rb={0.31} h={0.22} c="#24201D" seg={12} r={[Math.PI / 2, 0, 0]} />
      ))}
    </group>
  );
}

export function GatePillars() {
  return (
    <group>
      {[-1.3, 1.3].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <RBox p={[0, 0.72, 0]} s={[0.42, 1.44, 0.42]} c={PALETTE.brick} radius={0.06} />
          <RBox p={[0, 1.48, 0]} s={[0.54, 0.14, 0.54]} c={PALETTE.plaster} radius={0.05} />
        </group>
      ))}
    </group>
  );
}
