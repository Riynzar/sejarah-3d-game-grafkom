/**
 * DAFTAR UTAMA seluruh peristiwa sejarah (dibaca otomatis oleh HomeHub).
 *
 * Menambah peristiwa baru:
 *   1. Buat file `src/data/events/<slug>.ts` yang mengekspor objek `HistoricalEvent`.
 *   2. Import di bawah ini dan tambahkan ke array `EVENTS_REGISTRY`.
 *   JANGAN menghapus atau menimpa peristiwa yang sudah ada.
 */
import type { HistoricalEvent } from './types';
import { rengasdengklok } from './events/rengasdengklok';

export const EVENTS_REGISTRY: HistoricalEvent[] = [
  rengasdengklok,
  // ← tambahkan peristiwa baru di sini
];

export function getEventBySlug(slug: string): HistoricalEvent | undefined {
  return EVENTS_REGISTRY.find((e) => e.slug === slug);
}
