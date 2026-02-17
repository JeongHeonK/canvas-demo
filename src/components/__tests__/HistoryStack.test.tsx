import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HistoryStack } from "../Dashboard/HistoryStack";

const defaultProps = {
  undoCount: 5,
  redoCount: 3,
  canUndo: true,
  canRedo: true,
  onUndo: vi.fn(),
  onRedo: vi.fn(),
};

describe("HistoryStack", () => {
  it("displays undo and redo counts", () => {
    render(<HistoryStack {...defaultProps} />);

    expect(screen.getByTestId("undo-count")).toHaveTextContent("5");
    expect(screen.getByTestId("redo-count")).toHaveTextContent("3");
  });

  it("renders Undo and Redo buttons", () => {
    render(<HistoryStack {...defaultProps} />);

    expect(screen.getByRole("button", { name: /undo/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /redo/i })).toBeInTheDocument();
  });

  it("disables Undo button when canUndo is false", () => {
    render(<HistoryStack {...defaultProps} canUndo={false} />);

    expect(screen.getByRole("button", { name: /undo/i })).toBeDisabled();
  });

  it("disables Redo button when canRedo is false", () => {
    render(<HistoryStack {...defaultProps} canRedo={false} />);

    expect(screen.getByRole("button", { name: /redo/i })).toBeDisabled();
  });

  it("calls onUndo when Undo button is clicked", () => {
    const handleUndo = vi.fn();
    render(<HistoryStack {...defaultProps} onUndo={handleUndo} />);

    fireEvent.click(screen.getByRole("button", { name: /undo/i }));
    expect(handleUndo).toHaveBeenCalledOnce();
  });

  it("calls onRedo when Redo button is clicked", () => {
    const handleRedo = vi.fn();
    render(<HistoryStack {...defaultProps} onRedo={handleRedo} />);

    fireEvent.click(screen.getByRole("button", { name: /redo/i }));
    expect(handleRedo).toHaveBeenCalledOnce();
  });

  it("does not call onUndo when button is disabled", () => {
    const handleUndo = vi.fn();
    render(<HistoryStack {...defaultProps} canUndo={false} onUndo={handleUndo} />);

    fireEvent.click(screen.getByRole("button", { name: /undo/i }));
    expect(handleUndo).not.toHaveBeenCalled();
  });
});
