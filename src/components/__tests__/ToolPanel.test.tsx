import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ToolPanel } from "../Tools/ToolPanel";

const defaultProps = {
  tool: "brush" as const,
  onToolChange: vi.fn(),
  color: { r: 255, g: 0, b: 0, a: 255 },
  onColorChange: vi.fn(),
  onClear: vi.fn(),
};

describe("ToolPanel", () => {
  it("renders Brush, Eraser, FloodFill, Clear buttons", () => {
    render(<ToolPanel {...defaultProps} />);

    expect(screen.getByRole("button", { name: /brush/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /eraser/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /flood\s*fill/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /clear/i })).toBeInTheDocument();
  });

  it("highlights the selected tool", () => {
    render(<ToolPanel {...defaultProps} tool="eraser" />);

    const eraserBtn = screen.getByRole("button", { name: /eraser/i });
    expect(eraserBtn.className).toMatch(/ring|active|selected|bg-blue|border-blue/);
  });

  it("calls onToolChange when a tool button is clicked", () => {
    const handleToolChange = vi.fn();
    render(<ToolPanel {...defaultProps} onToolChange={handleToolChange} />);

    fireEvent.click(screen.getByRole("button", { name: /eraser/i }));
    expect(handleToolChange).toHaveBeenCalledWith("eraser");
  });

  it("calls onClear when Clear button is clicked", () => {
    const handleClear = vi.fn();
    render(<ToolPanel {...defaultProps} onClear={handleClear} />);

    fireEvent.click(screen.getByRole("button", { name: /clear/i }));
    expect(handleClear).toHaveBeenCalledOnce();
  });

  it("renders a color picker with current color", () => {
    render(<ToolPanel {...defaultProps} color={{ r: 255, g: 0, b: 0, a: 255 }} />);

    const colorInput = screen.getByTestId("color-picker");
    expect(colorInput).toHaveAttribute("type", "color");
    expect(colorInput).toHaveValue("#ff0000");
  });

  it("calls onColorChange when color changes", () => {
    const handleColorChange = vi.fn();
    render(<ToolPanel {...defaultProps} onColorChange={handleColorChange} />);

    const colorInput = screen.getByTestId("color-picker");
    fireEvent.change(colorInput, { target: { value: "#00ff00" } });

    expect(handleColorChange).toHaveBeenCalledWith({ r: 0, g: 255, b: 0, a: 255 });
  });
});
