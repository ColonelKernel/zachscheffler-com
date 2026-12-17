import { act, render } from "@testing-library/react";
import { StrictMode, useEffect, useState } from "react";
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

/** jsdom's own window.scrollY, a plain 0, put back after each test. */
const jsdomScrollY = Object.getOwnPropertyDescriptor(window, "scrollY");

/** One frame of the browser's clock. */
const frame = () => act(() => vi.advanceTimersByTime(16));

const Page = ({ late = false }: { late?: boolean }) => {
  const navigateHere = useNavigate();
  const [visible, setVisible] = useState(!late);
  // Handed out after render, which is when React allows it; declared before
  // useHashScroll, so its effects run first.
  useEffect(() => {
    navigate = navigateHere;
    showLate = setVisible;
  }, [navigateHere]);
  useHashScroll();
  return (
    <>
      <section id="about">About</section>
      {visible && <section id="evidence">Selected work</section>}
    </>
  );
};

const open = (entry: string, { late = false, strict = false } = {}) => {
  const app = (
    <MemoryRouter initialEntries={[entry]}>
      <Page late={late} />
    </MemoryRouter>
  );
  return render(strict ? <StrictMode>{app}</StrictMode> : app);
};

/**
 * A stand-in for the page's layout: where the section starts in the page, and
 * how far down the window is scrolled. A section's top on screen is the
 * difference, and a jump puts it 80px down the screen.
 */
function layout(sectionAt: number) {
  const page = { sectionAt, scrollY: 0 };
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    () => ({ top: page.sectionAt - page.scrollY }) as DOMRect,
  );
  Object.defineProperty(window, "scrollY", { configurable: true, get: () => page.scrollY });
  scrollIntoView.mockImplementation(() => {
    page.scrollY = page.sectionAt - 80;
  });
  return page;
}

beforeEach(() => {
  vi.useFakeTimers();
  scrollIntoView.mockReset();
  Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  if (jsdomScrollY) Object.defineProperty(window, "scrollY", jsdomScrollY);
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
    // react-router reports a first load as "POP", as it does Back and Forward.
    open("/#evidence");
    const section = document.getElementById("evidence");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.instances[0]).toBe(section);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
    // Focus follows, so the next Tab continues from the section.
    expect(document.activeElement).toBe(section);
    expect(section).toHaveAttribute("tabindex", "-1");
  });

  it("still lands on the section and holds it when React runs the first effect twice", () => {
    // In development React runs an effect, cleans it up and runs it again.
    // The second run is the same first load, not a Back or Forward.
    const page = layout(1000);
    open("/#evidence", { strict: true });
    expect(scrollIntoView).toHaveBeenCalled();
    expect(document.activeElement).toBe(document.getElementById("evidence"));

    const jumps = scrollIntoView.mock.calls.length;
    page.sectionAt += 200;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(jumps + 1);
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
    const page = layout(1000);
    open("/#evidence");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    // Nothing moved: nothing to correct.
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    // A section above finished loading and pushed this one down.
    page.sectionAt += 220;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
  });

  it("lets go the moment the reader scrolls", () => {
    const page = layout(1000);
    open("/#evidence");
    act(() => {
      window.dispatchEvent(new Event("wheel"));
    });
    page.sectionAt += 220;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("lets go when the window scrolls with no wheel, touch or key, and the page stays as it was", () => {
    // A screen reader's scroll command, a search of the page, a drag of the
    // scrollbar: the window moves, and the section moves on screen by the
    // same distance the other way.
    const page = layout(1000);
    open("/#evidence");
    page.scrollY += 300;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("tells such a scroll from the page still easing into place", () => {
    // A block fading in carries the section up a pixel or two while the
    // reader scrolls. That is still the reader.
    const page = layout(1000);
    open("/#evidence");
    page.scrollY += 300;
    page.sectionAt -= 1.5;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps putting the section back while it eases into place and the window stays still", () => {
    // A block fading in (.fade-up in src/index.css) slides 24px up the screen
    // and carries the section with it, a pixel or two at a time, while the
    // window stays where the jump left it. Small as each step is, that is the
    // page settling and not the reader.
    const page = layout(1000);
    open("/#evidence");
    for (let step = 1; step <= 3; step += 1) {
      page.sectionAt -= 1.5;
      frame();
      expect(scrollIntoView).toHaveBeenCalledTimes(1 + step);
    }
    expect(vi.getTimerCount()).toBeGreaterThan(0);
  });

  it("lets go of a scroll that moves the window less than a pixel a frame", () => {
    // A smooth scroll starts slowly. Its first steps add up, and the section
    // moves on screen with them the other way: that is the reader.
    const page = layout(1000);
    open("/#evidence");
    page.scrollY += 0.6;
    frame();
    page.scrollY += 0.6;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps holding when the browser scrolls the window to keep the section where it is", () => {
    // A browser that keeps the reader's place as the page above grows
    // (scroll anchoring) scrolls the window by as much, so the section does
    // not move on screen. The window moved; the reader did not move it.
    const page = layout(1000);
    open("/#evidence");
    page.sectionAt += 200;
    page.scrollY += 200;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    // And a move it can see is still put right.
    page.sectionAt += 50;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
  });

  it("still lets go when the reader scrolls after the browser has kept the section in place", () => {
    // The browser's own move of the window is not the reader's, so a scroll
    // by the reader counts from where the browser left the window.
    const page = layout(1000);
    open("/#evidence");
    page.sectionAt += 200;
    page.scrollY += 200;
    frame();

    page.scrollY += 300;
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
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

  it("waits for a section on the same page that has not been drawn yet", () => {
    // The address has already moved to this page, and the page's own chunk
    // has not arrived: a second link followed while it loads.
    open("/", { late: true });
    act(() => navigate("/#evidence"));
    frame();
    expect(scrollIntoView).not.toHaveBeenCalled();

    act(() => showLate(true));
    frame();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(document.getElementById("evidence"));
  });

  it("scrolls again when the same link is followed twice", () => {
    open("/#about");
    scrollIntoView.mockClear();
    act(() => navigate("/#about"));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it("does nothing on Back or Forward, between pages or within one", () => {
    open("/cv");
    act(() => navigate("/#evidence"));
    act(() => vi.advanceTimersByTime(5_000));
    act(() => navigate("/#about"));
    scrollIntoView.mockClear();
    (document.activeElement as HTMLElement).blur();

    // Back to the selected work on the same page, Back to the CV, Forward
    // to the selected work from another page, Forward to About on the same
    // page. The browser puts the reader back each time.
    for (const step of [-1, -1, 1, 1]) {
      act(() => navigate(step));
      frame();
      expect(scrollIntoView).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(document.body);
      expect(vi.getTimerCount()).toBe(0);
    }
  });

  describe("putting the reader back where they last stood", () => {
    /** A window that scrolls where it is told, over a page of the given height. */
    function scrollable(height: number) {
      const page = { scrollY: 0, height };
      Object.defineProperty(window, "scrollY", { configurable: true, get: () => page.scrollY });
      vi.spyOn(document.documentElement, "scrollHeight", "get").mockImplementation(() => page.height);
      const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(((options: ScrollToOptions) => {
        page.scrollY = options.top ?? page.scrollY;
      }) as typeof window.scrollTo);
      const readTo = (y: number) => {
        page.scrollY = y;
        window.dispatchEvent(new Event("scroll"));
      };
      return { page, scrollTo, readTo };
    }

    it("returns to the place last seen for that entry on Back", () => {
      const { page, scrollTo, readTo } = scrollable(5_000);
      open("/cv");
      readTo(2_400);
      act(() => navigate("/#evidence"));
      act(() => vi.advanceTimersByTime(5_000));
      readTo(300);

      // The browser's own restore, onto a page not yet drawn, left it short.
      act(() => navigate(-1));
      page.scrollY = 120;
      frame();
      expect(scrollTo).toHaveBeenLastCalledWith({ top: 2_400, behavior: "instant" });
      expect(page.scrollY).toBe(2_400);
    });

    it("waits until the page is tall enough to reach that place", () => {
      const { page, scrollTo, readTo } = scrollable(5_000);
      open("/cv");
      readTo(2_400);
      act(() => navigate("/"));
      readTo(0);

      page.height = 1_000;
      act(() => navigate(-1));
      frame();
      expect(scrollTo).not.toHaveBeenCalled();

      page.height = 5_000;
      frame();
      expect(page.scrollY).toBe(2_400);
    });

    it("lets go the moment the reader moves", () => {
      const { page, scrollTo, readTo } = scrollable(5_000);
      open("/cv");
      readTo(2_400);
      act(() => navigate("/"));
      act(() => navigate(-1));
      frame();

      // Holding: the page settling moves the window, and it goes back.
      page.scrollY = 2_200;
      frame();
      expect(page.scrollY).toBe(2_400);
      scrollTo.mockClear();

      window.dispatchEvent(new Event("wheel"));
      page.scrollY = 1_900;
      frame();
      expect(scrollTo).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBe(0);
    });

    it("counts a Back taken before the next page was drawn as Back, not as the link again", () => {
      // From version 7, react-router draws a move inside a transition. A
      // reader who goes Back before the next page is drawn comes back to the
      // very entry they left, and nothing is drawn in between.
      open("/");
      act(() => navigate("/#evidence"));
      act(() => vi.advanceTimersByTime(5_000));
      scrollIntoView.mockClear();

      act(() => {
        navigate("/cv");
        navigate(-1);
      });
      frame();
      expect(scrollIntoView).not.toHaveBeenCalled();
    });
  });

  it("marks the element it moved focus to, and lets it take focus, until focus moves on", () => {
    open("/#evidence");
    const section = document.getElementById("evidence");
    expect(document.activeElement).toBe(section);
    expect(section).toHaveAttribute("data-link-focus");
    expect(section).toHaveAttribute("tabindex", "-1");

    // The window losing focus blurs the section too, but it stays the page's
    // focused element and gets the focus back on return.
    act(() => {
      section.dispatchEvent(new FocusEvent("blur"));
    });
    expect(section).toHaveAttribute("data-link-focus");
    expect(section).toHaveAttribute("tabindex", "-1");

    // Focus moving on ends both, so nothing sends focus back to it later.
    const next = document.body.appendChild(document.createElement("button"));
    act(() => next.focus());
    expect(section).not.toHaveAttribute("data-link-focus");
    expect(section).not.toHaveAttribute("tabindex");
    next.remove();
  });

  it("leaves a tabindex the page gave the element itself", () => {
    open("/");
    const about = document.getElementById("about");
    about.setAttribute("tabindex", "-1");
    act(() => navigate("/#about"));
    expect(document.activeElement).toBe(about);

    const next = document.body.appendChild(document.createElement("button"));
    act(() => next.focus());
    expect(about).not.toHaveAttribute("data-link-focus");
    expect(about).toHaveAttribute("tabindex", "-1");
    next.remove();
  });
});

/**
 * Chrome, on Back or Forward within the site to an address with a "#", can
 * scroll to the element the "#" names instead of to where the reader was. The
 * hook hands those moves to the browser's Navigation API so that the browser
 * restores the reader's place. jsdom has no Navigation API, so a stand-in
 * takes its events.
 */
describe("useHashScroll on Back and Forward, where the browser has the Navigation API", () => {
  let navigation: EventTarget;

  beforeEach(() => {
    navigation = new EventTarget();
    Object.defineProperty(window, "navigation", { configurable: true, value: navigation });
  });

  afterEach(() => {
    delete (window as { navigation?: unknown }).navigation;
  });

  /** A navigate event with the parts the hook reads, and a record of any interception. */
  const move = (
    navigationType: string,
    url: string,
    { sameDocument = true, canIntercept = true } = {},
  ) => {
    const event = Object.assign(new Event("navigate"), {
      navigationType,
      canIntercept,
      destination: { url: new URL(url, window.location.href).href, sameDocument },
      intercept: vi.fn(),
    });
    navigation.dispatchEvent(event);
    return event.intercept;
  };

  it("leaves the scroll of a Back or Forward to an address with a \"#\" to the browser's own restore", () => {
    open("/");
    const intercept = move("traverse", "/projects/transit-atlas#comparison");
    expect(intercept).toHaveBeenCalledTimes(1);
    expect(intercept).toHaveBeenCalledWith({ scroll: "after-transition", focusReset: "manual" });
  });

  it("does not touch any other move", () => {
    open("/");
    // A link followed, an address with no "#", a move to another site or
    // page load, and one the browser will not let a page take over.
    expect(move("push", "/#about")).not.toHaveBeenCalled();
    expect(move("traverse", "/cv")).not.toHaveBeenCalled();
    expect(move("traverse", "/#about", { sameDocument: false })).not.toHaveBeenCalled();
    expect(move("traverse", "/#about", { canIntercept: false })).not.toHaveBeenCalled();
  });

  it("stops listening when the app goes", () => {
    const app = open("/");
    app.unmount();
    expect(move("traverse", "/#about")).not.toHaveBeenCalled();
  });
});
