import type Konva from "konva";
import { memo, useRef } from "react";
import { Image, Layer } from "react-konva";
import { useEffectOnChange } from "../../shared/hooks/useEffectOnChange";

interface DrawingLayerProps {
  maskCanvas: HTMLCanvasElement;
  width: number;
  height: number;
  maskVersion: number;
}

export const DrawingLayer = memo(function DrawingLayer({
  maskCanvas,
  width,
  height,
  maskVersion,
}: DrawingLayerProps) {
  const imageRef = useRef<Konva.Image>(null);

  useEffectOnChange(() => {
    const node = imageRef.current;
    if (node && typeof node.getLayer === "function") {
      node.getLayer()?.batchDraw();
    }
  }, maskVersion);

  return (
    <Layer>
      <Image ref={imageRef} image={maskCanvas} width={width} height={height} />
    </Layer>
  );
});
