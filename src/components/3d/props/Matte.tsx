/**
 * Material matte standar (Archero low-poly): roughness 0.75–0.9, metalness 0.05–0.15, flat shading.
 * DILARANG glossy/neon/bloom.
 */
interface MatteProps {
  color: string;
  roughness?: number;
  metalness?: number;
  transparent?: boolean;
  opacity?: number;
}

export function Matte({ color, roughness = 0.85, metalness = 0.08, transparent, opacity }: MatteProps) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      flatShading
      transparent={transparent}
      opacity={opacity}
      depthWrite={transparent ? false : undefined}
    />
  );
}
