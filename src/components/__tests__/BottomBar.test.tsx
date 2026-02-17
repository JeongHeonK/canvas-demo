import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BottomBar } from "../Tools/BottomBar";

const defaultProps = {
  brushSize: 15,
  onBrushSizeChange: vi.fn(),
  color: { r: 255, g: 68, b: 68, a: 255 },
  onColorChange: vi.fn(),
  layerSeparation: true,
  onToggleLayerSeparation: vi.fn(),
  workerEnabled: true,
  onToggleWorker: vi.fn(),
};

describe("BottomBar", () => {
  it("renders brush size slider with current value", () => {
    render(<BottomBar {...defaultProps} />);

    const slider = screen.getByRole("slider");
    expect(slider).toHaveValue("15");
    expect(screen.getByText("15PX")).toBeInTheDocument();
  });

  it("calls onBrushSizeChange when slider changes", () => {
    const handleChange = vi.fn();
    render(<BottomBar {...defaultProps} onBrushSizeChange={handleChange} />);

    fireEvent.change(screen.getByRole("slider"), { target: { value: "25" } });
    expect(handleChange).toHaveBeenCalledWith(25);
  });

  it("renders color picker with current color", () => {
    render(<BottomBar {...defaultProps} />);

    const colorInput = screen.getByTestId("color-picker");
    expect(colorInput).toHaveAttribute("type", "color");
    expect(colorInput).toHaveValue("#ff4444");
  });

  it("calls onColorChange when color changes", () => {
    const handleColorChange = vi.fn();
    render(<BottomBar {...defaultProps} onColorChange={handleColorChange} />);

    fireEvent.change(screen.getByTestId("color-picker"), { target: { value: "#00ff00" } });
    expect(handleColorChange).toHaveBeenCalledWith({ r: 0, g: 255, b: 0, a: 255 });
  });

  it("renders layer separation and worker checkboxes", () => {
    render(<BottomBar {...defaultProps} />);

    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();
  });

  it("calls toggle handlers when checkboxes change", () => {
    const handleToggleLayer = vi.fn();
    const handleToggleWorker = vi.fn();
    render(
      <BottomBar
        {...defaultProps}
        onToggleLayerSeparation={handleToggleLayer}
        onToggleWorker={handleToggleWorker}
      />,
    );

    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);

    expect(handleToggleLayer).toHaveBeenCalledOnce();
    expect(handleToggleWorker).toHaveBeenCalledOnce();
  });
});
