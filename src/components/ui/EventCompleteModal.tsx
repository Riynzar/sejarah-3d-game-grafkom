import { ChevronDown, Home, RotateCcw } from 'lucide-react';
import { GameDialog } from './GameDialog';
import { Reading } from './HistoricalPopup';
import { Stars } from './Stars';
import { FiguresGallery } from './FiguresGallery';
import { getActiveEvent, maxStars, starsOf, useGameStore } from '../../store/useGameStore';

/** Tempat bersejarah yang masih bisa dikunjungi sekarang. */
const VISIT = [
  { name: 'Museum Perumusan Naskah Proklamasi', where: 'Jl. Imam Bonjol 1, Menteng, Jakarta Pusat' },
  { name: "Museum Gedung Joang '45", where: 'Jl. Menteng Raya 31, Jakarta Pusat' },
  { name: 'Rumah Sejarah Rengasdengklok (rumah Djiauw Kie Siong)', where: 'Jl. Perintis Kemerdekaan, Rengasdengklok, Karawang' },
  { name: 'Monumen Kebulatan Tekad', where: 'Rengasdengklok, Karawang' },
  { name: 'Taman Proklamasi', where: 'Jl. Proklamasi, Jakarta Pusat' },
];

function CompletionSeal() {
  return (
    <svg className="completion-seal" viewBox="0 0 108 108" aria-label="Selesai" role="img">
      <g stroke="currentColor" fill="none">
        <circle cx="54" cy="54" r="50" strokeWidth="2.5" />
        <circle cx="54" cy="54" r="45" />
        <path d="M41 48V19m0 3c11-6 18 6 30 0v20c-12 6-19-6-30 0" strokeWidth="2" />
        <path d="M41 22c11-6 18 6 30 0v10c-12 6-19-6-30 0z" fill="currentColor" />
        <path d="M13 51h82M13 75h82" strokeWidth="2" />
      </g>
      <g fill="currentColor" textAnchor="middle">
        <text x="55" y="69" fontSize="17" fontWeight="bold" letterSpacing="1.5">SELESAI</text>
        <text x="54" y="90" fontSize="14">★</text>
      </g>
    </svg>
  );
}

export function EventCompleteModal() {
  const event = useGameStore(getActiveEvent);
  const startEvent = useGameStore((s) => s.startEvent);
  const exitToHub = useGameStore((s) => s.exitToHub);
  const scores = useGameStore((s) => s.scores);
  const name = useGameStore((s) => s.playerName);

  if (!event) return null;
  const scored = event.rooms.map((_, i) => i).filter((i) => scores[i] && event.rooms[i].mechanic.type !== 'cutscene_only');
  const total = scored.reduce((a, i) => a + starsOf(scores[i]), 0);
  const possible = scored.reduce((a, i) => a + maxStars(event.rooms[i]), 0);

  return (
    <GameDialog title="Laporan perjalanan" className="journey-report max-w-2xl">
      <div className="dialog-body">
        <header className="report-heading">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.15em] text-maroon-dark">Laporan perjalanan</p>
            <h1 className="page-title my-1">{event.title}</h1>
            <p className="text-sepia">Jurnal {name} · {event.year}</p>
          </div>
          <CompletionSeal />
        </header>
        <dl className="report-totals">
          <div><dt>Bagian selesai</dt><dd>{event.rooms.length}</dd></div>
          <div><dt>Bintang</dt><dd>{total} / {possible}</dd></div>
          <div><dt>Tanpa kesalahan</dt><dd>{scored.filter((i) => scores[i].mistakes === 0).length} / {scored.length}</dd></div>
        </dl>
        <p className="my-5 font-display text-xl italic leading-snug">
          Kamu menemani Wikana di Pegangsaan dan menyaksikan Proklamasi. Bagian mana yang paling kamu ingat?
        </p>
        <FiguresGallery />
        <h2 className="report-section">Catatan per babak</h2>
        <p className="mb-1 text-sm text-sepia">Pilih bagian untuk membaca kembali kisah dan sumbernya.</p>
        {event.rooms.map((room, i) => (
          <details key={room.id} className="journal-entry">
            <summary>
              <span className="min-w-0 grow">
                <span className="block text-sm font-semibold text-sepia">{room.babak ?? i + 1} · {room.dateLabel}</span>
                {room.historicalReading.title}
              </span>
              {scores[i] && room.mechanic.type !== 'cutscene_only' && <Stars score={scores[i]} room={room} />}
              <ChevronDown size={19} className="shrink-0" />
            </summary>
            {scores[i] && room.mechanic.type !== 'cutscene_only' && (
              <p className="mb-3 text-sm font-semibold text-forest">
                {scores[i].mistakes === 0 ? 'Tanpa kesalahan dalam misi' : `${scores[i].mistakes} kesalahan dalam misi`}
                {room.quiz && (scores[i].quiz ? ' · Kuis benar di percobaan pertama' : ' · Kuis diulang')}
              </p>
            )}
            <Reading room={room} />
          </details>
        ))}
        <p className="my-5 text-[15px] leading-relaxed text-sepia">
          Dialog di game ini disederhanakan dari catatan sejarah. Kalimat bertanda ★ tercatat dalam sumber. Tokoh pemain
          (Raka) dan pemandu museum adalah tokoh rekaan.
        </p>
        <h2 className="report-section">Kunjungi tempat aslinya</h2>
        <ul className="divide-y divide-sepialine">
          {VISIT.map((v) => (
            <li key={v.name} className="py-3">
              <div className="font-bold">{v.name}</div>
              <div className="text-[15px] text-sepia">{v.where}</div>
            </li>
          ))}
        </ul>
      </div>
      <footer className="dialog-footer flex flex-wrap justify-between gap-2">
        <button onClick={exitToHub} className="btn-secondary grow"><Home size={18} /> Ke lobi</button>
        <button onClick={() => startEvent(event.slug)} className="btn-primary grow">
          <RotateCcw size={18} /> Main lagi
        </button>
      </footer>
    </GameDialog>
  );
}
