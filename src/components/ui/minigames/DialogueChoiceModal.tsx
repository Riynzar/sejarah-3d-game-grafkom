import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, MessagesSquare, RotateCcw, X } from 'lucide-react';
import type { Gesture, Mood } from '../../../data/types';
import { sfx } from '../../../audio/sfx';
import { speak } from '../../../audio/voice';
import { speakerId } from '../../../data/characterModels';
import { headingOf, runtime } from '../../../store/runtime';
import { fmtName, getActiveRoom, useGameStore } from '../../../store/useGameStore';
import { ExpressivePortrait } from '../story/ExpressivePortrait';
import { actorOf, dialogShot, pickListener, resolveActor, singleShot } from '../../3d/world/framing';

type Phase = 'line' | 'reply' | 'done';

const GESTURE_OF: Partial<Record<Mood, Gesture>> = {
  angry: 'point',
  determined: 'fist',
  happy: 'nod',
  worried: 'shake',
  sad: 'bow',
};

/** Arahkan kamera sinematik ke wajah pembicara dan beri tokohnya ekspresi + gestur. */
function focusSpeaker(id: string | undefined, mood: Mood) {
  runtime.mood.clear();
  runtime.gesture.clear();
  if (!id) return;
  const st = actorOf(id);
  if (!st) return;
  runtime.mood.set(id, mood);
  const g = GESTURE_OF[mood];
  if (g) runtime.gesture.set(id, g);
  // Kamera ditata otomatis: pembicara menghadap lawan bicara, kamera setinggi mata di samping bahu
  const listener = pickListener(id);
  const L = listener ? actorOf(listener) : undefined;
  if (L) {
    st.facing = headingOf(L.x - st.x, L.z - st.z);
    if (runtime.pose.get(listener!) !== 'sit') L.facing = headingOf(st.x - L.x, st.z - L.z);
  }
  const shot = L ? dialogShot(id, listener) : singleShot(id);
  if (!shot) return;
  runtime.cine.active = true;
  runtime.cine.from = shot.from;
  runtime.cine.to = shot.to;
  runtime.cine.look = shot.look;
  runtime.cine.lookTo = shot.lookTo;
  runtime.cine.t0 = performance.now() / 1000;
  runtime.cine.dur = 2.6;
}

/**
 * Minigame debat / perundingan (`dialogue_choice`), bergaya kotak dialog cutscene:
 * kamera menyorot wajah pembicara, potret berekspresi, pilihan kalimat berupa kartu.
 * Setelah memilih, yang tampil hanya tanggapan lawan bicara (kalimat sebelumnya disembunyikan).
 */
export function DialogueChoiceModal() {
  const open = useGameStore((s) => s.puzzle.open);
  const room = useGameStore(getActiveRoom);
  const name = useGameStore((s) => s.playerName);
  const closePuzzle = useGameStore((s) => s.closePuzzle);
  const solvePuzzle = useGameStore((s) => s.solvePuzzle);
  const addMistake = useGameStore((s) => s.addMistake);

  const [round, setRound] = useState(0);
  const [meter, setMeter] = useState(0.35);
  const [phase, setPhase] = useState<Phase>('line');
  const [feedback, setFeedback] = useState<{ speaker: string; text: string; good: boolean; mood: Mood } | null>(null);

  const cfg = room?.mechanic.type === 'dialogue_choice' ? room.mechanic : null;
  const total = cfg?.rounds.length ?? 0;
  const r = cfg?.rounds[Math.min(round, total - 1)];

  useEffect(() => {
    if (total > 0) {
      const n = Math.min(round, total);
      useGameStore.getState().setProgress(n / total, `${n}/${total}`);
    }
  }, [round, total]);

  // Kamera + ekspresi + suara mengikuti kalimat yang sedang tampil
  useEffect(() => {
    if (!open || !r) return;
    if (phase === 'line') {
      const id = speakerId(r.speaker);
      focusSpeaker(resolveActor(r.speaker), r.mood ?? 'neutral');
      speak(fmtName(r.line, useGameStore.getState().playerName), id ?? 'narrator', { actor: resolveActor(r.speaker) });
      return undefined;
    }
    if (phase === 'reply' && feedback) {
      const id = speakerId(feedback.speaker);
      focusSpeaker(resolveActor(feedback.speaker), feedback.mood);
      speak(fmtName(feedback.text, useGameStore.getState().playerName), id ?? 'narrator', {
        actor: resolveActor(feedback.speaker),
      });
      return undefined;
    }
    return undefined;
  }, [open, phase, r, feedback]);

  // Lepas kamera saat modal ditutup
  useEffect(() => {
    if (open) return;
    runtime.cine.active = false;
    runtime.mood.clear();
    runtime.gesture.clear();
    runtime.talking.clear();
  }, [open]);

  const choose = useCallback(
    (idx: number) => {
      if (!cfg || !r || phase !== 'line') return;
      const opt = r.options[idx];
      if (!opt) return;
      if (opt.good) {
        sfx.success();
        setMeter((m) => Math.min(1, m + 0.65 / cfg.rounds.length + 0.05));
      } else {
        sfx.miss();
        addMistake();
        setMeter((m) => Math.max(0, m - 0.12));
      }
      setFeedback({ speaker: opt.replySpeaker, text: opt.reply, good: opt.good, mood: opt.replyMood ?? (opt.good ? 'happy' : 'angry') });
      setPhase('reply');
    },
    [cfg, r, phase, addMistake],
  );

  const next = useCallback(() => {
    if (phase === 'done') {
      setRound(0);
      setMeter(0.35);
      setFeedback(null);
      setPhase('line');
      solvePuzzle();
      return;
    }
    if (phase !== 'reply' || !feedback) return;
    if (feedback.good) {
      const n = round + 1;
      setRound(n);
      setPhase(n >= total ? 'done' : 'line');
      if (n >= total) {
        runtime.mood.clear();
        runtime.gesture.clear();
      }
    } else {
      setPhase('line');
    }
    setFeedback(null);
  }, [phase, feedback, round, total, solvePuzzle]);

  // Tombol: 1/2/3 memilih kartu, Spasi/Enter lanjut
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'line' && /^Digit[1-9]$/.test(e.code)) {
        e.preventDefault();
        choose(Number(e.code.slice(5)) - 1);
      } else if (phase !== 'line' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, phase, choose, next]);

  if (!open || !room || !cfg || !r) return null;

  const playerId = room.playerIsRaka ? 'raka' : speakerId(room.playerName);
  const shown =
    phase === 'reply' && feedback
      ? { speaker: feedback.speaker, text: feedback.text, mood: feedback.mood }
      : phase === 'done'
        ? { speaker: r.speaker, text: 'Pembicaraan selesai. Kata-katamu sudah didengar.', mood: 'thinking' as Mood }
        : { speaker: r.speaker, text: r.line, mood: r.mood ?? ('neutral' as Mood) };
  const shownId = speakerId(shown.speaker);
  const shownIsPlayer = shownId !== undefined && shownId === playerId;

  return (
    <div className="fixed inset-0 z-40 flex flex-col animate-fadeIn">
      {/* Pita film atas-bawah */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[8vh] bg-black/90" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-ink/85 via-ink/40 to-transparent" />

      {/* Kepala: judul, putaran, meter */}
      <header className="relative z-10 mx-auto mt-[9vh] flex w-[min(52rem,96vw)] items-start justify-between gap-3">
        <div className="rounded-xl border border-paper/30 bg-ink/60 px-3 py-2 text-paper backdrop-blur-sm">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brass">
            <MessagesSquare className="h-3.5 w-3.5" /> Putaran {Math.min(round + 1, total)}/{total}
          </div>
          <div className="font-display text-base font-bold sm:text-lg">{cfg.title}</div>
          {cfg.meterLabel && (
            <div className="mt-1.5 w-52">
              <div className="mb-0.5 flex justify-between text-[10px] font-extrabold uppercase tracking-wider text-paper/80">
                <span>{cfg.meterLabel}</span>
                <span>{Math.round(meter * 100)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-paper/20">
                <div className="h-full bg-gradient-to-r from-brass to-success transition-all duration-500" style={{ width: `${meter * 100}%` }} />
              </div>
            </div>
          )}
        </div>
        <button type="button" onClick={closePuzzle} aria-label="Tutup" className="btn-round h-9 w-9">
          <X className="h-4 w-4" />
        </button>
      </header>

      <div className="min-h-0 flex-1" />

      {/* Kartu pilihan kalimat (tetap berbentuk kartu) */}
      {phase === 'line' && (
        <div className="relative z-10 mx-auto mb-3 grid w-[min(52rem,96vw)] gap-2 sm:grid-cols-[1fr] sm:pl-48">
          <div className="text-right text-[10px] font-extrabold uppercase tracking-[0.18em] text-paper/90 drop-shadow">
            Jawaban {room.playerIsRaka ? name : room.playerName} · tekan 1–{r.options.length}
          </div>
          {r.options.map((o, i) => (
            <button
              key={`${round}-${i}`}
              type="button"
              onClick={() => choose(i)}
              className="card-pop group flex items-start gap-3 rounded-xl border-2 border-b-4 border-sepialine bg-cream/95 px-4 py-2.5 text-left shadow-archive transition-all hover:-translate-y-0.5 hover:border-maroon hover:bg-paper"
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <span className="kbd shrink-0 group-hover:border-maroon group-hover:text-maroon">{i + 1}</span>
              <span className="font-reading text-sm leading-relaxed text-ink sm:text-[15px]">“{fmtName(o.text, name)}”</span>
            </button>
          ))}
        </div>
      )}

      {/* Kotak dialog bergaya cutscene */}
      <div className="relative z-10 mx-auto mb-4 w-[min(52rem,96vw)] sm:mb-8">
        <ExpressivePortrait
          key={`${shown.speaker}-${phase}-${round}`}
          id={shownId}
          mood={shown.mood}
          flip={shownIsPlayer}
          alt={shown.speaker}
          className={`story-rise pointer-events-none absolute bottom-[calc(100%-2.5rem)] h-36 w-36 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] sm:h-48 sm:w-48 ${
            shownIsPlayer ? 'right-2' : 'left-2'
          }`}
        />
        <div
          key={`${phase}-${round}-${feedback?.text ?? ''}`}
          className={`story-rise relative rounded-2xl border-2 border-b-4 px-5 py-4 shadow-archive sm:px-6 ${
            phase === 'reply' && feedback && !feedback.good ? 'border-danger/70 bg-paper/95' : 'border-brass bg-paper/95'
          } ${phase === 'reply' && feedback && !feedback.good ? 'animate-shake' : ''}`}
        >
          <div className={`flex items-center gap-2 ${shownIsPlayer ? 'sm:pr-40' : 'sm:pl-40'}`}>
            <span className="rounded-md bg-maroon px-2 py-0.5 font-ui text-[11px] font-extrabold uppercase tracking-wider text-paper">
              {fmtName(shown.speaker, name)}
            </span>
            {phase === 'reply' && feedback && (
              <span className={`text-[10px] font-extrabold uppercase tracking-wider ${feedback.good ? 'text-success' : 'text-danger'}`}>
                {feedback.good ? 'Kata-katamu diterima' : 'Kurang tepat'}
              </span>
            )}
          </div>
          <p className={`mt-1.5 font-reading text-base leading-relaxed text-ink sm:text-lg ${shownIsPlayer ? 'sm:pr-40' : 'sm:pl-40'}`}>
            {fmtName(shown.text, name)}
          </p>
          {phase !== 'line' && (
            <div className="mt-3 flex justify-end">
              <button type="button" onClick={next} className="btn-chunky px-4 py-2 text-xs" autoFocus>
                {phase === 'done' ? (
                  <>
                    Selesai <ArrowRight className="h-3.5 w-3.5" />
                  </>
                ) : feedback?.good ? (
                  <>
                    Lanjut <ArrowRight className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" /> Pilih kalimat lain
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
