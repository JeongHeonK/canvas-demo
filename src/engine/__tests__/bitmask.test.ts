import { describe, expect, it } from "vitest";
import {
  applyBrush,
  applyXorDelta,
  bresenhamLine,
  clearMask,
  cloneMask,
  createMask,
  getMaskPixel,
  maskToImageData,
  setMaskPixel,
  xorMasks,
} from "../bitmask";

describe("bitmask", () => {
  describe("createMask", () => {
    it("should create a Uint8Array of w*h filled with 0", () => {
      const mask = createMask(10, 20);
      expect(mask).toBeInstanceOf(Uint8Array);
      expect(mask.length).toBe(200);
      expect(mask.every((v) => v === 0)).toBe(true);
    });

    it("should create a 1x1 mask", () => {
      const mask = createMask(1, 1);
      expect(mask.length).toBe(1);
    });
  });

  describe("getMaskPixel / setMaskPixel", () => {
    it("should get and set pixel values", () => {
      const mask = createMask(5, 5);
      setMaskPixel(mask, 2, 3, 5, 255);
      expect(getMaskPixel(mask, 2, 3, 5)).toBe(255);
      expect(getMaskPixel(mask, 0, 0, 5)).toBe(0);
    });

    it("should handle edge pixels", () => {
      const mask = createMask(3, 3);
      setMaskPixel(mask, 0, 0, 3, 1);
      setMaskPixel(mask, 2, 2, 3, 1);
      expect(getMaskPixel(mask, 0, 0, 3)).toBe(1);
      expect(getMaskPixel(mask, 2, 2, 3)).toBe(1);
    });
  });

  describe("clearMask", () => {
    it("should fill mask with 0", () => {
      const mask = createMask(5, 5);
      mask.fill(255);
      clearMask(mask);
      expect(mask.every((v) => v === 0)).toBe(true);
    });
  });

  describe("cloneMask", () => {
    it("should return an independent copy", () => {
      const mask = createMask(3, 3);
      setMaskPixel(mask, 1, 1, 3, 100);
      const clone = cloneMask(mask);
      expect(clone).toEqual(mask);
      expect(clone).not.toBe(mask);
      setMaskPixel(clone, 0, 0, 3, 50);
      expect(getMaskPixel(mask, 0, 0, 3)).toBe(0);
    });
  });

  describe("applyBrush", () => {
    it("should paint a single pixel with radius 0", () => {
      const mask = createMask(5, 5);
      applyBrush(mask, 2, 2, 0, 1, 5, 5);
      expect(getMaskPixel(mask, 2, 2, 5)).toBe(1);
      // neighbors should be untouched
      expect(getMaskPixel(mask, 1, 2, 5)).toBe(0);
      expect(getMaskPixel(mask, 3, 2, 5)).toBe(0);
    });

    it("should paint a circle with radius 2", () => {
      const mask = createMask(10, 10);
      applyBrush(mask, 5, 5, 2, 1, 10, 10);
      // center
      expect(getMaskPixel(mask, 5, 5, 10)).toBe(1);
      // cardinal at distance 2
      expect(getMaskPixel(mask, 5, 3, 10)).toBe(1);
      expect(getMaskPixel(mask, 5, 7, 10)).toBe(1);
      expect(getMaskPixel(mask, 3, 5, 10)).toBe(1);
      expect(getMaskPixel(mask, 7, 5, 10)).toBe(1);
      // diagonal at distance 2*sqrt(2) ≈ 2.83 > 2 → should NOT be painted
      expect(getMaskPixel(mask, 3, 3, 10)).toBe(0);
      expect(getMaskPixel(mask, 7, 7, 10)).toBe(0);
    });

    it("should clip at mask boundaries", () => {
      const mask = createMask(5, 5);
      // brush at corner with radius 3
      applyBrush(mask, 0, 0, 3, 1, 5, 5);
      expect(getMaskPixel(mask, 0, 0, 5)).toBe(1);
      // should not throw or corrupt
      expect(mask.length).toBe(25);
    });

    it("should use the provided value", () => {
      const mask = createMask(5, 5);
      mask.fill(1);
      applyBrush(mask, 2, 2, 1, 0, 5, 5);
      expect(getMaskPixel(mask, 2, 2, 5)).toBe(0);
    });
  });

  describe("maskToImageData", () => {
    it("should produce correct RGBA for filled pixels", () => {
      const mask = createMask(2, 2);
      setMaskPixel(mask, 0, 0, 2, 1);
      setMaskPixel(mask, 1, 1, 2, 1);
      const imageData = maskToImageData(mask, 2, 2, 255, 0, 0, 128);
      // pixel (0,0) offset = 0
      expect(imageData.data[0]).toBe(255); // R
      expect(imageData.data[1]).toBe(0); // G
      expect(imageData.data[2]).toBe(0); // B
      expect(imageData.data[3]).toBe(128); // A
      // pixel (1,0) offset = 4 → unfilled → transparent
      expect(imageData.data[4]).toBe(0);
      expect(imageData.data[5]).toBe(0);
      expect(imageData.data[6]).toBe(0);
      expect(imageData.data[7]).toBe(0);
      // pixel (1,1) offset = 12 → filled
      expect(imageData.data[12]).toBe(255);
      expect(imageData.data[15]).toBe(128);
    });

    it("should produce correct dimensions", () => {
      const mask = createMask(3, 4);
      const imageData = maskToImageData(mask, 3, 4, 0, 0, 0, 0);
      expect(imageData.width).toBe(3);
      expect(imageData.height).toBe(4);
      expect(imageData.data.length).toBe(3 * 4 * 4);
    });
  });

  describe("xorMasks", () => {
    it("should XOR two masks into output", () => {
      const a = new Uint8Array([0, 1, 1, 0]);
      const b = new Uint8Array([0, 0, 1, 1]);
      const out = new Uint8Array(4);
      xorMasks(a, b, out);
      expect(out).toEqual(new Uint8Array([0, 1, 0, 1]));
    });
  });

  describe("bresenhamLine", () => {
    it("should visit start and end points", () => {
      const points: [number, number][] = [];
      bresenhamLine(0, 0, 5, 0, (x, y) => points.push([x, y]));
      expect(points[0]).toEqual([0, 0]);
      expect(points[points.length - 1]).toEqual([5, 0]);
    });

    it("should produce continuous line (no gaps)", () => {
      const points: [number, number][] = [];
      bresenhamLine(0, 0, 10, 7, (x, y) => points.push([x, y]));

      for (let i = 1; i < points.length; i++) {
        const dx = Math.abs(points[i][0] - points[i - 1][0]);
        const dy = Math.abs(points[i][1] - points[i - 1][1]);
        expect(dx).toBeLessThanOrEqual(1);
        expect(dy).toBeLessThanOrEqual(1);
      }
    });

    it("should handle single point (start === end)", () => {
      const points: [number, number][] = [];
      bresenhamLine(3, 3, 3, 3, (x, y) => points.push([x, y]));
      expect(points).toEqual([[3, 3]]);
    });

    it("should handle diagonal lines", () => {
      const points: [number, number][] = [];
      bresenhamLine(0, 0, 4, 4, (x, y) => points.push([x, y]));
      expect(points.length).toBe(5);
      expect(points).toEqual([
        [0, 0],
        [1, 1],
        [2, 2],
        [3, 3],
        [4, 4],
      ]);
    });

    it("should handle negative direction", () => {
      const points: [number, number][] = [];
      bresenhamLine(5, 5, 0, 0, (x, y) => points.push([x, y]));
      expect(points[0]).toEqual([5, 5]);
      expect(points[points.length - 1]).toEqual([0, 0]);
      expect(points.length).toBe(6);
    });
  });

  describe("applyXorDelta", () => {
    it("should apply XOR delta in-place", () => {
      const mask = new Uint8Array([0, 1, 1, 0]);
      const delta = new Uint8Array([0, 1, 0, 1]);
      applyXorDelta(mask, delta);
      expect(mask).toEqual(new Uint8Array([0, 0, 1, 1]));
    });

    it("should roundtrip: XOR → apply → original", () => {
      const original = new Uint8Array([10, 20, 30, 40]);
      const modified = new Uint8Array([10, 25, 30, 45]);
      const delta = new Uint8Array(4);
      xorMasks(original, modified, delta);
      // apply delta to original → should become modified
      applyXorDelta(original, delta);
      expect(original).toEqual(new Uint8Array([10, 25, 30, 45]));
      // apply delta again → should return to original values
      applyXorDelta(original, delta);
      expect(original).toEqual(new Uint8Array([10, 20, 30, 40]));
    });
  });
});
