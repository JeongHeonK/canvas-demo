function getFpsColor(fps: number): string {
  if (fps >= 55) return "text-green-500";
  if (fps >= 30) return "text-yellow-500";
  return "text-red-500";
}

interface FpsMonitorProps {
  fps: number;
}

export function FpsMonitor({ fps }: FpsMonitorProps) {
  return (
    <div className="bg-black/95 industrial-border p-4">
      <div className="flex justify-between items-center border-b border-[var(--border)] pb-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[var(--accent)] text-sm">monitoring</span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
            Diagnostics
          </span>
        </div>
      </div>
      <div className="flex items-end justify-between">
        <div className="flex flex-col">
          <span className="text-[9px] text-gray-600 uppercase">Frame Rate</span>
          <div className="flex items-baseline gap-1">
            <span
              data-testid="fps-value"
              className={`text-3xl font-mono font-bold ${getFpsColor(fps)}`}
            >
              {fps}
            </span>
            <span className="text-[10px] text-gray-500 font-mono">FPS</span>
          </div>
        </div>
      </div>
    </div>
  );
}
