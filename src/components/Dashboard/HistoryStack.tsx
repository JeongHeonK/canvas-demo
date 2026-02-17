interface HistoryStackProps {
  undoCount: number;
  redoCount: number;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

export function HistoryStack({
  undoCount,
  redoCount,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: HistoryStackProps) {
  return (
    <div className="flex flex-col gap-2 p-2">
      <div className="text-xs font-medium text-gray-400">History</div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col items-center">
          <span className="text-xs text-gray-400">Undo</span>
          <span data-testid="undo-count" className="text-lg font-bold font-mono">
            {undoCount}
          </span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs text-gray-400">Redo</span>
          <span data-testid="redo-count" className="text-lg font-bold font-mono">
            {redoCount}
          </span>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={!canUndo}
          onClick={onUndo}
          className="flex-1 px-3 py-1.5 rounded text-sm bg-gray-700 text-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Undo
        </button>
        <button
          type="button"
          disabled={!canRedo}
          onClick={onRedo}
          className="flex-1 px-3 py-1.5 rounded text-sm bg-gray-700 text-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Redo
        </button>
      </div>
    </div>
  );
}
