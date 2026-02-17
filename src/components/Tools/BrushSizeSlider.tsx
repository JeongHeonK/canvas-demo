interface BrushSizeSliderProps {
  size: number;
  onSizeChange: (size: number) => void;
  min?: number;
  max?: number;
}

export function BrushSizeSlider({ size, onSizeChange, min = 1, max = 100 }: BrushSizeSliderProps) {
  return (
    <div className="flex items-center gap-2 p-2">
      <input
        type="range"
        min={min}
        max={max}
        value={size}
        onChange={(e) => onSizeChange(Number(e.target.value))}
        className="flex-1"
      />
      <span className="text-sm font-mono w-8 text-center">{size}</span>
    </div>
  );
}
