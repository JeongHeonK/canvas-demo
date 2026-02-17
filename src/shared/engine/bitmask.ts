export function createMask(width: number, height: number): Uint8Array {
  return new Uint8Array(width * height);
}

export function getMaskPixel(mask: Uint8Array, x: number, y: number, width: number): number {
  return mask[y * width + x];
}

export function setMaskPixel(
  mask: Uint8Array,
  x: number,
  y: number,
  width: number,
  value: number,
): void {
  mask[y * width + x] = value;
}

export function clearMask(mask: Uint8Array): void {
  mask.fill(0);
}

export function cloneMask(mask: Uint8Array): Uint8Array {
  return new Uint8Array(mask);
}

export function applyBrush(
  mask: Uint8Array,
  cx: number,
  cy: number,
  radius: number,
  value: number,
  width: number,
  height: number,
): void {
  const minX = Math.max(0, cx - radius);
  const maxX = Math.min(width - 1, cx + radius);
  const minY = Math.max(0, cy - radius);
  const maxY = Math.min(height - 1, cy + radius);
  const r2 = radius * radius;

  for (let y = minY; y <= maxY; y++) {
    const dy = y - cy;
    const dy2 = dy * dy;
    for (let x = minX; x <= maxX; x++) {
      const dx = x - cx;
      if (dx * dx + dy2 <= r2) {
        mask[y * width + x] = value;
      }
    }
  }
}

export interface MaskImageData {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export function maskToImageData(
  mask: Uint8Array,
  width: number,
  height: number,
  r: number,
  g: number,
  b: number,
  a: number,
): MaskImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] !== 0) {
      const offset = i * 4;
      data[offset] = r;
      data[offset + 1] = g;
      data[offset + 2] = b;
      data[offset + 3] = a;
    }
  }
  return { data, width, height };
}

export function xorMasks(a: Uint8Array, b: Uint8Array, out: Uint8Array): void {
  for (let i = 0; i < a.length; i++) {
    out[i] = a[i] ^ b[i];
  }
}

export function applyXorDelta(mask: Uint8Array, delta: Uint8Array): void {
  for (let i = 0; i < mask.length; i++) {
    mask[i] ^= delta[i];
  }
}

export function bresenhamLine(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  callback: (x: number, y: number) => void,
): void {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);

  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;

  for (;;) {
    callback(x0, y0);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}
