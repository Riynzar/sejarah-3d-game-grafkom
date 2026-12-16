import { MAP_POINTS } from '../../../data/mapPoints';

export { MAP_POINTS };

/**
 * Peta mini bergaya sketsa Jakarta–Karawang (bukan skala asli).
 * Koordinat pin 0–1 relatif terhadap kotak peta.
 */
const W = 320;
const H = 190;

export function MiniMap({
  pin,
  route,
  className = '',
  vehicle = false,
}: {
  pin?: [number, number];
  /** Gambar jalur putus-putus dari titik A ke B (dengan animasi). */
  route?: { from: [number, number]; to: [number, number] };
  className?: string;
  /** Mobil kecil berjalan di sepanjang jalur. */
  vehicle?: boolean;
}) {
  const px = (p: [number, number]) => [p[0] * W, p[1] * H] as const;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="Peta mini Jakarta–Karawang">
      <rect width={W} height={H} rx="10" fill="#EFE3C8" />
      {/* Laut Jawa */}
      <path d={`M0 0 H${W} V36 C 270 52, 220 30, 170 44 C 120 58, 70 30, 0 48 Z`} fill="#B9CBC4" />
      <text x="14" y="22" fontSize="9" fill="#5E7670" fontStyle="italic">
        Laut Jawa
      </text>
      {/* Sungai Citarum */}
      <path d="M300 190 C 280 150, 250 120, 262 80 C 268 62, 252 50, 246 42" stroke="#8FB0B5" strokeWidth="3" fill="none" />
      <text x="268" y="150" fontSize="8" fill="#5E7670" fontStyle="italic">
        Citarum
      </text>
      {/* Jalan */}
      <path d="M60 90 C 120 110, 170 120, 224 118 C 250 116, 258 90, 262 70" stroke="#C7AE84" strokeWidth="2" strokeDasharray="1 0" fill="none" />
      {/* Label kota */}
      <text x="40" y="118" fontSize="11" fontWeight="700" fill="#5C4B3E">
        Jakarta
      </text>
      <text x="200" y="138" fontSize="11" fontWeight="700" fill="#5C4B3E">
        Karawang
      </text>
      <text x="234" y="60" fontSize="9" fontWeight="700" fill="#5C4B3E">
        Rengasdengklok
      </text>
      {route && (
        <path
          className="story-draw"
          d={`M${px(route.from)[0]} ${px(route.from)[1]} C ${W * 0.45} ${H * 0.75}, ${W * 0.62} ${H * 0.6}, ${px(route.to)[0]} ${px(route.to)[1]}`}
          stroke="#8B2626"
          strokeWidth="3"
          strokeDasharray="6 5"
          fill="none"
        />
      )}
      {route && vehicle && (
        <g>
          <text fontSize="16" textAnchor="middle" dominantBaseline="middle">
            🚗
            <animateMotion
              dur="3s"
              fill="freeze"
              path={`M${px(route.from)[0]} ${px(route.from)[1]} C ${W * 0.45} ${H * 0.75}, ${W * 0.62} ${H * 0.6}, ${px(route.to)[0]} ${px(route.to)[1]}`}
            />
          </text>
        </g>
      )}
      {pin && (
        <g transform={`translate(${px(pin)[0]} ${px(pin)[1]})`}>
          <g className="story-pin">
            <path d="M0 0 C -8 -10, -8 -20, 0 -20 C 8 -20, 8 -10, 0 0 Z" fill="#8B2626" stroke="#FAF6EE" strokeWidth="1.5" />
            <circle cy="-13" r="3" fill="#FAF6EE" />
          </g>
        </g>
      )}
    </svg>
  );
}
