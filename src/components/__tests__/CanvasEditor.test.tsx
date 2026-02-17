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

import { render, screen } from "@testing-library/react";
import { CanvasEditor } from "../Canvas/CanvasEditor";

const defaultProps = {
  image: null,
  maskImageData: null,
  cursorPos: { x: 100, y: 100 },
  brushSize: 10,
  layerSeparation: true,
  cursorVisible: true,
  width: 800,
  height: 600,
  onMouseDown: vi.fn(),
  onMouseMove: vi.fn(),
  onMouseUp: vi.fn(),
  onMouseEnter: vi.fn(),
  onMouseLeave: vi.fn(),
};

describe("CanvasEditor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a Stage", () => {
    render(<CanvasEditor {...defaultProps} />);

    expect(screen.getByTestId("stage")).toBeInTheDocument();
  });

  it("renders 3 layers when layerSeparation is true", () => {
    render(<CanvasEditor {...defaultProps} layerSeparation={true} />);

    const layers = screen.getAllByTestId("layer");
    expect(layers.length).toBe(3);
  });

  it("renders 1 layer when layerSeparation is false", () => {
    render(<CanvasEditor {...defaultProps} layerSeparation={false} />);

    const layers = screen.getAllByTestId("layer");
    expect(layers.length).toBe(1);
  });
});
