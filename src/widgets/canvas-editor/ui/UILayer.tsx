import { memo } from "react";
import { Circle, Layer, Line } from "react-konva";

interface UILayerProps {
  cursorX: number;
  cursorY: number;
  brushSize: number;
  visible: boolean;
}

export const UILayer = memo(function UILayer({
  cursorX,
  cursorY,
  brushSize,
  visible,
}: UILayerProps) {
  if (!visible) return <Layer listening={false} />;

  const half = brushSize / 2;
  const crossLen = half + 4;

  return (
    <Layer listening={false}>
      <Circle
        x={cursorX}
        y={cursorY}
        radius={half}
        stroke="rgba(255,255,255,0.8)"
        strokeWidth={1}
      />
      <Line
        points={[cursorX - crossLen, cursorY, cursorX + crossLen, cursorY]}
        stroke="rgba(255,255,255,0.4)"
        strokeWidth={0.5}
      />
      <Line
        points={[cursorX, cursorY - crossLen, cursorX, cursorY + crossLen]}
        stroke="rgba(255,255,255,0.4)"
        strokeWidth={0.5}
      />
    </Layer>
  );
});
