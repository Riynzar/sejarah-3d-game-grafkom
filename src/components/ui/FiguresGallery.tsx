import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, ExternalLink, Users, X } from 'lucide-react';
import { FIGURES, type Figure } from '../../data/figures';
import { usePortrait } from './story/usePortrait';

/** Cache URL foto asli per tokoh supaya tidak mengambil ulang. */
const photoCache = new Map<string, string | null>();

/**
 * Ambil foto asli tokoh. Urutan: file lokal public/foto-asli/<id>.jpg, lalu gambar ringkasan
 * artikel Wikipedia (Wikimedia Commons). Mengembalikan null bila tidak ada.
 */
async function loadRealPhoto(f: Figure): Promise<string | null> {
  if (photoCache.has(f.id)) return photoCache.get(f.id)!;
  const local = `${import.meta.env.BASE_URL}foto-asli/${f.id}.jpg`;
  const okLocal = await new Promise<boolean>((res) => {
    const img = new Image();
    img.onload = () => res(true);
    img.onerror = () => res(false);
    img.src = local;
  });
  if (okLocal) {
    photoCache.set(f.id, local);
    return local;
  }
  if (f.wiki) {
    for (const lang of ['id', 'en']) {
      try {
        const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(f.wiki)}`);
        if (!r.ok) continue;
        const j = await r.json();
        const url: string | undefined = j?.originalimage?.source ?? j?.thumbnail?.source;
        if (url) {
          photoCache.set(f.id, url);
          return url;
        }
      } catch {
        /* offline */
      }
    }
  }
  photoCache.set(f.id, null);
  return null;
}

function GamePortrait({ id, className = '' }: { id: string; className?: string }) {
  const src = usePortrait(id);
  if (!src)
    return (
      <div className={`flex items-center justify-center bg-parchment text-sepia ${className}`}>
        <Camera className="h-1/3 w-1/3" />
      </div>
    );
  return <img src={src} alt="" draggable={false} className={`object-contain ${className}`} />;
}

/** Galeri "Tokoh dalam Peristiwa": kartu potret + nama; klik untuk biografi, foto asli, dan foto karakter. */
export function FiguresGallery() {
  const [open, setOpen] = useState<Figure | null>(null);
  return (
    <>
      <div className="mb-3 flex items-center gap-2 font-display text-base font-bold text-ink">
        <Users className="h-4 w-4 text-maroon" />
        <span>Tokoh dalam Peristiwa</span>
        <span className="font-ui text-[11px] font-semibold text-sepia">· klik untuk biografi</span>
      </div>
      <ul className="mb-5 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
        {FIGURES.map((f) => (
          <li key={f.id}>
            <button
              type="button"
              onClick={() => setOpen(f)}
              className="group flex w-full flex-col items-center rounded-xl border border-sepialine bg-cream/70 p-1.5 text-center transition hover:-translate-y-0.5 hover:border-brass hover:bg-cream"
            >
              <div className="aspect-square w-full overflow-hidden rounded-lg bg-gradient-to-b from-parchment to-cream">
                <GamePortrait id={f.id} className="h-full w-full transition group-hover:scale-105" />
              </div>
              <div className="mt-1 line-clamp-2 font-display text-[11px] font-bold leading-tight text-ink">{f.name}</div>
            </button>
          </li>
        ))}
      </ul>
      {open && createPortal(<FigureModal f={open} onClose={() => setOpen(null)} />, document.body)}
    </>
  );
}

function FigureModal({ f, onClose }: { f: Figure; onClose: () => void }) {
  const [photo, setPhoto] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    setPhoto(undefined);
    loadRealPhoto(f).then((u) => live && setPhoto(u));
    return () => {
      live = false;
    };
  }, [f]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/60 p-3 backdrop-blur-sm" onClick={onClose}>
      <div
        className="archive-sheet relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden animate-riseIn"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={f.name}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-full border border-sepialine bg-cream p-1.5 text-sepia hover:text-maroon"
          aria-label="Tutup"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="eyebrow">{f.role}</div>
          <h2 className="font-display text-2xl font-extrabold text-ink">{f.name}</h2>
          <div className="font-ui text-xs font-bold text-brass-dark">{f.life}</div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <figure className="flex flex-col">
              <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl border-4 border-cream bg-parchment shadow-md">
                {photo === undefined && <span className="animate-pulse font-ui text-xs text-sepia">Memuat foto…</span>}
                {photo === null && (
                  <span className="px-3 text-center font-reading text-xs italic text-sepia">
                    Foto asli tidak tersedia{f.wiki ? ' (periksa koneksi internet)' : ''}.
                  </span>
                )}
                {photo && <img src={photo} alt={`Foto asli ${f.name}`} className="h-full w-full object-cover sepia-[.35]" />}
              </div>
              <figcaption className="mt-1 text-center font-ui text-[11px] font-bold text-sepia">Foto asli</figcaption>
            </figure>
            <figure className="flex flex-col">
              <div className="aspect-[3/4] overflow-hidden rounded-xl border-4 border-cream bg-gradient-to-b from-parchment to-cream shadow-md">
                <GamePortrait id={f.id} className="h-full w-full" />
              </div>
              <figcaption className="mt-1 text-center font-ui text-[11px] font-bold text-sepia">Karakter di game</figcaption>
            </figure>
          </div>

          <p className="mt-4 font-reading text-sm leading-relaxed text-ink">{f.bio}</p>
          <div className="mt-3 rounded-lg border border-sepialine bg-cream px-3 py-2 font-reading text-xs text-ink">
            <span className="font-bold text-maroon">Dalam cerita: </span>
            {f.inStory}
          </div>
          {f.wiki && (
            <a
              href={`https://id.wikipedia.org/wiki/${encodeURIComponent(f.wiki)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 font-ui text-[11px] font-bold text-sepia underline hover:text-maroon"
            >
              Baca lebih lanjut di Wikipedia <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <p className="mt-2 font-reading text-[10px] italic text-sepia">
            Foto asli: Wikipedia/Wikimedia Commons (domain publik/lisensi bebas), kecuali file lokal.
          </p>
        </div>
      </div>
    </div>
  );
}
