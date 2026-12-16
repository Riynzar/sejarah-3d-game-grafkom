import { useState } from 'react';
import { Keyboard, Smartphone } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { GameDialog } from './GameDialog';

const keys = [
  ['WASD / Panah', 'Berjalan'],
  ['Spasi / E', 'Berinteraksi'],
  ['F', 'Lempar batu'],
  ['B', 'Buka arsip'],
  ['Drag mouse', 'Memutar kamera'],
  ['Scroll / + −', 'Zoom kamera'],
  ['V', 'Pandangan orang pertama'],
  ['C', 'Reset kamera'],
];
const touch = [
  ['Joystick', 'Berjalan'],
  ['Aksi', 'Berinteraksi'],
  ['Batu', 'Alihkan perhatian'],
  ['Arsip', 'Buka arsip sejarah'],
  ['Jurnal', 'Lihat catatan perjalanan'],
  ['Geser layar', 'Memutar kamera'],
  ['Cubit / + −', 'Zoom kamera'],
];

export function ControlGuide({ pc, mobile }: {
  pc: readonly (readonly string[])[];
  mobile: readonly (readonly string[])[];
}) {
  const [phone, setPhone] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  return (
    <>
      <div className="mt-4 flex border-b border-sepialine">
        <button className="guide-tab" aria-pressed={!phone} onClick={() => setPhone(false)}>
          <Keyboard size={18} /> Keyboard
        </button>
        <button className="guide-tab" aria-pressed={phone} onClick={() => setPhone(true)}>
          <Smartphone size={18} /> Layar sentuh
        </button>
      </div>
      <dl className="divide-y divide-sepialine/60">
        {(phone ? mobile : pc).map(([key, action], i) => (
          <div key={i} className="flex items-center justify-between gap-3 py-3">
            <dt className="kbd">{key}</dt>
            <dd className="text-right">{action}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function GlobalControlsModal({ onPlay, onDismiss }: { onPlay?: () => void; onDismiss?: () => void }) {
  const open = useGameStore((s) => s.showGlobalControls);
  const close = useGameStore((s) => s.closeGlobalControls);
  if (!open) return null;

  function dismiss() {
    close();
    onDismiss?.();
  }

  return (
    <GameDialog title="panduan" onClose={dismiss} className="max-w-md">
      <div className="dialog-body">
        <h2 className="page-title pr-9">Cara bermain</h2>
        <ControlGuide pc={keys} mobile={touch} />
      </div>
      <footer className="dialog-footer">
        <button className="btn-primary w-full" onClick={() => { dismiss(); onPlay?.(); }}>
          {onPlay ? 'Mulai bermain' : 'Mengerti'}
        </button>
      </footer>
    </GameDialog>
  );
}
