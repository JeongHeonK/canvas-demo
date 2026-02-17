import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useHistoryStore } from "../../features/painting/model/historyStore";
import { MemoryComparison } from "../Dashboard/MemoryComparison";

describe("MemoryComparison", () => {
  beforeEach(() => {
    useHistoryStore.setState({
      canUndo: false,
      canRedo: false,
      memoryStats: {
        naiveBytes: 1000,
        compressedBytes: 250,
        ratio: 0.25,
        undoCount: 5,
        redoCount: 2,
      },
    });
  });

  it("renders naive (red) and compressed (accent) bars", () => {
    render(<MemoryComparison />);
    const naiveBar = screen.getByTestId("bar-naive");
    const compressedBar = screen.getByTestId("bar-compressed");
    expect(naiveBar.className).toMatch(/red/);
    expect(compressedBar.className).toMatch(/accent/);
  });

  it("displays compression ratio as percentage", () => {
    render(<MemoryComparison />);
    expect(screen.getByText(/25%/)).toBeInTheDocument();
  });

  it("sets bar widths proportionally", () => {
    render(<MemoryComparison />);
    const naiveBar = screen.getByTestId("bar-naive");
    const compressedBar = screen.getByTestId("bar-compressed");
    expect(naiveBar.style.width).toBe("100%");
    expect(compressedBar.style.width).toBe("25%");
  });

  it("displays byte sizes", () => {
    render(<MemoryComparison />);
    expect(screen.getByText(/1000/)).toBeInTheDocument();
    expect(screen.getByText(/250/)).toBeInTheDocument();
  });

  it("handles zero bytes gracefully", () => {
    useHistoryStore.setState({
      memoryStats: {
        naiveBytes: 0,
        compressedBytes: 0,
        ratio: 0,
        undoCount: 0,
        redoCount: 0,
      },
    });
    render(<MemoryComparison />);
    expect(screen.getByTestId("bar-naive")).toBeInTheDocument();
    expect(screen.getByTestId("bar-compressed")).toBeInTheDocument();
  });
});
