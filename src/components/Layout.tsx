import type { ReactNode } from "react";

interface LayoutProps {
  toolsPanel: ReactNode;
  canvas: ReactNode;
  dashboard: ReactNode;
  bottomBar?: ReactNode;
  header?: ReactNode;
}

export function Layout({ toolsPanel, canvas, dashboard, bottomBar, header }: LayoutProps) {
  return (
    <div
      className="h-screen w-screen overflow-hidden flex flex-col"
      style={{ background: "var(--bg-deep)" }}
    >
      <main className="relative flex-1 flex items-center justify-center canvas-container overflow-hidden">
        {header && (
          <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start pointer-events-none z-50">
            <div className="pointer-events-auto cursor-auto">{header}</div>
          </div>
        )}

        <div data-testid="layout-canvas" className="relative industrial-border bg-black shadow-2xl">
          {canvas}
        </div>

        <div
          data-testid="layout-tools"
          className="absolute left-6 top-1/2 -translate-y-1/2 z-50 cursor-auto"
        >
          {toolsPanel}
        </div>

        {bottomBar && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 cursor-auto">
            {bottomBar}
          </div>
        )}

        <div
          data-testid="layout-dashboard"
          className="absolute top-6 right-6 z-50 flex flex-col gap-4 cursor-auto"
        >
          {dashboard}
        </div>
      </main>
    </div>
  );
}
