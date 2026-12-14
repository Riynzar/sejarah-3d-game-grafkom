import { Clock, MapPin, Landmark } from 'lucide-react';
import type { PlaceCard } from '../../../data/types';
import { MiniMap } from './MiniMap';

export function PlaceCardView({ place, compact = false }: { place: PlaceCard; compact?: boolean }) {
  return (
    <div className={compact ? 'my-4' : 'archive-sheet w-full max-w-xl p-5'}>
      <div className="grid items-center gap-4 sm:grid-cols-2">
        <MiniMap pin={place.pin} className="mx-auto max-h-40 w-full rounded-md" />
        <div>
          <div className="eyebrow flex items-center gap-1.5">
            <MapPin size={16} /> Lokasi
          </div>
          <h3 className="mt-1 font-display text-2xl font-bold leading-tight text-forest">{place.name}</h3>
          <p className="mt-1 text-[15px] leading-snug">{place.address}</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-maroon">
            <Clock size={16} className="shrink-0" /> {place.time}
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-start gap-2 border-t border-sepialine pt-3">
        <Landmark size={18} className="mt-1 shrink-0 text-forest" />
        <p className="text-[15px] leading-relaxed"><b>Sekarang:</b> {place.now}</p>
      </div>
    </div>
  );
}
