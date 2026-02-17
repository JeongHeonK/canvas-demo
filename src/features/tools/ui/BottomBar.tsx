import { useCanvasStore } from "../../painting/model/canvasStore";

function rgbaToHex(color: { r: number; g: number; b: number }): string {
  const toHex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`;
}

function hexToRgba(hex: string): {
  r: number;
  g: number;
  b: number;
  a: number;
} {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return { r, g, b, a: 255 };
}

export function BottomBar() {
  const brushSize = useCanvasStore((s) => s.brushSize);
  const setBrushSize = useCanvasStore((s) => s.setBrushSize);
  const color = useCanvasStore((s) => s.color);
  const setColor = useCanvasStore((s) => s.setColor);
  const layerSeparation = useCanvasStore((s) => s.layerSeparation);
  const toggleLayerSeparation = useCanvasStore((s) => s.toggleLayerSeparation);
  const workerEnabled = useCanvasStore((s) => s.workerEnabled);
  const toggleWorker = useCanvasStore((s) => s.toggleWorker);

  const hexColor = rgbaToHex(color);

  return (
    <div className="flex items-center gap-6 px-8 py-3 bg-black/90 industrial-border backdrop-blur-md">
      {/* Size */}
      <label className="flex items-center gap-4">
        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-tighter">Size</span>
        <span className="flex items-center gap-3">
          <input
            type="range"
            min={1}
            max={50}
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-32 h-1 bg-gray-800 appearance-none cursor-pointer accent-[var(--accent)]"
          />
          <span className="text-xs font-mono text-[var(--accent)]">{brushSize}PX</span>
        </span>
      </label>

      <div className="h-4 w-px bg-gray-800" />

      {/* Mask Color */}
      <label className="flex items-center gap-4">
        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-tighter">Mask</span>
        <span className="flex items-center gap-2">
          <span className="relative cursor-pointer">
            <span
              className="block w-4 h-4 industrial-border"
              style={{ backgroundColor: hexColor }}
            />
            <input
              data-testid="color-picker"
              type="color"
              value={hexColor}
              onChange={(e) => setColor(hexToRgba(e.target.value))}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
          </span>
          <span className="text-[10px] font-mono text-gray-400">{hexColor.toUpperCase()}</span>
        </span>
      </label>

      <div className="h-4 w-px bg-gray-800" />

      {/* Toggles */}
      <div className="flex gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={layerSeparation}
            onChange={toggleLayerSeparation}
            className="hidden peer"
          />
          <div className="w-3 h-3 border border-gray-600 peer-checked:bg-[var(--accent)] peer-checked:border-[var(--accent)]" />
          <span className="text-[10px] font-mono text-gray-500 peer-checked:text-white uppercase">
            Layer Sep
          </span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={workerEnabled}
            onChange={toggleWorker}
            className="hidden peer"
          />
          <div className="w-3 h-3 border border-gray-600 peer-checked:bg-[var(--accent)] peer-checked:border-[var(--accent)]" />
          <span className="text-[10px] font-mono text-gray-500 peer-checked:text-white uppercase">
            Web Worker
          </span>
        </label>
      </div>
    </div>
  );
}
