import { Keyboard, Play, Smartphone, Sparkles } from 'lucide-react';
import { getActiveRoom, useGameStore } from '../../store/useGameStore';

/**
 * POPUP KONTROL MEKANIK BARU — Super ringkas (Ikon/Tombol + 2–3 kata).
 * Muncul otomatis saat pertama kali menemui mekanik baru di sesi ini.
 */
export function MechanicControlHint() {
  const show = useGameStore((s) => s.showMechanicHint);
  const close = useGameStore((s) => s.closeMechanicHint);
  const room = useGameStore(getActiveRoom);

  if (!show || !room) return null;
  const { controlHint } = room;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-[2px] animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mekanik-baru-judul"
    >
      <div className="archive-panel w-full max-w-md p-5 sm:p-6 animate-riseIn">
        <div className="eyebrow flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Mekanik Baru</span>
        </div>
        <h2 id="mekanik-baru-judul" className="mt-0.5 font-display text-2xl font-extrabold text-ink">
          {controlHint.mechanicName}
        </h2>
        <p className="mt-1 text-xs font-bold text-sepia">{controlHint.summary}</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border-2 border-sepialine bg-cream/75 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-maroon">
              <Keyboard className="h-3.5 w-3.5" />
              <span>PC</span>
            </div>
            <ul className="space-y-2 text-xs font-bold text-ink">
              {controlHint.pcInstruction.map(([key, action], i) => (
                <li key={i} className="flex items-center justify-between gap-2">
                  <span className="kbd shrink-0">{key}</span>
                  <span className="text-right">{action}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border-2 border-sepialine bg-cream/75 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-maroon">
              <Smartphone className="h-3.5 w-3.5" />
              <span>Mobile</span>
            </div>
            <ul className="space-y-2 text-xs font-bold text-ink">
              {controlHint.mobileInstruction.map(([btn, action], i) => (
                <li key={i} className="flex items-center justify-between gap-2">
                  <span className="kbd shrink-0">{btn}</span>
                  <span className="text-right">{action}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5">
          <button type="button" onClick={close} className="btn-chunky w-full py-3 text-sm">
            <Play className="h-4 w-4 fill-current" />
            <span>MULAI!</span>
          </button>
        </div>
      </div>
    </div>
  );
}
