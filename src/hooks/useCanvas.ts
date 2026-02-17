import { useCallback, useMemo, useRef, useState } from "react";
import {
  applyBrush,
  clearMask as clearMaskFn,
  createMask,
  type MaskImageData,
  maskToImageData,
} from "../engine/bitmask";
import { FloodFillWorker } from "../engine/worker";
import type { MemoryStats, Point, ToolType } from "../types";
import { useHistory } from "./useHistory";

interface UseCanvasReturn {
  mask: Uint8Array;
  tool: ToolType;
  brushSize: number;
  color: { r: number; g: number; b: number; a: number };
  layerSeparation: boolean;
  workerEnabled: boolean;
  cursorPos: Point | null;
  maskImageData: MaskImageData;
  canUndo: boolean;
  canRedo: boolean;
  memoryStats: MemoryStats;
  setTool: (tool: ToolType) => void;
  setBrushSize: (size: number) => void;
  setColor: (color: { r: number; g: number; b: number; a: number }) => void;
  toggleLayerSeparation: () => void;
  toggleWorker: () => void;
  clearMask: () => void;
  handleMouseDown: (x: number, y: number) => void;
  handleMouseMove: (x: number, y: number) => void;
  handleMouseUp: () => void;
  undo: () => void;
  redo: () => void;
}

export function useCanvas(width: number, height: number): UseCanvasReturn {
  const [mask, setMask] = useState(() => createMask(width, height));
  const [tool, setTool] = useState<ToolType>("brush");
  const [brushSize, setBrushSize] = useState(5);
  const [color, setColor] = useState({ r: 255, g: 0, b: 0, a: 128 });
  const [layerSeparation, setLayerSeparation] = useState(false);
  const [workerEnabled, setWorkerEnabled] = useState(true);
  const [cursorPos, setCursorPos] = useState<Point | null>(null);
  const isPaintingRef = useRef(false);
  const workerRef = useRef(new FloodFillWorker());
  const history = useHistory(width, height);

  const maskImageData = useMemo(
    () => maskToImageData(mask, width, height, color.r, color.g, color.b, color.a),
    [mask, width, height, color],
  );

  const triggerUpdate = useCallback(() => {
    setMask((m) => {
      // Return same reference to avoid unnecessary copy;
      // React detects change via a version counter approach
      return new Uint8Array(m);
    });
  }, []);

  const toggleLayerSeparation = useCallback(() => {
    setLayerSeparation((v) => !v);
  }, []);

  const toggleWorker = useCallback(() => {
    setWorkerEnabled((v) => {
      const next = !v;
      workerRef.current.setWorkerEnabled(next);
      return next;
    });
  }, []);

  const clearMask = useCallback(() => {
    setMask((m) => {
      clearMaskFn(m);
      history.pushState(m);
      return new Uint8Array(m);
    });
  }, [history]);

  const handleMouseDown = useCallback(
    (x: number, y: number) => {
      if (tool === "floodFill") {
        workerRef.current.fill(mask, x, y, 1, width, height).then((result) => {
          mask.set(result);
          history.pushState(mask);
          triggerUpdate();
        });
        return;
      }

      isPaintingRef.current = true;
      const value = tool === "eraser" ? 0 : 1;
      applyBrush(mask, x, y, brushSize, value, width, height);
      triggerUpdate();
    },
    [tool, mask, brushSize, width, height, history, triggerUpdate],
  );

  const handleMouseMove = useCallback(
    (x: number, y: number) => {
      setCursorPos({ x, y });
      if (!isPaintingRef.current) return;
      const value = tool === "eraser" ? 0 : 1;
      applyBrush(mask, x, y, brushSize, value, width, height);
      triggerUpdate();
    },
    [tool, mask, brushSize, width, height, triggerUpdate],
  );

  const handleMouseUp = useCallback(() => {
    if (isPaintingRef.current) {
      isPaintingRef.current = false;
      history.pushState(mask);
    }
  }, [history, mask]);

  const undo = useCallback(() => {
    history.undo(mask);
    triggerUpdate();
  }, [history, mask, triggerUpdate]);

  const redo = useCallback(() => {
    history.redo(mask);
    triggerUpdate();
  }, [history, mask, triggerUpdate]);

  return {
    mask,
    tool,
    brushSize,
    color,
    layerSeparation,
    workerEnabled,
    cursorPos,
    maskImageData,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    memoryStats: history.memoryStats,
    setTool,
    setBrushSize,
    setColor,
    toggleLayerSeparation,
    toggleWorker,
    clearMask,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    undo,
    redo,
  };
}
