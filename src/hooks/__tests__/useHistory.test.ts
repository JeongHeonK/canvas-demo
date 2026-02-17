import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createMask, getMaskPixel, setMaskPixel } from "../../engine/bitmask";
import { useHistory } from "../useHistory";

describe("useHistory", () => {
  it("should initialize with empty state", () => {
    const { result } = renderHook(() => useHistory(5, 5));
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);
    expect(result.current.memoryStats.undoCount).toBe(0);
    expect(result.current.memoryStats.redoCount).toBe(0);
  });

  it("should push state and enable undo", () => {
    const { result } = renderHook(() => useHistory(5, 5));
    const mask = createMask(5, 5);
    setMaskPixel(mask, 2, 2, 5, 1);

    act(() => {
      result.current.pushState(mask);
    });

    expect(result.current.canUndo).toBe(true);
    expect(result.current.memoryStats.undoCount).toBe(1);
  });

  it("should undo and redo correctly", () => {
    const { result } = renderHook(() => useHistory(3, 3));
    const mask = createMask(3, 3);

    // Push empty state
    act(() => {
      result.current.pushState(mask);
    });

    // Modify and push
    setMaskPixel(mask, 1, 1, 3, 1);
    act(() => {
      result.current.pushState(mask);
    });

    // Undo
    act(() => {
      result.current.undo(mask);
    });
    expect(getMaskPixel(mask, 1, 1, 3)).toBe(0);
    expect(result.current.canRedo).toBe(true);

    // Redo
    act(() => {
      result.current.redo(mask);
    });
    expect(getMaskPixel(mask, 1, 1, 3)).toBe(1);
  });

  it("should update memoryStats on changes", () => {
    const { result } = renderHook(() => useHistory(10, 10));
    const mask = createMask(10, 10);

    act(() => {
      result.current.pushState(mask);
    });

    expect(result.current.memoryStats.undoCount).toBe(1);
    expect(result.current.memoryStats.naiveBytes).toBe(100);
  });
});
