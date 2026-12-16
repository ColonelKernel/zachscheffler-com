import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAfterFirstPaint } from "./useAfterFirstPaint";

describe("useAfterFirstPaint", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is false on the first render and true only after two animation frames", () => {
    const queue: FrameRequestCallback[] = [];
    let id = 0;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      queue.push(cb);
      return ++id;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const { result } = renderHook(() => useAfterFirstPaint());
    expect(result.current).toBe(false);

    act(() => queue.shift()!(0));
    expect(result.current).toBe(false);

    act(() => queue.shift()!(16));
    expect(result.current).toBe(true);
  });

  it("cancels both frames when unmounted before the paint", () => {
    const queue: FrameRequestCallback[] = [];
    let id = 0;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      queue.push(cb);
      return ++id;
    });
    const cancel = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const { unmount } = renderHook(() => useAfterFirstPaint());
    act(() => queue.shift()!(0));
    unmount();

    expect(cancel).toHaveBeenCalledWith(1);
    expect(cancel).toHaveBeenCalledWith(2);
  });
});
