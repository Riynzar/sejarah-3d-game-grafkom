import { useEffect, useRef, useState } from 'react';
import { Hand, Mountain, Sparkles } from 'lucide-react';
import { input, pressTouchAction, pressTouchSecondary } from '../../store/inputState';
import { getActiveRoom, isGamePaused, useGameStore } from '../../store/useGameStore';
import { useTouchDevice } from './useTouchDevice';

const MAX_RADIUS = 44;

export function MobileControls() {
  const isTouch = useTouchDevice();
  const room = useGameStore(getActiveRoom);
  const paused = useGameStore(isGamePaused);
  if (!isTouch || paused || !room) return null;

  const t = room.mechanic.type;
  return <TouchControlsPad hasSecondary={t === 'stealth_escort' || t === 'drive'} secondaryLabel={t === 'drive' ? 'Lampu' : 'Batu'} />;
}

function TouchControlsPad({ hasSecondary, secondaryLabel }: { hasSecondary: boolean; secondaryLabel: string }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [actionDown, setActionDown] = useState(false);
  const pointerId = useRef<number | null>(null);
  const padRef = useRef<HTMLDivElement>(null);

  // Bersihkan status input sentuh saat pad di-unmount (mis. modal muncul)
  useEffect(() => {
    return () => {
      input.joyX = 0;
      input.joyZ = 0;
      pressTouchAction(false);
    };
  }, []);

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    input.joyX = dx / MAX_RADIUS;
    input.joyZ = dy / MAX_RADIUS;
  };

  const resetStick = () => {
    pointerId.current = null;
    setKnob({ x: 0, y: 0 });
    input.joyX = 0;
    input.joyZ = 0;
  };

  return (
    <div className="touch-pad pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between select-none">
      {/* Virtual Joystick (Kiri Bawah) */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          if (pointerId.current !== null) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pointerId.current = e.pointerId;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (pointerId.current !== e.pointerId) return;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (pointerId.current === e.pointerId) resetStick();
        }}
        onPointerCancel={(e) => {
          if (pointerId.current === e.pointerId) resetStick();
        }}
        aria-label="Joystick Virtual"
        className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-full border-2 border-sepialine bg-paper/70 shadow-archive"
      >
        <div className="h-10 w-10 rounded-full border border-sepialine/70" />
        <div
          className="absolute h-12 w-12 rounded-full border-2 border-forest-dark bg-forest/90 shadow-md"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Tombol Aksi Sekunder & Aksi Utama (Kanan Bawah) */}
      <div className="pointer-events-auto flex flex-col items-end gap-3">
        {hasSecondary && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              pressTouchSecondary();
            }}
            aria-label={`Aksi Sekunder — ${secondaryLabel}`}
            className="flex h-14 w-14 touch-none flex-col items-center justify-center rounded-full border-2 border-brass-dark bg-paper text-ink shadow-archive active:scale-95"
          >
            {secondaryLabel === 'Batu' ? <Mountain className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            <span className="text-sm font-bold leading-tight">{secondaryLabel}</span>
          </button>
        )}

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setActionDown(true);
            pressTouchAction(true);
          }}
          onPointerUp={() => {
            setActionDown(false);
            pressTouchAction(false);
          }}
          onPointerCancel={() => {
            setActionDown(false);
            pressTouchAction(false);
          }}
          aria-label="Tombol Aksi Utama"
          className={`flex h-20 w-20 touch-none flex-col items-center justify-center rounded-full border-2 border-forest-dark text-paper shadow-archive transition-transform ${
            actionDown ? 'scale-95 bg-forest-dark' : 'bg-forest'
          }`}
        >
          <Hand className="h-5 w-5" />
          <span className="mt-0.5 text-base font-bold">Aksi</span>
        </button>
      </div>
    </div>
  );
}
