import { describe, it, expect } from "vitest";
import { rleEncode, rleDecode } from "../rle";

describe("rle", () => {
  describe("rleEncode / rleDecode roundtrip", () => {
    it("should roundtrip a simple array", () => {
      const data = new Uint8Array([0, 0, 0, 1, 1, 2]);
      const encoded = rleEncode(data);
      const decoded = rleDecode(encoded, data.length);
      expect(decoded).toEqual(data);
    });

    it("should handle an empty array", () => {
      const data = new Uint8Array([]);
      const encoded = rleEncode(data);
      const decoded = rleDecode(encoded, 0);
      expect(decoded).toEqual(data);
    });

    it("should handle a single value", () => {
      const data = new Uint8Array([42]);
      const encoded = rleEncode(data);
      const decoded = rleDecode(encoded, 1);
      expect(decoded).toEqual(data);
    });

    it("should handle all same values", () => {
      const data = new Uint8Array(100).fill(7);
      const encoded = rleEncode(data);
      const decoded = rleDecode(encoded, 100);
      expect(decoded).toEqual(data);
    });

    it("should handle alternating values", () => {
      const data = new Uint8Array([0, 1, 0, 1, 0, 1]);
      const encoded = rleEncode(data);
      const decoded = rleDecode(encoded, data.length);
      expect(decoded).toEqual(data);
    });
  });

  describe("rleEncode", () => {
    it("should split runs longer than 255", () => {
      const data = new Uint8Array(300).fill(5);
      const encoded = rleEncode(data);
      // should have at least two runs: [5, 255, 5, 45]
      expect(encoded.length).toBeGreaterThanOrEqual(4);
      // first run
      expect(encoded[0]).toBe(5);
      expect(encoded[1]).toBe(255);
      // second run
      expect(encoded[2]).toBe(5);
      expect(encoded[3]).toBe(45);
      // roundtrip
      const decoded = rleDecode(encoded, 300);
      expect(decoded).toEqual(data);
    });

    it("should produce [value, count] pairs", () => {
      const data = new Uint8Array([3, 3, 3, 7, 7]);
      const encoded = rleEncode(data);
      expect(encoded).toEqual(new Uint8Array([3, 3, 7, 2]));
    });
  });

  describe("rleDecode", () => {
    it("should decode manually crafted encoded data", () => {
      // [value=1, count=3, value=0, count=2]
      const encoded = new Uint8Array([1, 3, 0, 2]);
      const decoded = rleDecode(encoded, 5);
      expect(decoded).toEqual(new Uint8Array([1, 1, 1, 0, 0]));
    });

    it("should skip zero-value runs efficiently", () => {
      // [0, 5, 1, 3] → [0,0,0,0,0,1,1,1]
      const encoded = new Uint8Array([0, 5, 1, 3]);
      const decoded = rleDecode(encoded, 8);
      expect(decoded).toEqual(new Uint8Array([0, 0, 0, 0, 0, 1, 1, 1]));
    });
  });

  describe("compression ratio", () => {
    it("should compress a mostly-empty mask well", () => {
      const data = new Uint8Array(10000); // all zeros
      data[5000] = 1;
      const encoded = rleEncode(data);
      // should be much smaller than original
      expect(encoded.length).toBeLessThan(data.length / 10);
    });
  });
});
