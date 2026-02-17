import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Layout } from "../ui/Layout";

describe("Layout", () => {
  it("renders three areas: tools, canvas, dashboard", () => {
    render(
      <Layout
        toolsPanel={<div>Tools Content</div>}
        canvas={<div>Canvas Content</div>}
        dashboard={<div>Dashboard Content</div>}
      />,
    );

    expect(screen.getByTestId("layout-tools")).toBeInTheDocument();
    expect(screen.getByTestId("layout-canvas")).toBeInTheDocument();
    expect(screen.getByTestId("layout-dashboard")).toBeInTheDocument();
  });

  it("renders children in correct slots", () => {
    render(
      <Layout
        toolsPanel={<span>My Tools</span>}
        canvas={<span>My Canvas</span>}
        dashboard={<span>My Dashboard</span>}
      />,
    );

    expect(screen.getByTestId("layout-tools")).toHaveTextContent("My Tools");
    expect(screen.getByTestId("layout-canvas")).toHaveTextContent("My Canvas");
    expect(screen.getByTestId("layout-dashboard")).toHaveTextContent("My Dashboard");
  });

  it("uses floating panel layout with full screen", () => {
    const { container } = render(
      <Layout toolsPanel={<div />} canvas={<div />} dashboard={<div />} />,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toMatch(/h-screen/);
    expect(root.className).toMatch(/w-screen/);
  });

  it("renders optional bottomBar when provided", () => {
    render(
      <Layout
        toolsPanel={<div />}
        canvas={<div />}
        dashboard={<div />}
        bottomBar={<div>Bottom Bar Content</div>}
      />,
    );

    expect(screen.getByText("Bottom Bar Content")).toBeInTheDocument();
  });

  it("renders optional header when provided", () => {
    render(
      <Layout
        toolsPanel={<div />}
        canvas={<div />}
        dashboard={<div />}
        header={<div>Header Content</div>}
      />,
    );

    expect(screen.getByText("Header Content")).toBeInTheDocument();
  });
});
