import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useCanvasStore } from "../../painting/model/canvasStore";
import { ToolPanel } from "../ui/ToolPanel";

describe("ToolPanel", () => {
  beforeEach(() => {
    useCanvasStore.setState({
      tool: "brush",
      brushSize: 5,
      color: { r: 255, g: 0, b: 0, a: 128 },
      layerSeparation: false,
      workerEnabled: true,
      canvasSize: { width: 10, height: 10 },
      image: null,
      maskVersion: 0,
    });
  });

  it("renders Brush, Eraser, FloodFill, Clear buttons", () => {
    render(<ToolPanel />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(4);
  });

  it("highlights the selected tool with accent color", () => {
    render(<ToolPanel />);
    const buttons = screen.getAllByRole("button");
    expect(buttons[0].className).toMatch(/accent/);
  });

  it("changes tool when a tool button is clicked", () => {
    render(<ToolPanel />);
    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[1]); // eraser
    expect(useCanvasStore.getState().tool).toBe("eraser");
  });

  it("uses Material Symbols icons", () => {
    const { container } = render(<ToolPanel />);
    const icons = container.querySelectorAll(".material-symbols-outlined");
    expect(icons.length).toBeGreaterThanOrEqual(4);
  });
});
