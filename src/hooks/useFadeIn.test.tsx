import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { useFadeIn } from "./useFadeIn";

/**
 * jsdom lays nothing out, so it cannot say when a block is in the window.
 * These tests stand in for the browser: they record what the hook asks the
 * observer for, and play the observer's answers back. The real thing, in a
 * real window, is tests/e2e/fade-in.spec.ts.
 */

interface Watch {
  callback: IntersectionObserverCallback;
  options: IntersectionObserverInit | undefined;
  observed: Element[];
}

let watches: Watch[] = [];

class RecordingObserver {
  private readonly watch: Watch;

  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.watch = { callback, options, observed: [] };
    watches.push(this.watch);
  }

  observe(element: Element) {
    this.watch.observed.push(element);
  }

  unobserve() {}

  disconnect() {}

  takeRecords() {
    return [];
  }
}

/** The observer telling the hook whether a block is in the window. */
const report = (watch: Watch, target: Element, isIntersecting: boolean) =>
  act(() => {
    watch.callback(
      [{ target, isIntersecting } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
  });

const Page = () => {
  const ref = useFadeIn();
  return (
    <div ref={ref}>
      <section className="fade-up" data-testid="fades">
        Fades in
      </section>
      <section data-testid="plain">Always there</section>
    </div>
  );
};

// The test setup installs a stub that does nothing. It is writable, not
// configurable, so it is swapped by assignment and put back afterwards.
const stub = window.IntersectionObserver;

beforeEach(() => {
  watches = [];
  window.IntersectionObserver = RecordingObserver as unknown as typeof IntersectionObserver;
});

afterEach(() => {
  window.IntersectionObserver = stub;
});

describe("useFadeIn", () => {
  it("asks about distance into the window, never a share of the block", () => {
    render(<Page />);
    const [{ options }] = watches;

    // A share of the block's own height can be out of reach: a block taller
    // than ten windows never has a tenth of itself on screen, and stays
    // invisible for good. That is what happened to the atlas page on a phone.
    expect([options?.threshold ?? 0].flat()).toEqual([0]);
    // The block is shown once it is a little way in from the bottom edge.
    expect(options?.rootMargin).toBe("0px 0px -40px 0px");
  });

  it("watches the blocks marked to fade, and only those", () => {
    const { getByTestId } = render(<Page />);
    expect(watches).toHaveLength(1);
    expect(watches[0].observed).toEqual([getByTestId("fades")]);
  });

  it("leaves a block hidden until it comes into the window", () => {
    const { getByTestId } = render(<Page />);
    const block = getByTestId("fades");

    report(watches[0], block, false);
    expect(block).not.toHaveClass("visible");
  });

  it("shows a block when it comes into the window, and keeps it shown", () => {
    const { getByTestId } = render(<Page />);
    const block = getByTestId("fades");

    report(watches[0], block, true);
    expect(block).toHaveClass("visible");

    // Scrolling past it does not hide it again.
    report(watches[0], block, false);
    expect(block).toHaveClass("visible");
  });
});
