import { memo, useMemo } from "react";
import { Circle, Image, Layer, Line, Stage } from "react-konva";
import type { Point } from "../../types";
import { BackgroundLayer } from "./BackgroundLayer";
import { DrawingLayer } from "./DrawingLayer";
import { UILayer } from "./UILayer";

interface CanvasEditorProps {
  image: HTMLImageElement | null;
  maskImageData: ImageData | null;
  cursorPos: Point;
  brushSize: number;
  layerSeparation: boolean;
  cursorVisible: boolean;
  width: number;
  height: number;
  onMouseDown: (pos: Point) => void;
  onMouseMove: (pos: Point) => void;
  onMouseUp: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

type KonvaStageEvent = {
  target: { getStage: () => { getPointerPosition: () => Point | null } | null };
};

export const CanvasEditor = memo(function CanvasEditor({
  image,
  maskImageData,
  cursorPos,
  brushSize,
  layerSeparation,
  cursorVisible,
  width,
  height,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onMouseEnter,
  onMouseLeave,
}: CanvasEditorProps) {
  // Derive canvas from maskImageData during render (rerender-derived-state-no-effect)
  const maskCanvas = useMemo(() => {
    if (!maskImageData) return null;

    const canvas = document.createElement("canvas");
    canvas.width = maskImageData.width;
    canvas.height = maskImageData.height;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.putImageData(maskImageData, 0, 0);
    }

    return canvas;
  }, [maskImageData]);

  const getPointerPos = (e: KonvaStageEvent): Point | null => {
    const stage = e.target.getStage();
    return stage?.getPointerPosition() ?? null;
  };

  const handleMouseDown = (e: KonvaStageEvent) => {
    const pos = getPointerPos(e);
    if (pos) onMouseDown(pos);
  };

  const handleMouseMove = (e: KonvaStageEvent) => {
    const pos = getPointerPos(e);
    if (pos) onMouseMove(pos);
  };

  const half = brushSize / 2;
  const crossLen = half + 4;

  if (layerSeparation) {
    return (
      <Stage
        width={width}
        height={height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={onMouseUp}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <BackgroundLayer image={image} width={width} height={height} />
        <DrawingLayer maskImageData={maskImageData} width={width} height={height} />
        <UILayer
          cursorX={cursorPos.x}
          cursorY={cursorPos.y}
          brushSize={brushSize}
          visible={cursorVisible}
        />
      </Stage>
    );
  }

  return (
    <Stage
      width={width}
      height={height}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={onMouseUp}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <Layer>
        {image ? <Image image={image} width={width} height={height} /> : null}
        {maskCanvas ? <Image image={maskCanvas} width={width} height={height} /> : null}
        {cursorVisible ? (
          <>
            <Circle
              x={cursorPos.x}
              y={cursorPos.y}
              radius={half}
              stroke="rgba(255,255,255,0.8)"
              strokeWidth={1}
            />
            <Line
              points={[cursorPos.x - crossLen, cursorPos.y, cursorPos.x + crossLen, cursorPos.y]}
              stroke="rgba(255,255,255,0.4)"
              strokeWidth={0.5}
            />
            <Line
              points={[cursorPos.x, cursorPos.y - crossLen, cursorPos.x, cursorPos.y + crossLen]}
              stroke="rgba(255,255,255,0.4)"
              strokeWidth={0.5}
            />
          </>
        ) : null}
      </Layer>
    </Stage>
  );
});
