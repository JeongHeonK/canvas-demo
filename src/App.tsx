import { useCallback, useEffect, useMemo, useState } from "react";
import { CanvasEditor } from "./components/Canvas/CanvasEditor";
import { FpsMonitor } from "./components/Dashboard/FpsMonitor";
import { HistoryStack } from "./components/Dashboard/HistoryStack";
import { MemoryComparison } from "./components/Dashboard/MemoryComparison";
import { Layout } from "./components/Layout";
import { BrushSizeSlider } from "./components/Tools/BrushSizeSlider";
import { ToolPanel } from "./components/Tools/ToolPanel";
import type { MaskImageData } from "./engine/bitmask";
import { useCanvas } from "./hooks/useCanvas";
import { useFps } from "./hooks/useFps";
import type { Point } from "./types";

function App() {
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [cursorVisible, setCursorVisible] = useState(false);

  const canvas = useCanvas(canvasSize.width, canvasSize.height);
  const fps = useFps();

  // MaskImageData → ImageData conversion
  const imageData = useMemo(() => {
    if (!canvas.maskImageData) return null;
    const { width, height, data } = canvas.maskImageData as MaskImageData;
    return new ImageData(new Uint8ClampedArray(data), width, height);
  }, [canvas.maskImageData]);

  // Load image helper
  const loadImage = useCallback((src: string) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      setCanvasSize({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = src;
  }, []);

  // File → Image loader
  const loadFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        if (typeof result === "string") {
          loadImage(result);
        }
      };
      reader.readAsDataURL(file);
    },
    [loadImage],
  );

  // Drag and drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith("image/")) {
        loadFile(file);
      }
    },
    [loadFile],
  );

  // Click to load image
  const handlePlaceholderClick = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) {
        loadFile(file);
      }
    };
    input.click();
  }, [loadFile]);

  // Mouse event adapters for CanvasEditor
  const handleMouseDown = useCallback(
    (pos: Point) => canvas.handleMouseDown(pos.x, pos.y),
    [canvas.handleMouseDown],
  );

  const handleMouseMove = useCallback(
    (pos: Point) => canvas.handleMouseMove(pos.x, pos.y),
    [canvas.handleMouseMove],
  );

  const handleMouseEnter = useCallback(() => setCursorVisible(true), []);
  const handleMouseLeave = useCallback(() => setCursorVisible(false), []);

  // T33: Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        canvas.undo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && e.shiftKey) {
        e.preventDefault();
        canvas.redo();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [canvas.undo, canvas.redo]);

  const cursorPos = canvas.cursorPos ?? { x: 0, y: 0 };

  return (
    <div role="application" onDragOver={handleDragOver} onDrop={handleDrop} className="h-screen">
      <Layout
        toolsPanel={
          <div className="flex flex-col gap-2 bg-gray-900 h-full border-r border-gray-700">
            <div className="p-3 border-b border-gray-700">
              <h1 className="text-sm font-bold text-white tracking-wider">PixelForge</h1>
              <p className="text-[10px] text-gray-500 font-mono">
                {canvasSize.width}x{canvasSize.height}
              </p>
            </div>
            <ToolPanel
              tool={canvas.tool}
              onToolChange={canvas.setTool}
              color={canvas.color}
              onColorChange={canvas.setColor}
              onClear={canvas.clearMask}
            />
            <BrushSizeSlider size={canvas.brushSize} onSizeChange={canvas.setBrushSize} />
            <div className="flex flex-col gap-1 px-2">
              <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canvas.layerSeparation}
                  onChange={canvas.toggleLayerSeparation}
                />
                Layer Separation
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canvas.workerEnabled}
                  onChange={canvas.toggleWorker}
                />
                Worker Enabled
              </label>
            </div>
          </div>
        }
        canvas={
          <div className="relative flex items-center justify-center h-full bg-gray-800">
            {!image ? (
              <button
                type="button"
                onClick={handlePlaceholderClick}
                className="flex flex-col items-center gap-3 p-8 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-gray-400 hover:text-gray-200 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-4xl">upload_file</span>
                <span className="text-sm">Drop image here or click to load</span>
              </button>
            ) : null}
            <CanvasEditor
              image={image}
              maskImageData={imageData}
              cursorPos={cursorPos}
              brushSize={canvas.brushSize}
              layerSeparation={canvas.layerSeparation}
              cursorVisible={cursorVisible}
              width={canvasSize.width}
              height={canvasSize.height}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={canvas.handleMouseUp}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            />
          </div>
        }
        dashboard={
          <div className="flex flex-col gap-2 bg-gray-900 h-full border-l border-gray-700 w-56">
            <FpsMonitor fps={fps} />
            <MemoryComparison memoryStats={canvas.memoryStats} />
            <HistoryStack
              undoCount={canvas.memoryStats.undoCount}
              redoCount={canvas.memoryStats.redoCount}
              canUndo={canvas.canUndo}
              canRedo={canvas.canRedo}
              onUndo={canvas.undo}
              onRedo={canvas.redo}
            />
          </div>
        }
      />
    </div>
  );
}

export default App;
