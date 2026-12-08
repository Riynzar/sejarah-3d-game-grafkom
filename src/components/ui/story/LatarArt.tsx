import type { LatarArt as ArtKind } from '../../../data/types';

/**
 * Ilustrasi cutscene latar: gaya siluet dramatis (cahaya hangat, bayangan pekat, kabut),
 * digambar dengan SVG agar ringan. Komponen ini juga memberi efek kamera pelan (Ken Burns),
 * butiran film, dan vinyet supaya terasa seperti adegan film.
 */
export function LatarArt({ art, still = false }: { art: ArtKind; still?: boolean }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <svg
        viewBox="0 0 800 450"
        className={`absolute inset-0 h-full w-full ${still ? '' : 'latar-kenburns'}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <Defs />
        {renderArt(art)}
      </svg>
      {/* Butiran film + vinyet */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18] mix-blend-overlay" aria-hidden>
        <filter id="latar-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#latar-grain)" />
      </svg>
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgba(10,6,3,0.75) 100%)' }} />
    </div>
  );
}

function Defs() {
  return (
    <defs>
      <linearGradient id="la-night" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1020" />
        <stop offset="0.6" stopColor="#24233a" />
        <stop offset="1" stopColor="#3b2d35" />
      </linearGradient>
      <linearGradient id="la-dusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2c2440" />
        <stop offset="0.45" stopColor="#b5583a" />
        <stop offset="0.75" stopColor="#efa45a" />
        <stop offset="1" stopColor="#f6d38c" />
      </linearGradient>
      <linearGradient id="la-dawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3d4a6b" />
        <stop offset="0.5" stopColor="#d9896a" />
        <stop offset="0.85" stopColor="#f7d59a" />
      </linearGradient>
      <linearGradient id="la-day" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8fb3c4" />
        <stop offset="0.7" stopColor="#e9dcc0" />
        <stop offset="1" stopColor="#f2e6cc" />
      </linearGradient>
      <radialGradient id="la-lamp" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffdc8f" stopOpacity="0.95" />
        <stop offset="0.4" stopColor="#ffb85a" stopOpacity="0.45" />
        <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="la-sun-red" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ff5a3a" />
        <stop offset="0.6" stopColor="#c7271f" />
        <stop offset="1" stopColor="#c7271f" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="la-moon" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#f5f0dc" />
        <stop offset="0.35" stopColor="#e8e0c4" stopOpacity="0.6" />
        <stop offset="1" stopColor="#e8e0c4" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="la-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe3a3" stopOpacity="0.55" />
        <stop offset="1" stopColor="#ffe3a3" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="la-fog" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f3e7cf" stopOpacity="0" />
        <stop offset="1" stopColor="#f3e7cf" stopOpacity="0.55" />
      </linearGradient>
      <filter id="la-blur">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
  );
}

/** Siluet orang sederhana (kepala + badan), opsional berpeci. */
function Person({ x, y, s = 1, peci = false, fill = '#0d0a08', lean = 0 }: { x: number; y: number; s?: number; peci?: boolean; fill?: string; lean?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`} fill={fill}>
      <circle cx="0" cy="-62" r="11" />
      {peci && <rect x="-10" y="-77" width="20" height="9" rx="2" />}
      <path d="M-16 -48 Q0 -54 16 -48 L19 -8 L9 -8 L8 30 L-8 30 L-9 -8 L-19 -8 Z" />
    </g>
  );
}

function Soldier({ x, y, s = 1, fill = '#0d0a08' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <path d="M-11 -74 Q0 -84 11 -74 L13 -70 L-13 -70 Z" />
      <circle cx="0" cy="-63" r="10" />
      <path d="M-15 -50 L15 -50 L17 -10 L8 -10 L8 30 L-8 30 L-8 -10 L-17 -10 Z" />
      <rect x="15" y="-98" width="3" height="80" />
      <path d="M16.5 -110 L19 -98 L14 -98 Z" />
    </g>
  );
}

function renderArt(art: ArtKind) {
  switch (art) {
    case 'museum':
      return (
        <g>
          <rect width="800" height="450" fill="url(#la-dusk)" />
          <circle cx="640" cy="150" r="60" fill="#fde2a0" opacity="0.8" />
          <rect y="330" width="800" height="120" fill="#2b2a1e" />
          <g fill="#1d150f">
            <path d="M170 335 L170 170 L400 95 L630 170 L630 335 Z" />
            <rect x="150" y="160" width="500" height="14" />
          </g>
          {[210, 270, 470, 530].map((x) => (
            <g key={x}>
              <rect x={x} y="200" width="38" height="60" fill="#ffcf7a" />
              <rect x={x} y="200" width="38" height="60" fill="url(#la-lamp)" opacity="0.9" />
              <rect x={x + 18} y="200" width="2" height="60" fill="#1d150f" />
            </g>
          ))}
          <rect x="375" y="240" width="50" height="95" fill="#ffb85a" opacity="0.85" />
          {[190, 250, 310, 490, 550, 610].map((x) => (
            <rect key={x} x={x - 6} y="178" width="12" height="157" fill="#2a1d14" />
          ))}
          <g>
            {[80, 110, 135, 700, 730].map((x, i) => (
              <Person key={x} x={x} y={400} s={i % 2 ? 0.62 : 0.68} />
            ))}
          </g>
          <path d="M0 330 Q120 300 150 260 Q170 220 130 210 Q90 200 60 240 Q20 280 0 270 Z" fill="#120d09" />
          <path d="M800 330 Q690 300 670 250 Q660 210 700 200 Q740 195 770 240 Q790 270 800 265 Z" fill="#120d09" />
          <rect y="380" width="800" height="70" fill="url(#la-fog)" opacity="0.4" />
        </g>
      );
    case 'colonial':
      return (
        <g>
          <rect width="800" height="450" fill="url(#la-dusk)" />
          <circle cx="400" cy="250" r="170" fill="url(#la-sun-red)" />
          <circle cx="400" cy="250" r="105" fill="#d3301f" />
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <path key={i} d={`M400 250 L${400 + Math.cos(a - 0.05) * 700} ${250 + Math.sin(a - 0.05) * 700} L${400 + Math.cos(a + 0.05) * 700} ${250 + Math.sin(a + 0.05) * 700} Z`} fill="#c7271f" opacity="0.18" />;
          })}
          <rect y="320" width="800" height="130" fill="#1a110c" />
          {[90, 160, 230, 300, 370, 440, 510, 580, 650, 720].map((x, i) => (
            <Soldier key={x} x={x} y={380 + (i % 2) * 6} s={0.95 + (i % 3) * 0.05} />
          ))}
          {[40, 770].map((x) => (
            <Person key={x} x={x} y={420} s={0.8} lean={x < 400 ? 20 : -20} />
          ))}
          <rect y="400" width="800" height="50" fill="url(#la-fog)" opacity="0.35" />
        </g>
      );
    case 'radio':
      return (
        <g>
          <rect width="800" height="450" fill="#0a0806" />
          <path d="M400 0 L250 450 L550 450 Z" fill="url(#la-beam)" />
          <rect x="390" y="0" width="20" height="40" fill="#2a1d14" />
          <ellipse cx="400" cy="46" rx="40" ry="12" fill="#3a2a1c" />
          <circle cx="400" cy="56" r="10" fill="#ffe6a8" />
          <rect x="300" y="300" width="200" height="140" rx="26" fill="#5a3a22" />
          <rect x="325" y="320" width="150" height="50" rx="8" fill="#f2c86a" />
          <rect x="325" y="320" width="150" height="50" rx="8" fill="url(#la-lamp)" />
          <rect x="395" y="326" width="4" height="38" fill="#8b2626" />
          <circle cx="345" cy="405" r="14" fill="#2a1a10" />
          <circle cx="455" cy="405" r="14" fill="#2a1a10" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${520 + i * 22} ${300 - i * 6} q 30 50 0 100`} stroke="#ffd98a" strokeOpacity={0.6 - i * 0.13} strokeWidth="4" fill="none" />
          ))}
          <Person x={230} y={470} s={2.1} lean={18} fill="#060403" />
          <Person x={580} y={480} s={2.2} lean={-16} peci fill="#060403" />
          <Person x={400} y={500} s={1.6} fill="#080605" />
        </g>
      );
    case 'meeting':
      return (
        <g>
          <rect width="800" height="450" fill="#140e0a" />
          <path d="M400 30 L170 450 L630 450 Z" fill="url(#la-beam)" opacity="0.8" />
          <line x1="400" y1="0" x2="400" y2="60" stroke="#2a1d14" strokeWidth="3" />
          <path d="M370 60 L430 60 L415 78 L385 78 Z" fill="#4a3422" />
          <circle cx="400" cy="82" r="8" fill="#ffe2a0" />
          <ellipse cx="400" cy="360" rx="260" ry="40" fill="#3a2618" />
          <ellipse cx="400" cy="352" rx="250" ry="34" fill="#6b4a2e" />
          {[[200, 330, true], [270, 318, false], [340, 312, true], [460, 312, false], [530, 318, true], [600, 330, false]].map(([x, y, p], i) => (
            <Person key={i} x={x as number} y={y as number} s={1.05} peci={p as boolean} lean={(i - 2.5) * 3} />
          ))}
          <Person x={120} y={470} s={1.9} lean={10} fill="#050302" />
          <Person x={690} y={470} s={1.9} lean={-10} fill="#050302" />
          <path d="M340 140 q20 -30 0 -60 q-20 -30 10 -60" stroke="#d9c7a6" strokeOpacity="0.15" strokeWidth="10" fill="none" filter="url(#la-blur)" />
        </g>
      );
    case 'night_house':
      return (
        <g>
          <rect width="800" height="450" fill="url(#la-night)" />
          <circle cx="650" cy="90" r="70" fill="url(#la-moon)" />
          <circle cx="650" cy="90" r="26" fill="#f4eed8" />
          {[[60, 40], [140, 90], [260, 30], [340, 70], [520, 50], [760, 160]].map(([x, y]) => (
            <circle key={`${x}`} cx={x} cy={y} r="1.6" fill="#f4eed8" />
          ))}
          <rect y="330" width="800" height="120" fill="#0d0b0a" />
          <path d="M180 335 L180 200 L400 130 L620 200 L620 335 Z" fill="#17120e" />
          {[220, 300, 470, 550].map((x) => (
            <g key={x}>
              <rect x={x} y="230" width="40" height="55" fill="#ffcf7a" />
              <circle cx={x + 20} cy={257} r="60" fill="url(#la-lamp)" opacity="0.5" />
            </g>
          ))}
          <rect x="378" y="250" width="44" height="85" fill="#ffbf66" />
          <text x="400" y="190" textAnchor="middle" fontSize="22" fontWeight="800" fill="#f4eed8" opacity="0.8">
            56
          </text>
          {[300, 340, 470, 505].map((x, i) => (
            <Person key={x} x={x} y={410} s={1.1} lean={i < 2 ? 6 : -6} />
          ))}
          <path d="M0 360 L120 360 L120 340 L0 340 Z M680 340 L800 340 L800 360 L680 360 Z" fill="#0a0807" />
        </g>
      );
    case 'rice_field':
      return (
        <g>
          <rect width="800" height="450" fill="url(#la-dawn)" />
          <circle cx="560" cy="230" r="120" fill="url(#la-lamp)" opacity="0.9" />
          <circle cx="560" cy="235" r="40" fill="#fff0c2" />
          {Array.from({ length: 9 }).map((_, i) => (
            <path key={i} d={`M560 235 L${120 + i * 110} 450 L${160 + i * 110} 450 Z`} fill="#fff0c2" opacity="0.06" />
          ))}
          <path d="M0 250 L120 200 L220 240 L330 190 L470 245 L800 230 L800 270 L0 270 Z" fill="#4e4a5c" opacity="0.7" />
          <rect y="262" width="800" height="190" fill="#3b4a2a" />
          {Array.from({ length: 8 }).map((_, i) => (
            <path key={i} d={`M0 ${280 + i * 22} Q400 ${270 + i * 24} 800 ${282 + i * 21}`} stroke="#c9b27a" strokeOpacity="0.35" strokeWidth="2" fill="none" />
          ))}
          <path d="M0 330 Q400 300 800 340" stroke="#2a2418" strokeWidth="18" fill="none" />
          <g transform="translate(250 300)" fill="#0d0a08">
            <rect x="0" y="0" width="110" height="34" rx="8" />
            <path d="M20 0 L35 -22 L85 -22 L98 0 Z" />
            <circle cx="22" cy="36" r="11" />
            <circle cx="88" cy="36" r="11" />
          </g>
          {[60, 700, 760].map((x) => (
            <g key={x} fill="#0d0a08">
              <rect x={x} y="170" width="6" height="100" />
              <path d={`M${x + 3} 170 q-40 10 -60 30 M${x + 3} 170 q40 10 60 30 M${x + 3} 170 q-20 -20 -50 -20 M${x + 3} 170 q20 -20 50 -20`} stroke="#0d0a08" strokeWidth="8" fill="none" />
            </g>
          ))}
          <rect y="250" width="800" height="80" fill="url(#la-fog)" opacity="0.6" />
        </g>
      );
    case 'village':
      return (
        <g>
          <rect width="800" height="450" fill="url(#la-day)" />
          <rect y="230" width="800" height="220" fill="#6f7a4a" />
          <path d="M0 360 Q250 330 420 370 T800 350 L800 450 L0 450 Z" fill="#7d9ca0" />
          <path d="M0 375 Q250 345 420 385 T800 365" stroke="#d9e6e0" strokeOpacity="0.5" strokeWidth="3" fill="none" />
          <g>
            <path d="M260 290 L260 200 L400 150 L540 200 L540 290 Z" fill="#8a6a48" />
            <path d="M235 205 L400 135 L565 205 L540 215 L400 160 L260 215 Z" fill="#7a3a26" />
            <rect x="380" y="230" width="40" height="60" fill="#3a2618" />
            {[290, 470].map((x) => (
              <rect key={x} x={x} y="220" width="40" height="30" fill="#e9dcc0" />
            ))}
          </g>
          {[90, 690].map((x) => (
            <g key={x} fill="#2e3a22">
              <rect x={x} y="150" width="8" height="140" fill="#3a2a1c" />
              <path d={`M${x + 4} 150 q-50 10 -80 45 M${x + 4} 150 q50 10 80 45 M${x + 4} 150 q-30 -30 -70 -25 M${x + 4} 150 q30 -30 70 -25`} stroke="#2e3a22" strokeWidth="10" fill="none" />
            </g>
          ))}
          <Person x={430} y={330} s={0.7} />
          <rect y="200" width="800" height="120" fill="url(#la-fog)" opacity="0.45" />
        </g>
      );
    case 'empty_chairs':
      return (
        <g>
          <rect width="800" height="450" fill="#110c09" />
          {[260, 540].map((x) => (
            <path key={x} d={`M${x} 0 L${x - 90} 450 L${x + 90} 450 Z`} fill="url(#la-beam)" />
          ))}
          <rect y="330" width="800" height="120" fill="#2a1c12" />
          <rect x="120" y="300" width="560" height="22" fill="#4a3220" />
          {[260, 540].map((x) => (
            <g key={x} fill="#5a3a22">
              <rect x={x - 32} y="190" width="64" height="95" rx="6" />
              <rect x={x - 38} y="278" width="76" height="18" rx="4" />
              <rect x={x - 32} y="296" width="8" height="40" />
              <rect x={x + 24} y="296" width="8" height="40" />
            </g>
          ))}
          {[150, 200, 330, 380, 420, 470, 600, 650].map((x, i) => (
            <Person key={x} x={x} y={300} s={0.75} peci={i % 2 === 0} fill="#080605" />
          ))}
          <text x="400" y="140" textAnchor="middle" fontSize="64" fontWeight="800" fill="#c7271f" opacity="0.85">
            ?
          </text>
        </g>
      );
    case 'telephone':
      return (
        <g>
          <rect width="800" height="450" fill="#0d0a08" />
          <circle cx="560" cy="120" r="200" fill="url(#la-lamp)" opacity="0.6" />
          <rect y="320" width="800" height="130" fill="#3a2618" />
          <rect y="320" width="800" height="10" fill="#5a3a22" />
          <g transform="translate(340 200)">
            <rect x="0" y="40" width="140" height="90" rx="14" fill="#1a120c" />
            <circle cx="70" cy="85" r="34" fill="#d9c9a6" />
            {Array.from({ length: 10 }).map((_, i) => (
              <circle key={i} cx={70 + Math.cos((i / 10) * Math.PI * 2) * 22} cy={85 + Math.sin((i / 10) * Math.PI * 2) * 22} r="5" fill="#1a120c" />
            ))}
            <rect x="-10" y="18" width="160" height="24" rx="12" fill="#0d0907" />
          </g>
          <path d="M480 290 C560 300 560 360 640 360 S720 330 800 340" stroke="#0d0907" strokeWidth="6" fill="none" />
          <Person x={180} y={480} s={2.4} lean={10} peci fill="#050302" />
        </g>
      );
    case 'typewriter':
      return (
        <g>
          <rect width="800" height="450" fill="#0e0a07" />
          <circle cx="400" cy="200" r="260" fill="url(#la-lamp)" opacity="0.55" />
          <rect y="330" width="800" height="120" fill="#3a2618" />
          <rect x="330" y="110" width="140" height="150" fill="#f6eedb" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x="345" y={130 + i * 18} width={110 - (i % 3) * 25} height="5" fill="#5c4b3e" />
          ))}
          <rect x="250" y="240" width="300" height="100" rx="18" fill="#17110c" />
          <rect x="270" y="228" width="260" height="20" rx="10" fill="#0b0806" />
          {[0, 1, 2].map((r) =>
            Array.from({ length: 10 }).map((_, c) => (
              <circle key={`${r}-${c}`} cx={290 + c * 24 + r * 6} cy={272 + r * 20} r="7" fill="#d9c9a6" />
            )),
          )}
          <Person x={140} y={470} s={2.2} lean={14} fill="#050302" />
          <Person x={680} y={490} s={2.0} lean={-12} peci fill="#050302" />
        </g>
      );
    case 'flag':
      return (
        <g>
          <rect width="800" height="450" fill="url(#la-day)" />
          {Array.from({ length: 10 }).map((_, i) => (
            <path key={i} d={`M420 60 L${i * 90 - 40} 450 L${i * 90} 450 Z`} fill="#fff4d6" opacity="0.12" />
          ))}
          <circle cx="420" cy="60" r="90" fill="url(#la-lamp)" opacity="0.7" />
          <rect x="404" y="70" width="8" height="300" fill="#5a4a2a" />
          <g>
            <path d="M412 80 Q470 72 530 84 L530 118 Q470 106 412 114 Z" fill="#c7271f" />
            <path d="M412 114 Q470 106 530 118 L530 152 Q470 140 412 148 Z" fill="#faf6ee" />
          </g>
          <rect y="330" width="800" height="120" fill="#3b3a26" />
          {Array.from({ length: 22 }).map((_, i) => (
            <Person key={i} x={30 + i * 36} y={420 + (i % 3) * 10} s={0.9 + (i % 2) * 0.1} peci={i % 3 === 0} />
          ))}
        </g>
      );
    case 'photo':
      return (
        <g>
          <rect width="800" height="450" fill="#d8d0c4" />
          <rect y="300" width="800" height="150" fill="#8f877b" />
          <rect x="396" y="60" width="7" height="260" fill="#3b342d" />
          <path d="M403 70 L470 74 L470 104 L403 100 Z" fill="#3b342d" />
          <path d="M403 100 L470 104 L470 134 L403 130 Z" fill="#efe9de" />
          {[250, 300, 340, 470, 520, 580].map((x, i) => (
            <Person key={x} x={x} y={370} s={1.05} peci={i % 2 === 0} fill="#2b2620" />
          ))}
          <rect width="800" height="450" fill="none" stroke="#f4efe6" strokeWidth="28" />
        </g>
      );
    case 'newspaper':
      return (
        <g>
          <rect width="800" height="450" fill="#1a130d" />
          <circle cx="400" cy="200" r="300" fill="url(#la-lamp)" opacity="0.35" />
          {[[-12, 160, 80], [8, 520, 60], [-4, 340, 40]].map(([r, x, y], i) => (
            <g key={i} transform={`rotate(${r} ${x} ${y}) translate(${x} ${y})`}>
              <rect width="240" height="320" fill="#efe6d2" />
              <text x="120" y="50" textAnchor="middle" fontSize="34" fontWeight="900" fill="#1a130d">
                MERDEKA!
              </text>
              <rect x="20" y="66" width="200" height="4" fill="#1a130d" />
              {Array.from({ length: 10 }).map((_, k) => (
                <rect key={k} x="20" y={86 + k * 20} width={200 - (k % 3) * 40} height="7" fill="#b5a88e" />
              ))}
            </g>
          ))}
        </g>
      );
  }
}
