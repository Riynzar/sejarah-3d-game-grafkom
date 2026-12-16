import { CanvasTexture, Color, LinearFilter, NearestFilter, RepeatWrapping, SRGBColorSpace } from 'three';
import type { FloorStyle, WallStyle } from '../../../data/types';

/** Generator acak kecil yang stabil (supaya pola lantai tidak berubah tiap render). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shade(hex: string, dl: number) {
  return `#${new Color(hex).offsetHSL(0, 0, dl).getHexString()}`;
}

function finish(canvas: HTMLCanvasElement, repeatX: number, repeatY: number, pixel = false) {
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.magFilter = pixel ? NearestFilter : LinearFilter;
  t.minFilter = pixel ? NearestFilter : LinearFilter;
  t.anisotropy = 4;
  t.repeat.set(repeatX, repeatY);
  return t;
}

function noise(ctx: CanvasRenderingContext2D, size: number, amount: number, r: () => number) {
  const img = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

/**
 * Tekstur lantai prosedural. `tile` = ukuran satu ulangan pola (meter).
 * Semua digambar di kanvas — tidak ada file gambar eksternal.
 */
export function makeFloorTexture(style: FloorStyle, base: string, alt: string | undefined, w: number, d: number) {
  const c = document.createElement('canvas');
  const S = 256;
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const r = rng(base.length * 97 + style.length * 13);
  let tile = 2.2;
  let pixel = false;
  const a2 = alt ?? shade(base, -0.08);
  switch (style) {
    case 'checker': {
      c.width = 2;
      c.height = 2;
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 2, 2);
      // Tanpa warna kedua: kotak halus bawaan; dengan warna kedua: lantai tegel catur yang tegas
      ctx.fillStyle = alt ?? shade(base, -0.045);
      ctx.fillRect(0, 0, 1, 1);
      ctx.fillRect(1, 1, 1, 1);
      pixel = true;
      tile = alt ? 1.6 : 2.2;
      break;
    }
    case 'planks': {
      // Papan kayu memanjang dengan sambungan selang-seling
      const rows = 8;
      const h = S / rows;
      for (let i = 0; i < rows; i++) {
        ctx.fillStyle = shade(base, (r() - 0.5) * 0.08);
        ctx.fillRect(0, i * h, S, h);
        ctx.fillStyle = shade(base, -0.16);
        ctx.fillRect(0, i * h, S, 2);
        const off = (i % 2) * (S / 2) + r() * 40;
        ctx.fillRect(off % S, i * h, 2, h);
        for (let k = 0; k < 6; k++) {
          ctx.fillStyle = shade(base, -0.05 - r() * 0.04);
          ctx.fillRect(r() * S, i * h + 3 + r() * (h - 6), 20 + r() * 40, 1);
        }
      }
      tile = 3.2;
      break;
    }
    case 'parquet': {
      // Parket tulang ikan sederhana (blok bergantian arah)
      const n = 4;
      const b = S / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const vertical = (i + j) % 2 === 0;
          for (let k = 0; k < 4; k++) {
            ctx.fillStyle = shade(k % 2 ? base : a2, (r() - 0.5) * 0.06);
            if (vertical) ctx.fillRect(i * b + (k * b) / 4, j * b, b / 4, b);
            else ctx.fillRect(i * b, j * b + (k * b) / 4, b, b / 4);
          }
          ctx.strokeStyle = shade(base, -0.2);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(i * b, j * b, b, b);
        }
      tile = 2.4;
      break;
    }
    case 'tegel': {
      // Ubin tegel kunci (motif bunga 4 kelopak) khas rumah 1940-an
      const n = 2;
      const b = S / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const x = i * b;
          const y = j * b;
          ctx.fillStyle = base;
          ctx.fillRect(x, y, b, b);
          ctx.fillStyle = a2;
          ctx.beginPath();
          ctx.arc(x, y, b * 0.42, 0, Math.PI * 2);
          ctx.arc(x + b, y, b * 0.42, 0, Math.PI * 2);
          ctx.arc(x, y + b, b * 0.42, 0, Math.PI * 2);
          ctx.arc(x + b, y + b, b * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = shade(base, 0.08);
          ctx.beginPath();
          for (let p = 0; p < 4; p++) {
            const ang = (p * Math.PI) / 2 + Math.PI / 4;
            ctx.ellipse(x + b / 2 + Math.cos(ang) * b * 0.14, y + b / 2 + Math.sin(ang) * b * 0.14, b * 0.12, b * 0.06, ang, 0, Math.PI * 2);
          }
          ctx.fill();
          ctx.fillStyle = a2;
          ctx.beginPath();
          ctx.arc(x + b / 2, y + b / 2, b * 0.06, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = shade(base, -0.18);
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, b, b);
        }
      tile = 1.4;
      break;
    }
    case 'terracotta': {
      const n = 4;
      const b = S / n;
      ctx.fillStyle = shade(base, -0.2);
      ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          ctx.fillStyle = shade(base, (r() - 0.5) * 0.1);
          ctx.fillRect(i * b + 3, j * b + 3, b - 6, b - 6);
        }
      noise(ctx, S, 18, r);
      tile = 2.0;
      break;
    }
    case 'marble': {
      const n = 2;
      const b = S / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          ctx.fillStyle = (i + j) % 2 ? base : a2;
          ctx.fillRect(i * b, j * b, b, b);
        }
      ctx.strokeStyle = 'rgba(120,110,100,0.25)';
      for (let k = 0; k < 10; k++) {
        ctx.lineWidth = 0.5 + r() * 1.5;
        ctx.beginPath();
        let x = r() * S;
        let y = r() * S;
        ctx.moveTo(x, y);
        for (let q = 0; q < 6; q++) {
          x += (r() - 0.4) * 60;
          y += (r() - 0.5) * 60;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(80,70,60,0.35)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= n; i++) {
        ctx.beginPath();
        ctx.moveTo(i * b, 0);
        ctx.lineTo(i * b, S);
        ctx.moveTo(0, i * b);
        ctx.lineTo(S, i * b);
        ctx.stroke();
      }
      tile = 2.6;
      break;
    }
    case 'lab_tile': {
      const n = 8;
      const b = S / n;
      ctx.fillStyle = shade(base, -0.15);
      ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          ctx.fillStyle = (i + j) % 7 === 0 ? a2 : shade(base, (r() - 0.5) * 0.03);
          ctx.fillRect(i * b + 1.5, j * b + 1.5, b - 3, b - 3);
        }
      tile = 1.6;
      break;
    }
    case 'dirt':
    case 'grass': {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
      for (let k = 0; k < 900; k++) {
        ctx.fillStyle = shade(k % 3 ? base : a2, (r() - 0.5) * 0.12);
        const sz = style === 'grass' ? 1 + r() * 2 : 2 + r() * 5;
        if (style === 'grass') ctx.fillRect(r() * S, r() * S, sz, sz * 3);
        else {
          ctx.beginPath();
          ctx.arc(r() * S, r() * S, sz, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      tile = 3.5;
      break;
    }
    case 'road':
    case 'cobble': {
      ctx.fillStyle = shade(base, -0.18);
      ctx.fillRect(0, 0, S, S);
      const rows = 8;
      const h = S / rows;
      for (let i = 0; i < rows; i++) {
        const off = (i % 2) * (h / 2);
        for (let x = -h; x < S + h; x += h) {
          ctx.fillStyle = shade(i % 3 === 0 && style === 'cobble' ? a2 : base, (r() - 0.5) * 0.1);
          const rr = style === 'cobble' ? h * 0.45 : 6;
          ctx.beginPath();
          ctx.roundRect(x + off + 2, i * h + 2, h - 4, h - 4, rr);
          ctx.fill();
        }
      }
      tile = style === 'cobble' ? 2.2 : 3.0;
      break;
    }
  }
  return finish(c, w / tile, d / tile, pixel);
}

/** Tekstur dinding prosedural (kertas dinding, lambris kayu, gedek bambu, keramik). */
export function makeWallTexture(style: WallStyle, base: string, alt: string | undefined, len: number, h: number) {
  const c = document.createElement('canvas');
  const S = 256;
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const r = rng(len * 31 + style.length);
  const a2 = alt ?? shade(base, -0.12);
  let tileX = 1.6;
  let tileY = h;
  switch (style) {
    case 'wainscot': {
      // Atas plester, bawah lambris kayu berpanel
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
      const split = S * 0.62;
      ctx.fillStyle = a2;
      ctx.fillRect(0, split, S, S - split);
      ctx.fillStyle = shade(a2, -0.15);
      ctx.fillRect(0, split - 6, S, 8);
      ctx.strokeStyle = shade(a2, -0.2);
      ctx.lineWidth = 3;
      for (let x = 12; x < S; x += S / 2) ctx.strokeRect(x, split + 14, S / 2 - 24, S - split - 28);
      break;
    }
    case 'wallpaper': {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = a2;
      for (let y = 0; y < S; y += 64)
        for (let x = 0; x < S; x += 64) {
          const ox = (y / 64) % 2 ? 32 : 0;
          ctx.beginPath();
          ctx.ellipse(x + ox + 16, y + 20, 6, 10, 0, 0, Math.PI * 2);
          ctx.ellipse(x + ox + 16, y + 38, 3, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      ctx.fillStyle = shade(base, -0.05);
      for (let x = 0; x < S; x += 32) ctx.fillRect(x, 0, 2, S);
      tileX = 1.2;
      tileY = 1.2;
      break;
    }
    case 'wood_panel': {
      for (let x = 0; x < S; x += 32) {
        ctx.fillStyle = shade(base, (r() - 0.5) * 0.08);
        ctx.fillRect(x, 0, 32, S);
        ctx.fillStyle = shade(base, -0.18);
        ctx.fillRect(x, 0, 2, S);
      }
      ctx.fillStyle = shade(base, -0.2);
      ctx.fillRect(0, S * 0.3, S, 5);
      break;
    }
    case 'gedek': {
      // Anyaman bambu (gedek) rumah desa
      const b = 16;
      for (let y = 0; y < S; y += b)
        for (let x = 0; x < S; x += b) {
          const horiz = ((x + y) / b) % 2 === 0;
          ctx.fillStyle = shade(horiz ? base : a2, (r() - 0.5) * 0.06);
          ctx.fillRect(x, y, b, b);
          ctx.fillStyle = shade(base, -0.15);
          if (horiz) ctx.fillRect(x, y + b - 2, b, 2);
          else ctx.fillRect(x + b - 2, y, 2, b);
        }
      tileX = 1.0;
      tileY = 1.0;
      break;
    }
    case 'tile': {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
      const split = S * 0.45;
      ctx.fillStyle = shade(a2, -0.1);
      ctx.fillRect(0, split, S, S - split);
      for (let y = split; y < S; y += 21)
        for (let x = 0; x < S; x += 21) {
          ctx.fillStyle = a2;
          ctx.fillRect(x + 1, y + 1, 19, 19);
        }
      break;
    }
    case 'museum': {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = a2;
      ctx.fillRect(0, S * 0.8, S, S * 0.2);
      ctx.fillStyle = shade(base, -0.1);
      ctx.fillRect(0, S * 0.22, S, 4);
      break;
    }
    default:
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, S, S);
  }
  noise(ctx, S, 8, r);
  return finish(c, Math.max(1, len / tileX), Math.max(1, h / tileY));
}
