import { describe, expect, it } from "vitest";
import { createMask, getMaskPixel, setMaskPixel } from "../bitmask";
import { HistoryManager } from "../history";

describe("HistoryManager", () => {
  it("should start with empty undo/redo stacks", () => {
    const hm = new HistoryManager(5, 5);
    expect(hm.canUndo).toBe(false);
    expect(hm.canRedo).toBe(false);
    const stats = hm.getMemoryStats();
    expect(stats.undoCount).toBe(0);
    expect(stats.redoCount).toBe(0);
  });

  it("should push state and enable undo", () => {
    const hm = new HistoryManager(5, 5);
    const mask = createMask(5, 5);
    setMaskPixel(mask, 2, 2, 5, 1);
    hm.pushState(mask);
    expect(hm.canUndo).toBe(true);
    expect(hm.canRedo).toBe(false);
  });

  it("should undo to previous state", () => {
    const hm = new HistoryManager(5, 5);
    const mask = createMask(5, 5);

    // push empty state
    hm.pushState(mask);

    // modify and push
    setMaskPixel(mask, 2, 2, 5, 1);
    hm.pushState(mask);

    // undo should revert to state before last push
    hm.undo(mask);
    expect(getMaskPixel(mask, 2, 2, 5)).toBe(0);
    expect(hm.canRedo).toBe(true);
  });

  it("should redo after undo", () => {
    const hm = new HistoryManager(5, 5);
    const mask = createMask(5, 5);

    hm.pushState(mask);
    setMaskPixel(mask, 1, 1, 5, 1);
    hm.pushState(mask);

    hm.undo(mask);
    expect(getMaskPixel(mask, 1, 1, 5)).toBe(0);

    hm.redo(mask);
    expect(getMaskPixel(mask, 1, 1, 5)).toBe(1);
  });

  it("should handle push → undo → undo → redo → redo chain", () => {
    const hm = new HistoryManager(3, 3);
    const mask = createMask(3, 3);

    // State 0: empty
    hm.pushState(mask);

    // State 1: pixel at (1,1)
    setMaskPixel(mask, 1, 1, 3, 1);
    hm.pushState(mask);

    // State 2: pixel at (0,0) too
    setMaskPixel(mask, 0, 0, 3, 1);
    hm.pushState(mask);

    // Undo → State 1
    hm.undo(mask);
    expect(getMaskPixel(mask, 0, 0, 3)).toBe(0);
    expect(getMaskPixel(mask, 1, 1, 3)).toBe(1);

    // Undo → State 0
    hm.undo(mask);
    expect(getMaskPixel(mask, 1, 1, 3)).toBe(0);

    // Redo → State 1
    hm.redo(mask);
    expect(getMaskPixel(mask, 1, 1, 3)).toBe(1);

    // Redo → State 2
    hm.redo(mask);
    expect(getMaskPixel(mask, 0, 0, 3)).toBe(1);
    expect(getMaskPixel(mask, 1, 1, 3)).toBe(1);
  });

  it("should clear redo stack on new push after undo", () => {
    const hm = new HistoryManager(3, 3);
    const mask = createMask(3, 3);

    hm.pushState(mask);
    setMaskPixel(mask, 1, 1, 3, 1);
    hm.pushState(mask);

    hm.undo(mask);
    expect(hm.canRedo).toBe(true);

    // new push should clear redo
    setMaskPixel(mask, 0, 0, 3, 1);
    hm.pushState(mask);
    expect(hm.canRedo).toBe(false);
  });

  it("should not undo when stack is empty", () => {
    const hm = new HistoryManager(3, 3);
    const mask = createMask(3, 3);
    setMaskPixel(mask, 1, 1, 3, 1);

    hm.undo(mask);
    // mask should remain unchanged
    expect(getMaskPixel(mask, 1, 1, 3)).toBe(1);
  });

  it("should not redo when stack is empty", () => {
    const hm = new HistoryManager(3, 3);
    const mask = createMask(3, 3);
    setMaskPixel(mask, 1, 1, 3, 1);

    hm.redo(mask);
    expect(getMaskPixel(mask, 1, 1, 3)).toBe(1);
  });

  it("should respect maxLevels", () => {
    const hm = new HistoryManager(3, 3, 2);
    const mask = createMask(3, 3);

    hm.pushState(mask);
    setMaskPixel(mask, 0, 0, 3, 1);
    hm.pushState(mask);
    setMaskPixel(mask, 1, 1, 3, 1);
    hm.pushState(mask);

    // only 2 undos should be available
    expect(hm.getMemoryStats().undoCount).toBe(2);
  });

  it("should report memory stats with compression", () => {
    const hm = new HistoryManager(100, 100);
    const mask = createMask(100, 100);

    hm.pushState(mask); // mostly zeros → great compression
    setMaskPixel(mask, 50, 50, 100, 1);
    hm.pushState(mask);

    const stats = hm.getMemoryStats();
    expect(stats.undoCount).toBe(2);
    expect(stats.redoCount).toBe(0);
    expect(stats.naiveBytes).toBe(2 * 100 * 100);
    expect(stats.compressedBytes).toBeLessThan(stats.naiveBytes);
    expect(stats.ratio).toBeGreaterThan(0);
    expect(stats.ratio).toBeLessThanOrEqual(1);
  });
});
