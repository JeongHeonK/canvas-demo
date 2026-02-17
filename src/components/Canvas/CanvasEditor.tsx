import type Konva from "konva";
import { memo, useCallback, useRef } from "react";
import { Circle, Image, Layer, Line, Stage } from "react-konva";
import {
  getIsPainting,
  renderMaskToCanvas,
  useCanvasStore,
} from "../../features/painting/model/canvasStore";
import { useHistoryStore } from "../../features/painting/model/historyStore";
import { useCursorStore } from "../../features/viewport/model/cursorStore";
import { useViewportStore } from "../../features/viewport/model/viewportStore";
import { BackgroundLayer } from "./BackgroundLayer";
import { DrawingLayer } from "./DrawingLayer";
import { UILayer } from "./UILayer";

type KonvaStageEvent = {
  target: { getStage: () => Konva.Stage | null };
  evt: MouseEvent | WheelEvent;
};

const ZOOM_FACTOR = 1.1;

export const CanvasEditor = memo(function CanvasEditor() {
  const image = useCanvasStore((s) => s.image);
  const { width, height } = useCanvasStore((s) => s.canvasSize);
  const layerSeparation = useCanvasStore((s) => s.layerSeparation);
  const brushSize = useCanvasStore((s) => s.brushSize);
  const tool = useCanvasStore((s) => s.tool);
  const color = useCanvasStore((s) => s.color);
  const maskVersion = useCanvasStore((s) => s.maskVersion);

  const scale = useViewportStore((s) => s.scale);
  const offsetX = useViewportStore((s) => s.offsetX);
  const offsetY = useViewportStore((s) => s.offsetY);
  const setScale = useViewportStore((s) => s.setScale);

  const cursorPos = useCursorStore((s) => s.pos);
  const cursorVisible = useCursorStore((s) => s.visible);
  const setPos = useCursorStore((s) => s.setPos);
  const setCursorVisible = useCursorStore((s) => s.setVisible);

  const startPainting = useCanvasStore((s) => s.startPainting);
  const paint = useCanvasStore((s) => s.paint);
  const stopPainting = useCanvasStore((s) => s.stopPainting);
  const floodFillAt = useCanvasStore((s) => s.floodFillAt);
  const pushState = useHistoryStore((s) => s.pushState);

  const stageRef = useRef<Konva.Stage>(null);

  const screenToCanvas = useCallback(
    (screenX: number, screenY: number) => ({
      x: Math.round((screenX - offsetX) / scale),
      y: Math.round((screenY - offsetY) / scale),
    }),
    [scale, offsetX, offsetY],
  );

  const getPointerCanvasPos = useCallback(
    (e: KonvaStageEvent) => {
      const stage = e.target.getStage();
      const pointer = stage?.getPointerPosition();
      if (!pointer) return null;
      return screenToCanvas(pointer.x, pointer.y);
    },
    [screenToCanvas],
  );

  const handleMouseDown = useCallback(
    (e: KonvaStageEvent) => {
      const pos = getPointerCanvasPos(e);
      if (!pos) return;

      if (tool === "floodFill") {
        floodFillAt(pos.x, pos.y)
          .then((changed) => {
            if (changed) pushState();
          })
          .catch(console.error);
        return;
      }
      startPainting(pos.x, pos.y);
    },
    [getPointerCanvasPos, tool, floodFillAt, pushState, startPainting],
  );

  const handleMouseMove = useCallback(
    (e: KonvaStageEvent) => {
      const pos = getPointerCanvasPos(e);
      if (!pos) return;
      setPos(pos);
      if (getIsPainting()) {
        paint(pos.x, pos.y);
      }
    },
    [getPointerCanvasPos, setPos, paint],
  );

  const handleMouseUp = useCallback(() => {
    if (getIsPainting()) {
      stopPainting();
      pushState();
    }
  }, [stopPainting, pushState]);

  const handleMouseEnter = useCallback(() => setCursorVisible(true), [setCursorVisible]);
  const handleMouseLeave = useCallback(() => setCursorVisible(false), [setCursorVisible]);

  const handleWheel = useCallback(
    (e: KonvaStageEvent) => {
      e.evt.preventDefault();
      if (!("deltaY" in e.evt)) return;
      const stage = e.target.getStage();
      const pointer = stage?.getPointerPosition();
      if (!pointer) return;

      const direction = e.evt.deltaY < 0 ? 1 : -1;
      const newScale = direction > 0 ? scale * ZOOM_FACTOR : scale / ZOOM_FACTOR;
      setScale(newScale, pointer.x, pointer.y);
    },
    [scale, setScale],
  );

  // Derive mask canvas from current state (idempotent — safe in StrictMode double render)
  const maskCanvas = renderMaskToCanvas(width, height, color.r, color.g, color.b, color.a);
  void maskVersion;

  const half = brushSize / 2;
  const crossLen = half + 4;
  const cx = cursorPos?.x ?? 0;
  const cy = cursorPos?.y ?? 0;

  if (layerSeparation) {
    return (
      <Stage
        ref={stageRef}
        width={width}
        height={height}
        scaleX={scale}
        scaleY={scale}
        x={offsetX}
        y={offsetY}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onWheel={handleWheel}
      >
        <BackgroundLayer image={image} width={width} height={height} />
        <DrawingLayer
          maskCanvas={maskCanvas}
          width={width}
          height={height}
          maskVersion={maskVersion}
        />
        <UILayer cursorX={cx} cursorY={cy} brushSize={brushSize} visible={cursorVisible} />
      </Stage>
    );
  }

  return (
    <Stage
      ref={stageRef}
      width={width}
      height={height}
      scaleX={scale}
      scaleY={scale}
      x={offsetX}
      y={offsetY}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onWheel={handleWheel}
    >
      <Layer>
        {image ? <Image image={image} width={width} height={height} /> : null}
        {maskCanvas ? <Image image={maskCanvas} width={width} height={height} /> : null}
        {cursorVisible ? (
          <>
            <Circle x={cx} y={cy} radius={half} stroke="rgba(255,255,255,0.8)" strokeWidth={1} />
            <Line
              points={[cx - crossLen, cy, cx + crossLen, cy]}
              stroke="rgba(255,255,255,0.4)"
              strokeWidth={0.5}
            />
            <Line
              points={[cx, cy - crossLen, cx, cy + crossLen]}
              stroke="rgba(255,255,255,0.4)"
              strokeWidth={0.5}
            />
          </>
        ) : null}
      </Layer>
    </Stage>
  );
});
