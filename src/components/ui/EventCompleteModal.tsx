import { Award, BookOpen, Home, Landmark, RotateCcw, Star } from 'lucide-react';
import { getActiveEvent, starsOf, useGameStore } from '../../store/useGameStore';

/** Tempat bersejarah yang masih bisa dikunjungi sekarang. */
const VISIT = [
  { name: 'Museum Perumusan Naskah Proklamasi', where: 'Jl. Imam Bonjol 1, Menteng, Jakarta Pusat' },
  { name: "Museum Gedung Joang '45", where: 'Jl. Menteng Raya 31, Jakarta Pusat' },
  { name: 'Rumah Sejarah Rengasdengklok (rumah Djiauw Kie Siong)', where: 'Jl. Perintis Kemerdekaan, Rengasdengklok, Karawang' },
  { name: 'Monumen Kebulatan Tekad', where: 'Rengasdengklok, Karawang' },
  { name: 'Taman Proklamasi', where: 'Jl. Proklamasi, Jakarta Pusat' },
];

/**
 * Layar penutup arsip setelah pemain menyelesaikan seluruh stage peristiwa.
 * Menggunakan layout fixed-height card (`flex-col max-h-[92vh] overflow-hidden`)
 * dengan daftar kronologi yang dapat di-scroll (`flex-1 min-h-0 overflow-y-auto`)
 * serta footer tombol aksi (`Kembali ke Lobby` & `Main Ulang`) yang selalu terlihat.
 */
export function EventCompleteModal() {
  const event = useGameStore(getActiveEvent);
  const startEvent = useGameStore((s) => s.startEvent);
  const exitToHub = useGameStore((s) => s.exitToHub);
  const scores = useGameStore((s) => s.scores);
  const name = useGameStore((s) => s.playerName);

  if (!event) return null;
  const scored = event.rooms.map((_, i) => i).filter((i) => scores[i] && event.rooms[i].mechanic.type !== 'cutscene_only');
  const total = scored.reduce((a, i) => a + starsOf(scores[i]), 0);

  return (
    <div className="paper-texture flex h-full w-full items-center justify-center overflow-hidden p-4 sm:p-6">
      <div className="archive-sheet flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden animate-riseIn">
        {/* Header tetap */}
        <header className="shrink-0 border-b border-sepialine px-6 py-5 text-center sm:px-8">
          <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-brass bg-cream text-maroon">
            <Award className="h-5 w-5" />
          </div>
          <div className="eyebrow">Peristiwa Selesai</div>
          <h1 className="mt-0.5 font-display text-2xl font-extrabold text-ink sm:text-3xl">{event.title}</h1>
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="rounded-full bg-maroon px-2.5 py-0.5 font-ui text-[11px] font-bold text-paper">
              {event.year}
            </span>
            <span className="rounded-full border border-sepialine bg-cream px-2.5 py-0.5 font-ui text-[11px] font-bold text-sepia">
              {event.rooms.length} Babak Tuntas
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-brass bg-cream px-2.5 py-0.5 font-ui text-[11px] font-bold text-brass-dark">
              <Star className="h-3 w-3 fill-current" /> {total}/{scored.length * 3}
            </span>
          </div>
          <p className="mx-auto mt-3 max-w-md font-reading text-sm italic leading-relaxed text-sepia">
            Terima kasih sudah menyaksikan, {name}. Tanpa keberanian golongan muda, Proklamasi bisa tertunda. Tanpa
            kehati-hatian golongan tua, banyak nyawa bisa melayang. Keduanya berperan.
          </p>
        </header>

        {/* Area kronologi yang dapat di-scroll dengan mulus */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-8 sm:py-5">
          <div className="mb-3 flex items-center gap-2 font-display text-base font-bold text-ink">
            <Landmark className="h-4 w-4 text-maroon" />
            <span>Kunjungi Tempat Aslinya</span>
          </div>
          <ul className="mb-5 grid gap-2 sm:grid-cols-2">
            {VISIT.map((v) => (
              <li key={v.name} className="rounded-xl border border-sepialine bg-cream/70 px-3 py-2">
                <div className="font-display text-sm font-bold text-ink">{v.name}</div>
                <div className="font-reading text-[11px] text-sepia">{v.where}</div>
              </li>
            ))}
          </ul>

          <div className="mb-3 flex items-center gap-2 font-display text-base font-bold text-ink">
            <BookOpen className="h-4 w-4 text-maroon" />
            <span>Rekam Kronologi & Rujukan Pustaka</span>
          </div>

          <ol className="space-y-3.5">
            {event.rooms.map((r, idx) => (
              <li key={r.id} className="rounded-xl border border-sepialine bg-parchment/85 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-sm font-bold text-ink sm:text-base">
                    {r.babak ?? idx + 1} · {r.historicalReading.title}
                  </h2>
                  <span className="flex items-center gap-2 text-[11px] font-bold text-brass-dark">
                    {r.dateLabel}
                    {scores[idx] && r.mechanic.type !== 'cutscene_only' && (
                      <span className="flex">
                        {[0, 1, 2].map((i) => (
                          <Star key={i} className={`h-3 w-3 ${i < starsOf(scores[idx]) ? 'fill-current' : 'opacity-30'}`} />
                        ))}
                      </span>
                    )}
                  </span>
                </div>
                <p className="mt-1.5 font-reading text-xs leading-relaxed text-ink sm:text-sm">
                  {r.historicalReading.body.join(' ')}
                </p>
                <div className="mt-2 rounded-lg border border-sepialine/70 bg-cream px-3 py-1.5 font-reading text-[11px] italic text-sepia">
                  Sumber: {r.historicalReading.source.join(' · ')}
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 rounded-xl border border-sepialine bg-cream px-4 py-2.5 font-reading text-xs italic leading-relaxed text-sepia">
            Dialog di game ini disederhanakan dari catatan sejarah. Kalimat bertanda ★ tercatat dalam sumber. Tokoh pemain
            (Raka) dan pemandu museum adalah tokoh rekaan.
          </p>
        </div>

        {/* Footer tombol aksi selalu menempel di bawah (tidak pernah terpotong) */}
        <footer className="shrink-0 border-t border-sepialine bg-cream/70 px-5 py-3.5 sm:px-8 sm:py-4">
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
            <button type="button" onClick={exitToHub} className="btn-secondary w-full sm:w-auto">
              <Home className="h-4 w-4" />
              <span>Kembali ke Lobby</span>
            </button>
            <button type="button" onClick={() => startEvent(event.slug)} className="btn-chunky w-full sm:w-auto">
              <RotateCcw className="h-4 w-4" />
              <span>Main Ulang</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
