import { useEffect, useState } from 'react';
import type { TransitionDef } from '../../../data/types';
import { MAP_POINTS, MiniMap } from './MiniMap';
import { LatarArt } from './LatarArt';

/** Durasi setiap transisi (ms) sebelum kartu tempat muncul. */
export const TRANSITION_MS = 3400;

/**
 * Transisi antar babak. Setiap jenis memakai benda/suara dari babak sebelumnya
 * untuk membuka babak berikutnya, lalu Jurnal Raka memberi cap tanggal baru.
 */
export function TransitionScene({ def }: { def: TransitionDef }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink">
      <Visual kind={def.kind} />
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-gradient-to-t from-ink/90 via-ink/50 to-transparent px-6 pb-10 pt-24">
        <div className="story-stamp rounded-md bg-paper px-4 py-2 text-center font-display text-xl font-bold text-maroon">
          {def.stamp}
        </div>
        <p className="story-rise max-w-xl text-center font-reading text-base italic leading-relaxed text-paper sm:text-lg" style={{ animationDelay: '500ms' }}>
          {def.caption}
        </p>
      </div>
    </div>
  );
}

function YearCounter({ from, to }: { from: number; to: number }) {
  const [year, setYear] = useState(from);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 2600);
      const eased = 1 - Math.pow(1 - k, 3);
      setYear(Math.round(from + (to - from) * eased));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from, to]);
  return <span>{year}</span>;
}

function Visual({ kind }: { kind: TransitionDef['kind'] }) {
  switch (kind) {
    case 'timewarp_back':
    case 'timewarp_forward': {
      const back = kind === 'timewarp_back';
      return (
        <div className="absolute inset-0 flex items-center justify-center" style={{ background: '#3a2c1f' }}>
          <div
            className="story-swirl absolute h-[160vmax] w-[160vmax] rounded-full opacity-70"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, #c9a36a 0deg 10deg, #6e5034 10deg 20deg, #e6cf9e 20deg 26deg, #4a3624 26deg 36deg)',
            }}
          />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(circle, transparent 10%, rgba(30,20,12,0.85) 70%)' }} />
          <div className="relative font-display text-6xl font-bold text-paper drop-shadow-lg sm:text-8xl">
            {back ? <YearCounter from={2026} to={1945} /> : <YearCounter from={1945} to={2026} />}
          </div>
        </div>
      );
    }
    case 'sound_bridge':
      return (
        <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-[#1b1d2a]">
          {Array.from({ length: 28 }).map((_, i) => (
            <div
              key={i}
              className="story-bar w-2 rounded-full bg-brass sm:w-3"
              style={{ height: `${30 + ((i * 37) % 90)}px`, animationDelay: `${(i % 7) * 90}ms` }}
            />
          ))}
          <div className="story-fade-in absolute top-[22%] text-4xl" style={{ animationDelay: '1.6s' }}>
            🐓
          </div>
        </div>
      );
    case 'street_lamps':
      return (
        <div className="absolute inset-0 bg-gradient-to-b from-[#141826] to-[#2c2a22]">
          <div className="absolute inset-x-0 top-[38%] flex justify-around px-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center" style={{ transform: `scale(${0.6 + i * 0.1})` }}>
                <div className="story-lamp h-6 w-6 rounded-full" style={{ animationDelay: `${300 + i * 380}ms` }} />
                <div className="h-28 w-1.5 bg-[#5c4b3e]" />
              </div>
            ))}
          </div>
          <div className="story-fade-in absolute right-[8%] top-[30%] rounded border-2 border-paper/80 px-3 py-1 font-display text-2xl font-bold text-paper" style={{ animationDelay: '2.4s' }}>
            No. 56
          </div>
        </div>
      );
    case 'wall_clock':
      return (
        <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'radial-gradient(circle, #6b4a2a, #20160e 70%)' }}>
          <div className="relative h-52 w-52 rounded-full border-[10px] border-[#5a3e28] bg-[#f1e4c8] shadow-2xl sm:h-64 sm:w-64">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="absolute left-1/2 top-1/2 h-[46%] w-1 -translate-x-1/2 origin-top" style={{ transform: `rotate(${i * 30}deg)` }}>
                <div className="absolute bottom-0 h-3 w-1 bg-ink" />
              </div>
            ))}
            <div className="story-hand absolute bottom-1/2 left-1/2 -ml-1 h-[38%] w-2 rounded bg-ink" />
            <div className="absolute bottom-1/2 left-1/2 -ml-0.5 h-[28%] w-1 origin-bottom rounded bg-maroon" style={{ transform: 'rotate(0deg)' }} />
            <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" />
          </div>
        </div>
      );
    case 'map_route':
      return (
        <div className="absolute inset-0 overflow-hidden bg-[#2b211a]">
          <div className="absolute inset-0 opacity-45" style={{ filter: 'sepia(0.5)' }}>
            <LatarArt art="rice_field" />
          </div>
          <div className="relative flex h-full flex-col items-center justify-center gap-3 p-6 pb-40">
            <div className="story-rise flex items-center gap-3 font-ui text-xs font-extrabold uppercase tracking-[0.2em] text-paper/90">
              <span className="rounded bg-ink/60 px-2 py-1">Jakarta · 04.00</span>
              <span>→</span>
              <span className="rounded bg-maroon/80 px-2 py-1">Rengasdengklok · ±07.00</span>
            </div>
            <MiniMap className="w-full max-w-2xl rounded-2xl shadow-2xl" vehicle route={{ from: MAP_POINTS.cikini, to: MAP_POINTS.rengasdengklok }} />
            <div className="story-fade-in flex gap-6 text-2xl" style={{ animationDelay: '1.4s' }}>
              <span title="Sawah">🌾</span>
              <span title="Kerbau">🐃</span>
              <span title="Sungai Citarum">🌊</span>
              <span title="Kokok ayam">🐓</span>
            </div>
          </div>
        </div>
      );
    case 'split_screen':
      return (
        <div className="absolute inset-0 flex">
          {/* Kiri: Rengasdengklok, tenang di desa */}
          <div className="relative w-1/2 overflow-hidden border-r-4 border-paper">
            <LatarArt art="village" still />
            <div className="absolute inset-x-0 top-6 flex flex-col items-center gap-1">
              <span className="rounded bg-ink/70 px-3 py-1 font-display text-lg font-bold text-paper sm:text-2xl">Rengasdengklok</span>
              <span className="story-fade-in rounded bg-paper/85 px-2 py-0.5 font-reading text-[11px] italic text-ink sm:text-sm" style={{ animationDelay: '0.8s' }}>
                Soekarno–Hatta menunggu di rumah Djiauw
              </span>
            </div>
          </div>
          {/* Kanan: Jakarta, kursi rapat kosong */}
          <div className="relative w-1/2 overflow-hidden">
            <LatarArt art="empty_chairs" still />
            <div className="absolute inset-x-0 top-6 flex flex-col items-center gap-1">
              <span className="rounded bg-ink/70 px-3 py-1 font-display text-lg font-bold text-paper sm:text-2xl">Jakarta</span>
              <span className="story-fade-in rounded bg-paper/85 px-2 py-0.5 font-reading text-[11px] italic text-ink sm:text-sm" style={{ animationDelay: '1.4s' }}>
                Rapat PPKI pukul 10.00 — kursi ketua kosong
              </span>
            </div>
          </div>
          {/* Jam di tengah: waktu terus berjalan di kedua tempat */}
          <div className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2">
            <div className="relative h-28 w-28 rounded-full border-[6px] border-[#5a3e28] bg-[#f1e4c8] shadow-2xl sm:h-36 sm:w-36">
              <div className="story-hand absolute bottom-1/2 left-1/2 -ml-1 h-[38%] w-2 rounded bg-ink" />
              <div className="absolute bottom-1/2 left-1/2 -ml-0.5 h-[28%] w-1 origin-bottom rounded bg-maroon" style={{ transform: 'rotate(300deg)' }} />
              <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" />
            </div>
          </div>
        </div>
      );
    case 'sunset':
      return <div className="story-sunset absolute inset-0" />;
    case 'door':
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-[#ffdca0]">
          <div className="story-door absolute inset-y-0 left-0 w-1/2 origin-left bg-[#4a3020] shadow-2xl" />
          <div className="story-door absolute inset-y-0 right-0 w-1/2 origin-right bg-[#4a3020] shadow-2xl" />
        </div>
      );
    case 'dawn_window':
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-[#2b211a]">
          <div className="story-dawn relative h-[60%] w-[70%] max-w-xl overflow-hidden rounded-t-[40%] border-[14px] border-[#6b4a33]">
            <div className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-[#6b4a33]" />
            <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-[#6b4a33]" />
          </div>
        </div>
      );
    case 'photo':
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-[#1e1611]">
          <div className="story-zoom-page rotate-[-3deg] bg-[#f4efe6] p-3 pb-10 shadow-2xl">
            <div className="flex h-44 w-64 items-end justify-center gap-3 bg-[#7b7166] p-4 grayscale sm:h-56 sm:w-80">
              <div className="h-32 w-1 bg-[#d8d0c4]" />
            </div>
          </div>
          <div className="story-flash absolute inset-0 bg-white" />
        </div>
      );
    case 'journal':
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-[#3a2c1f]">
          <div className="story-zoom-page h-56 w-80 rounded-r-2xl border-l-[10px] border-maroon bg-paper shadow-2xl sm:h-64 sm:w-96">
            <div className="p-6 font-reading text-sm italic text-sepia">Jurnal Raka</div>
          </div>
        </div>
      );
  }
}
