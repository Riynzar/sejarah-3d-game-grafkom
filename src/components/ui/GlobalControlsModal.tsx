import { useState } from 'react';
import { BookOpen, Gamepad2, Hand, Keyboard, Move, Smartphone, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

/**
 * POPUP KONTROL AWAL (PC & Mobile) — Ringkas: Ikon/Tombol + 2–3 kata.
 * Muncul otomatis setiap kali pengguna membuka webgame.
 */
export function GlobalControlsModal() {
  const open = useGameStore((s) => s.showGlobalControls);
  const close = useGameStore((s) => s.closeGlobalControls);
  const screen = useGameStore((s) => s.screen);
  const [tab, setTab] = useState<'pc' | 'mobile'>('pc');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-[2px] animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="panduan-kontrol-judul"
    >
      <div className="archive-panel relative w-full max-w-lg p-5 sm:p-6 animate-riseIn">
        <button
          type="button"
          onClick={close}
          aria-label="Tutup kontrol"
          className="btn-round absolute right-3.5 top-3.5 h-9 w-9"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-maroon text-paper">
            <Gamepad2 className="h-5 w-5" />
          </span>
          <h2 id="panduan-kontrol-judul" className="font-display text-2xl font-extrabold text-ink">
            Kontrol Game
          </h2>
        </div>

        {/* Tab untuk layar sempit */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:hidden">
          <button
            type="button"
            onClick={() => setTab('pc')}
            className={`flex items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 py-2 text-xs font-extrabold ${
              tab === 'pc'
                ? 'border-maroon-dark bg-maroon text-paper'
                : 'border-sepialine bg-cream text-ink'
            }`}
          >
            <Keyboard className="h-4 w-4" />
            PC
          </button>
          <button
            type="button"
            onClick={() => setTab('mobile')}
            className={`flex items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 py-2 text-xs font-extrabold ${
              tab === 'mobile'
                ? 'border-maroon-dark bg-maroon text-paper'
                : 'border-sepialine bg-cream text-ink'
            }`}
          >
            <Smartphone className="h-4 w-4" />
            Mobile
          </button>
        </div>

        {/* Dua kolom ringkas (Ikon/Tombol + 2–3 kata) */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className={`${tab === 'pc' ? 'block' : 'hidden'} sm:block rounded-xl border-2 border-sepialine bg-cream/75 p-3.5`}>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-maroon">
              <Keyboard className="h-4 w-4" />
              <span>PC</span>
            </div>
            <ul className="space-y-2.5 text-xs font-bold text-ink">
              <li className="flex items-center justify-between gap-2">
                <span className="kbd">WASD / Panah</span>
                <span>Gerak</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="kbd">SPASI / E</span>
                <span>Aksi</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="kbd">F</span>
                <span>Lempar Batu</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="kbd">B</span>
                <span>Buka Arsip</span>
              </li>
            </ul>
          </div>

          <div className={`${tab === 'mobile' ? 'block' : 'hidden'} sm:block rounded-xl border-2 border-sepialine bg-cream/75 p-3.5`}>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-maroon">
              <Smartphone className="h-4 w-4" />
              <span>Mobile</span>
            </div>
            <ul className="space-y-2.5 text-xs font-bold text-ink">
              <li className="flex items-center justify-between gap-2">
                <span className="kbd inline-flex items-center gap-1">
                  <Move className="h-3.5 w-3.5 text-maroon" /> Joystick
                </span>
                <span>Gerak</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="kbd inline-flex items-center gap-1">
                  <Hand className="h-3.5 w-3.5 text-maroon" /> AKSI
                </span>
                <span>Interaksi</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="kbd inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-brass-dark" /> Batu
                </span>
                <span>Distraksi</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="kbd inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-maroon" /> Buku
                </span>
                <span>Buka Arsip</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-5">
          <button type="button" onClick={close} className="btn-chunky w-full py-3 text-sm">
            {screen === 'hub' ? 'SIAP MAIN!' : 'LANJUT'}
          </button>
        </div>
      </div>
    </div>
  );
}
