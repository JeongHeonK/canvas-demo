import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Mock react-konva before importing components
vi.mock("react-konva", () => {
  const React = require("react");
  return {
    Stage: React.forwardRef(({ children, ...props }: Record<string, unknown>, ref: unknown) =>
      React.createElement("div", { "data-testid": "stage", ref, ...props }, children),
    ),
    Layer: ({ children, ...props }: Record<string, unknown>) =>
      React.createElement("div", { "data-testid": "layer", ...props }, children),
    Image: (props: Record<string, unknown>) =>
      React.createElement("div", { "data-testid": "konva-image", ...props }),
    Circle: (props: Record<string, unknown>) =>
      React.createElement("div", { "data-testid": "konva-circle", ...props }),
    Line: (props: Record<string, unknown>) =>
      React.createElement("div", { "data-testid": "konva-line", ...props }),
  };
});

// Mock renderMaskToCanvas to avoid ImageData dependency in jsdom
vi.mock("../../../features/painting/model/canvasStore", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../features/painting/model/canvasStore")>();
  const fakeCanvas = document.createElement("canvas");
  return {
    ...actual,
    renderMaskToCanvas: () => fakeCanvas,
  };
});

import { render, screen } from "@testing-library/react";
import { useCanvasStore } from "../../../features/painting/model/canvasStore";
import { CanvasEditor } from "../ui/CanvasEditor";

describe("CanvasEditor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useCanvasStore.setState({
      tool: "brush",
      brushSize: 10,
      color: { r: 255, g: 0, b: 0, a: 128 },
      layerSeparation: true,
      workerEnabled: true,
      canvasSize: { width: 800, height: 600 },
      image: null,
      maskVersion: 0,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a Stage", () => {
    render(<CanvasEditor />);
    expect(screen.getByTestId("stage")).toBeInTheDocument();
  });

  it("renders 3 layers when layerSeparation is true", () => {
    useCanvasStore.setState({ layerSeparation: true });
    render(<CanvasEditor />);
    const layers = screen.getAllByTestId("layer");
    expect(layers.length).toBe(3);
  });

  it("renders 1 layer when layerSeparation is false", () => {
    useCanvasStore.setState({ layerSeparation: false });
    render(<CanvasEditor />);
    const layers = screen.getAllByTestId("layer");
    expect(layers.length).toBe(1);
  });
});
