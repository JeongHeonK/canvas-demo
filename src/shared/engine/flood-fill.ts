export function floodFill(
  mask: Uint8Array,
  x: number,
  y: number,
  fillValue: number,
  width: number,
  height: number,
): void {
  const idx = y * width + x;
  const targetValue = mask[idx];

  if (targetValue === fillValue) return;

  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  queue[tail++] = idx;
  mask[idx] = fillValue;

  const dx = [1, -1, 0, 0];
  const dy = [0, 0, 1, -1];

  while (head < tail) {
    const current = queue[head++];
    const cx = current % width;
    const cy = (current - cx) / width;

    for (let d = 0; d < 4; d++) {
      const nx = cx + dx[d];
      const ny = cy + dy[d];
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const ni = ny * width + nx;
      if (mask[ni] !== targetValue) continue;
      mask[ni] = fillValue;
      queue[tail++] = ni;
    }
  }
}
