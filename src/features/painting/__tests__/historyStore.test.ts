import { beforeEach, describe, expect, it } from "vitest";
import { setMaskPixel } from "../../../shared/engine/bitmask";
import { getMask, useCanvasStore } from "../model/canvasStore";
import { useHistoryStore } from "../model/historyStore";

describe("historyStore", () => {
  beforeEach(() => {
    useCanvasStore.getState().initMask(5, 5);
    useHistoryStore.getState().reset(5, 5);
  });

  it("should initialize with empty state", () => {
    const state = useHistoryStore.getState();
    expect(state.canUndo).toBe(false);
    expect(state.canRedo).toBe(false);
    expect(state.memoryStats.undoCount).toBe(0);
    expect(state.memoryStats.redoCount).toBe(0);
  });

  it("should push state and enable undo", () => {
    const mask = getMask();
    setMaskPixel(mask, 2, 2, 5, 1);
    useHistoryStore.getState().pushState();

    expect(useHistoryStore.getState().canUndo).toBe(true);
    expect(useHistoryStore.getState().memoryStats.undoCount).toBe(1);
  });

  it("should undo and redo correctly", () => {
    const mask = getMask();

    // Push empty state
    useHistoryStore.getState().pushState();

    // Modify and push
    setMaskPixel(mask, 1, 1, 5, 1);
    useHistoryStore.getState().pushState();

    // Undo
    useHistoryStore.getState().undo();
    expect(getMask()[1 * 5 + 1]).toBe(0);
    expect(useHistoryStore.getState().canRedo).toBe(true);

    // Redo
    useHistoryStore.getState().redo();
    expect(getMask()[1 * 5 + 1]).toBe(1);
  });

  it("should update memoryStats on changes", () => {
    useHistoryStore.getState().pushState();

    expect(useHistoryStore.getState().memoryStats.undoCount).toBe(1);
    expect(useHistoryStore.getState().memoryStats.naiveBytes).toBe(25);
  });
});
