import { memo } from "react";
import { Image, Layer } from "react-konva";

interface BackgroundLayerProps {
  image: HTMLImageElement | HTMLCanvasElement | null;
  width: number;
  height: number;
}

export const BackgroundLayer = memo(function BackgroundLayer({
  image,
  width,
  height,
}: BackgroundLayerProps) {
  return (
    <Layer listening={false}>
      {image && <Image image={image} width={width} height={height} />}
    </Layer>
  );
});
