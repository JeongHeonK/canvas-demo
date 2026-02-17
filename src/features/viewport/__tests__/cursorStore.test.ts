import { beforeEach, describe, expect, it } from "vitest";
import { useCursorStore } from "../model/cursorStore";

describe("cursorStore", () => {
  beforeEach(() => {
    useCursorStore.setState({ pos: null, visible: false });
  });

  it("should initialize with null pos and invisible", () => {
    const state = useCursorStore.getState();
    expect(state.pos).toBeNull();
    expect(state.visible).toBe(false);
  });

  it("should set cursor position", () => {
    useCursorStore.getState().setPos({ x: 10, y: 20 });
    expect(useCursorStore.getState().pos).toEqual({ x: 10, y: 20 });
  });

  it("should set visibility", () => {
    useCursorStore.getState().setVisible(true);
    expect(useCursorStore.getState().visible).toBe(true);
  });
});
