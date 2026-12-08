import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Closeup } from '../../../data/types';
import { clearQueuedInput } from '../../../store/inputState';
import { useGameStore } from '../../../store/useGameStore';
import { LatarArt } from './LatarArt';
import { CutsceneStepView } from './SequenceOverlay';

/** Tampilan dekat benda: dokumen bertulisan, foto, atau benda. */
export function CloseupPanel({ closeup }: { closeup: Closeup }) {
  if (closeup.kind === 'document') {
    const font =
      closeup.style === 'hand'
        ? "italic font-['Caveat','Segoe Script','Brush Script MT',cursive] text-[19px] sm:text-[22px] leading-snug"
        : closeup.style === 'print'
          ? 'font-reading text-[13px] leading-relaxed'
          : 'font-mono text-[12px] leading-relaxed sm:text-[13px]';
    return (
      <div className="story-zoom-page max-h-full w-full max-w-md overflow-y-auto rotate-[-1.5deg] rounded-sm border border-[#cdbb98] bg-[#f6eedb] px-6 py-5 shadow-2xl sm:px-8 sm:py-6" style={{ backgroundImage: 'radial-gradient(circle at 20% 10%, rgba(255,255,255,.5), transparent 40%), radial-gradient(circle at 90% 90%, rgba(150,110,60,.18), transparent 50%)' }}>
        <div className="mb-2 text-center font-ui text-[10px] font-extrabold uppercase tracking-[0.2em] text-sepia">{closeup.title}</div>
        <div className={`whitespace-pre-wrap text-ink ${font}`}>{closeup.text}</div>
      </div>
    );
  }
  if (closeup.kind === 'photo') {
    return (
      <div className="story-zoom-page rotate-[2deg] bg-[#f4efe6] p-3 pb-2 shadow-2xl">
        <div className="h-44 w-72 overflow-hidden sm:h-56 sm:w-96" style={{ filter: 'grayscale(1) contrast(1.1) sepia(0.25)' }}>
          <LatarArt art={closeup.art} />
        </div>
        <div className="pt-2 text-center font-reading text-xs italic text-sepia">{closeup.caption}</div>
      </div>
    );
  }
  return (
    <div className="story-zoom-page flex flex-col items-center gap-2">
      <div className="flex h-36 w-36 items-center justify-center rounded-full border-4 border-brass bg-[radial-gradient(circle,#fff8e8,#d9c39a)] text-7xl shadow-2xl sm:h-44 sm:w-44 sm:text-8xl">
        {closeup.icon}
      </div>
      <div className="rounded-full bg-ink/70 px-3 py-1 font-reading text-xs italic text-paper">{closeup.caption}</div>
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
      if (e.repeat) return;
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
      <div className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center gap-4 bg-ink/60 p-4" onClick={close}>
        {panel}
        <button type="button" className="btn-chunky px-6 py-2 text-sm">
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
