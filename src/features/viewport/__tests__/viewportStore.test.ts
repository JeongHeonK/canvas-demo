import { beforeEach, describe, expect, it } from "vitest";
import { useViewportStore } from "../model/viewportStore";

describe("viewportStore", () => {
  beforeEach(() => {
    useViewportStore.setState({ scale: 1, offsetX: 0, offsetY: 0 });
  });

  it("should initialize with default viewport", () => {
    const state = useViewportStore.getState();
    expect(state.scale).toBe(1);
    expect(state.offsetX).toBe(0);
    expect(state.offsetY).toBe(0);
  });

  it("should zoom centered on pointer", () => {
    useViewportStore.getState().setScale(2, 100, 100);
    const state = useViewportStore.getState();
    expect(state.scale).toBe(2);
    expect(state.offsetX).toBe(-100);
    expect(state.offsetY).toBe(-100);
  });

  it("should clamp scale to min/max", () => {
    useViewportStore.getState().setScale(0.01, 0, 0);
    expect(useViewportStore.getState().scale).toBe(0.1);

    useViewportStore.getState().setScale(100, 0, 0);
    expect(useViewportStore.getState().scale).toBe(10);
  });

  it("should reset viewport", () => {
    useViewportStore.getState().setScale(3, 50, 50);
    useViewportStore.getState().reset();
    const state = useViewportStore.getState();
    expect(state.scale).toBe(1);
    expect(state.offsetX).toBe(0);
    expect(state.offsetY).toBe(0);
  });
});
