import { Star } from 'lucide-react';
import { maxStars, starsOf, type RoomScore } from '../../store/useGameStore';
import type { RoomDef } from '../../data/types';

export function Stars({ score, room }: { score: RoomScore; room: RoomDef }) {
  const stars = starsOf(score);
  const max = maxStars(room);
  return (
    <span role="img" aria-label={`${stars} dari ${max} bintang`} className="inline-flex shrink-0 gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} size={19} className={i < stars ? 'fill-brass text-brass-dark' : 'text-sepialine'} />
      ))}
    </span>
  );
}
