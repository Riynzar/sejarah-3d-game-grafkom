import { useEffect, useRef, useState } from 'react';
import { Hand, Sparkles } from 'lucide-react';
import { input, pressTouchAction, pressTouchSecondary } from '../../store/inputState';
import { getActiveRoom, isGamePaused, useGameStore } from '../../store/useGameStore';

const MAX_RADIUS = 44;

function detectTouchDevice() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );
}

/**
 * Kontrol layar sentuh untuk perangkat Mobile:
 * - Kiri bawah: Virtual Joystick.
 * - Kanan bawah: Tombol Aksi Utama (tekan / tahan).
 * - Di atas Tombol Aksi: Tombol Aksi Sekunder (mis. lempar batu distraksi di Room 3).
 */
export function MobileControls() {
  const [isTouch, setIsTouch] = useState(detectTouchDevice);
  const room = useGameStore(getActiveRoom);
  const paused = useGameStore(isGamePaused);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const onChange = () => setIsTouch(detectTouchDevice());
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  if (!isTouch || paused || !room) return null;

  return <TouchControlsPad hasSecondary={room.mechanic.type === 'stealth_escort'} />;
}

function TouchControlsPad({ hasSecondary }: { hasSecondary: boolean }) {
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
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between p-5 pb-6 select-none">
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
        className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-full border-2 border-sepialine bg-paper/70 shadow-archive backdrop-blur-sm"
      >
        <div className="h-10 w-10 rounded-full border border-sepialine/70" />
        <div
          className="absolute h-12 w-12 rounded-full border-2 border-maroon-dark bg-maroon/90 shadow-md"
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
            aria-label="Aksi Sekunder — Lempar Batu"
            className="flex h-14 w-14 touch-none flex-col items-center justify-center rounded-full border-2 border-brass-dark bg-brass text-paper shadow-archive active:scale-95"
          >
            <Sparkles className="h-4 w-4" />
            <span className="text-[10px] font-bold leading-tight">Batu</span>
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
          className={`flex h-20 w-20 touch-none flex-col items-center justify-center rounded-full border-2 border-maroon-dark text-paper shadow-archive transition-transform ${
            actionDown ? 'scale-95 bg-maroon-dark' : 'bg-maroon'
          }`}
        >
          <Hand className="h-5 w-5" />
          <span className="mt-0.5 text-xs font-bold tracking-wide">AKSI</span>
        </button>
      </div>
    </div>
  );
}
