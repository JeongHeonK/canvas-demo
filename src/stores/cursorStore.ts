import { create } from "zustand";
import type { Point } from "../types";

interface CursorState {
  pos: Point | null;
  visible: boolean;
  setPos: (pos: Point | null) => void;
  setVisible: (visible: boolean) => void;
}

export const useCursorStore = create<CursorState>((set) => ({
  pos: null,
  visible: false,
  setPos: (pos) => set({ pos }),
  setVisible: (visible) => set({ visible }),
}));
