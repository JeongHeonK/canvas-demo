import { create } from "zustand";

interface ViewportState {
  scale: number;
  offsetX: number;
  offsetY: number;
  setScale: (newScale: number, centerX: number, centerY: number) => void;
  setOffset: (x: number, y: number) => void;
  reset: () => void;
}

const MIN_SCALE = 0.1;
const MAX_SCALE = 10;

export const useViewportStore = create<ViewportState>((set, get) => ({
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  setScale: (newScale, centerX, centerY) => {
    const clamped = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));
    const { scale, offsetX, offsetY } = get();
    const ratio = clamped / scale;
    set({
      scale: clamped,
      offsetX: centerX - (centerX - offsetX) * ratio,
      offsetY: centerY - (centerY - offsetY) * ratio,
    });
  },
  setOffset: (x, y) => set({ offsetX: x, offsetY: y }),
  reset: () => set({ scale: 1, offsetX: 0, offsetY: 0 }),
}));
