import { floodFill } from "../engine/flood-fill";

interface FloodFillMessage {
  id: number;
  mask: Uint8Array;
  x: number;
  y: number;
  fillValue: number;
  width: number;
  height: number;
}

self.onmessage = (e: MessageEvent<FloodFillMessage>) => {
  const { id, mask, x, y, fillValue, width, height } = e.data;
  floodFill(mask, x, y, fillValue, width, height);
  (self as unknown as Worker).postMessage(
    { id, mask },
    { transfer: [mask.buffer] },
  );
};
