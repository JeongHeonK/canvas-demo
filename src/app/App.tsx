import { useCallback, useEffect, useRef } from "react";
import { useCanvasStore, useHistoryStore } from "../features/painting";
import { BottomBar, ToolPanel } from "../features/tools";
import { useFps } from "../shared/hooks";
import type { ToolType } from "../shared/types";
import { CanvasEditor } from "../widgets/canvas-editor";
import { FpsMonitor, HistoryStack, MemoryComparison } from "../widgets/dashboard";
import { Layout } from "../widgets/layout";

function App() {
  const canvasSize = useCanvasStore((s) => s.canvasSize);
  const setImage = useCanvasStore((s) => s.setImage);
  const initMask = useCanvasStore((s) => s.initMask);
  const image = useCanvasStore((s) => s.image);
  const resetHistory = useHistoryStore((s) => s.reset);
  const setTool = useCanvasStore((s) => s.setTool);
  const undo = useHistoryStore((s) => s.undo);
  const redo = useHistoryStore((s) => s.redo);

  const fps = useFps();

  const loadImage = useCallback(
    (src: string) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        setImage(img);
        const { width: finalW, height: finalH } = useCanvasStore.getState().canvasSize;
        initMask(finalW, finalH);
        resetHistory(finalW, finalH);
      };
      img.src = src;
    },
    [setImage, initMask, resetHistory],
  );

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

  // Load sample image on mount
  const hasLoadedRef = useRef(false);
  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadImage(`${import.meta.env.BASE_URL}samples/annotation.png`);
    }
  }, [loadImage]);

  // Keyboard shortcuts
  useEffect(() => {
    const toolKeys: Record<string, ToolType> = { b: "brush", e: "eraser", g: "floodFill" };
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if ((e.ctrlKey || e.metaKey) && ((e.key === "Z" && e.shiftKey) || e.key === "y")) {
        e.preventDefault();
        redo();
      }
      const tool = toolKeys[e.key.toLowerCase()];
      if (tool && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setTool(tool);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [undo, redo, setTool]);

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
        toolsPanel={<ToolPanel />}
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
            <CanvasEditor />
          </div>
        }
        bottomBar={<BottomBar />}
        dashboard={
          <>
            <FpsMonitor fps={fps} />
            <MemoryComparison />
            <HistoryStack />
          </>
        }
      />
    </div>
  );
}

export default App;
