import { useCallback, useEffect, useMemo, useState } from "react";
import { CanvasEditor } from "./components/Canvas/CanvasEditor";
import { FpsMonitor } from "./components/Dashboard/FpsMonitor";
import { HistoryStack } from "./components/Dashboard/HistoryStack";
import { MemoryComparison } from "./components/Dashboard/MemoryComparison";
import { Layout } from "./components/Layout";
import { BottomBar } from "./components/Tools/BottomBar";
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

  // Load sample image on mount
  useEffect(() => {
    if (!image) {
      loadImage(`${import.meta.env.BASE_URL}samples/annotation.png`);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
        header={
          <div className="flex items-center gap-4">
            <div className="bg-[var(--accent)] text-black p-2 flex items-center justify-center">
              <span className="material-symbols-outlined font-bold">brush</span>
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tighter uppercase leading-none">
                PixelForge
              </h1>
              <p className="text-[10px] font-mono text-[var(--accent)] tracking-widest mt-1">
                {"v2.4.0-BETA // "}
                {canvasSize.width}x{canvasSize.height}
              </p>
            </div>
          </div>
        }
        toolsPanel={
          <ToolPanel tool={canvas.tool} onToolChange={canvas.setTool} onClear={canvas.clearMask} />
        }
        canvas={
          <div className="relative flex items-center justify-center">
            {!image ? (
              <button
                type="button"
                onClick={handlePlaceholderClick}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 p-8 text-gray-400 hover:text-gray-200 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-4xl">upload_file</span>
                <span className="text-sm font-mono uppercase">Drop image or click to load</span>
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
        bottomBar={
          <BottomBar
            brushSize={canvas.brushSize}
            onBrushSizeChange={canvas.setBrushSize}
            color={canvas.color}
            onColorChange={canvas.setColor}
            layerSeparation={canvas.layerSeparation}
            onToggleLayerSeparation={canvas.toggleLayerSeparation}
            workerEnabled={canvas.workerEnabled}
            onToggleWorker={canvas.toggleWorker}
          />
        }
        dashboard={
          <>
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
          </>
        }
      />
    </div>
  );
}

export default App;
