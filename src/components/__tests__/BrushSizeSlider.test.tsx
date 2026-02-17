import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BrushSizeSlider } from "../Tools/BrushSizeSlider";

describe("BrushSizeSlider", () => {
  it("displays the current brush size", () => {
    render(<BrushSizeSlider size={10} onSizeChange={() => {}} />);

    expect(screen.getByText("10")).toBeInTheDocument();
  });

  it("renders a range input with correct value", () => {
    render(<BrushSizeSlider size={20} onSizeChange={() => {}} />);

    const slider = screen.getByRole("slider");
    expect(slider).toHaveValue("20");
  });

  it("calls onSizeChange when slider value changes", () => {
    const handleChange = vi.fn();
    render(<BrushSizeSlider size={10} onSizeChange={handleChange} />);

    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "25" } });

    expect(handleChange).toHaveBeenCalledWith(25);
  });

  it("uses default min=1 and max=100", () => {
    render(<BrushSizeSlider size={10} onSizeChange={() => {}} />);

    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("min", "1");
    expect(slider).toHaveAttribute("max", "100");
  });

  it("respects custom min and max", () => {
    render(<BrushSizeSlider size={10} onSizeChange={() => {}} min={5} max={50} />);

    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("min", "5");
    expect(slider).toHaveAttribute("max", "50");
  });
});
