import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FpsMonitor } from "../Dashboard/FpsMonitor";

describe("FpsMonitor", () => {
  it("displays fps value", () => {
    render(<FpsMonitor fps={60} />);

    expect(screen.getByText("60")).toBeInTheDocument();
  });

  it("shows green color when fps >= 55", () => {
    render(<FpsMonitor fps={55} />);

    const fpsValue = screen.getByTestId("fps-value");
    expect(fpsValue.className).toMatch(/green/);
  });

  it("shows yellow color when fps >= 30 and < 55", () => {
    render(<FpsMonitor fps={45} />);

    const fpsValue = screen.getByTestId("fps-value");
    expect(fpsValue.className).toMatch(/yellow/);
  });

  it("shows red color when fps < 30", () => {
    render(<FpsMonitor fps={20} />);

    const fpsValue = screen.getByTestId("fps-value");
    expect(fpsValue.className).toMatch(/red/);
  });

  it("shows FPS label", () => {
    render(<FpsMonitor fps={60} />);

    expect(screen.getByText("FPS")).toBeInTheDocument();
  });
});
