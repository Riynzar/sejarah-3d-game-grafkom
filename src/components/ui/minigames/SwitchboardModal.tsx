import { useCallback, useEffect, useRef, useState } from 'react';
import { BookText, Delete, Phone, PhoneCall, PhoneOff, X } from 'lucide-react';
import { sfx } from '../../../audio/sfx';
import { sceneFx } from '../../../audio/engine';
import { speak } from '../../../audio/voice';
import { speakerId } from '../../../data/characterModels';
import { fmtName, getActiveRoom, useGameStore } from '../../../store/useGameStore';
import { ExpressivePortrait } from '../story/ExpressivePortrait';

/* ------------------------- Geometri piringan putar ------------------------- */
const R_HOLE = 78; // jari-jari lingkar lubang
const STOP = 62; // sudut penahan jari (derajat, 0 = kanan, searah jarum jam)
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
/** Sudut lubang untuk angka ke-k (1..10). */
const holeAngle = (k: number) => 30 - 28 * (k - 1);
/** Putaran yang dibutuhkan agar lubang mencapai penahan. */
const needed = (k: number) => STOP - holeAngle(k);

const WRONG = ['Halo? Maaf, Tuan salah sambung.', 'Tuut… tuut… Tidak ada yang mengangkat.', 'Ini toko kelontong, Tuan. Salah sambung.'];

type CallState = 'idle' | 'ringing' | 'answered';

/**
 * Minigame telepon putar (`switchboard`): cari nomor di buku telepon,
 * lalu putar piringan angka demi angka (seret lubang angka sampai penahan, atau ketuk).
 */
export function SwitchboardModal() {
  const open = useGameStore((s) => s.puzzle.open);
  const room = useGameStore(getActiveRoom);
  const name = useGameStore((s) => s.playerName);
  const closePuzzle = useGameStore((s) => s.closePuzzle);
  const solvePuzzle = useGameStore((s) => s.solvePuzzle);
  const addMistake = useGameStore((s) => s.addMistake);

  const [step, setStep] = useState(0);
  const [dialed, setDialed] = useState('');
  const [rot, setRot] = useState(0);
  const [call, setCall] = useState<CallState>('idle');
  const [reply, setReply] = useState<{ speaker: string; text: string; ok: boolean } | null>(null);
  const [wrongCount, setWrongCount] = useState(0);
  const [showBook, setShowBook] = useState(true);
  const drag = useRef<{ k: number; start: number; last: number; acc: number; moved: boolean } | null>(null);
  const returning = useRef(false);
  const svg = useRef<SVGSVGElement>(null);

  const cfg = room?.mechanic.type === 'switchboard' ? room.mechanic : null;
  const total = cfg?.steps.length ?? 0;
  const done = step >= total;
  const cur = cfg?.steps[Math.min(step, total - 1)];
  const numLen = cfg?.lines[0]?.number.length ?? 4;

  useEffect(() => {
    if (!open) {
      setDialed('');
      setCall('idle');
      setReply(null);
    }
  }, [open]);

  /** Piringan kembali ke posisi awal sambil berbunyi "klik" sebanyak angka yang diputar. */
  const springBack = useCallback((from: number, digit: string | null) => {
    returning.current = true;
    const clicks = digit ? (digit === '0' ? 10 : Number(digit)) : 0;
    const t0 = performance.now();
    const dur = 260 + clicks * 70;
    let clicked = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      setRot(from * (1 - k));
      const shouldClick = Math.floor(k * clicks);
      while (clicked < shouldClick) {
        clicked++;
        sceneFx('dial');
      }
      if (k < 1) requestAnimationFrame(tick);
      else {
        returning.current = false;
        if (digit) setDialed((d) => (d.length < numLen ? d + digit : d));
      }
    };
    requestAnimationFrame(tick);
  }, [numLen]);

  const angleAt = (clientX: number, clientY: number) => {
    const el = svg.current;
    if (!el) return 0;
    const b = el.getBoundingClientRect();
    const cx = b.left + b.width / 2;
    const cy = b.top + b.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const onDown = (k: number) => (e: React.PointerEvent) => {
    if (returning.current || call !== 'idle' || done || dialed.length >= numLen) return;
    e.preventDefault();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const a = angleAt(e.clientX, e.clientY);
    drag.current = { k, start: a, last: a, acc: 0, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const a = angleAt(e.clientX, e.clientY);
    let delta = a - d.last;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    d.last = a;
    d.acc = Math.max(0, Math.min(needed(d.k), d.acc + delta));
    if (d.acc > 6) d.moved = true;
    setRot(d.acc);
  };
  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const req = needed(d.k);
    if (!d.moved) {
      // Ketuk: piringan berputar sendiri sampai penahan
      const t0 = performance.now();
      returning.current = true;
      const go = (t: number) => {
        const k = Math.min(1, (t - t0) / 380);
        setRot(req * k);
        if (k < 1) requestAnimationFrame(go);
        else springBack(req, DIGITS[d.k - 1]);
      };
      requestAnimationFrame(go);
      return;
    }
    springBack(d.acc, d.acc >= req - 5 ? DIGITS[d.k - 1] : null);
  };

  // Nomor lengkap → telepon berdering
  useEffect(() => {
    if (cfg && cur && dialed.length >= numLen && call === 'idle') setCall('ringing');
  }, [dialed, numLen, cfg, cur, call]);

  // Nilai terbaru untuk dibaca saat telepon dijawab (tanpa memicu ulang efek dering)
  const latest = useRef({ cfg, cur, dialed, wrongCount });
  latest.current = { cfg, cur, dialed, wrongCount };

  // Berdering → dijawab. Hanya bergantung pada `call`, supaya perubahan status
  // tidak membatalkan timer jawaban (sebelumnya telepon berdering terus tanpa jawaban).
  useEffect(() => {
    if (call !== 'ringing') return;
    sceneFx('ring');
    const ring2 = setTimeout(() => sceneFx('ring'), 1000);
    const t = setTimeout(() => {
      const { cfg, cur, dialed, wrongCount } = latest.current;
      if (!cfg || !cur) return;
      const line = cfg.lines.find((l) => l.number === dialed);
      let r: { speaker: string; text: string; ok: boolean };
      if (line && line.id === cur.correctLineId) {
        sfx.success();
        r = { speaker: cur.speaker, text: cur.reply, ok: true };
      } else {
        sfx.miss();
        addMistake();
        r = {
          speaker: 'Telepon',
          text: line ? `${line.label}: ${WRONG[wrongCount % WRONG.length]}` : 'Nomor yang Tuan putar tidak terdaftar.',
          ok: false,
        };
        setWrongCount((c) => c + 1);
      }
      setReply(r);
      setCall('answered');
      speak(fmtName(r.text, useGameStore.getState().playerName), speakerId(r.speaker) ?? 'narrator');
    }, 1900);
    return () => {
      clearTimeout(t);
      clearTimeout(ring2);
    };
  }, [call, addMistake]);

  // Ketik angka dari keyboard juga memutar piringan
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (!/^Digit[0-9]$/.test(e.code) && !/^Numpad[0-9]$/.test(e.code)) return;
      if (returning.current || call !== 'idle' || dialed.length >= numLen) return;
      const dg = e.code.slice(-1);
      const k = dg === '0' ? 10 : Number(dg);
      const req = needed(k);
      const t0 = performance.now();
      returning.current = true;
      const go = (t: number) => {
        const p = Math.min(1, (t - t0) / 320);
        setRot(req * p);
        if (p < 1) requestAnimationFrame(go);
        else springBack(req, dg);
      };
      requestAnimationFrame(go);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, call, dialed, numLen, springBack]);

  if (!open || !room || !cfg || !cur) return null;

  const hangUp = () => {
    setDialed('');
    setCall('idle');
    if (reply?.ok) {
      const n = step + 1;
      setStep(n);
      useGameStore.getState().setProgress(n / total, `${n}/${total}`);
    }
    setReply(null);
  };

  const finish = () => {
    setStep(0);
    setReply(null);
    setDialed('');
    setCall('idle');
    solvePuzzle();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/65 p-3 backdrop-blur-[2px] animate-fadeIn sm:p-4">
      <div className="archive-sheet relative flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden animate-riseIn">
        <header className="shrink-0 border-b border-sepialine px-5 pb-3 pt-4 pr-14 sm:px-6">
          <button type="button" onClick={closePuzzle} aria-label="Tutup" className="btn-round absolute right-3 top-3 h-9 w-9">
            <X className="h-4 w-4" />
          </button>
          <div className="eyebrow flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5" /> Telepon Putar · Panggilan {Math.min(step + 1, total)}/{total}
          </div>
          <p className="mt-1 font-reading text-[15px] font-semibold text-ink">{done ? 'Semua panggilan selesai.' : fmtName(cur.prompt, name)}</p>
        </header>

        <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto px-4 py-4 sm:px-6 md:grid-cols-[1fr_1.1fr]">
          {/* Buku telepon */}
          <div className={`${showBook ? '' : 'hidden md:block'}`}>
            <div className="rounded-r-2xl border-l-[10px] border-maroon bg-[#f3ead2] p-4 shadow-inner">
              <div className="flex items-center gap-1.5 font-display text-base font-bold text-ink">
                <BookText className="h-4 w-4 text-maroon" /> Buku Telepon Djakarta
              </div>
              <ul className="mt-2 divide-y divide-dashed divide-sepialine">
                {cfg.lines.map((l) => (
                  <li key={l.id} className="py-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-sm font-bold text-ink">{l.label}</span>
                      <span className="story-sepia-text text-base font-bold tracking-[0.2em] text-maroon">{l.number}</span>
                    </div>
                    {l.note && <div className="font-reading text-[11px] leading-snug text-sepia">{l.note}</div>}
                  </li>
                ))}
              </ul>
              {cfg.phonebook.length > 0 && (
                <ul className="mt-2 space-y-1 rounded-lg bg-paper/70 px-3 py-2 font-reading text-[11px] italic leading-snug text-sepia">
                  {cfg.phonebook.map((t, i) => (
                    <li key={i}>• {t}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Telepon & piringan */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex w-full items-center justify-between gap-2 rounded-xl border-2 border-[#3b2a1c] bg-[#1e1611] px-4 py-2">
              <span className="story-sepia-text min-h-[1.75rem] text-2xl font-bold tracking-[0.35em] text-[#f2d894]">
                {dialed.padEnd(numLen, '·')}
              </span>
              <button
                type="button"
                onClick={() => call === 'idle' && setDialed((d) => d.slice(0, -1))}
                disabled={call !== 'idle' || !dialed}
                className="rounded-lg p-1.5 text-paper/70 hover:text-paper disabled:opacity-30"
                aria-label="Hapus angka"
              >
                <Delete className="h-5 w-5" />
              </button>
            </div>

            <svg
              ref={svg}
              viewBox="-120 -120 240 240"
              className="w-[min(19rem,78vw)] touch-none select-none"
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              <defs>
                <radialGradient id="dial-body" cx="0.4" cy="0.35" r="0.8">
                  <stop offset="0" stopColor="#4a423b" />
                  <stop offset="1" stopColor="#141110" />
                </radialGradient>
              </defs>
              <circle r={116} fill="url(#dial-body)" />
              {/* Angka tetap di bawah piringan */}
              {DIGITS.map((dg, i) => {
                const a = (holeAngle(i + 1) * Math.PI) / 180;
                return (
                  <g key={dg}>
                    <circle cx={Math.cos(a) * R_HOLE} cy={Math.sin(a) * R_HOLE} r={19} fill="#efe4c6" />
                    <text
                      x={Math.cos(a) * R_HOLE}
                      y={Math.sin(a) * R_HOLE + 1}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="18"
                      fontWeight="800"
                      fill="#2b211a"
                    >
                      {dg}
                    </text>
                  </g>
                );
              })}
              {/* Piringan berlubang yang berputar */}
              <g transform={`rotate(${rot})`}>
                <mask id="dial-holes">
                  <circle r={104} fill="#fff" />
                  {DIGITS.map((dg, i) => {
                    const a = (holeAngle(i + 1) * Math.PI) / 180;
                    return <circle key={dg} cx={Math.cos(a) * R_HOLE} cy={Math.sin(a) * R_HOLE} r={17} fill="#000" />;
                  })}
                  <circle r={44} fill="#000" />
                </mask>
                <circle r={104} fill="#b8a888" opacity={0.92} mask="url(#dial-holes)" />
                {DIGITS.map((dg, i) => {
                  const a = (holeAngle(i + 1) * Math.PI) / 180;
                  return (
                    <circle
                      key={dg}
                      cx={Math.cos(a) * R_HOLE}
                      cy={Math.sin(a) * R_HOLE}
                      r={18}
                      fill="transparent"
                      stroke="#7d6c4e"
                      strokeWidth={1.5}
                      className="cursor-grab active:cursor-grabbing"
                      onPointerDown={onDown(i + 1)}
                    />
                  );
                })}
              </g>
              {/* Label tengah */}
              <circle r={42} fill="#efe4c6" stroke="#7d6c4e" strokeWidth={2} />
              <text y={-6} textAnchor="middle" fontSize="11" fontWeight="800" fill="#7a1f1a">
                DJAKARTA
              </text>
              <text y={10} textAnchor="middle" fontSize="9" fill="#5c4b3e">
                seret angka ke ⟶
              </text>
              {/* Penahan jari */}
              <path
                d={`M ${Math.cos((STOP * Math.PI) / 180) * 98} ${Math.sin((STOP * Math.PI) / 180) * 98} L ${Math.cos((STOP * Math.PI) / 180) * 120} ${Math.sin((STOP * Math.PI) / 180) * 120}`}
                stroke="#c9a774"
                strokeWidth={7}
                strokeLinecap="round"
              />
            </svg>
            <p className="text-center text-[11px] font-bold text-sepia">
              Seret lubang angka searah jarum jam sampai penahan emas, atau ketuk angkanya / ketik dengan keyboard.
            </p>
            <button type="button" onClick={() => setShowBook((v) => !v)} className="text-xs font-extrabold text-maroon underline md:hidden">
              {showBook ? 'Sembunyikan buku telepon' : 'Lihat buku telepon'}
            </button>

            {call === 'ringing' && (
              <div className="flex items-center gap-2 rounded-xl border-2 border-brass bg-cream px-4 py-2 font-reading text-sm text-ink">
                <PhoneCall className="h-4 w-4 animate-pulse text-maroon" /> Kriiing… kriiing… menyambungkan {dialed}
              </div>
            )}
            {reply && (
              <div className={`w-full rounded-xl border-2 px-4 py-3 ${reply.ok ? 'border-success/60 bg-success/10' : 'border-danger/50 bg-danger/10 animate-shake'}`}>
                <div className="flex items-center gap-3">
                  <ExpressivePortrait id={speakerId(reply.speaker)} mood={reply.ok ? 'happy' : 'neutral'} className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-brass bg-cream" />
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-sepia">{fmtName(reply.speaker, name)}</div>
                    <p className="mt-0.5 font-reading text-[15px] leading-relaxed text-ink">{fmtName(reply.text, name)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {(reply || done) && (
          <footer className="shrink-0 border-t border-sepialine bg-cream/60 px-5 py-3 sm:px-6">
            <button type="button" onClick={done ? finish : hangUp} className="btn-chunky w-full py-2.5 text-sm" autoFocus>
              <PhoneOff className="h-4 w-4" />
              {done ? 'Selesai' : reply?.ok ? 'Tutup telepon, lanjut' : 'Tutup & putar nomor lain'}
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}
