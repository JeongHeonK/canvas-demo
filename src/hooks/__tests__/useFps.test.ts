import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useFps } from "../useFps";

describe("useFps", () => {
  let rafCallbacks: Array<(time: number) => void>;
  let rafId: number;

  beforeEach(() => {
    rafCallbacks = [];
    rafId = 0;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return ++rafId;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should return initial fps of 0", () => {
    const { result } = renderHook(() => useFps());
    expect(result.current).toBe(0);
  });

  it("should request animation frame on mount", () => {
    renderHook(() => useFps());
    expect(window.requestAnimationFrame).toHaveBeenCalled();
  });

  it("should cancel animation frame on unmount", () => {
    const { unmount } = renderHook(() => useFps());
    unmount();
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });

  it("should calculate fps after 1 second", () => {
    const { result } = renderHook(() => useFps());
    // Simulate frames over >1 second (65 frames at ~16.67ms each ≈ 1083ms)
    let time = 0;
    for (let i = 0; i < 65; i++) {
      const cb = rafCallbacks[rafCallbacks.length - 1];
      act(() => {
        cb(time);
      });
      time += 16.67;
    }
    // After >1 second of frames, fps should be updated
    expect(result.current).toBeGreaterThan(50);
    expect(result.current).toBeLessThanOrEqual(65);
  });
});
