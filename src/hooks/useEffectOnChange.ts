import { useEffect, useRef } from "react";

/**
 * Runs a callback whenever `trigger` changes, skipping the initial mount.
 *
 * Unlike `useEffect`, the callback does NOT need to reference `trigger` --
 * this hook is designed for imperative side effects that must re-run when
 * an external signal changes (e.g. forcing a Konva batchDraw after in-place
 * canvas mutation).
 *
 * The lint suppression is intentional: `trigger` is a dependency used solely
 * to schedule the effect, not consumed by the callback body.
 */
export function useEffectOnChange(callback: () => void, trigger: unknown): void {
  const isFirstMount = useRef(true);

  // biome-ignore lint/correctness/useExhaustiveDependencies: trigger is an intentional scheduling signal, not consumed by callback
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    callback();
  }, [trigger]);
}
