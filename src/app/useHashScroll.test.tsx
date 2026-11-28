import { act, render } from "@testing-library/react";
import { useState } from "react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useHashScroll } from "./useHashScroll";

/**
 * jsdom lays nothing out and has no scrollIntoView, so these tests stand in
 * for both: a spy records each jump, and a section's position is whatever the
 * test says it is. tests/e2e/hash-links.spec.ts checks the real thing in a
 * browser.
 */

const scrollIntoView = vi.fn();
let navigate: ReturnType<typeof useNavigate>;
let showLate: (visible: boolean) => void;

/** One frame of the browser's clock. */
const frame = () => act(() => vi.advanceTimersByTime(16));

const Page = ({ late = false }: { late?: boolean }) => {
  navigate = useNavigate();
  const [visible, setVisible] = useState(!late);
  showLate = setVisible;
  useHashScroll();
  return (
    <>
      <section id="about">About</section>
      {visible && <section id="evidence">Selected work</section>}
    </>
  );
};

const open = (entry: string, props: { late?: boolean } = {}) =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Page {...props} />
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.useFakeTimers();
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => {
  vi.useRealTimers();
  // jsdom never had one; put it back the way it was.
  delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
});

describe("useHashScroll", () => {
  it("does nothing for a location with no section in it", () => {
    open("/");
    frame();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("jumps straight to the section on first load, and moves focus there", () => {
    open("/#evidence");
    const section = document.getElementById("evidence");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.instances[0]).toBe(section);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
    // Focus follows, so the next Tab continues from the section.
    expect(document.activeElement).toBe(section);
    expect(section).toHaveAttribute("tabindex", "-1");
  });

  it("waits for a section that has not been drawn yet", () => {
    open("/#evidence", { late: true });
    frame();
    expect(scrollIntoView).not.toHaveBeenCalled();

    act(() => showLate(true));
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(document.getElementById("evidence"));
  });

  it("gives up on a section that never appears", () => {
    open("/#nowhere");
    act(() => vi.advanceTimersByTime(10_000));
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps the section in place while the page above it is still growing", () => {
    let top = 400;
    const rect = vi
      .spyOn(Element.prototype, "getBoundingClientRect")
      .mockImplementation(() => ({ top }) as DOMRect);
    scrollIntoView.mockImplementation(() => {
      top = 80;
    });

    open("/#evidence");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    // Nothing moved: nothing to correct.
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    // A section above finished loading and pushed this one down.
    top = 620;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(2);

    rect.mockRestore();
    scrollIntoView.mockReset();
  });

  it("lets go the moment the reader scrolls", () => {
    let top = 400;
    const rect = vi
      .spyOn(Element.prototype, "getBoundingClientRect")
      .mockImplementation(() => ({ top }) as DOMRect);
    scrollIntoView.mockImplementation(() => {
      top = 80;
    });

    open("/#evidence");
    act(() => {
      window.dispatchEvent(new Event("wheel"));
    });
    top = 620;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);

    rect.mockRestore();
    scrollIntoView.mockReset();
  });

  it("stops holding the section after a short while", () => {
    open("/#evidence");
    act(() => vi.advanceTimersByTime(5_000));
    expect(vi.getTimerCount()).toBe(0);
  });

  it("scrolls once on the same page and leaves the speed to the stylesheet", () => {
    open("/");
    act(() => navigate("/#about"));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.instances[0]).toBe(document.getElementById("about"));
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "auto" });
    expect(document.activeElement).toBe(document.getElementById("about"));

    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it("scrolls again when the same link is followed twice", () => {
    open("/#about");
    scrollIntoView.mockClear();
    act(() => navigate("/#about"));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
