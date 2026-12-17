import { useEffect, useState } from "react";

export function useToolPerformance(toolId: string) {
  // The first render is the start of the measure; a lazy initial state reads
  // the clock once, on that render only.
  const [startTime] = useState(() => performance.now());

  useEffect(() => {
    const startMark = `${toolId}:init:start`;
    const readyMark = `${toolId}:init:ready`;

    performance.mark(startMark, {
      startTime,
    });

    const frame = window.requestAnimationFrame(() => {
      performance.mark(readyMark);
      performance.measure(`${toolId}:init`, startMark, readyMark);
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [startTime, toolId]);
}

