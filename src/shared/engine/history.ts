import type { HistoryEntry, MemoryStats } from "../types";
import { applyXorDelta, xorMasks } from "./bitmask";
import { rleDecode, rleEncode } from "./rle";

export class HistoryManager {
  private undoStack: HistoryEntry[] = [];
  private redoStack: HistoryEntry[] = [];
  private prevSnapshot: Uint8Array;
  private readonly maskSize: number;
  private readonly maxLevels: number;

  constructor(width: number, height: number, maxLevels = 50) {
    this.maskSize = width * height;
    this.maxLevels = maxLevels;
    this.prevSnapshot = new Uint8Array(this.maskSize);
  }

  pushState(currentMask: Uint8Array): void {
    const delta = new Uint8Array(this.maskSize);
    xorMasks(this.prevSnapshot, currentMask, delta);
    const compressed = rleEncode(delta);

    this.undoStack.push({ delta: compressed });
    this.redoStack = [];

    if (this.undoStack.length > this.maxLevels) {
      this.undoStack.shift();
    }

    this.prevSnapshot = new Uint8Array(currentMask);
  }

  undo(currentMask: Uint8Array): void {
    if (!this.canUndo) return;

    const entry = this.undoStack.pop();
    if (!entry) return;
    this.redoStack.push(entry);

    const delta = rleDecode(entry.delta, this.maskSize);
    applyXorDelta(this.prevSnapshot, delta);
    currentMask.set(this.prevSnapshot);
  }

  redo(currentMask: Uint8Array): void {
    if (!this.canRedo) return;

    const entry = this.redoStack.pop();
    if (!entry) return;
    this.undoStack.push(entry);

    const delta = rleDecode(entry.delta, this.maskSize);
    applyXorDelta(this.prevSnapshot, delta);
    currentMask.set(this.prevSnapshot);
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  getMemoryStats(): MemoryStats {
    const compressedBytes = [...this.undoStack, ...this.redoStack].reduce(
      (sum, e) => sum + e.delta.length,
      0,
    );
    const totalEntries = this.undoStack.length + this.redoStack.length;
    const naiveBytes = totalEntries * this.maskSize;

    return {
      naiveBytes,
      compressedBytes,
      ratio: naiveBytes > 0 ? compressedBytes / naiveBytes : 0,
      undoCount: this.undoStack.length,
      redoCount: this.redoStack.length,
    };
  }
}
