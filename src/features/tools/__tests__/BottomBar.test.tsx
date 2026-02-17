import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useCanvasStore } from "../../painting/model/canvasStore";
import { BottomBar } from "../ui/BottomBar";

describe("BottomBar", () => {
  beforeEach(() => {
    useCanvasStore.setState({
      tool: "brush",
      brushSize: 15,
      color: { r: 255, g: 68, b: 68, a: 255 },
      layerSeparation: true,
      workerEnabled: true,
      canvasSize: { width: 10, height: 10 },
      image: null,
      maskVersion: 0,
    });
  });

  it("renders brush size slider with current value", () => {
    render(<BottomBar />);
    const slider = screen.getByRole("slider");
    expect(slider).toHaveValue("15");
    expect(screen.getByText("15PX")).toBeInTheDocument();
  });

  it("updates brush size when slider changes", () => {
    render(<BottomBar />);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "25" } });
    expect(useCanvasStore.getState().brushSize).toBe(25);
  });

  it("renders color picker with current color", () => {
    render(<BottomBar />);
    const colorInput = screen.getByTestId("color-picker");
    expect(colorInput).toHaveAttribute("type", "color");
    expect(colorInput).toHaveValue("#ff4444");
  });

  it("updates color when color changes", () => {
    render(<BottomBar />);
    fireEvent.change(screen.getByTestId("color-picker"), { target: { value: "#00ff00" } });
    expect(useCanvasStore.getState().color).toEqual({ r: 0, g: 255, b: 0, a: 255 });
  });

  it("renders layer separation and worker checkboxes", () => {
    render(<BottomBar />);
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();
  });

  it("toggles layer separation and worker on checkbox click", () => {
    render(<BottomBar />);
    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[0]);
    expect(useCanvasStore.getState().layerSeparation).toBe(false);
    fireEvent.click(checkboxes[1]);
    expect(useCanvasStore.getState().workerEnabled).toBe(false);
  });
});
