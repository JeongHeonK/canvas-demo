import { useCallback, useRef, useState } from "react";
import { HistoryManager } from "../engine/history";
import type { MemoryStats } from "../types";

interface UseHistoryReturn {
  pushState: (mask: Uint8Array) => void;
  undo: (mask: Uint8Array) => void;
  redo: (mask: Uint8Array) => void;
  canUndo: boolean;
  canRedo: boolean;
  memoryStats: MemoryStats;
}

const emptyStats: MemoryStats = {
  naiveBytes: 0,
  compressedBytes: 0,
  ratio: 0,
  undoCount: 0,
  redoCount: 0,
};

export function useHistory(width: number, height: number): UseHistoryReturn {
  const managerRef = useRef<HistoryManager>(new HistoryManager(width, height));
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [memoryStats, setMemoryStats] = useState<MemoryStats>(emptyStats);

  const syncState = useCallback(() => {
    const m = managerRef.current;
    setCanUndo(m.canUndo);
    setCanRedo(m.canRedo);
    setMemoryStats(m.getMemoryStats());
  }, []);

  const pushState = useCallback(
    (mask: Uint8Array) => {
      managerRef.current.pushState(mask);
      syncState();
    },
    [syncState],
  );

  const undo = useCallback(
    (mask: Uint8Array) => {
      managerRef.current.undo(mask);
      syncState();
    },
    [syncState],
  );

  const redo = useCallback(
    (mask: Uint8Array) => {
      managerRef.current.redo(mask);
      syncState();
    },
    [syncState],
  );

  return { pushState, undo, redo, canUndo, canRedo, memoryStats };
}
