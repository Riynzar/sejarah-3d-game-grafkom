import { Clock, MapPin, Landmark } from 'lucide-react';
import type { PlaceCard } from '../../../data/types';
import { MiniMap } from './MiniMap';

/** Kartu tempat di awal setiap babak (juga dipakai di galeri Jurnal). */
export function PlaceCardView({ place, compact = false }: { place: PlaceCard; compact?: boolean }) {
  return (
    <div className={`archive-sheet overflow-hidden ${compact ? '' : 'w-full max-w-lg'}`}>
      <div className="grid gap-0 sm:grid-cols-[1fr_1.05fr]">
        <div className="bg-[#efe3c8] p-2">
          <MiniMap pin={place.pin} className="h-full w-full rounded-lg" />
        </div>
        <div className="p-4 sm:p-5">
          <div className="eyebrow flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            <span>Kartu Tempat</span>
          </div>
          <h3 className={`mt-1 font-display font-extrabold uppercase leading-tight text-ink ${compact ? 'text-base' : 'text-xl sm:text-2xl'}`}>
            {place.name}
          </h3>
          <p className="mt-1 font-reading text-xs leading-relaxed text-sepia sm:text-sm">{place.address}</p>
          <p className="mt-2 flex items-center gap-1.5 font-ui text-xs font-extrabold text-maroon">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            {place.time}
          </p>
        </div>
      </div>
      <div className="flex items-start gap-2 border-t border-sepialine bg-cream/70 px-4 py-2.5 sm:px-5">
        <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
        <p className="font-reading text-xs leading-relaxed text-ink sm:text-[13px]">
          <b>Sekarang:</b> {place.now}
        </p>
      </div>
    </div>
  );
}
