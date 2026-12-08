import { useGameStore } from '../../../store/useGameStore';

const SLOTS = 8;

/**
 * Tas bergaya hotbar (seperti Minecraft) di bawah layar.
 * Berisi barang yang terbawa antar-babak (inventory) dan barang yang sedang dibawa di babak ini.
 */
export function Hotbar() {
  const inventory = useGameStore((s) => s.inventory);
  const carrying = useGameStore((s) => s.carrying);
  const items = [...inventory, ...carrying.filter((c) => !inventory.some((i) => i.id === c.id))].slice(0, SLOTS);
  return (
    <div className="pointer-events-auto flex gap-1 rounded-xl border-2 border-[#3b2a1c] bg-[#2b211a]/80 p-1 shadow-archive backdrop-blur-sm" aria-label="Tas">
      {Array.from({ length: SLOTS }).map((_, i) => {
        const it = items[i];
        const carried = it && !inventory.some((x) => x.id === it.id);
        return (
          <div
            key={i}
            title={it?.label}
            className={`group relative flex h-10 w-10 items-center justify-center rounded-md border-2 sm:h-12 sm:w-12 ${
              it ? (carried ? 'border-brass bg-[#5a4330]' : 'border-[#c9a774] bg-[#6b4f36]') : 'border-[#4a3828] bg-[#3a2c20]'
            }`}
          >
            {it && <span className="text-xl leading-none sm:text-2xl animate-riseIn">{it.icon}</span>}
            {it && (
              <span className="pointer-events-none absolute bottom-full mb-1.5 hidden whitespace-nowrap rounded bg-ink/90 px-2 py-0.5 text-[10px] font-bold text-paper group-hover:block">
                {it.label}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
