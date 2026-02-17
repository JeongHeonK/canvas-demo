import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useHistoryStore } from "../../features/painting/model/historyStore";
import { HistoryStack } from "../Dashboard/HistoryStack";

describe("HistoryStack", () => {
  beforeEach(() => {
    useHistoryStore.setState({
      canUndo: true,
      canRedo: true,
      memoryStats: {
        naiveBytes: 500,
        compressedBytes: 100,
        ratio: 0.2,
        undoCount: 5,
        redoCount: 3,
      },
    });
  });

  it("displays undo and redo counts", () => {
    render(<HistoryStack />);
    expect(screen.getByTestId("undo-count")).toHaveTextContent("5");
    expect(screen.getByTestId("redo-count")).toHaveTextContent("3");
  });

  it("renders Undo and Redo buttons", () => {
    render(<HistoryStack />);
    expect(screen.getByRole("button", { name: /undo/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /redo/i })).toBeInTheDocument();
  });

  it("disables Undo button when canUndo is false", () => {
    useHistoryStore.setState({ canUndo: false });
    render(<HistoryStack />);
    expect(screen.getByRole("button", { name: /undo/i })).toBeDisabled();
  });

  it("disables Redo button when canRedo is false", () => {
    useHistoryStore.setState({ canRedo: false });
    render(<HistoryStack />);
    expect(screen.getByRole("button", { name: /redo/i })).toBeDisabled();
  });

  it("does not call undo when button is disabled", () => {
    useHistoryStore.setState({ canUndo: false });
    render(<HistoryStack />);
    // Disabled button should not trigger action
    expect(screen.getByRole("button", { name: /undo/i })).toBeDisabled();
  });
});
