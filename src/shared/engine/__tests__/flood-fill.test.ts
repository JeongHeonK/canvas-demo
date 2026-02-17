import { describe, expect, it } from "vitest";
import { createMask, getMaskPixel, setMaskPixel } from "../bitmask";
import { floodFill } from "../flood-fill";

describe("floodFill", () => {
  it("should fill a 4-connected region from the start point", () => {
    // 5x5 mask, all 0 → fill from (2,2) with value 1
    const mask = createMask(5, 5);
    floodFill(mask, 2, 2, 1, 5, 5);
    // all pixels should be filled
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        expect(getMaskPixel(mask, x, y, 5)).toBe(1);
      }
    }
  });

  it("should not fill when target equals fill value", () => {
    const mask = createMask(3, 3);
    mask.fill(1);
    const before = new Uint8Array(mask);
    floodFill(mask, 1, 1, 1, 3, 3);
    expect(mask).toEqual(before);
  });

  it("should stop at boundaries (walls)", () => {
    // 5x5 mask with a wall of 1s around center
    const mask = createMask(5, 5);
    // create a wall ring at distance 1 from center
    for (let i = 0; i < 5; i++) {
      setMaskPixel(mask, i, 1, 5, 1); // top wall
      setMaskPixel(mask, i, 3, 5, 1); // bottom wall
      setMaskPixel(mask, 1, i, 5, 1); // left wall
      setMaskPixel(mask, 3, i, 5, 1); // right wall
    }
    // clear center
    setMaskPixel(mask, 2, 2, 5, 0);

    // fill from center with value 2
    floodFill(mask, 2, 2, 2, 5, 5);

    // only center should be filled
    expect(getMaskPixel(mask, 2, 2, 5)).toBe(2);
    // walls should remain unchanged
    expect(getMaskPixel(mask, 1, 1, 5)).toBe(1);
    // outside should remain 0
    expect(getMaskPixel(mask, 0, 0, 5)).toBe(0);
  });

  it("should handle filling from a corner", () => {
    const mask = createMask(3, 3);
    floodFill(mask, 0, 0, 5, 3, 3);
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
        expect(getMaskPixel(mask, x, y, 3)).toBe(5);
      }
    }
  });

  it("should handle a 1x1 mask", () => {
    const mask = createMask(1, 1);
    floodFill(mask, 0, 0, 1, 1, 1);
    expect(getMaskPixel(mask, 0, 0, 1)).toBe(1);
  });

  it("should fill L-shaped region", () => {
    // 5x5 with wall separating top-right from the rest
    const mask = createMask(5, 5);
    // vertical wall at x=2 from y=0 to y=2
    setMaskPixel(mask, 2, 0, 5, 1);
    setMaskPixel(mask, 2, 1, 5, 1);
    setMaskPixel(mask, 2, 2, 5, 1);
    // horizontal wall at y=2 from x=2 to x=4
    setMaskPixel(mask, 3, 2, 5, 1);
    setMaskPixel(mask, 4, 2, 5, 1);

    // fill from (0,0) with value 2
    floodFill(mask, 0, 0, 2, 5, 5);

    // left side top should be filled
    expect(getMaskPixel(mask, 0, 0, 5)).toBe(2);
    expect(getMaskPixel(mask, 1, 0, 5)).toBe(2);
    // bottom should be filled (connected via left side)
    expect(getMaskPixel(mask, 0, 3, 5)).toBe(2);
    expect(getMaskPixel(mask, 1, 4, 5)).toBe(2);
    // right side top should NOT be filled (blocked by wall)
    expect(getMaskPixel(mask, 3, 0, 5)).toBe(0);
    expect(getMaskPixel(mask, 4, 1, 5)).toBe(0);
  });
});
