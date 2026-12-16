/**
 * Properti tambahan (v2.2) agar setiap babak punya ruang yang berkarakter:
 * ruang tamu, laboratorium, rumah desa, gedung rapat, museum, halaman, dan jalan.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace, type Group } from 'three';
import { Matte } from './Matte';
import { PALETTE } from './palette';
import { Cyl, RBox } from './Furniture';
import { FlagHinge } from './FlagHinge';
import { runtime } from '../../../store/runtime';

type V3 = [number, number, number];

/** Bidang bertulisan (tekstur kanvas) — untuk papan info, spanduk, dan papan nama toko. */
export function TextPlane({
  text,
  w,
  h,
  p,
  bg = '#F1E6CC',
  fg = '#2B211A',
  font = 'bold 54px Georgia, serif',
  r,
}: {
  text: string;
  w: number;
  h: number;
  p: V3;
  bg?: string;
  fg?: string;
  font?: string;
  r?: V3;
}) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = Math.max(64, Math.round((512 * h) / w));
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = fg;
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = text.split('\n');
      const size = parseInt(font.match(/(\d+)px/)?.[1] ?? '40', 10);
      lines.forEach((ln, i) => ctx.fillText(ln, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * size * 1.15, c.width - 30));
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [text, w, h, bg, fg, font]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} roughness={0.9} />
    </mesh>
  );
}

function Legs4({ w, d, h, c, t = 0.08 }: { w: number; d: number; h: number; c: string; t?: number }) {
  const x = w / 2 - t;
  const z = d / 2 - t;
  return (
    <>
      {[
        [-x, -z],
        [x, -z],
        [-x, z],
        [x, z],
      ].map(([lx, lz], i) => (
        <RBox key={i} p={[lx, h / 2, lz]} s={[t, h, t]} c={c} radius={0.025} />
      ))}
    </>
  );
}

/** Kursi tamu panjang (rotan/kayu jati + bantalan). */
export function Sofa({ color = PALETTE.teak, color2 = '#7C6A4E' }: { color?: string; color2?: string }) {
  return (
    <group>
      <RBox p={[0, 0.3, 0]} s={[1.8, 0.16, 0.76]} c={color} radius={0.05} />
      <RBox p={[0, 0.43, 0.04]} s={[1.66, 0.12, 0.62]} c={color2} radius={0.05} />
      <RBox p={[0, 0.7, -0.33]} s={[1.8, 0.56, 0.1]} c={color} radius={0.05} />
      <RBox p={[0, 0.68, -0.25]} s={[1.6, 0.38, 0.08]} c={color2} radius={0.04} />
      {[-0.86, 0.86].map((x) => (
        <RBox key={x} p={[x, 0.55, 0]} s={[0.1, 0.28, 0.74]} c={color} radius={0.04} />
      ))}
      <Legs4 w={1.74} d={0.7} h={0.22} c={PALETTE.teakDark} t={0.07} />
    </group>
  );
}

export function Armchair({ color = PALETTE.teak, color2 = '#7C6A4E' }: { color?: string; color2?: string }) {
  return (
    <group>
      <RBox p={[0, 0.3, 0]} s={[0.8, 0.16, 0.74]} c={color} radius={0.05} />
      <RBox p={[0, 0.43, 0.04]} s={[0.66, 0.12, 0.6]} c={color2} radius={0.05} />
      <RBox p={[0, 0.72, -0.32]} s={[0.8, 0.6, 0.1]} c={color} radius={0.05} />
      <RBox p={[0, 0.7, -0.24]} s={[0.6, 0.4, 0.08]} c={color2} radius={0.04} />
      {[-0.37, 0.37].map((x) => (
        <RBox key={x} p={[x, 0.56, 0]} s={[0.08, 0.28, 0.72]} c={color} radius={0.03} />
      ))}
      <Legs4 w={0.76} d={0.7} h={0.22} c={PALETTE.teakDark} t={0.07} />
    </group>
  );
}

export function CoffeeTable({ color = PALETTE.teak }: { color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.42, 0]} s={[1.0, 0.07, 0.6]} c={color} radius={0.03} />
      <RBox p={[0, 0.465, 0]} s={[0.6, 0.02, 0.36]} c={PALETTE.white} radius={0.01} shadow={false} />
      <Legs4 w={0.94} d={0.54} h={0.4} c={PALETTE.teakDark} t={0.06} />
      {/* Cangkir teh & teko */}
      <Cyl p={[0.2, 0.5, 0.05]} rt={0.05} rb={0.04} h={0.06} c={PALETTE.white} />
      <Cyl p={[-0.15, 0.53, -0.03]} rt={0.08} rb={0.1} h={0.13} c="#E9E2D2" />
    </group>
  );
}

export function Bookshelf({ color = PALETTE.teakDark }: { color?: string }) {
  const books = ['#8B2626', '#3E5A47', '#B88A44', '#4A3F6B', '#6B4A3A', '#2F4A5A', '#A6683A'];
  return (
    <group>
      <RBox p={[0, 1.0, -0.17]} s={[1.4, 2.0, 0.06]} c={color} radius={0.02} />
      {[-0.68, 0.68].map((x) => (
        <RBox key={x} p={[x, 1.0, 0]} s={[0.06, 2.0, 0.4]} c={color} radius={0.02} />
      ))}
      <RBox p={[0, 2.02, 0]} s={[1.46, 0.06, 0.44]} c={color} radius={0.02} />
      {[0.08, 0.55, 1.02, 1.49].map((y, row) => (
        <group key={y}>
          <RBox p={[0, y, 0]} s={[1.32, 0.05, 0.38]} c={PALETTE.teak} radius={0.01} />
          {Array.from({ length: 9 }).map((_, i) => {
                const hgt = 0.26 + ((i * 7 + row * 3) % 5) * 0.03;
                return (
                  <RBox
                    key={i}
                    p={[-0.58 + i * 0.135, y + 0.03 + hgt / 2, 0.02]}
                    s={[0.1, hgt, 0.28]}
                    c={books[(i + row * 2) % books.length]}
                    radius={0.015}
                    r={i === 8 ? [0, 0, 0.25] : undefined}
                  />
                );
              })}
        </group>
      ))}
    </group>
  );
}

/** Jam bandul berdiri (jam dinding besar khas rumah lama). */
export function GrandClock() {
  const pend = useRef<Group>(null);
  useFrame(() => {
    if (pend.current) pend.current.rotation.z = Math.sin(performance.now() / 1000 * 3.1) * 0.22;
  });
  return (
    <group>
      <RBox p={[0, 0.95, 0]} s={[0.5, 1.9, 0.34]} c={PALETTE.teakDark} radius={0.05} />
      <RBox p={[0, 1.95, 0]} s={[0.58, 0.18, 0.38]} c={PALETTE.teak} radius={0.05} />
      <Cyl p={[0, 1.55, 0.175]} rt={0.18} rb={0.18} h={0.03} c={PALETTE.paper} seg={20} r={[Math.PI / 2, 0, 0]} />
      <RBox p={[0, 1.6, 0.195]} s={[0.02, 0.12, 0.01]} c={PALETTE.black} radius={0.004} shadow={false} />
      <RBox p={[0.04, 1.55, 0.195]} s={[0.09, 0.02, 0.01]} c={PALETTE.black} radius={0.004} shadow={false} />
      <RBox p={[0, 0.85, 0.172]} s={[0.32, 0.9, 0.02]} c="#3A2A1E" radius={0.02} shadow={false} />
      <group ref={pend} position={[0, 1.22, 0.19]}>
        <Cyl p={[0, -0.3, 0]} rt={0.01} rb={0.01} h={0.56} c={PALETTE.brass} />
        <Cyl p={[0, -0.6, 0]} rt={0.07} rb={0.07} h={0.02} c={PALETTE.brass} seg={14} r={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  );
}

/** Bingkai foto/lukisan di dinding (diletakkan menempel dinding, tanpa tumbukan). */
export function Frame({ color = '#6E8A86', color2 = PALETTE.brass, text }: { color?: string; color2?: string; text?: string }) {
  return (
    <group position={[0, 1.35, 0]}>
      <RBox p={[0, 0, 0]} s={[0.9, 0.66, 0.05]} c={color2} radius={0.02} />
      {text ? (
        <TextPlane text={text} w={0.76} h={0.52} p={[0, 0, 0.03]} bg={color} fg="#F4EBDA" font="bold 64px Georgia, serif" />
      ) : (
        <>
          <RBox p={[0, 0, 0.02]} s={[0.76, 0.52, 0.02]} c={color} radius={0.01} shadow={false} />
          <mesh position={[0.08, -0.05, 0.035]}>
            <circleGeometry args={[0.13, 14]} />
            <Matte color="#D9C08A" />
          </mesh>
        </>
      )}
    </group>
  );
}

export function Sideboard({ color = PALETTE.teak }: { color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.45, 0]} s={[1.6, 0.8, 0.48]} c={color} radius={0.05} />
      {[-0.4, 0.4].map((x) => (
        <RBox key={x} p={[x, 0.45, 0.245]} s={[0.7, 0.6, 0.03]} c={PALETTE.teakDark} radius={0.02} />
      ))}
      <Legs4 w={1.5} d={0.4} h={0.08} c={PALETTE.teakDark} t={0.06} />
      {/* Piring pajangan, vas, dan lampu meja */}
      {[-0.55, -0.2].map((x) => (
        <Cyl key={x} p={[x, 1.0, -0.1]} rt={0.13} rb={0.13} h={0.02} c={PALETTE.white} seg={16} r={[Math.PI / 2 - 0.2, 0, 0]} />
      ))}
      <Cyl p={[0.25, 0.98, 0]} rt={0.06} rb={0.1} h={0.26} c="#4E6B6A" />
      <Cyl p={[0.6, 0.95, 0]} rt={0.03} rb={0.05} h={0.2} c={PALETTE.brass} />
      <Cyl p={[0.6, 1.12, 0]} rt={0.08} rb={0.14} h={0.14} c="#EBD9B0" />
    </group>
  );
}

export function Piano() {
  return (
    <group>
      <RBox p={[0, 0.7, -0.1]} s={[1.5, 1.3, 0.42]} c="#2A201B" radius={0.05} />
      <RBox p={[0, 0.72, 0.18]} s={[1.4, 0.08, 0.28]} c="#2A201B" radius={0.03} />
      <RBox p={[0, 0.775, 0.2]} s={[1.3, 0.03, 0.2]} c="#F1EBDD" radius={0.01} shadow={false} />
      {Array.from({ length: 18 }).map((_, i) => (
        <RBox key={i} p={[-0.6 + i * 0.07 + (i % 3 === 2 ? 0.035 : 0), 0.8, 0.15]} s={[0.035, 0.03, 0.1]} c="#1A1614" radius={0.005} shadow={false} />
      ))}
      <Legs4 w={1.4} d={0.36} h={0.12} c="#1A1614" t={0.06} />
      <RBox p={[0, 1.15, 0.12]} s={[0.4, 0.26, 0.02]} c={PALETTE.paper} r={[-0.25, 0, 0]} radius={0.01} />
    </group>
  );
}

/** Tangga kayu naik ke lantai dua (ciri rumah Maeda). Naik ke arah -z. */
export function Stairs({ color = PALETTE.teak }: { color?: string }) {
  const steps = 8;
  return (
    <group>
      {Array.from({ length: steps }).map((_, i) => (
        <RBox key={i} p={[0, 0.12 + i * 0.24, 1.1 - i * 0.3]} s={[1.1, 0.24 + i * 0.0001, 0.32]} c={i % 2 ? color : PALETTE.teakLight} radius={0.02} />
      ))}
      <RBox p={[0, 0.9, -0.1]} s={[1.1, 1.8, 2.4]} c="#3A2A1E" radius={0.04} r={[0, 0, 0]} />
      {/* Pegangan tangga */}
      <RBox p={[0.6, 1.55, -0.1]} s={[0.06, 0.06, 2.9]} c={PALETTE.teakDark} r={[0.66, 0, 0]} radius={0.02} />
      {[1.1, 0.2, -0.7].map((z, i) => (
        <Cyl key={z} p={[0.6, 0.55 + i * 0.7, z]} rt={0.025} rb={0.025} h={0.9} c={PALETTE.teakDark} />
      ))}
    </group>
  );
}

export function Bench({ color = PALETTE.teak }: { color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.42, 0]} s={[1.6, 0.08, 0.4]} c={color} radius={0.03} />
      {[-0.65, 0.65].map((x) => (
        <RBox key={x} p={[x, 0.2, 0]} s={[0.08, 0.4, 0.34]} c={PALETTE.teakDark} radius={0.02} />
      ))}
    </group>
  );
}

/** Bale-bale bambu (balai-balai) rumah desa. */
export function Bale() {
  return (
    <group>
      {Array.from({ length: 9 }).map((_, i) => (
        <Cyl key={i} p={[0, 0.46, -0.48 + i * 0.12]} rt={0.055} rb={0.055} h={1.8} c={i % 2 ? PALETTE.bamboo : PALETTE.bambooDark} seg={7} r={[0, 0, Math.PI / 2]} />
      ))}
      {[-0.8, 0.8].flatMap((x) => [-0.45, 0.45].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.22, z]} rt={0.06} rb={0.06} h={0.44} c={PALETTE.bambooDark} seg={7} />))}
      <RBox p={[0.3, 0.55, 0]} s={[0.9, 0.04, 0.7]} c="#C9B48A" radius={0.02} />
    </group>
  );
}

/** Meja abu keluarga Tionghoa (merah, lilin, hio). */
export function Altar() {
  return (
    <group>
      <RBox p={[0, 0.82, 0]} s={[1.2, 0.08, 0.5]} c="#7A2A22" radius={0.03} />
      <RBox p={[0, 0.6, 0.24]} s={[1.1, 0.36, 0.03]} c="#A13A2C" radius={0.02} />
      <Legs4 w={1.16} d={0.46} h={0.8} c="#5A1E18" t={0.07} />
      <Cyl p={[0, 0.94, 0]} rt={0.1} rb={0.12} h={0.16} c={PALETTE.brass} />
      {[-0.4, 0.4].map((x) => (
        <group key={x}>
          <Cyl p={[x, 0.98, 0]} rt={0.035} rb={0.035} h={0.24} c="#C8322A" />
          <mesh position={[x, 1.13, 0]}>
            <sphereGeometry args={[0.03, 6, 6]} />
            <meshStandardMaterial color="#FFD27A" emissive="#FFB43C" emissiveIntensity={1.2} />
          </mesh>
        </group>
      ))}
      <TextPlane text="福" w={0.4} h={0.4} p={[0, 1.55, -0.2]} bg="#B0352A" fg="#F2D27A" font="bold 300px serif" />
    </group>
  );
}

export function Gentong() {
  return (
    <group>
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.36, 12, 10]} />
        <Matte color="#8A4E32" />
      </mesh>
      <Cyl p={[0, 0.7, 0]} rt={0.2} rb={0.24} h={0.12} c="#7A4229" seg={12} />
      <Cyl p={[0, 0.77, 0]} rt={0.19} rb={0.19} h={0.02} c="#3A5A6A" seg={12} />
      <Cyl p={[0.12, 0.82, 0]} rt={0.07} rb={0.05} h={0.06} c="#6A4A2A" />
    </group>
  );
}

export function Sack() {
  return (
    <group>
      <RBox p={[0, 0.28, 0]} s={[0.5, 0.56, 0.38]} c="#CDBB92" radius={0.16} />
      <Cyl p={[0, 0.6, 0]} rt={0.08} rb={0.14} h={0.1} c="#B9A67C" />
      <RBox p={[0, 0.3, 0.19]} s={[0.24, 0.14, 0.01]} c="#8B2626" radius={0.01} shadow={false} />
    </group>
  );
}

/** Tungku tanah liat + periuk. */
export function Stove() {
  return (
    <group>
      <RBox p={[0, 0.3, 0]} s={[0.9, 0.6, 0.55]} c="#9A6A4A" radius={0.08} />
      {[-0.22, 0.22].map((x) => (
        <group key={x}>
          <Cyl p={[x, 0.66, 0]} rt={0.16} rb={0.12} h={0.16} c="#3A322C" seg={12} />
        </group>
      ))}
      <RBox p={[0, 0.25, 0.28]} s={[0.36, 0.2, 0.02]} c="#2A1A12" radius={0.02} shadow={false} />
      <mesh position={[0, 0.25, 0.27]}>
        <sphereGeometry args={[0.06, 6, 6]} />
        <meshStandardMaterial color="#FF8A3C" emissive="#FF6A1C" emissiveIntensity={0.9} />
      </mesh>
    </group>
  );
}

/** Lemari kaca museum dengan benda pameran di dalamnya. */
export function Vitrine({ color2 = '#EFE6D2' }: { color2?: string }) {
  return (
    <group>
      <RBox p={[0, 0.42, 0]} s={[1.2, 0.84, 0.6]} c="#3A2E26" radius={0.04} />
      <RBox p={[0, 0.87, 0]} s={[1.0, 0.04, 0.44]} c="#6E2F2A" radius={0.01} shadow={false} />
      <RBox p={[0, 0.9, 0]} s={[0.36, 0.01, 0.26]} c={color2} r={[0, 0.15, 0]} radius={0.004} shadow={false} />
      <mesh position={[0, 1.13, 0]}>
        <boxGeometry args={[1.16, 0.5, 0.56]} />
        <meshStandardMaterial color="#CFE3E6" transparent opacity={0.22} roughness={0.1} metalness={0.1} depthWrite={false} />
      </mesh>
      <RBox p={[0, 1.39, 0]} s={[1.2, 0.03, 0.6]} c="#3A2E26" radius={0.01} />
    </group>
  );
}

/** Tiang tali pembatas museum (sepasang tiang + tali merah). */
export function Stanchion() {
  return (
    <group>
      {[-0.8, 0.8].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Cyl p={[0, 0.03, 0]} rt={0.12} rb={0.14} h={0.05} c={PALETTE.brass} seg={12} />
          <Cyl p={[0, 0.45, 0]} rt={0.025} rb={0.025} h={0.85} c={PALETTE.brass} />
          <mesh position={[0, 0.9, 0]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <Matte color={PALETTE.brass} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.78, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.8, 0.025, 6, 20, Math.PI]} />
        <Matte color="#8B1E1E" />
      </mesh>
    </group>
  );
}

export function InfoPanel({ text = 'INFO', color = '#2F4A47' }: { text?: string; color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.9, 0]} s={[1.0, 1.4, 0.08]} c={color} radius={0.03} />
      <TextPlane text={text} w={0.86} h={1.2} p={[0, 0.92, 0.045]} bg="#EFE7D6" fg="#22302E" font="bold 46px Georgia, serif" />
      {[-0.35, 0.35].map((x) => (
        <RBox key={x} p={[x, 0.1, 0]} s={[0.08, 0.2, 0.4]} c={color} radius={0.02} />
      ))}
    </group>
  );
}

export function NoticeBoard({ text }: { text?: string }) {
  return (
    <group>
      {[-0.55, 0.55].map((x) => (
        <RBox key={x} p={[x, 0.8, 0]} s={[0.07, 1.6, 0.07]} c={PALETTE.teakDark} radius={0.02} />
      ))}
      <RBox p={[0, 1.2, 0]} s={[1.25, 0.8, 0.06]} c="#9A7450" radius={0.02} />
      {text ? (
        <TextPlane text={text} w={0.6} h={0.5} p={[-0.25, 1.22, 0.04]} bg="#EDE2C4" fg="#7A1F1A" font="bold 70px Georgia, serif" r={[0, 0, 0.04]} />
      ) : null}
      <RBox p={[0.35, 1.25, 0.035]} s={[0.36, 0.44, 0.01]} c="#F1E8D2" r={[0, 0, -0.06]} radius={0.004} shadow={false} />
      <RBox p={[0.32, 1.0, 0.04]} s={[0.3, 0.2, 0.01]} c="#E2D2A8" radius={0.004} shadow={false} />
    </group>
  );
}

export function Microscope() {
  return (
    <group>
      <RBox p={[0, 0.74, 0]} s={[0.7, 0.06, 0.5]} c="#DDD6C5" radius={0.02} />
      <Legs4 w={0.66} d={0.46} h={0.72} c={PALETTE.oldMetal} t={0.05} />
      <RBox p={[0, 0.8, 0]} s={[0.2, 0.04, 0.16]} c="#2F2C2A" radius={0.01} />
      <RBox p={[0, 0.95, -0.05]} s={[0.05, 0.28, 0.05]} c="#2F2C2A" radius={0.01} r={[0.3, 0, 0]} />
      <Cyl p={[0, 1.08, 0.02]} rt={0.03} rb={0.035} h={0.2} c="#3B3836" r={[-0.3, 0, 0]} />
      <Cyl p={[0.22, 0.82, 0.1]} rt={0.04} rb={0.04} h={0.1} c="#A7B5B0" />
    </group>
  );
}

export function Sink() {
  return (
    <group>
      <RBox p={[0, 0.45, 0]} s={[0.9, 0.9, 0.55]} c="#E9E4D8" radius={0.04} />
      <RBox p={[0, 0.88, 0.02]} s={[0.6, 0.06, 0.36]} c="#B9C2C0" radius={0.02} />
      <Cyl p={[0, 1.05, -0.18]} rt={0.02} rb={0.02} h={0.3} c={PALETTE.oldMetal} />
      <Cyl p={[0, 1.18, -0.1]} rt={0.02} rb={0.02} h={0.18} c={PALETTE.oldMetal} r={[Math.PI / 2, 0, 0]} />
    </group>
  );
}

export function Podium({ color = PALETTE.teakDark }: { color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.55, 0]} s={[0.7, 1.1, 0.5]} c={color} radius={0.05} />
      <RBox p={[0, 1.13, 0.04]} s={[0.78, 0.06, 0.56]} c={PALETTE.teak} r={[-0.25, 0, 0]} radius={0.02} />
      <Cyl p={[0, 0.6, 0.26]} rt={0.12} rb={0.12} h={0.02} c={PALETTE.brass} seg={14} r={[Math.PI / 2, 0, 0]} />
    </group>
  );
}

/** Meja kecil dengan telepon putar hitam. */
export function PhoneTable() {
  return (
    <group>
      <RBox p={[0, 0.7, 0]} s={[0.6, 0.06, 0.45]} c={PALETTE.teak} radius={0.02} />
      <Legs4 w={0.56} d={0.41} h={0.68} c={PALETTE.teakDark} t={0.05} />
      <RBox p={[0, 0.8, 0]} s={[0.3, 0.14, 0.24]} c="#1E1A17" radius={0.05} />
      <Cyl p={[0, 0.88, 0.04]} rt={0.09} rb={0.09} h={0.02} c="#D8CFBC" seg={16} r={[-0.5, 0, 0]} />
      <RBox p={[0, 0.94, -0.06]} s={[0.34, 0.06, 0.08]} c="#1E1A17" radius={0.03} />
      <Cyl p={[0.18, 0.75, 0.15]} rt={0.12} rb={0.12} h={0.02} c={PALETTE.paper} seg={4} />
    </group>
  );
}

export function FilingCabinet() {
  return (
    <group>
      <RBox p={[0, 0.65, 0]} s={[0.55, 1.3, 0.6]} c="#6B6E66" radius={0.03} />
      {[0.3, 0.68, 1.06].map((y) => (
        <group key={y}>
          <RBox p={[0, y, 0.3]} s={[0.48, 0.32, 0.02]} c="#7B7E75" radius={0.01} />
          <RBox p={[0, y + 0.08, 0.32]} s={[0.14, 0.03, 0.02]} c={PALETTE.brass} radius={0.005} />
        </group>
      ))}
    </group>
  );
}

export function HatRack() {
  return (
    <group>
      <Cyl p={[0, 0.03, 0]} rt={0.18} rb={0.2} h={0.05} c={PALETTE.teakDark} seg={10} />
      <Cyl p={[0, 0.9, 0]} rt={0.03} rb={0.035} h={1.75} c={PALETTE.teakDark} />
      <Cyl p={[0.14, 1.7, 0]} rt={0.12} rb={0.13} h={0.12} c="#221E1B" seg={12} />
      <RBox p={[-0.12, 1.45, 0.02]} s={[0.24, 0.5, 0.1]} c="#5A463B" radius={0.05} />
    </group>
  );
}

/** Keranjang sampah rotan — penting di babak 8 (kertas konsep hampir dibuang). */
export function Wastebasket({ flag }: { flag?: string }) {
  const paper = useRef<Group>(null);
  useFrame(() => {
    if (paper.current) paper.current.visible = !!flag && runtime.flags.has(flag);
  });
  return (
    <group>
      <Cyl p={[0, 0.2, 0]} rt={0.2} rb={0.15} h={0.4} c="#B79A62" seg={12} />
      <Cyl p={[0, 0.39, 0]} rt={0.21} rb={0.21} h={0.03} c="#8E7444" seg={12} />
      <group ref={paper} visible={false}>
        <mesh position={[0.02, 0.43, 0]}>
          <icosahedronGeometry args={[0.1, 0]} />
          <Matte color={PALETTE.paper} />
        </mesh>
      </group>
    </group>
  );
}

export function StandingLamp() {
  return (
    <group>
      <Cyl p={[0, 0.03, 0]} rt={0.16} rb={0.18} h={0.05} c={PALETTE.brass} seg={12} />
      <Cyl p={[0, 0.8, 0]} rt={0.02} rb={0.02} h={1.55} c={PALETTE.brass} />
      <Cyl p={[0, 1.62, 0]} rt={0.14} rb={0.24} h={0.26} c="#EBD9B0" seg={12} />
      <mesh position={[0, 1.55, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#FFE5A8" emissive="#FFC15C" emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

export function Bicycle() {
  return (
    <group>
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.36, 0]}>
          <torusGeometry args={[0.32, 0.03, 6, 18]} />
          <Matte color="#1E1A17" />
        </mesh>
      ))}
      <RBox p={[0, 0.55, 0]} s={[1.0, 0.04, 0.04]} c="#2E3B33" r={[0, 0, 0.1]} radius={0.01} />
      <RBox p={[-0.2, 0.5, 0]} s={[0.04, 0.4, 0.04]} c="#2E3B33" r={[0, 0, -0.3]} radius={0.01} />
      <RBox p={[-0.25, 0.75, 0]} s={[0.2, 0.04, 0.1]} c="#3A2A1E" radius={0.02} />
      <RBox p={[0.5, 0.78, 0]} s={[0.04, 0.04, 0.4]} c="#2E3B33" radius={0.01} />
    </group>
  );
}

export function Well() {
  return (
    <group>
      <Cyl p={[0, 0.35, 0]} rt={0.6} rb={0.62} h={0.7} c="#8A7B6A" seg={14} />
      <Cyl p={[0, 0.71, 0]} rt={0.48} rb={0.48} h={0.02} c="#1D2A2E" seg={14} />
      {[-0.55, 0.55].map((x) => (
        <RBox key={x} p={[x, 1.1, 0]} s={[0.08, 1.3, 0.08]} c={PALETTE.teakDark} radius={0.02} />
      ))}
      <Cyl p={[0, 1.6, 0]} rt={0.06} rb={0.06} h={1.2} c={PALETTE.teak} r={[0, 0, Math.PI / 2]} />
      <Cyl p={[0, 1.2, 0]} rt={0.1} rb={0.08} h={0.18} c="#6B4A2A" />
    </group>
  );
}

export function ChickenCoop() {
  return (
    <group>
      <RBox p={[0, 0.4, 0]} s={[1.0, 0.7, 0.7]} c={PALETTE.bambooDark} radius={0.04} />
      {Array.from({ length: 6 }).map((_, i) => (
        <RBox key={i} p={[-0.4 + i * 0.16, 0.4, 0.36]} s={[0.04, 0.6, 0.02]} c={PALETTE.bamboo} radius={0.01} />
      ))}
      <RBox p={[0, 0.82, 0]} s={[1.1, 0.08, 0.8]} c={PALETTE.roofTile} r={[0.12, 0, 0]} radius={0.02} />
      {/* Ayam */}
      <group position={[0.7, 0, 0.3]}>
        <mesh position={[0, 0.18, 0]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <Matte color="#E9DFC8" />
        </mesh>
        <mesh position={[0.08, 0.3, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <Matte color="#E9DFC8" />
        </mesh>
        <mesh position={[0.09, 0.37, 0]}>
          <boxGeometry args={[0.03, 0.04, 0.02]} />
          <Matte color="#B3261E" />
        </mesh>
      </group>
    </group>
  );
}

export function Haystack() {
  return (
    <group>
      <mesh position={[0, 0.45, 0]} castShadow>
        <coneGeometry args={[0.7, 1.1, 10]} />
        <Matte color="#C9AD62" />
      </mesh>
      <Cyl p={[0, 0.12, 0]} rt={0.7} rb={0.75} h={0.24} c="#BFA055" seg={10} />
    </group>
  );
}

/** Gerobak sapi kayu. */
export function Cart() {
  return (
    <group>
      <RBox p={[0, 0.7, 0]} s={[1.5, 0.1, 0.95]} c={PALETTE.teak} radius={0.03} />
      {[-0.45, 0.45].map((z) => (
        <RBox key={z} p={[0, 0.9, z]} s={[1.5, 0.3, 0.05]} c={PALETTE.teakLight} radius={0.02} />
      ))}
      {[-0.55, 0.55].map((z) => (
        <mesh key={z} position={[0, 0.45, z]}>
          <torusGeometry args={[0.42, 0.05, 6, 16]} />
          <Matte color={PALETTE.teakDark} />
        </mesh>
      ))}
      <RBox p={[1.15, 0.65, 0]} s={[0.9, 0.06, 0.06]} c={PALETTE.teakDark} radius={0.02} />
      <RBox p={[-0.2, 1.0, 0]} s={[0.9, 0.3, 0.7]} c="#C9B48A" radius={0.12} />
    </group>
  );
}

/** Teras depan rumah: lantai teras, tiang, atap genteng, pintu besar (flag). */
export function Veranda({ color = PALETTE.plaster, flag }: { color?: string; flag?: string }) {
  return (
    <group>
      <RBox p={[0, 1.4, -0.9]} s={[5.6, 2.8, 0.3]} c={color} radius={0.05} />
      <RBox p={[0, 0.12, 0.1]} s={[5.6, 0.24, 2.0]} c="#C9BBA2" radius={0.05} />
      {[-2.5, -0.9, 0.9, 2.5].map((x) => (
        <Cyl key={x} p={[x, 1.4, 0.95]} rt={0.11} rb={0.13} h={2.5} c={PALETTE.white} />
      ))}
      <RBox p={[0, 2.75, 0.05]} s={[6.0, 0.18, 2.3]} c={PALETTE.roofTile} r={[-0.12, 0, 0]} radius={0.04} />
      <RBox p={[0, 1.05, -0.74]} s={[1.2, 1.8, 0.04]} c="#2A1E15" radius={0.02} shadow={false} />
      <FlagHinge flag={flag} position={[-0.6, 0, -0.7]} open={-1.6}>
        <RBox p={[0.3, 1.05, 0]} s={[0.6, 1.8, 0.06]} c={PALETTE.teakDark} radius={0.03} />
      </FlagHinge>
      <FlagHinge flag={flag} position={[0.6, 0, -0.7]} open={1.6}>
        <RBox p={[-0.3, 1.05, 0]} s={[0.6, 1.8, 0.06]} c={PALETTE.teakDark} radius={0.03} />
      </FlagHinge>
      {[-1.9, 1.9].map((x) => (
        <group key={x} position={[x, 1.45, -0.72]}>
          <RBox p={[0, 0, 0]} s={[1.0, 0.9, 0.06]} c={PALETTE.teakDark} radius={0.03} />
          <RBox p={[0, 0, 0.03]} s={[0.84, 0.74, 0.03]} c="#C8D2C0" radius={0.02} shadow={false} />
        </group>
      ))}
    </group>
  );
}

/** Pintu berdiri (kusen + daun pintu) yang terbuka bila flag aktif. */
export function Door({ color = PALETTE.teakDark, flag }: { color?: string; flag?: string }) {
  return (
    <group>
      <RBox p={[-0.6, 1.0, 0]} s={[0.12, 2.0, 0.2]} c={PALETTE.teak} radius={0.03} />
      <RBox p={[0.6, 1.0, 0]} s={[0.12, 2.0, 0.2]} c={PALETTE.teak} radius={0.03} />
      <RBox p={[0, 2.02, 0]} s={[1.32, 0.12, 0.2]} c={PALETTE.teak} radius={0.03} />
      <FlagHinge flag={flag} position={[-0.54, 0, 0]} open={-1.7}>
        <RBox p={[0.54, 0.98, 0]} s={[1.06, 1.94, 0.07]} c={color} radius={0.03} />
        <RBox p={[0.54, 1.4, 0.04]} s={[0.7, 0.5, 0.02]} c="#4B3626" radius={0.02} />
        <RBox p={[0.54, 0.6, 0.04]} s={[0.7, 0.6, 0.02]} c="#4B3626" radius={0.02} />
        <mesh position={[0.94, 1.0, 0.06]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <Matte color={PALETTE.brass} />
        </mesh>
      </FlagHinge>
    </group>
  );
}

export function WindowWall({ color = PALETTE.teakDark }: { color?: string }) {
  return (
    <group position={[0, 1.3, 0]}>
      <RBox p={[0, 0, 0]} s={[1.2, 1.0, 0.08]} c={color} radius={0.03} />
      <RBox p={[0, 0, 0.03]} s={[1.04, 0.84, 0.03]} c="#B8C7C4" radius={0.02} shadow={false} />
      <RBox p={[0, 0, 0.05]} s={[0.04, 0.84, 0.02]} c={color} radius={0.01} shadow={false} />
      <RBox p={[0, 0, 0.05]} s={[1.04, 0.04, 0.02]} c={color} radius={0.01} shadow={false} />
    </group>
  );
}

/** Tiang bambu bendera (babak 9). Flag `bendera_naik` menaikkan bendera. */
export function FlagPoleBamboo({ flag }: { flag?: string }) {
  const cloth = useRef<Group>(null);
  useFrame((_, dt) => {
    const g = cloth.current;
    if (!g) return;
    const up = !!flag && runtime.flags.has(flag);
    g.position.y += ((up ? 3.0 : 0.9) - g.position.y) * (1 - Math.exp(-Math.min(dt, 0.05) * 0.8));
    g.rotation.y = Math.sin(performance.now() / 400) * 0.15;
  });
  return (
    <group>
      <Cyl p={[0, 1.7, 0]} rt={0.045} rb={0.06} h={3.4} c={PALETTE.bamboo} seg={8} />
      <group ref={cloth} position={[0, 0.9, 0]}>
        <RBox p={[0.32, 0.12, 0]} s={[0.6, 0.2, 0.02]} c="#B3261E" radius={0.01} />
        <RBox p={[0.32, -0.08, 0]} s={[0.6, 0.2, 0.02]} c="#F4EFE4" radius={0.01} />
      </group>
    </group>
  );
}

export function RadioSet() {
  return (
    <group>
      <RBox p={[0, 0.6, 0]} s={[0.6, 0.06, 0.45]} c={PALETTE.teak} radius={0.02} />
      <Legs4 w={0.56} d={0.41} h={0.58} c={PALETTE.teakDark} t={0.05} />
      <RBox p={[0, 0.85, 0]} s={[0.46, 0.44, 0.3]} c={PALETTE.teakLight} radius={0.08} />
      <RBox p={[0, 0.9, 0.15]} s={[0.32, 0.2, 0.02]} c="#9A886A" radius={0.03} />
      <RBox p={[0, 0.72, 0.15]} s={[0.3, 0.06, 0.02]} c="#EFE0B4" radius={0.02} />
    </group>
  );
}

export function Lantern() {
  return (
    <group>
      <Cyl p={[0, 0.05, 0]} rt={0.1} rb={0.12} h={0.08} c={PALETTE.oldMetal} seg={10} />
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.08, 0.09, 0.26, 10]} />
        <meshStandardMaterial color="#FFE2A0" emissive="#FFB54A" emissiveIntensity={0.9} transparent opacity={0.85} />
      </mesh>
      <Cyl p={[0, 0.38, 0]} rt={0.03} rb={0.1} h={0.08} c={PALETTE.oldMetal} seg={10} />
    </group>
  );
}

/** Petak sawah: lumpur + barisan padi. */
export function RiceField({ color = '#6E8A45' }: { color?: string }) {
  return (
    <group>
      <RBox p={[0, 0.02, 0]} s={[3.0, 0.04, 3.0]} c="#5E5338" radius={0.02} shadow={false} />
      <RBox p={[0, 0.045, 0]} s={[2.8, 0.01, 2.8]} c="#6E7D78" radius={0.005} shadow={false} />
      {Array.from({ length: 6 }).flatMap((_, i) =>
        Array.from({ length: 6 }).map((__, j) => (
          <mesh key={`${i}-${j}`} position={[-1.15 + i * 0.46, 0.17, -1.15 + j * 0.46]}>
            <coneGeometry args={[0.1, 0.32, 5]} />
            <Matte color={(i + j) % 2 ? color : '#7E9A50'} />
          </mesh>
        )),
      )}
      {[-1.5, 1.5].map((x) => (
        <RBox key={x} p={[x, 0.08, 0]} s={[0.16, 0.16, 3.1]} c="#7A6B48" radius={0.05} />
      ))}
    </group>
  );
}

/** Deretan toko dengan papan nama. */
export function ShopFront({ text = 'TOKO', color = '#D8C7A4' }: { text?: string; color?: string }) {
  return (
    <group>
      <RBox p={[0, 1.4, 0]} s={[4.0, 2.8, 1.2]} c={color} radius={0.05} />
      <RBox p={[0, 2.95, 0.1]} s={[4.3, 0.25, 1.5]} c={PALETTE.roofTile} radius={0.04} />
      <TextPlane text={text} w={2.6} h={0.42} p={[0, 2.35, 0.62]} bg="#2E3B33" fg="#F1E3B8" font="bold 64px Georgia, serif" />
      {[-1.2, 0, 1.2].map((x) => (
        <RBox key={x} p={[x, 1.0, 0.61]} s={[0.9, 1.6, 0.04]} c="#5A4030" radius={0.02} />
      ))}
    </group>
  );
}

/** Spanduk kain di antara dua tiang bambu. */
export function Banner({ text = '', color = '#F1E6CC' }: { text?: string; color?: string }) {
  return (
    <group>
      {[-1.3, 1.3].map((x) => (
        <Cyl key={x} p={[x, 1.2, 0]} rt={0.04} rb={0.05} h={2.4} c={PALETTE.bamboo} seg={8} />
      ))}
      <TextPlane text={text} w={2.5} h={0.55} p={[0, 1.95, 0.02]} bg={color} fg="#7A1F1A" font="bold 58px Georgia, serif" />
      <TextPlane text={text} w={2.5} h={0.55} p={[0, 1.95, -0.02]} r={[0, Math.PI, 0]} bg={color} fg="#7A1F1A" font="bold 58px Georgia, serif" />
    </group>
  );
}
