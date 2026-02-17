import { describe, expect, it } from "vitest";
import type { CanvasState, HistoryEntry, MaskData, MemoryStats, Point, ToolType } from "./index";

describe("shared types", () => {
  it("ToolType accepts valid values", () => {
    const tools: ToolType[] = ["brush", "eraser", "floodFill"];
    expect(tools).toHaveLength(3);
  });

  it("MaskData structure is valid", () => {
    const mask: MaskData = { data: new Uint8Array(4), width: 2, height: 2 };
    expect(mask.data.length).toBe(mask.width * mask.height);
  });

  it("HistoryEntry holds RLE delta", () => {
    const entry: HistoryEntry = { delta: new Uint8Array([0, 1, 2]) };
    expect(entry.delta).toBeInstanceOf(Uint8Array);
  });

  it("MemoryStats tracks compression", () => {
    const stats: MemoryStats = {
      naiveBytes: 1000,
      compressedBytes: 100,
      ratio: 0.1,
      undoCount: 5,
      redoCount: 3,
    };
    expect(stats.ratio).toBeLessThan(1);
  });

  it("Point has x and y", () => {
    const p: Point = { x: 10, y: 20 };
    expect(p.x + p.y).toBe(30);
  });

  it("CanvasState has required fields", () => {
    const state: CanvasState = {
      mask: null,
      tool: "brush",
      brushSize: 10,
      color: { r: 255, g: 0, b: 0, a: 128 },
      layerSeparation: true,
      workerEnabled: false,
      imageElement: null,
    };
    expect(state.tool).toBe("brush");
  });
});
