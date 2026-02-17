import type { MemoryStats } from "../../types";

interface MemoryComparisonProps {
  memoryStats: MemoryStats;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MemoryComparison({ memoryStats }: MemoryComparisonProps) {
  const { naiveBytes, compressedBytes, ratio } = memoryStats;
  const compressedPercent = Math.round(ratio * 100);

  return (
    <div className="bg-black/95 industrial-border p-4">
      <div className="space-y-3">
        <div className="space-y-1">
          <div className="flex justify-between text-[9px] uppercase text-gray-500 font-mono">
            <span>Naive Buffer</span>
            <span className="text-red-500">{formatBytes(naiveBytes)}</span>
          </div>
          <div className="w-full h-1 bg-gray-900">
            <div data-testid="bar-naive" className="h-full bg-red-600" style={{ width: "100%" }} />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[9px] uppercase text-gray-500 font-mono">
            <span>XOR + RLE</span>
            <span className="text-[var(--accent)]">{formatBytes(compressedBytes)}</span>
          </div>
          <div className="w-full h-1 bg-gray-900">
            <div
              data-testid="bar-compressed"
              className="h-full bg-[var(--accent)]"
              style={{
                width: `${naiveBytes === 0 ? 0 : compressedPercent}%`,
              }}
            />
          </div>
        </div>
      </div>
      <div className="bg-[var(--accent)] text-black p-2 flex items-center gap-2 mt-3">
        <span className="material-symbols-outlined text-sm">verified</span>
        <span className="font-mono text-[9px] font-bold uppercase">
          Compression: {compressedPercent}%
        </span>
      </div>
    </div>
  );
}
