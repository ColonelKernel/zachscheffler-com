import { useEffect, useState } from "react";

/**
 * False on the first render, true once the browser has painted that render.
 *
 * For heavy work below the fold (a large data fetch, a charting chunk) that
 * would otherwise start in the same tick as the page's headline and compete
 * with it for bandwidth and main-thread time on a slow connection. Two
 * animation frames: the first callback runs before the next paint, the second
 * after it.
 */
export function useAfterFirstPaint(): boolean {
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setPainted(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  return painted;
}
