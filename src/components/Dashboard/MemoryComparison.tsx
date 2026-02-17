import type { MemoryStats } from "../../types";

interface MemoryComparisonProps {
  memoryStats: MemoryStats;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function MemoryComparison({ memoryStats }: MemoryComparisonProps) {
  const { naiveBytes, compressedBytes, ratio } = memoryStats;
  const compressedPercent = Math.round(ratio * 100);

  return (
    <div className="flex flex-col gap-2 p-2">
      <div className="text-xs font-medium text-gray-400">Memory</div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-xs w-16">Naive</span>
          <div className="flex-1 bg-gray-800 rounded h-4 overflow-hidden">
            <div
              data-testid="bar-naive"
              className="h-full bg-red-500 rounded"
              style={{ width: "100%" }}
            />
          </div>
          <span className="text-xs font-mono w-16 text-right">{formatBytes(naiveBytes)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs w-16">XOR+RLE</span>
          <div className="flex-1 bg-gray-800 rounded h-4 overflow-hidden">
            <div
              data-testid="bar-compressed"
              className="h-full bg-green-500 rounded"
              style={{ width: `${naiveBytes === 0 ? 0 : compressedPercent}%` }}
            />
          </div>
          <span className="text-xs font-mono w-16 text-right">{formatBytes(compressedBytes)}</span>
        </div>
      </div>
      <div className="text-xs text-center text-gray-300">
        Compression: <strong>{compressedPercent}%</strong>
      </div>
    </div>
  );
}
