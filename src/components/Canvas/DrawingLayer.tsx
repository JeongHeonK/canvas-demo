import { memo, useMemo } from "react";
import { Image, Layer } from "react-konva";

interface DrawingLayerProps {
  maskImageData: ImageData | null;
  width: number;
  height: number;
}

export const DrawingLayer = memo(function DrawingLayer({
  maskImageData,
  width,
  height,
}: DrawingLayerProps) {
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

  return (
    <Layer>{maskCanvas ? <Image image={maskCanvas} width={width} height={height} /> : null}</Layer>
  );
});
