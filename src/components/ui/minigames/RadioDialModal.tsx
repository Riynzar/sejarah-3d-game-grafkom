import { useEffect, useRef, useState } from 'react';
import { Radio, X } from 'lucide-react';
import { sfx } from '../../../audio/sfx';
import { setRadio, stopRadio } from '../../../audio/engine';
import { speak } from '../../../audio/voice';
import { getActiveRoom, useGameStore } from '../../../store/useGameStore';

const LOCK_SECONDS = 1.1;

/** Samarkan teks siaran sesuai kekuatan sinyal. */
function garble(text: string, strength: number, seed: number) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const r = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233)) % 1;
    out += ch === ' ' || r < strength ? ch : '▒';
  }
  return out;
}

/**
 * Minigame putar frekuensi radio (seperti membuka brankas):
 * putar kenop sampai sinyal penuh, tahan sebentar sampai "klik", lalu cari stasiun berikutnya.
 * Desis makin pelan dan suara siaran makin jelas saat frekuensi mendekati sasaran.
 */
export function RadioDialModal() {
  const open = useGameStore((s) => s.puzzle.open);
  const room = useGameStore(getActiveRoom);
  const closePuzzle = useGameStore((s) => s.closePuzzle);
  const solvePuzzle = useGameStore((s) => s.solvePuzzle);
  const cfg = room?.mechanic.type === 'stealth_tune' ? room.mechanic.dial : undefined;

  const [freq, setFreq] = useState(10);
  const [locked, setLocked] = useState(0);
  const [hold, setHold] = useState(0);
  const [seed, setSeed] = useState(1);
  const knob = useRef<HTMLDivElement>(null);
  const drag = useRef<{ angle: number } | null>(null);

  const done = !!cfg && locked >= cfg.stations.length;
  const target = cfg?.stations[Math.min(locked, (cfg?.stations.length ?? 1) - 1)] ?? 50;
  const strength = done ? 1 : Math.max(0, 1 - Math.abs(freq - target) / 9);

  // Audio desis/siaran mengikuti kekuatan sinyal
  useEffect(() => {
    if (!open || !cfg) return;
    setRadio(1, done ? 1 : strength * 0.9);
  }, [open, cfg, strength, done]);

  useEffect(() => {
    if (!open) return;
    return () => stopRadio();
  }, [open]);

  // Tahan di sinyal kuat → stasiun terkunci
  const strengthRef = useRef(0);
  useEffect(() => {
    strengthRef.current = strength;
  }, [strength]);
  const holdRef = useRef(0);
  useEffect(() => {
    if (!open || !cfg || done) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.5, (now - last) / 1000);
      last = now;
      setSeed((s) => s + 1);
      if (strengthRef.current < 0.9) holdRef.current = 0;
      else holdRef.current += dt;
      if (holdRef.current >= LOCK_SECONDS) {
        holdRef.current = 0;
        sfx.success();
        setLocked((l) => l + 1);
      }
      setHold(holdRef.current);
    }, 100);
    return () => clearInterval(id);
  }, [open, cfg, done]);

  useEffect(() => {
    if (!open || !cfg) return;
    useGameStore.getState().setProgress(0.5 + (0.5 * locked) / cfg.stations.length, `${locked}/${cfg.stations.length} stasiun`);
    if (locked >= cfg.stations.length && cfg.voice) speak(cfg.voice, 'radio', { volume: 0.9 });
  }, [open, cfg, locked]);

  // Keyboard: A/D atau ←/→ memutar kenop (Shift = cepat)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 3 : 0.6;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') turn(-step);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') turn(step);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open || !cfg) return null;

  function turn(delta: number) {
    setFreq((f) => {
      const n = Math.max(0, Math.min(100, f + delta));
      if (Math.floor(n / 2) !== Math.floor(f / 2)) sfx.tick();
      return n;
    });
  }

  const angleOf = (e: React.PointerEvent) => {
    const r = knob.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };

  const broadcastIdx = Math.min(locked, cfg.broadcast.length - 1);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/65 p-3 backdrop-blur-[2px] animate-fadeIn sm:p-4">
      <div className="archive-sheet relative flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden animate-riseIn">
        <header className="shrink-0 border-b border-sepialine px-5 pb-3 pt-4 pr-14 sm:px-6">
          <button type="button" onClick={closePuzzle} aria-label="Tutup" className="btn-round absolute right-3 top-3 h-9 w-9">
            <X className="h-4 w-4" />
          </button>
          <div className="eyebrow flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5" /> Radio Tabung · Gelombang Pendek
          </div>
          <p className="mt-1 font-reading text-sm text-ink">
            {done
              ? 'Siaran tertangkap jelas!'
              : `Putar kenop sampai sinyal penuh, lalu tahan sebentar. Stasiun ${locked + 1} dari ${cfg.stations.length}.`}
          </p>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {/* Skala frekuensi */}
          <div className="relative h-14 overflow-hidden rounded-xl border-4 border-[#5a3e28] bg-[#e8c779] shadow-inner">
            {Array.from({ length: 51 }).map((_, i) => (
              <div
                key={i}
                className="absolute bottom-0 w-px bg-[#5a3e28]"
                style={{ left: `${i * 2}%`, height: i % 5 === 0 ? '45%' : '22%' }}
              />
            ))}
            {[0, 20, 40, 60, 80, 100].map((v) => (
              <span key={v} className="absolute top-1 -translate-x-1/2 font-mono text-[10px] font-bold text-[#5a3e28]" style={{ left: `${v}%` }}>
                {v}
              </span>
            ))}
            <div className="absolute inset-y-0 w-1 -translate-x-1/2 bg-maroon shadow" style={{ left: `${freq}%` }} />
          </div>

          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-center">
            {/* Kenop */}
            <div
              ref={knob}
              className="relative h-36 w-36 shrink-0 cursor-grab touch-none select-none rounded-full border-[6px] border-[#3b2a1c] bg-[radial-gradient(circle_at_35%_30%,#a8805a,#5a3e28)] shadow-2xl active:cursor-grabbing"
              style={{ transform: `rotate(${freq * 3.2}deg)` }}
              onPointerDown={(e) => {
                (e.target as HTMLElement).setPointerCapture(e.pointerId);
                drag.current = { angle: angleOf(e) };
              }}
              onPointerMove={(e) => {
                if (!drag.current) return;
                const a = angleOf(e);
                let d = a - drag.current.angle;
                if (d > 180) d -= 360;
                if (d < -180) d += 360;
                drag.current.angle = a;
                turn(d / 6);
              }}
              onPointerUp={() => (drag.current = null)}
              onWheel={(e) => turn(e.deltaY > 0 ? -0.8 : 0.8)}
              aria-label="Kenop frekuensi"
            >
              <div className="absolute left-1/2 top-2 h-8 w-2 -translate-x-1/2 rounded-full bg-paper" />
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="absolute left-1/2 top-1/2 h-1/2 w-0.5 origin-top -translate-x-1/2" style={{ transform: `rotate(${i * 30}deg)` }}>
                  <div className="absolute bottom-0 h-2 w-0.5 bg-[#2b211a]" />
                </div>
              ))}
            </div>

            <div className="w-full min-w-0 flex-1">
              {/* Meter sinyal */}
              <div className="flex items-end gap-1">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-sm transition-colors ${strength * 10 > i ? (strength > 0.9 ? 'bg-success' : 'bg-brass') : 'bg-sepialine/50'}`}
                    style={{ height: 8 + i * 3 }}
                  />
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[10px] font-extrabold uppercase tracking-wider text-sepia">
                <span>Sinyal</span>
                <span>{Math.round(strength * 100)}%</span>
              </div>
              {!done && strength > 0.9 && (
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sepialine/50">
                  <div className="h-full bg-success" style={{ width: `${(hold / LOCK_SECONDS) * 100}%` }} />
                </div>
              )}
              <div className="mt-3 flex gap-2">
                <button type="button" className="btn-primary flex-1 py-2 text-xs" onPointerDown={() => turn(-1.5)}>
                  ◀ Putar kiri
                </button>
                <button type="button" className="btn-primary flex-1 py-2 text-xs" onPointerDown={() => turn(1.5)}>
                  Putar kanan ▶
                </button>
              </div>
              <p className="mt-1.5 text-center text-[10px] font-bold text-sepia">Seret kenop · A/D atau ←/→ · Shift = cepat</p>
            </div>
          </div>

          {/* Teks siaran */}
          <div className="mt-4 rounded-xl border border-sepialine bg-[#1e1a14] px-4 py-3 font-mono text-[13px] leading-relaxed text-[#e8d9b0]">
            {cfg.broadcast.slice(0, broadcastIdx).map((b, i) => (
              <div key={i}>{b}</div>
            ))}
            <div>{done ? cfg.broadcast[broadcastIdx] : garble(cfg.broadcast[broadcastIdx], strength * strength, seed)}</div>
          </div>
        </div>

        {done && (
          <footer className="shrink-0 border-t border-sepialine bg-cream/60 px-5 py-3 sm:px-6">
            <button
              type="button"
              autoFocus
              onClick={() => {
                stopRadio();
                setLocked(0);
                setFreq(10);
                solvePuzzle();
              }}
              className="btn-chunky w-full py-2.5 text-sm"
            >
              Matikan radio & sembunyikan
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}
