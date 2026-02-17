import { beforeEach, describe, expect, it } from "vitest";
import { getMask, useCanvasStore } from "../model/canvasStore";

describe("canvasStore", () => {
  beforeEach(() => {
    useCanvasStore.setState({
      tool: "brush",
      brushSize: 5,
      color: { r: 255, g: 0, b: 0, a: 128 },
      layerSeparation: false,
      workerEnabled: true,
      canvasSize: { width: 10, height: 10 },
      image: null,
      maskVersion: 0,
    });
    useCanvasStore.getState().initMask(10, 10);
  });

  it("should initialize with default state", () => {
    const state = useCanvasStore.getState();
    expect(state.tool).toBe("brush");
    expect(state.brushSize).toBe(5);
    expect(state.color).toEqual({ r: 255, g: 0, b: 0, a: 128 });
    expect(state.layerSeparation).toBe(false);
    expect(state.workerEnabled).toBe(true);
    expect(getMask()).toBeInstanceOf(Uint8Array);
    expect(getMask().length).toBe(100);
  });

  it("should set tool", () => {
    useCanvasStore.getState().setTool("eraser");
    expect(useCanvasStore.getState().tool).toBe("eraser");
  });

  it("should set brush size", () => {
    useCanvasStore.getState().setBrushSize(20);
    expect(useCanvasStore.getState().brushSize).toBe(20);
  });

  it("should set color", () => {
    useCanvasStore.getState().setColor({ r: 0, g: 255, b: 0, a: 255 });
    expect(useCanvasStore.getState().color).toEqual({ r: 0, g: 255, b: 0, a: 255 });
  });

  it("should toggle layer separation", () => {
    useCanvasStore.getState().toggleLayerSeparation();
    expect(useCanvasStore.getState().layerSeparation).toBe(true);
    useCanvasStore.getState().toggleLayerSeparation();
    expect(useCanvasStore.getState().layerSeparation).toBe(false);
  });

  it("should toggle worker", () => {
    useCanvasStore.getState().toggleWorker();
    expect(useCanvasStore.getState().workerEnabled).toBe(false);
  });

  it("should apply brush on startPainting", () => {
    useCanvasStore.getState().setBrushSize(1);
    useCanvasStore.getState().startPainting(5, 5);
    expect(getMask()[5 * 10 + 5]).toBe(1);
  });

  it("should apply brush on paint (mouse move)", () => {
    useCanvasStore.getState().setBrushSize(1);
    useCanvasStore.getState().startPainting(5, 5);
    useCanvasStore.getState().paint(6, 5);
    expect(getMask()[5 * 10 + 6]).toBe(1);
    useCanvasStore.getState().stopPainting();
  });

  it("should erase with eraser tool", () => {
    useCanvasStore.getState().setBrushSize(1);
    useCanvasStore.getState().startPainting(5, 5);
    useCanvasStore.getState().stopPainting();
    expect(getMask()[5 * 10 + 5]).toBe(1);

    useCanvasStore.getState().setTool("eraser");
    useCanvasStore.getState().startPainting(5, 5);
    useCanvasStore.getState().stopPainting();
    expect(getMask()[5 * 10 + 5]).toBe(0);
  });

  it("should clear mask", () => {
    useCanvasStore.getState().setBrushSize(1);
    useCanvasStore.getState().startPainting(5, 5);
    useCanvasStore.getState().stopPainting();
    useCanvasStore.getState().clearCurrentMask();
    expect(getMask().every((v) => v === 0)).toBe(true);
  });

  it("should bump maskVersion on paint", () => {
    const v0 = useCanvasStore.getState().maskVersion;
    useCanvasStore.getState().startPainting(5, 5);
    expect(useCanvasStore.getState().maskVersion).toBeGreaterThan(v0);
  });
});
