import type { ReactNode } from "react";

interface LayoutProps {
  toolsPanel: ReactNode;
  canvas: ReactNode;
  dashboard: ReactNode;
}

export function Layout({ toolsPanel, canvas, dashboard }: LayoutProps) {
  return (
    <div className="flex h-screen">
      <aside data-testid="layout-tools" className="shrink-0">
        {toolsPanel}
      </aside>
      <main data-testid="layout-canvas" className="flex-1 min-w-0">
        {canvas}
      </main>
      <aside data-testid="layout-dashboard" className="shrink-0">
        {dashboard}
      </aside>
    </div>
  );
}
