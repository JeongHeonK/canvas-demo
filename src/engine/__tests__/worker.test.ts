import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { FloodFillWorker } from "../worker";
import { createMask, getMaskPixel, setMaskPixel } from "../bitmask";

describe("FloodFillWorker", () => {
  describe("with worker disabled (fallback)", () => {
    let worker: FloodFillWorker;

    beforeEach(() => {
      worker = new FloodFillWorker();
      worker.setWorkerEnabled(false);
    });

    afterEach(() => {
      worker.terminate();
    });

    it("should fill using main thread fallback", async () => {
      const mask = createMask(5, 5);
      const result = await worker.fill(mask, 2, 2, 1, 5, 5);
      // all pixels should be filled
      for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
          expect(getMaskPixel(result, x, y, 5)).toBe(1);
        }
      }
    });

    it("should respect walls in fallback mode", async () => {
      const mask = createMask(5, 5);
      // Create a vertical wall at x=2
      for (let y = 0; y < 5; y++) {
        setMaskPixel(mask, 2, y, 5, 1);
      }
      // fill left side
      const result = await worker.fill(mask, 0, 0, 2, 5, 5);
      // left side filled
      expect(getMaskPixel(result, 0, 0, 5)).toBe(2);
      expect(getMaskPixel(result, 1, 0, 5)).toBe(2);
      // wall intact
      expect(getMaskPixel(result, 2, 0, 5)).toBe(1);
      // right side untouched
      expect(getMaskPixel(result, 3, 0, 5)).toBe(0);
    });
  });

  describe("worker creation fallback", () => {
    it("should fallback to main thread if Worker creation fails", async () => {
      // Worker constructor is not available in test environment
      const worker = new FloodFillWorker();
      worker.setWorkerEnabled(true);

      const mask = createMask(3, 3);
      const result = await worker.fill(mask, 1, 1, 1, 3, 3);
      // should still work via fallback
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 3; x++) {
          expect(getMaskPixel(result, x, y, 3)).toBe(1);
        }
      }
      worker.terminate();
    });
  });

  describe("setWorkerEnabled", () => {
    it("should toggle worker mode", () => {
      const worker = new FloodFillWorker();
      expect(worker.isWorkerEnabled).toBe(true);
      worker.setWorkerEnabled(false);
      expect(worker.isWorkerEnabled).toBe(false);
      worker.setWorkerEnabled(true);
      expect(worker.isWorkerEnabled).toBe(true);
      worker.terminate();
    });
  });
});
