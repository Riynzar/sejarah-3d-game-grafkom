import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, CheckCircle2, ChevronsRight, Play, Star, XCircle } from 'lucide-react';
import { JournalIcon } from '../ArchiveIcons';
import type { CutsceneStep, QuizDef, RoomDef } from '../../../data/types';
import { sfx } from '../../../audio/sfx';
import { fmtName, getActiveRoom, useGameStore } from '../../../store/useGameStore';
import { LatarArt } from './LatarArt';
import { speakerId } from '../../../data/characterModels';
import { resolveActor } from '../../3d/world/framing';
import { speak } from '../../../audio/voice';
import { GameDialog } from '../GameDialog';
import { PlaceCardView } from './PlaceCardView';
import { TRANSITION_MS, TransitionScene } from './TransitionScene';
import { ExpressivePortrait } from './ExpressivePortrait';
import { TypewriterVideo } from './TypewriterVideo';
import { SnapPhoto } from './SnapPhoto';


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
      if (e.target instanceof HTMLButtonElement && (e.code === 'Space' || e.code === 'Enter')) return;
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
      <div className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-y-auto bg-ink/65 p-3 story-fade-in" onClick={advance}>
        <div className="story-rise my-auto w-full max-w-xl">
          {room.babak && (
            <div className="mb-2 text-center font-display text-xl font-bold text-paper">
              {room.babak} · {room.title}
            </div>
          )}
          <PlaceCardView place={room.place} />
          <div className="mt-3 text-center"><button className="btn-primary">Lanjut <ArrowRight size={18} /></button></div>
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
  // Bacakan teks dengan suara tokoh
  useEffect(() => {
    const n = useGameStore.getState().playerName;
    // Aktor yang mulutnya bergerak: NPC pembicara, atau pemain untuk {nama}/monolog
    const actorFor = (speaker: string | undefined, npcId: string | undefined) => resolveActor(speaker, npcId);
    if (step.kind === 'latar') speak(fmtName(step.text, n), 'narrator');
    else if (step.kind === 'journal') speak(fmtName(`${step.bio ? `${step.bio} ` : ''}${step.text}`, n), 'narrator');
    else if (step.kind === 'monolog') speak(fmtName(step.text, n), 'raka');
    else if (step.kind === 'line')
      speak(fmtName(step.text, n), speakerId(step.speaker, step.npcId) ?? 'narrator', { actor: actorFor(step.speaker, step.npcId) });
    else if (step.kind === 'shot' && step.text)
      speak(fmtName(step.text, n), step.monolog ? 'raka' : (speakerId(step.speaker ?? '', step.npcId) ?? 'narrator'), {
        actor: step.monolog ? undefined : actorFor(step.speaker, step.npcId),
      });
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

  const last = index + 1 === total;
  const controls = (
    <div className="dialogue-controls mt-2 flex items-center gap-3">
      {!last && (
        <button type="button" className="btn-quiet -ml-2 text-sm text-sepia"
          onClick={(e) => { e.stopPropagation(); skip(); }}>
          Lewati <ChevronsRight size={17} />
        </button>
      )}
      <span className="ml-auto text-sm tabular-nums text-sepia">{total > 1 && `${index + 1} / ${total}`}</span>
      <button type="button" className="btn-primary"
        onClick={(e) => { e.stopPropagation(); advance(); }}>
        Lanjut <ArrowRight size={18} />
      </button>
    </div>
  );

  if (step.kind === 'latar') {
    return (
      <div className="fixed inset-0 z-50 flex cursor-pointer flex-col bg-ink" onClick={advance}>
        <div key={`art-${index}`} className="story-fade-in relative min-h-0 flex-1 overflow-hidden">
          {step.art && <LatarArt art={step.art} />}
          {step.caption && <div className="absolute left-4 top-4 rounded-md bg-ink/90 px-3 py-1.5 font-semibold text-paper">{step.caption}</div>}
        </div>
        <div className="shrink-0 border-t-4 border-brass bg-paper">
          <div className="dialogue mx-auto">
            <div className="speaker">Narator</div>
            <p key={index} className="story-rise">{fmtName(step.text, name)}</p>
            {controls}
          </div>
        </div>
      </div>
    );
  }

  if (step.kind === 'typewriter') {
    return (
      <div className="fixed inset-0 z-50 cursor-pointer bg-[#1a120c]" onClick={advance}>
        <TypewriterVideo key={index} text={step.text} caption={step.caption} />
        <div className="absolute inset-x-0 bottom-0 mx-auto w-[min(48rem,94vw)] pb-4">{controls}</div>
      </div>
    );
  }

  if (step.kind === 'journal') {
    return (
      <div className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-ink/65 p-4" onClick={advance}>
        <div key={index} className="story-zoom-page archive-sheet max-h-full w-full max-w-lg overflow-y-auto p-5 sm:p-6">
          <div className="eyebrow flex items-center gap-1.5">
            <JournalIcon /> Jurnal {name}
          </div>
          <div className="mt-4 flex items-center gap-4">
            {(step.id ?? speakerId(step.character)) && (
              <ExpressivePortrait id={step.id ?? speakerId(step.character)} mood="determined" className="h-20 w-20 shrink-0" />
            )}
            <div>
              <div className="font-display text-2xl font-bold text-ink">{step.character}</div>
              <div className="text-base text-sepia">Kamu sekarang memainkan tokoh ini</div>
              {step.role && <div className="mt-0.5 inline-block rounded-full bg-maroon px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-paper">{step.role}</div>}
            </div>
          </div>
          {step.bio && (
            <p className="mt-4 rounded-xl border border-sepialine bg-cream/80 px-4 py-3 font-reading text-[15px] leading-relaxed text-ink">
              {fmtName(step.bio, name)}
            </p>
          )}
          <p className="mt-4 font-reading text-lg italic leading-relaxed text-ink">{fmtName(step.text, name)}</p>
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
        {step.snap && <SnapPhoto />}
        {step.caption && (
          <div className="absolute bottom-20 left-1/2 w-max max-w-[90vw] -translate-x-1/2 rounded-md bg-ink/90 px-3 py-2 text-center font-semibold text-paper">
            {fmtName(step.caption, name)}
          </div>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            skip();
          }}
          className="absolute bottom-3 right-4 min-h-11 rounded-lg bg-ink/90 px-4 text-base font-bold text-paper hover:underline"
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
  const recorded = (step.kind === 'line' || step.kind === 'shot') && step.recorded;
  const mood = step.kind === 'line' || step.kind === 'shot' ? step.mood : undefined;
  const pid = isMonolog ? 'raka' : speakerId(lineSpeaker, lineNpc);
  const isPlayer = isMonolog || lineSpeaker === '{nama}' || pid === 'raka';
  return (
    <div className={`speech-scene ${closeup ? 'with-object' : ''}`} onClick={advance}>
      {isShot && <Letterbox />}
      {step.kind === 'shot' && step.snap && <SnapPhoto />}
      {closeup && (
        <div className="speech-object" onClick={(e) => e.stopPropagation()}>
          {closeup}
        </div>
      )}
      <div className={`speech-frame ${isPlayer ? 'player-speaking' : ''}`}>
        {pid && (
          <ExpressivePortrait
            key={`p-${pid}-${index}`}
            id={pid}
            mood={mood ?? 'neutral'}
            alt={speaker}
            className={`speaker-picture absolute ${isMonolog ? 'opacity-80 grayscale-[0.3]' : ''}`}
          />
        )}
        <div className="dialogue speech-box">
          <div className="speech-heading">
            <span className="speaker-tag">{speaker || 'Narator'}</span>
            {recorded && (
              <span className="flex items-center gap-1 text-sm font-semibold text-brass-dark">
                <Star size={15} className="fill-brass" /> Tercatat dalam sumber
              </span>
            )}
          </div>
          <p key={index} className="story-rise" aria-live="polite">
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
  const showGuide = useGameStore((s) =>
    room.mechanic.type !== 'cutscene_only' && !s.seenMechanics.includes(room.controlHint.mechanicId));
  const advance = useGameStore((s) => s.advanceSequence);
  const who = room.playerIsRaka ? name : room.playerName;
  return (
    <GameDialog title="Misi" className="max-w-md">
      <div className="dialog-body text-center">
        <div className="eyebrow">{room.babak ?? 'Misi'} · {room.dateLabel}</div>
        <h2 className="page-title mt-1">{room.title}</h2>
        <p className="mt-2 font-display text-xl font-bold leading-snug text-ink sm:text-2xl">“{fmtName(room.mission ?? '', name)}”</p>
        <div className="mt-3 text-base text-sepia">
          Kamu bermain sebagai <span className="text-maroon">{who}</span>
        </div>
        <button type="button" onClick={advance} className="btn-primary mt-5 w-full">
          {showGuide ? <>Lihat petunjuk <ArrowRight size={18} /></> : <><Play className="h-4 w-4 fill-current" /> Mulai misi</>}
        </button>
      </div>
    </GameDialog>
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
    <GameDialog title="Kuis jurnal" className="max-w-lg">
      <div className="dialog-body">
        <div className="eyebrow flex items-center gap-1.5">
          <JournalIcon /> {reflective ? 'Renungan' : 'Kuis Jurnal'}
        </div>
        <h3 className="mt-1 font-display text-2xl font-bold leading-snug text-ink">{quiz.question}</h3>
        <div className="mt-3 space-y-2">
          {quiz.options.map((o, i) => {
            const isPicked = picked === i;
            const tone =
              isPicked && correct
                ? 'border-success bg-success/10'
                : isPicked
                  ? 'border-danger bg-danger/10 animate-shake'
                  : 'border-sepialine bg-parchment enabled:hover:border-forest enabled:hover:bg-forest-light';
            return (
              <button
                key={i}
                type="button"
                disabled={correct}
                onClick={() => pick(i)}
                className={`flex min-h-12 w-full items-start gap-2 rounded-lg border px-3.5 py-3 text-left text-base text-ink ${tone}`}
              >
                {isPicked && correct && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />}
                {isPicked && !correct && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />}
                <span>{o}</span>
              </button>
            );
          })}
        </div>
        {picked !== null && !correct && <p role="status" ref={(el) => el?.scrollIntoView({ block: 'nearest' })} className="mt-2 font-bold text-danger">Belum tepat, coba lagi.</p>}
        {correct && (
          <>
            <p role="status" className="story-rise mt-3 text-base leading-relaxed text-ink">
              {quiz.explain}
            </p>
            <button type="button" autoFocus onClick={advance} className="btn-primary mt-4 w-full">
              Lanjut <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </GameDialog>
  );
}
