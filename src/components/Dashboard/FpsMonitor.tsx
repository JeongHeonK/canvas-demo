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
    <div className="flex items-center gap-2 p-2">
      <span className="text-xs font-medium text-gray-400">FPS</span>
      <span data-testid="fps-value" className={`text-lg font-bold font-mono ${getFpsColor(fps)}`}>
        {fps}
      </span>
    </div>
  );
}
