import type { ToolType } from "../../types";

interface ToolPanelProps {
  tool: ToolType;
  onToolChange: (tool: ToolType) => void;
  color: { r: number; g: number; b: number; a: number };
  onColorChange: (color: { r: number; g: number; b: number; a: number }) => void;
  onClear: () => void;
}

function rgbaToHex(color: { r: number; g: number; b: number }): string {
  const toHex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`;
}

function hexToRgba(hex: string): { r: number; g: number; b: number; a: number } {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return { r, g, b, a: 255 };
}

const tools: { type: ToolType; label: string }[] = [
  { type: "brush", label: "Brush" },
  { type: "eraser", label: "Eraser" },
  { type: "floodFill", label: "Flood Fill" },
];

export function ToolPanel({ tool, onToolChange, color, onColorChange, onClear }: ToolPanelProps) {
  return (
    <div className="flex flex-col gap-2 p-2">
      {tools.map(({ type, label }) => (
        <button
          key={type}
          type="button"
          onClick={() => onToolChange(type)}
          className={`px-3 py-2 rounded text-sm ${
            tool === type
              ? "bg-blue-600 text-white ring-2 ring-blue-400"
              : "bg-gray-700 text-gray-200"
          }`}
        >
          {label}
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="px-3 py-2 rounded text-sm bg-gray-700 text-gray-200 hover:bg-red-600"
      >
        Clear
      </button>
      <input
        data-testid="color-picker"
        type="color"
        value={rgbaToHex(color)}
        onChange={(e) => onColorChange(hexToRgba(e.target.value))}
        className="w-full h-8 cursor-pointer"
      />
    </div>
  );
}
