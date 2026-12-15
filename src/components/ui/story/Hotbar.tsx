import {
  Armchair, Sprout, FilePenLine, FileText, Flag, Handshake, Lamp, Mic, Radio,
  ScrollText, ShoppingBasket, Users, Wheat, type LucideIcon,
} from 'lucide-react';
import { useGameStore } from '../../../store/useGameStore';

const symbols: Record<string, LucideIcon> = {
  '📻': Radio, '✊': Users, '📜': ScrollText, '🧺': ShoppingBasket, '🪔': Lamp,
  '🌾': Wheat, '🪑': Armchair, '📝': FilePenLine, '🇮🇩': Flag, '🎋': Sprout, '🎙️': Mic, '🤝': Handshake,
};

export function Hotbar() {
  const inventory = useGameStore((s) => s.inventory);
  const carrying = useGameStore((s) => s.carrying);
  const items = [...inventory, ...carrying.filter((c) => !inventory.some((i) => i.id === c.id))].slice(0, 8);
  if (!items.length) return null;

  return (
    <ul className="hotbar archive-panel pointer-events-auto flex max-w-full gap-1 p-1" aria-label="Tas">
      {items.map((item) => {
        const carried = !inventory.some((x) => x.id === item.id);
        const Icon = symbols[item.icon] ?? FileText;
        return (
          <li key={item.id} tabIndex={0} className={`group grid h-10 w-10 place-items-center rounded-md focus-visible:outline-forest ${
            carried ? 'bg-forest text-paper' : 'bg-cream text-ink'
          }`}>
            <Icon size={21} />
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 w-max max-w-[85vw] -translate-x-1/2 rounded-md bg-ink px-3 py-1 text-sm text-paper opacity-0 group-hover:opacity-100 group-focus:opacity-100">
              {item.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
