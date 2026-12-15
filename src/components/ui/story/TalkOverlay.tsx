import { useEffect } from 'react';
import { Landmark, X } from 'lucide-react';
import type { Closeup } from '../../../data/types';
import { clearQueuedInput } from '../../../store/inputState';
import { useGameStore } from '../../../store/useGameStore';
import { LatarArt } from './LatarArt';
import { CutsceneStepView } from './SequenceOverlay';

/** Tampilan dekat benda: dokumen bertulisan, foto, atau benda. */
export function CloseupPanel({ closeup }: { closeup: Closeup }) {
  if (closeup.kind === 'document') {
    const font = closeup.style === 'hand' ? 'font-display text-xl italic' : 'text-base';
    return (
      <div className="archive-sheet story-zoom-page max-h-full w-full max-w-md overflow-y-auto p-5">
        <div className="mb-2 text-center font-bold text-forest">{closeup.title}</div>
        <div className={`whitespace-pre-wrap text-ink ${font}`}>{closeup.text}</div>
      </div>
    );
  }
  if (closeup.kind === 'photo') {
    return (
      <div className="story-zoom-page archive-sheet max-h-full w-full max-w-sm overflow-auto p-3">
        <div className="aspect-video overflow-hidden" style={{ filter: 'grayscale(1) contrast(1.1) sepia(0.25)' }}>
          <LatarArt art={closeup.art} />
        </div>
        <div className="pt-2 text-center text-base italic text-sepia">{closeup.caption}</div>
      </div>
    );
  }
  return (
    <div className="story-zoom-page flex flex-col items-center gap-2">
      <div className="archive-panel flex flex-col items-center gap-3 p-5">
        {closeup.icon === '🗿' ? <Landmark size={52} className="text-forest" /> : <span className="text-5xl">{closeup.icon}</span>}
      </div>
      <div className="rounded-md bg-ink/90 px-3 py-1 text-base text-paper">{closeup.caption}</div>
    </div>
  );
}

/**
 * Dialog di tengah permainan (mengambil barang, melihat benda, menyapa tokoh).
 * Permainan berhenti sementara; Spasi / klik untuk lanjut.
 */
export function TalkOverlay() {
  const talk = useGameStore((s) => s.talk);
  const advance = useGameStore((s) => s.advanceTalk);
  const close = useGameStore((s) => s.closeTalk);

  useEffect(() => {
    if (!talk) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.target instanceof HTMLButtonElement && (e.code === 'Enter' || e.code === 'Space'))) return;
      if (e.code === 'Escape') return close();
      if (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'KeyE') return;
      e.preventDefault();
      useGameStore.getState().advanceTalk();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearQueuedInput();
    };
  }, [talk, close]);

  if (!talk) return null;
  const step = talk.steps[talk.index];
  const panel = talk.closeup ? <CloseupPanel closeup={talk.closeup} /> : undefined;

  if (!step) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-ink/60 p-4"
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        {panel}
        <button type="button" onClick={close} className="btn-primary shrink-0">
          <X className="h-4 w-4" /> Tutup
        </button>
      </div>
    );
  }
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/35" />
      <CutsceneStepView step={step} index={talk.index} total={talk.steps.length} onAdvance={advance} onSkip={close} closeup={panel} />
    </div>
  );
}
