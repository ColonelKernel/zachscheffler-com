import { useEffect, useState } from "react";

export function useDebouncedTempo(
  sharedTempo: number,
  onTempoCommit: (tempo: number) => void,
  delay = 140,
) {
  const [tempo, setTempo] = useState(sharedTempo);

  // A new shared tempo replaces the local one while rendering, so the old
  // value is never shown.
  const [lastShared, setLastShared] = useState(sharedTempo);
  if (lastShared !== sharedTempo) {
    setLastShared(sharedTempo);
    setTempo(sharedTempo);
  }

  useEffect(() => {
    if (tempo === sharedTempo) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      onTempoCommit(tempo);
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [delay, onTempoCommit, sharedTempo, tempo]);

  return {
    tempo,
    setTempo,
  };
}

