import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ToolPanel } from "../Tools/ToolPanel";

const defaultProps = {
  tool: "brush" as const,
  onToolChange: vi.fn(),
  onClear: vi.fn(),
};

describe("ToolPanel", () => {
  it("renders Brush, Eraser, FloodFill, Clear buttons", () => {
    render(<ToolPanel {...defaultProps} />);

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(4);
  });

  it("highlights the selected tool with accent color", () => {
    render(<ToolPanel {...defaultProps} tool="brush" />);

    const buttons = screen.getAllByRole("button");
    expect(buttons[0].className).toMatch(/accent/);
  });

  it("calls onToolChange when a tool button is clicked", () => {
    const handleToolChange = vi.fn();
    render(<ToolPanel {...defaultProps} onToolChange={handleToolChange} />);

    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[1]); // eraser
    expect(handleToolChange).toHaveBeenCalledWith("eraser");
  });

  it("calls onClear when Clear button is clicked", () => {
    const handleClear = vi.fn();
    render(<ToolPanel {...defaultProps} onClear={handleClear} />);

    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[3]); // clear (last)
    expect(handleClear).toHaveBeenCalledOnce();
  });

  it("uses Material Symbols icons", () => {
    const { container } = render(<ToolPanel {...defaultProps} />);

    const icons = container.querySelectorAll(".material-symbols-outlined");
    expect(icons.length).toBeGreaterThanOrEqual(4);
  });
});
