import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, ChevronsRight, Play, Star, XCircle } from 'lucide-react';
import type { CutsceneStep, QuizDef, RoomDef } from '../../../data/types';
import { sfx } from '../../../audio/sfx';
import { runtime } from '../../../store/runtime';
import { fmtName, getActiveRoom, useGameStore } from '../../../store/useGameStore';
import { LatarArt } from './LatarArt';
import { portraitOf, speakerId } from '../../../data/characterModels';
import { speak } from '../../../audio/voice';
import { PlaceCardView } from './PlaceCardView';
import { TRANSITION_MS, TransitionScene } from './TransitionScene';


/**
 * Lapisan cerita di atas adegan 3D: transisi → kartu tempat → cutscene pembuka → pembuka misi,
 * lalu sesudah misi: cutscene penutup → kuis. Urutan dikelola oleh `seqQueue` di store.
 */
export function SequenceOverlay() {
  const phase = useGameStore((s) => s.seqQueue[0]);
  const stepIndex = useGameStore((s) => s.stepIndex);
  const room = useGameStore(getActiveRoom);
  const roomRunId = useGameStore((s) => s.roomRunId);
  const advance = useGameStore((s) => s.advanceSequence);

  // Hanya transisi yang maju otomatis; kartu tempat menunggu pemain menekan tombol
  useEffect(() => {
    if (phase !== 'transition') return;
    const id = setTimeout(advance, TRANSITION_MS);
    return () => clearTimeout(id);
  }, [phase, advance, roomRunId]);

  // Tombol untuk maju: kartu tempat = tombol apa saja; cutscene = Spasi / Enter / E
  useEffect(() => {
    if (!phase || phase === 'quiz') return;
    const onKey = (e: KeyboardEvent) => {
      const anyKey = phase === 'card' || phase === 'transition';
      if (!anyKey && e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'KeyE') return;
      if (e.key === 'Escape' || e.key === 'Tab') return;
      if (e.repeat) return;
      e.preventDefault();
      useGameStore.getState().advanceSequence();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  if (!phase || !room) return null;

  if (phase === 'transition' && room.transitionIn) {
    return (
      <div className="fixed inset-0 z-50 cursor-pointer story-fade-in" onClick={advance}>
        <TransitionScene key={roomRunId} def={room.transitionIn} />
      </div>
    );
  }

  if (phase === 'card' && room.place) {
    return (
      <div className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-ink/45 p-4 story-fade-in" onClick={advance}>
        <div className="story-rise w-full max-w-lg">
          {room.babak && (
            <div className="mb-2 text-center font-ui text-xs font-extrabold uppercase tracking-[0.22em] text-paper drop-shadow">
              {room.babak} · {room.title}
            </div>
          )}
          <PlaceCardView place={room.place} />
          <p className="mt-2 text-center text-[11px] font-bold text-paper/80">Tekan tombol apa saja / ketuk untuk lanjut</p>
        </div>
      </div>
    );
  }

  if (phase === 'intro' || phase === 'outro') {
    const steps = (phase === 'intro' ? room.intro : room.outro) ?? [];
    const step = steps[Math.min(stepIndex, steps.length - 1)];
    if (!step) return null;
    return (
      <CutsceneStepView step={step} index={stepIndex} total={steps.length} onAdvance={advance} onSkip={useGameStore.getState().skipCutscene} />
    );
  }

  if (phase === 'mission' && room.mission) return <MissionCard room={room} />;
  if (phase === 'quiz' && room.quiz) return <QuizCard key={roomRunId} quiz={room.quiz} />;
  return null;
}

/* ------------------------------ Cutscene ------------------------------ */

function useTalking(npcId: string | undefined) {
  useEffect(() => {
    if (!npcId) return;
    runtime.talking.add(npcId);
    const id = setTimeout(() => runtime.talking.delete(npcId), 2600);
    return () => {
      clearTimeout(id);
      runtime.talking.delete(npcId);
    };
  }, [npcId]);
}

export function CutsceneStepView({
  step,
  index,
  total,
  onAdvance,
  onSkip,
  closeup,
}: {
  step: CutsceneStep;
  index: number;
  total: number;
  onAdvance: () => void;
  onSkip: () => void;
  /** Panel close-up benda di atas kotak dialog (dipakai saat melihat benda). */
  closeup?: ReactNode;
}) {
  const name = useGameStore((s) => s.playerName);
  const advance = onAdvance;
  const skip = onSkip;
  useTalking(
    step.kind === 'line' || step.kind === 'shot'
      ? step.npcId ?? (step.kind === 'line' && step.speaker === '{nama}' ? 'player' : step.kind === 'shot' && step.speaker === '{nama}' ? 'player' : undefined)
      : undefined,
  );
  // Bacakan teks dengan suara tokoh
  useEffect(() => {
    const n = useGameStore.getState().playerName;
    if (step.kind === 'latar') speak(fmtName(step.text, n), 'narrator');
    else if (step.kind === 'journal') speak(fmtName(step.text, n), 'narrator');
    else if (step.kind === 'monolog') speak(fmtName(step.text, n), 'raka');
    else if (step.kind === 'line') speak(fmtName(step.text, n), speakerId(step.speaker, step.npcId) ?? 'narrator');
    else if (step.kind === 'shot' && step.text)
      speak(fmtName(step.text, n), step.monolog ? 'raka' : (speakerId(step.speaker ?? '', step.npcId) ?? 'narrator'));
  }, [step]);

  // Adegan 3D dengan `hold` maju otomatis
  useEffect(() => {
    if (step.kind !== 'shot' || !step.hold) return;
    const id = setTimeout(onAdvance, step.hold * 1000);
    return () => clearTimeout(id);
  }, [step, onAdvance]);
  const lastTick = useRef(-1);
  useEffect(() => {
    if (lastTick.current !== index) {
      lastTick.current = index;
      if (index > 0) sfx.tick();
    }
  }, [index]);

  const controls = (
    <div className="mt-3 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          skip();
        }}
        className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-sepia hover:text-maroon"
      >
        Lewati <ChevronsRight className="h-3.5 w-3.5" />
      </button>
      <span className="flex items-center gap-2 text-[11px] font-bold text-sepia">
        {index + 1}/{total}
        <span className="inline-flex items-center gap-1 rounded-lg bg-maroon px-2 py-1 text-paper">
          Lanjut <ArrowRight className="h-3 w-3" />
        </span>
      </span>
    </div>
  );

  if (step.kind === 'latar') {
    return (
      <div className="fixed inset-0 z-50 flex cursor-pointer flex-col bg-ink" onClick={advance}>
        <div key={`art-${index}`} className="story-fade-in relative min-h-0 flex-1 overflow-hidden" style={{ filter: 'sepia(0.22) contrast(1.05)' }}>
          {step.art ? <LatarArt art={step.art} /> : <div className="h-full w-full bg-[#3a2c1f]" />}
          <div className="absolute inset-0" style={{ background: 'radial-gradient(circle, transparent 45%, rgba(20,14,8,0.7) 100%)' }} />
          {step.caption && (
            <div className="absolute left-4 top-4 rounded border border-paper/60 bg-ink/50 px-2.5 py-1 font-ui text-[11px] font-bold uppercase tracking-[0.18em] text-paper">
              {step.caption}
            </div>
          )}
        </div>
        <div className="shrink-0 border-t-4 border-brass bg-paper px-5 py-4 sm:px-10 sm:py-5">
          <div className="mx-auto max-w-3xl">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brass-dark">Narator</div>
            <p key={`t-${index}`} className="story-rise mt-1 font-reading text-base leading-relaxed text-ink sm:text-lg">
              {fmtName(step.text, name)}
            </p>
            {controls}
          </div>
        </div>
      </div>
    );
  }

  if (step.kind === 'journal') {
    return (
      <div className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#2b211a]/90 p-4" onClick={advance}>
        <div key={index} className="story-zoom-page w-full max-w-md rounded-r-3xl border-l-[14px] border-maroon bg-paper p-6 shadow-2xl sm:p-8">
          <div className="eyebrow flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" /> Jurnal {name}
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-brass bg-cream font-display text-3xl font-extrabold text-maroon">
              {step.character.replace(/^(Shodancho|Bung|Laks\.)\s+/i, '').charAt(0)}
            </div>
            <div>
              <div className="font-display text-xl font-extrabold text-ink">{step.character}</div>
              <div className="text-xs font-bold text-sepia">Kamu sekarang memainkan tokoh ini</div>
            </div>
          </div>
          <p className="mt-5 font-reading text-lg italic leading-relaxed text-ink">{fmtName(step.text, name)}</p>
          {controls}
        </div>
      </div>
    );
  }

  // Adegan 3D tanpa teks: hanya gambar + keterangan, maju otomatis
  if (step.kind === 'shot' && !step.text) {
    return (
      <div className="fixed inset-0 z-50 cursor-pointer" onClick={advance}>
        <Letterbox />
        {step.caption && (
          <div className="story-rise absolute bottom-20 left-1/2 -translate-x-1/2 rounded border border-paper/60 bg-ink/60 px-3 py-1 font-ui text-xs font-bold uppercase tracking-[0.18em] text-paper sm:bottom-24">
            {fmtName(step.caption, name)}
          </div>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            skip();
          }}
          className="absolute bottom-4 right-5 text-[11px] font-extrabold uppercase tracking-wider text-paper/80 hover:text-paper"
        >
          Lewati »
        </button>
      </div>
    );
  }

  const isShot = step.kind === 'shot';
  const lineSpeaker = step.kind === 'line' ? step.speaker : step.kind === 'shot' ? step.speaker ?? '' : '';
  const lineText = step.kind === 'line' || step.kind === 'monolog' ? step.text : step.kind === 'shot' ? step.text ?? '' : '';
  const lineNpc = step.kind === 'line' || step.kind === 'shot' ? step.npcId : undefined;
  const isMonolog = step.kind === 'monolog' || (step.kind === 'shot' && !!step.monolog);
  const speaker = isMonolog ? `${name} (dalam hati)` : fmtName(lineSpeaker, name);
  const recorded = step.kind === 'line' && step.recorded;
  const pid = isMonolog ? 'raka' : speakerId(lineSpeaker, lineNpc);
  const portrait = portraitOf(pid);
  const isPlayer = isMonolog || lineSpeaker === '{nama}';
  return (
    <div className="fixed inset-0 z-50 flex cursor-pointer flex-col justify-end" onClick={advance}>
      {isShot ? <Letterbox /> : <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-ink sm:h-20" />}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-ink/75 to-transparent" />
      {closeup && <div className="relative mx-auto mb-auto mt-20 flex w-[min(40rem,94vw)] min-h-0 flex-1 items-center justify-center pb-44 sm:mt-24">{closeup}</div>}
      <div className="relative mx-auto mb-4 w-[min(52rem,96vw)] sm:mb-8">
        {portrait && (
          <img
            key={`p-${pid}`}
            src={portrait}
            alt={speaker}
            draggable={false}
            className={`story-rise pointer-events-none absolute bottom-[calc(100%-2.5rem)] h-36 w-36 select-none object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] sm:h-48 sm:w-48 ${
              isPlayer ? 'right-2 -scale-x-100' : 'left-2'
            } ${isMonolog ? 'opacity-80 grayscale-[0.3]' : ''}`}
          />
        )}
        <div
          key={index}
          className={`story-rise relative rounded-2xl border-2 border-b-4 px-5 py-4 shadow-archive sm:px-6 ${
            isMonolog ? 'border-sepialine bg-cream/95' : 'border-brass bg-paper/95'
          }`}
        >
          <div className={`flex items-center gap-2 ${portrait && !isPlayer ? 'sm:pl-40' : ''} ${portrait && isPlayer ? 'sm:pr-40 justify-end sm:justify-start' : ''}`}>
            <span className={`rounded-md px-2 py-0.5 font-ui text-[11px] font-extrabold uppercase tracking-wider ${isMonolog ? 'bg-sepia text-paper' : 'bg-maroon text-paper'}`}>
              {speaker}
            </span>
            {recorded && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-brass-dark" title="Kalimat ini tercatat dalam sumber sejarah">
                <Star className="h-3 w-3 fill-current" /> tercatat dalam sumber
              </span>
            )}
          </div>
          <p className={`mt-1.5 font-reading text-base leading-relaxed text-ink sm:text-lg ${isMonolog ? 'italic' : ''}`}>
            {fmtName(lineText, name)}
          </p>
          {controls}
        </div>
      </div>
    </div>
  );
}

/** Pita hitam atas-bawah ala film untuk adegan 3D. */
function Letterbox() {
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[9vh] bg-black story-fade-in" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[9vh] bg-black story-fade-in" />
    </>
  );
}

/* ------------------------------ Pembuka misi ------------------------------ */

function MissionCard({ room }: { room: RoomDef }) {
  const name = useGameStore((s) => s.playerName);
  const advance = useGameStore((s) => s.advanceSequence);
  const who = room.playerIsRaka ? name : room.playerName;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 story-fade-in">
      <div className="archive-panel story-rise w-full max-w-md p-6 text-center">
        <div className="eyebrow">{room.babak ?? 'Misi'}</div>
        <p className="mt-2 font-display text-xl font-bold leading-snug text-ink sm:text-2xl">“{fmtName(room.mission ?? '', name)}”</p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-sepialine bg-cream px-3 py-1 text-xs font-extrabold text-sepia">
          Kamu bermain sebagai <span className="text-maroon">{who}</span>
        </div>
        <button type="button" onClick={advance} className="btn-chunky mt-5 w-full py-3 text-sm">
          <Play className="h-4 w-4 fill-current" /> MULAI
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ Kuis ------------------------------ */

function QuizCard({ quiz }: { quiz: QuizDef }) {
  const advance = useGameStore((s) => s.advanceSequence);
  const answerQuiz = useGameStore((s) => s.answerQuiz);
  const [picked, setPicked] = useState<number | null>(null);
  const [firstTry, setFirstTry] = useState<boolean | null>(null);
  const reflective = quiz.answer < 0;
  const correct = picked !== null && (reflective || picked === quiz.answer);

  const pick = (i: number) => {
    if (correct) return;
    const ok = reflective || i === quiz.answer;
    if (firstTry === null) {
      setFirstTry(ok);
      answerQuiz(ok);
    }
    if (ok) sfx.success();
    else sfx.miss();
    setPicked(i);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 story-fade-in">
      <div className="archive-sheet story-rise w-full max-w-lg p-5 sm:p-6">
        <div className="eyebrow flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5" /> {reflective ? 'Renungan' : 'Kuis Jurnal'}
        </div>
        <h3 className="mt-1 font-display text-lg font-bold leading-snug text-ink sm:text-xl">{quiz.question}</h3>
        <div className="mt-3 space-y-2">
          {quiz.options.map((o, i) => {
            const isPicked = picked === i;
            const tone =
              isPicked && correct
                ? 'border-success bg-success/10'
                : isPicked
                  ? 'border-danger bg-danger/10 animate-shake'
                  : 'border-sepialine bg-cream/80 hover:border-maroon hover:bg-paper';
            return (
              <button
                key={i}
                type="button"
                onClick={() => pick(i)}
                className={`flex w-full items-start gap-2 rounded-xl border-2 px-3.5 py-2.5 text-left font-reading text-sm text-ink transition-colors ${tone}`}
              >
                {isPicked && correct && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />}
                {isPicked && !correct && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />}
                <span>{o}</span>
              </button>
            );
          })}
        </div>
        {picked !== null && !correct && <p className="mt-2 text-xs font-bold text-danger">Belum tepat, coba lagi.</p>}
        {correct && (
          <>
            <p className="story-rise mt-3 rounded-xl border border-sepialine bg-parchment px-4 py-2.5 font-reading text-sm leading-relaxed text-ink">
              {quiz.explain}
            </p>
            <button type="button" onClick={advance} className="btn-chunky mt-4 w-full py-2.5 text-sm">
              Lanjut <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
