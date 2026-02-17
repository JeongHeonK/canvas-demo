import { create } from "zustand";
import { applyBrush, bresenhamLine, clearMask, createMask } from "../../../shared/engine/bitmask";
import { FloodFillWorker } from "../../../shared/engine/worker";
import type { Point, ToolType } from "../../../shared/types";

interface RGBA {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface CanvasStoreState {
  tool: ToolType;
  brushSize: number;
  color: RGBA;
  layerSeparation: boolean;
  workerEnabled: boolean;
  canvasSize: { width: number; height: number };
  image: HTMLImageElement | HTMLCanvasElement | null;
  maskVersion: number;

  setTool: (tool: ToolType) => void;
  setBrushSize: (size: number) => void;
  setColor: (color: RGBA) => void;
  toggleLayerSeparation: () => void;
  toggleWorker: () => void;
  setCanvasSize: (width: number, height: number) => void;
  /** 내부적으로 MAX_DIMENSION 초과 시 HTMLCanvasElement로 다운스케일 후 저장 */
  setImage: (img: HTMLImageElement | null) => void;
  initMask: (width: number, height: number) => void;
  paint: (x: number, y: number) => void;
  startPainting: (x: number, y: number) => void;
  stopPainting: () => void;
  clearCurrentMask: () => void;
  bumpMaskVersion: () => void;
  floodFillAt: (x: number, y: number) => Promise<boolean>;
}

// Module-level non-reactive state
let mask: Uint8Array = new Uint8Array(0);
let isPainting = false;
let isFloodFilling = false;
let lastPoint: Point | null = null;
let offscreenCanvas: HTMLCanvasElement | null = null;
let imageDataBuffer: ImageData | null = null;
const floodFillWorker = new FloodFillWorker();

const MAX_DIMENSION = 2048;

export function getMask(): Uint8Array {
  return mask;
}

export function renderMaskToCanvas(
  w: number,
  h: number,
  r: number,
  g: number,
  b: number,
  a: number,
): HTMLCanvasElement {
  if (!offscreenCanvas) {
    offscreenCanvas = document.createElement("canvas");
  }
  if (offscreenCanvas.width !== w || offscreenCanvas.height !== h) {
    offscreenCanvas.width = w;
    offscreenCanvas.height = h;
    imageDataBuffer = null;
  }

  if (!imageDataBuffer || imageDataBuffer.width !== w || imageDataBuffer.height !== h) {
    imageDataBuffer = new ImageData(w, h);
  }

  const data = imageDataBuffer.data;
  const len = mask.length;
  for (let i = 0; i < len; i++) {
    const offset = i * 4;
    if (mask[i] !== 0) {
      data[offset] = r;
      data[offset + 1] = g;
      data[offset + 2] = b;
      data[offset + 3] = a;
    } else {
      data[offset] = 0;
      data[offset + 1] = 0;
      data[offset + 2] = 0;
      data[offset + 3] = 0;
    }
  }

  const ctx = offscreenCanvas.getContext("2d");
  if (ctx) {
    ctx.putImageData(imageDataBuffer, 0, 0);
  }

  return offscreenCanvas;
}

export const useCanvasStore = create<CanvasStoreState>((set, get) => ({
  tool: "brush",
  brushSize: 5,
  color: { r: 255, g: 0, b: 0, a: 128 },
  layerSeparation: false,
  workerEnabled: true,
  canvasSize: { width: 800, height: 600 },
  image: null,
  maskVersion: 0,

  setTool: (tool) => set({ tool }),
  setBrushSize: (size) => set({ brushSize: size }),
  setColor: (color) => set({ color }),
  toggleLayerSeparation: () => set((s) => ({ layerSeparation: !s.layerSeparation })),
  toggleWorker: () => {
    set((s) => {
      const next = !s.workerEnabled;
      floodFillWorker.setWorkerEnabled(next);
      return { workerEnabled: next };
    });
  },
  setCanvasSize: (width, height) => set({ canvasSize: { width, height } }),
  setImage: (img) => {
    if (!img) {
      set({ image: null });
      return;
    }

    let w = img.naturalWidth;
    let h = img.naturalHeight;

    if (w <= MAX_DIMENSION && h <= MAX_DIMENSION) {
      set({ image: img, canvasSize: { width: w, height: h } });
      return;
    }

    // Downscale to fit within MAX_DIMENSION
    const ratio = Math.min(MAX_DIMENSION / w, MAX_DIMENSION / h);
    w = Math.round(w * ratio);
    h = Math.round(h * ratio);

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0, w, h);
    }
    set({ image: canvas, canvasSize: { width: w, height: h } });
  },
  initMask: (width, height) => {
    mask = createMask(width, height);
    isPainting = false;
    lastPoint = null;
    set({ maskVersion: 0, canvasSize: { width, height } });
  },

  paint: (x, y) => {
    if (isFloodFilling) return;
    const { brushSize, tool, canvasSize } = get();
    const value = tool === "eraser" ? 0 : 1;
    const { width, height } = canvasSize;

    if (lastPoint) {
      bresenhamLine(lastPoint.x, lastPoint.y, x, y, (bx, by) => {
        applyBrush(mask, bx, by, brushSize, value, width, height);
      });
    } else {
      applyBrush(mask, x, y, brushSize, value, width, height);
    }
    lastPoint = { x, y };
    set((s) => ({ maskVersion: s.maskVersion + 1 }));
  },

  startPainting: (x, y) => {
    if (isFloodFilling) return;
    isPainting = true;
    lastPoint = null;
    get().paint(x, y);
  },

  stopPainting: () => {
    isPainting = false;
    lastPoint = null;
  },

  clearCurrentMask: () => {
    clearMask(mask);
    set((s) => ({ maskVersion: s.maskVersion + 1 }));
  },

  bumpMaskVersion: () => set((s) => ({ maskVersion: s.maskVersion + 1 })),

  floodFillAt: async (x, y) => {
    if (isFloodFilling) return false;
    const { canvasSize } = get();
    const idx = y * canvasSize.width + x;
    if (mask[idx] === 1) return false;

    isFloodFilling = true;
    try {
      const result = await floodFillWorker.fill(mask, x, y, 1, canvasSize.width, canvasSize.height);
      mask.set(result);
      set((s) => ({ maskVersion: s.maskVersion + 1 }));
      return true;
    } finally {
      isFloodFilling = false;
    }
  },
}));

export function getIsPainting(): boolean {
  return isPainting;
}
