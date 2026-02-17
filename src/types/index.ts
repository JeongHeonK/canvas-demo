export type ToolType = "brush" | "eraser" | "floodFill";

export interface MaskData {
  data: Uint8Array;
  width: number;
  height: number;
}

export interface HistoryEntry {
  delta: Uint8Array; // RLE encoded XOR delta
}

export interface MemoryStats {
  naiveBytes: number;
  compressedBytes: number;
  ratio: number;
  undoCount: number;
  redoCount: number;
}

export interface CanvasState {
  mask: MaskData | null;
  tool: ToolType;
  brushSize: number;
  color: { r: number; g: number; b: number; a: number };
  layerSeparation: boolean;
  workerEnabled: boolean;
  imageElement: HTMLImageElement | null;
}

export interface Point {
  x: number;
  y: number;
}
