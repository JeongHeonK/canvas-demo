import { useCanvasStore } from "../../painting/model/canvasStore";
import type { ToolType } from "../../../shared/types";

const tools: { type: ToolType; icon: string; label: string; shortcut: string }[] = [
  { type: "brush", icon: "brush", label: "Brush", shortcut: "B" },
  { type: "eraser", icon: "ink_eraser", label: "Eraser", shortcut: "E" },
  { type: "floodFill", icon: "format_color_fill", label: "Fill", shortcut: "G" },
];

export function ToolPanel() {
  const tool = useCanvasStore((s) => s.tool);
  const setTool = useCanvasStore((s) => s.setTool);
  const clearMask = useCanvasStore((s) => s.clearCurrentMask);

  return (
    <div className="flex flex-col gap-px bg-[var(--border)] industrial-border shadow-2xl">
      {tools.map(({ type, icon, label, shortcut }) => (
        <button
          key={type}
          type="button"
          onClick={() => setTool(type)}
          className={`w-12 h-12 flex items-center justify-center transition-all group relative ${
            tool === type
              ? "bg-[var(--accent)] text-black"
              : "bg-black text-gray-500 hover:bg-[var(--surface)] hover:text-white"
          }`}
        >
          <span className="material-symbols-outlined">{icon}</span>
          <span className="absolute left-14 bg-black text-[var(--accent)] px-2 py-1 text-[10px] uppercase font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            {label} ({shortcut})
          </span>
        </button>
      ))}
      <button
        type="button"
        onClick={clearMask}
        className="w-12 h-12 flex items-center justify-center bg-black hover:bg-red-900/20 text-gray-500 hover:text-red-500 transition-all group relative border-t border-[var(--border)]"
      >
        <span className="material-symbols-outlined">delete</span>
        <span className="absolute left-14 bg-black text-red-500 px-2 py-1 text-[10px] uppercase font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Clear All
        </span>
      </button>
    </div>
  );
}
