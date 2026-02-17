import { useEffect, useRef, useState } from "react";

export function useFps(): number {
  const [fps, setFps] = useState(0);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(0);
  const rafIdRef = useRef(0);

  useEffect(() => {
    const tick = (time: number) => {
      frameCountRef.current++;
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = time;
      }
      const elapsed = time - lastTimeRef.current;
      if (elapsed >= 1000) {
        setFps(Math.round((frameCountRef.current * 1000) / elapsed));
        frameCountRef.current = 0;
        lastTimeRef.current = time;
      }
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafIdRef.current);
  }, []);

  return fps;
}
