/** Posisi tempat di peta mini Jakarta–Karawang (0–1, bukan skala asli). */
export const MAP_POINTS = {
  desIndes: [0.17, 0.3],
  maeda: [0.21, 0.4],
  menteng31: [0.24, 0.44],
  cikini: [0.27, 0.48],
  pegangsaan: [0.29, 0.53],
  pejambon: [0.2, 0.47],
  karawang: [0.7, 0.62],
  rengasdengklok: [0.82, 0.36],
} as const satisfies Record<string, [number, number]>;
