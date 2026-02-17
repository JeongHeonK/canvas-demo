import { useHistoryStore } from "../../../features/painting";

const MAX_HISTORY = 50;
const TOTAL_SLOTS = 7;

function slotKey(index: number): string {
  return `slot-${index}`;
}

export function HistoryStack() {
  const undoCount = useHistoryStore((s) => s.memoryStats.undoCount);
  const redoCount = useHistoryStore((s) => s.memoryStats.redoCount);
  const canUndo = useHistoryStore((s) => s.canUndo);
  const canRedo = useHistoryStore((s) => s.canRedo);
  const undo = useHistoryStore((s) => s.undo);
  const redo = useHistoryStore((s) => s.redo);

  const filledSlots = Math.min(Math.ceil((undoCount / MAX_HISTORY) * TOTAL_SLOTS), TOTAL_SLOTS);

  return (
    <div className="industrial-border bg-black/95 p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-[10px] font-bold uppercase text-gray-400">History Stack</h3>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!canUndo}
            onClick={undo}
            aria-label="Undo"
            className="text-gray-500 hover:text-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-sm">undo</span>
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={redo}
            aria-label="Redo"
            className="text-gray-500 hover:text-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-sm">redo</span>
          </button>
        </div>
      </div>

      <div className="flex gap-px h-6 w-full bg-[var(--border)] p-px">
        {Array.from({ length: TOTAL_SLOTS }, (_, i) => {
          if (i < filledSlots) {
            const opacity = 30 + Math.round((70 * (i + 1)) / filledSlots);
            return (
              <div
                key={slotKey(i)}
                className="flex-1"
                style={{
                  backgroundColor: "var(--accent)",
                  opacity: opacity / 100,
                }}
              />
            );
          }
          return <div key={slotKey(i)} className="flex-1 bg-gray-900" />;
        })}
      </div>

      <div className="flex justify-between text-[8px] font-mono text-gray-600 mt-2 uppercase">
        <span data-testid="undo-count">
          Stack: {undoCount}/{MAX_HISTORY}
        </span>
        <span data-testid="redo-count">Redo: {redoCount}</span>
      </div>
    </div>
  );
}
