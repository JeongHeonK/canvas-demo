import { create } from "zustand";
import { HistoryManager } from "../../../shared/engine/history";
import type { MemoryStats } from "../../../shared/types";
import { getMask, useCanvasStore } from "./canvasStore";

interface HistoryStoreState {
  canUndo: boolean;
  canRedo: boolean;
  memoryStats: MemoryStats;
  pushState: () => void;
  undo: () => void;
  redo: () => void;
  reset: (width: number, height: number) => void;
}

const emptyStats: MemoryStats = {
  naiveBytes: 0,
  compressedBytes: 0,
  ratio: 0,
  undoCount: 0,
  redoCount: 0,
};

let manager = new HistoryManager(800, 600);

function syncState(): Partial<HistoryStoreState> {
  return {
    canUndo: manager.canUndo,
    canRedo: manager.canRedo,
    memoryStats: manager.getMemoryStats(),
  };
}

export const useHistoryStore = create<HistoryStoreState>((set) => ({
  canUndo: false,
  canRedo: false,
  memoryStats: emptyStats,

  pushState: () => {
    manager.pushState(getMask());
    set(syncState());
  },

  undo: () => {
    manager.undo(getMask());
    useCanvasStore.getState().bumpMaskVersion();
    set(syncState());
  },

  redo: () => {
    manager.redo(getMask());
    useCanvasStore.getState().bumpMaskVersion();
    set(syncState());
  },

  reset: (width, height) => {
    manager = new HistoryManager(width, height);
    set({ canUndo: false, canRedo: false, memoryStats: emptyStats });
  },
}));
