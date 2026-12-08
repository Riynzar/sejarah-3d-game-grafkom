import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  Flag,
  HelpCircle,
  Radio,
  RotateCcw,
  ScrollText,
  Shield,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { MechanicType } from '../../data/types';
import { runtime } from '../../store/runtime';
import { Hotbar } from './story/Hotbar';
import { fmtName, getActiveEvent, getActiveRoom, useGameStore } from '../../store/useGameStore';

function MechanicIcon({ type }: { type: MechanicType }) {
  switch (type) {
    case 'stealth_tune':
      return <Radio className="h-3.5 w-3.5 shrink-0 text-maroon" />;
    case 'stealth_escort':
      return <Shield className="h-3.5 w-3.5 shrink-0 text-maroon" />;
    case 'puzzle_assemble':
      return <FileText className="h-3.5 w-3.5 shrink-0 text-maroon" />;
    case 'rhythm_action':
      return <Flag className="h-3.5 w-3.5 shrink-0 text-maroon" />;
    default:
      return <ScrollText className="h-3.5 w-3.5 shrink-0 text-maroon" />;
  }
}

/**
 * HUD minimalis dalam game:
 * - Kiri atas: badge Stage (`Room X/Y`) + progress bar kecil dengan ikon (tanpa paragraf instruksi).
 * - Kanan atas: tombol ikon bulat Buku (Arsip), `?` (Kontrol), Ulang, Suara.
 * - Bawah tengah: badge aksi singkat & meter ritme.
 */
export function GameHUD() {
  const event = useGameStore(getActiveEvent);
  const room = useGameStore(getActiveRoom);
  const roomIndex = useGameStore((s) => s.roomIndex);
  const roomPhase = useGameStore((s) => s.roomPhase);
  const progress = useGameStore((s) => s.progress);
  const progressNote = useGameStore((s) => s.progressNote);
  const inspectPrompt = useGameStore((s) => s.inspectPrompt);
  const interactPrompt = useGameStore((s) => s.interactPrompt);
  const toast = useGameStore((s) => s.toast);
  const muted = useGameStore((s) => s.muted);
  const inSequence = useGameStore((s) => s.seqQueue.length > 0);
  const playerName = useGameStore((s) => s.playerName);
  const openJournal = useGameStore((s) => s.openJournal);

  const exitToHub = useGameStore((s) => s.exitToHub);
  const openReading = useGameStore((s) => s.openReading);
  const openGlobalControls = useGameStore((s) => s.openGlobalControls);
  const restartRoom = useGameStore((s) => s.restartRoom);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const nextRoom = useGameStore((s) => s.nextRoom);

  if (!event || !room || inSequence) return null;
  const who = room.playerIsRaka ? playerName : room.playerName;

  const pct = Math.round(progress * 100);
  const isLastRoom = roomIndex >= event.rooms.length - 1;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 sm:p-4">
      {/* Baris atas super ringkas */}
      <div className="flex items-start justify-between gap-2">
        {/* Badge Stage + Progress Bar Kecil */}
        <div className="pointer-events-auto archive-panel w-56 bg-paper/95 px-3 py-2 backdrop-blur-sm sm:w-64">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exitToHub}
              title="Kembali ke Lobby"
              aria-label="Kembali ke Lobby"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-sepialine border-b-2 bg-cream text-ink transition-colors hover:bg-[#E2D7C4]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="shrink-0 rounded-md bg-maroon px-1.5 py-0.5 font-ui text-[10px] font-extrabold text-paper">
                  {room.babak ?? `Room ${roomIndex + 1}/${event.rooms.length}`}
                </span>
                <span className="truncate font-display text-xs font-bold text-ink sm:text-sm">{room.title}</span>
              </div>
              <div className="mt-0.5 truncate text-[10px] font-bold text-sepia">
                {room.dateLabel} · <span className="text-maroon">{who}</span>
              </div>
            </div>
          </div>

          {/* Progress bar ringkas + ikon */}
          <div className="mt-2 flex items-center gap-2">
            <MechanicIcon type={room.mechanic.type} />
            <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-sepialine bg-cream">
              <div
                className={`h-full transition-all duration-150 ${
                  roomPhase === 'cleared' ? 'bg-success' : 'bg-gradient-to-r from-maroon to-brass'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className={`shrink-0 text-[11px] font-extrabold ${roomPhase === 'cleared' ? 'text-success' : 'text-ink'}`}>
              {roomPhase === 'cleared' ? '✓' : progressNote || `${pct}%`}
            </span>
          </div>

          <p className="mt-1.5 font-reading text-[11px] leading-snug text-ink">{fmtName(room.objective, playerName)}</p>

        </div>

        {/* Tombol Ikon Kanan Atas */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={openReading}
            title="Arsip Sejarah (B)"
            aria-label="Arsip Sejarah"
            className="inline-flex h-11 items-center gap-1.5 rounded-full border-2 border-maroon-dark border-b-4 bg-maroon px-3.5 text-xs font-extrabold text-paper shadow-archive transition-all hover:bg-[#9C2B2B] active:translate-y-0.5 active:border-b-2"
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Arsip</span>
          </button>

          <button
            type="button"
            onClick={openJournal}
            title="Jurnal"
            aria-label="Jurnal"
            className="btn-round"
          >
            <ScrollText className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={openGlobalControls}
            title="Kontrol (?)"
            aria-label="Kontrol"
            className="btn-round"
          >
            <HelpCircle className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={restartRoom}
            title="Ulang Stage"
            aria-label="Ulang Stage"
            className="btn-round"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleMute}
            title={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
            aria-label={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
            className="btn-round"
          >
            {muted ? <VolumeX className="h-4 w-4 text-sepia" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Baris bawah tengah: toast, ritme, badge aksi singkat */}
      <div className="mb-2 flex flex-col items-center gap-2 sm:mb-3">
        {toast && (
          <div
            key={toast.id}
            className={`rounded-xl border-2 border-b-4 px-4 py-1.5 text-xs font-extrabold shadow-archive animate-riseIn sm:text-sm ${
              toast.tone === 'danger'
                ? 'border-maroon-dark bg-danger text-paper'
                : toast.tone === 'success'
                  ? 'border-[#1E4E2B] bg-success text-paper'
                  : 'border-sepialine bg-paper/95 text-ink'
            }`}
          >
            {toast.text}
          </div>
        )}

        <RhythmMeter />

        {(inspectPrompt ?? interactPrompt) && roomPhase === 'playing' && (
          <div className="rounded-xl border-2 border-brass-dark border-b-4 bg-paper/95 px-4 py-1.5 text-xs font-extrabold text-ink shadow-archive sm:text-sm">
            {inspectPrompt ?? interactPrompt}
          </div>
        )}

        <Hotbar />

        {roomPhase === 'cleared' && (
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border-2 border-success border-b-4 bg-paper/95 px-3.5 py-2 shadow-archive animate-riseIn">
            <CheckCircle2 className="h-5 w-5 text-success" />
            <span className="text-xs font-extrabold text-success sm:text-sm">Stage Selesai!</span>
            <button type="button" onClick={nextRoom} className="btn-primary py-1.5 text-xs">
              <span>{isLastRoom ? 'Selesai' : 'Lanjut'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Pengukur ritme 60fps untuk upacara bendera (Room 6). */
function RhythmMeter() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const r = runtime.rhythm;
      if (wrapRef.current) {
        wrapRef.current.style.display = r.active ? 'block' : 'none';
        if (r.active) {
          wrapRef.current.style.borderColor =
            r.flash > 0 ? (r.flashGood ? '#2E6F40' : '#A82424') : '#C8B8A2';
        }
      }
      if (r.active && zoneRef.current && markerRef.current) {
        zoneRef.current.style.left = `${r.zoneStart * 100}%`;
        zoneRef.current.style.width = `${r.zoneWidth * 100}%`;
        markerRef.current.style.left = `${r.marker * 100}%`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={wrapRef}
      style={{ display: 'none' }}
      className="archive-panel w-72 max-w-[85vw] bg-paper/95 px-4 py-2.5 shadow-archive sm:w-80"
    >
      <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold">
        <span className="text-ink">Ritme Bendera</span>
        <span className="text-success">[SPASI / E] Zona Hijau</span>
      </div>
      <div className="relative h-5 w-full overflow-hidden rounded-lg border-2 border-sepialine bg-cream">
        <div
          ref={zoneRef}
          className="absolute bottom-0 top-0 bg-success/80"
          style={{ left: '40%', width: '20%' }}
        />
        <div
          ref={markerRef}
          className="absolute bottom-0 top-0 w-2 -translate-x-1/2 rounded bg-maroon shadow"
          style={{ left: '0%' }}
        />
      </div>
    </div>
  );
}
