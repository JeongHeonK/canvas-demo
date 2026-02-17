import { memo, useEffect, useRef } from "react";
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!maskImageData) return;

    if (!canvasRef.current) {
      canvasRef.current = document.createElement("canvas");
    }

    const canvas = canvasRef.current;
    canvas.width = maskImageData.width;
    canvas.height = maskImageData.height;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.putImageData(maskImageData, 0, 0);
    }

    imageRef.current = canvas;
  }, [maskImageData]);

  return (
    <Layer>
      {imageRef.current && <Image image={imageRef.current} width={width} height={height} />}
    </Layer>
  );
});
