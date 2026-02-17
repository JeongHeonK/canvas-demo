import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useCanvas } from "../useCanvas";

describe("useCanvas", () => {
  it("should initialize with default state", () => {
    const { result } = renderHook(() => useCanvas(10, 10));
    expect(result.current.mask).toBeInstanceOf(Uint8Array);
    expect(result.current.mask.length).toBe(100);
    expect(result.current.tool).toBe("brush");
    expect(result.current.brushSize).toBe(5);
    expect(result.current.color).toEqual({ r: 255, g: 0, b: 0, a: 128 });
    expect(result.current.layerSeparation).toBe(false);
    expect(result.current.workerEnabled).toBe(true);
  });

  it("should set tool", () => {
    const { result } = renderHook(() => useCanvas(10, 10));
    act(() => {
      result.current.setTool("eraser");
    });
    expect(result.current.tool).toBe("eraser");
  });

  it("should set brush size", () => {
    const { result } = renderHook(() => useCanvas(10, 10));
    act(() => {
      result.current.setBrushSize(20);
    });
    expect(result.current.brushSize).toBe(20);
  });

  it("should set color", () => {
    const { result } = renderHook(() => useCanvas(10, 10));
    act(() => {
      result.current.setColor({ r: 0, g: 255, b: 0, a: 255 });
    });
    expect(result.current.color).toEqual({ r: 0, g: 255, b: 0, a: 255 });
  });

  it("should toggle layer separation", () => {
    const { result } = renderHook(() => useCanvas(10, 10));
    act(() => {
      result.current.toggleLayerSeparation();
    });
    expect(result.current.layerSeparation).toBe(true);
    act(() => {
      result.current.toggleLayerSeparation();
    });
    expect(result.current.layerSeparation).toBe(false);
  });

  it("should toggle worker", () => {
    const { result } = renderHook(() => useCanvas(10, 10));
    act(() => {
      result.current.toggleWorker();
    });
    expect(result.current.workerEnabled).toBe(false);
  });

  it("should clear mask", () => {
    const { result } = renderHook(() => useCanvas(10, 10));
    // paint something
    act(() => {
      result.current.handleMouseDown(5, 5);
      result.current.handleMouseUp();
    });
    // clear
    act(() => {
      result.current.clearMask();
    });
    expect(result.current.mask.every((v: number) => v === 0)).toBe(true);
  });

  it("should apply brush on mouse down and move", () => {
    const { result } = renderHook(() => useCanvas(20, 20));
    act(() => {
      result.current.setBrushSize(1);
    });
    act(() => {
      result.current.handleMouseDown(10, 10);
    });
    // center pixel should be painted
    expect(result.current.mask[10 * 20 + 10]).toBe(1);

    act(() => {
      result.current.handleMouseMove(11, 10);
    });
    expect(result.current.mask[10 * 20 + 11]).toBe(1);

    act(() => {
      result.current.handleMouseUp();
    });
  });

  it("should erase with eraser tool", () => {
    const { result } = renderHook(() => useCanvas(10, 10));
    // paint first
    act(() => {
      result.current.setBrushSize(1);
    });
    act(() => {
      result.current.handleMouseDown(5, 5);
      result.current.handleMouseUp();
    });
    expect(result.current.mask[5 * 10 + 5]).toBe(1);

    // switch to eraser and erase
    act(() => {
      result.current.setTool("eraser");
    });
    act(() => {
      result.current.handleMouseDown(5, 5);
      result.current.handleMouseUp();
    });
    expect(result.current.mask[5 * 10 + 5]).toBe(0);
  });

  it("should have undo/redo after brush strokes", () => {
    const { result } = renderHook(() => useCanvas(10, 10));
    act(() => {
      result.current.setBrushSize(0);
    });
    // stroke 1
    act(() => {
      result.current.handleMouseDown(5, 5);
      result.current.handleMouseUp();
    });
    expect(result.current.canUndo).toBe(true);

    // undo
    act(() => {
      result.current.undo();
    });
    expect(result.current.mask[5 * 10 + 5]).toBe(0);

    // redo
    act(() => {
      result.current.redo();
    });
    expect(result.current.mask[5 * 10 + 5]).toBe(1);
  });

  it("should produce maskImageData", () => {
    const { result } = renderHook(() => useCanvas(5, 5));
    expect(result.current.maskImageData).toBeDefined();
    expect(result.current.maskImageData.width).toBe(5);
    expect(result.current.maskImageData.height).toBe(5);
    expect(result.current.maskImageData.data.length).toBe(5 * 5 * 4);
  });

  it("should update cursor position", () => {
    const { result } = renderHook(() => useCanvas(10, 10));
    act(() => {
      result.current.handleMouseMove(3, 7);
    });
    expect(result.current.cursorPos).toEqual({ x: 3, y: 7 });
  });

  it("should handle flood fill tool", async () => {
    const { result } = renderHook(() => useCanvas(5, 5));
    act(() => {
      result.current.setTool("floodFill");
    });
    await act(async () => {
      result.current.handleMouseDown(2, 2);
    });
    // all pixels should be filled with 1
    expect(result.current.mask.every((v: number) => v === 1)).toBe(true);
    act(() => {
      result.current.handleMouseUp();
    });
  });
});
