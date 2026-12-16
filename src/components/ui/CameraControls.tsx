import { useEffect } from 'react';
import { Eye, LocateFixed, ZoomIn, ZoomOut } from 'lucide-react';
import { getActiveRoom, isGamePaused, useGameStore } from '../../store/useGameStore';
import { resetCameraView, setFirstPerson, useCamMode, zoomCamera } from '../../store/cameraView';

/**
 * Tombol kamera di sisi kanan layar: zoom masuk/keluar, reset ke setelan bawaan,
 * dan pandangan orang pertama. Keyboard: + / − zoom, V orang pertama, C reset.
 */
export function CameraControls() {
  const room = useGameStore(getActiveRoom);
  const paused = useGameStore(isGamePaused);
  const fpv = useCamMode((s) => s.fpv);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = useGameStore.getState();
      if (st.screen !== 'playing' || isGamePaused(st) || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (getActiveRoom(st)?.mechanic.type === 'drive') return;
      if (e.code === 'KeyV') setFirstPerson(!useCamMode.getState().fpv);
      else if (e.code === 'KeyC') resetCameraView();
      else if (e.code === 'Equal' || e.code === 'NumpadAdd') zoomCamera(0.85);
      else if (e.code === 'Minus' || e.code === 'NumpadSubtract') zoomCamera(1 / 0.85);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!room || paused || room.mechanic.type === 'drive') return null;
  const btn =
    'flex h-10 w-10 items-center justify-center rounded-full border border-sepialine bg-paper/90 text-forest shadow-archive transition enabled:hover:border-forest enabled:hover:bg-forest-light disabled:opacity-40';
  return (
    <div className="cam-controls pointer-events-auto absolute right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-2" aria-label="Kontrol kamera">
      <button className={btn} onClick={() => zoomCamera(0.8)} disabled={fpv} title="Perbesar (+)" aria-label="Perbesar kamera">
        <ZoomIn className="h-5 w-5" />
      </button>
      <button className={btn} onClick={() => zoomCamera(1.25)} disabled={fpv} title="Perkecil (−)" aria-label="Perkecil kamera">
        <ZoomOut className="h-5 w-5" />
      </button>
      <button
        className={`${btn} ${fpv ? '!border-forest !bg-forest !text-paper' : ''}`}
        onClick={() => setFirstPerson(!fpv)}
        aria-pressed={fpv}
        title={fpv ? 'Kembali ke kamera atas (V)' : 'Pandangan orang pertama (V)'}
        aria-label="Pandangan orang pertama"
      >
        <Eye className="h-5 w-5" />
      </button>
      <button className={btn} onClick={() => resetCameraView()} title="Reset kamera (C)" aria-label="Reset kamera">
        <LocateFixed className="h-5 w-5" />
      </button>
    </div>
  );
}
