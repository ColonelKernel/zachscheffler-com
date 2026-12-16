import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Takes the reader to the section a link's "#name" points at, and leaves them
 * where they were when Back or Forward brings them to it again.
 *
 * A browser goes to the section by itself only for one that already exists
 * when the page loads. Here nothing exists at load: the page is an empty root
 * that React fills in, and each route arrives as its own chunk. So a link such
 * as "/#evidence" opened cold, or followed from another page, used to leave
 * the reader at the top of the home page.
 *
 * On first load, after a move from another page, or whenever the section has
 * not been drawn yet, this waits for it, jumps to it, and keeps it in place
 * for a short while as the page settles. The reader moving the page ends that
 * at once, however they move it: a wheel, a touch, a key or a click, or a
 * scroll that sends none of those, such as a screen reader's, a search of the
 * page or a drag of the scrollbar. Such a scroll moves the window and leaves
 * the page as it was, which a page that is still settling does not do.
 *
 * On the same page, the section is already there. This scrolls once and
 * leaves the speed to the stylesheet, which is smooth unless the reader has
 * asked for reduced motion.
 *
 * Whenever this takes the reader to a section, focus moves there too, as it
 * would for a plain browser jump, so the next Tab continues from there and not
 * from the top of the page. While the element has that focus it carries
 * data-link-focus, and src/index.css draws no focus ring on it. A section or a
 * heading cannot take focus by itself, so it is made focusable for that time
 * only. An element that can take focus already, such as a control or one with
 * its own tabindex, stays focusable.
 *
 * Back and Forward belong to the browser, which puts the reader back where
 * they were on the page, and this sends no focus anywhere then. But the
 * browser restores the place as soon as the address changes, and react-router
 * may draw the page it changed to later than that (always, from version 7,
 * which draws every move inside a React transition): the browser then puts the
 * reader on a page that is not there yet, and the window stays near the top.
 * So this also keeps the place it last saw for each history entry, and on Back
 * or Forward, once the page has been drawn, puts the reader back there and
 * holds them there while the page settles, as for a section. react-router reports the first load the same way, and the first load
 * still goes to the section. Chrome needs one thing more. Coming back within
 * the site to an address with a "#", it can scroll to the element the "#"
 * names instead of to where the reader was, which puts the reader back on the
 * section they first followed a link to. Where the browser has the Navigation
 * API, this takes those moves over and leaves the scroll to the browser's own
 * restore.
 */

/** How long to wait for a section that has not been drawn yet. */
const GIVE_UP_MS = 4000;
/** How long to hold the section in place after it is first found. */
const SETTLE_MS = 1500;
/** A section within this distance of where the last jump left it has not moved. */
const STILL_PX = 1;
/**
 * How much of a section's move on screen can be the page still easing into
 * place rather than the window scrolling: a block fading in slides up by about
 * a pixel a frame, and the hold puts it back once it is a pixel out.
 */
const EASING_PX = 2;

const INPUT_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/** Set on the element this moved focus to, for as long as it keeps that focus. */
const FOCUS_MARK = "data-link-focus";

function sectionId(hash: string): string {
  const raw = hash.replace(/^#/, "");
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function moveFocusTo(target: HTMLElement) {
  // A section cannot take focus by itself, and here it can only while it
  // holds this focus. Otherwise Chrome would give it focus again on Back.
  const madeFocusable = target.tabIndex < 0 && !target.hasAttribute("tabindex");
  if (madeFocusable) target.setAttribute("tabindex", "-1");
  target.setAttribute(FOCUS_MARK, "");
  const release = () => {
    // A window that loses focus blurs the element as well, and gives the
    // focus back to it on return. Only focus moving on elsewhere counts.
    if (document.activeElement === target) return;
    target.removeEventListener("blur", release);
    target.removeAttribute(FOCUS_MARK);
    if (madeFocusable) target.removeAttribute("tabindex");
  };
  target.addEventListener("blur", release);
  target.focus({ preventScroll: true });
}

/** jsdom has no scrollIntoView; a browser always does. */
function scrollTo(target: HTMLElement, behavior: ScrollBehavior) {
  if (typeof target.scrollIntoView === "function") {
    target.scrollIntoView({ block: "start", behavior });
  }
}

/** Jumps to a section that may not exist yet, and holds it while the page settles. */
function arriveAt(id: string): () => void {
  const started = performance.now();
  let found = false;
  let foundAt = 0;
  // Where the window was scrolled to, and where the section stood on screen,
  // right after the last jump. The window's place is also taken again when
  // the browser moves the window and leaves the section where it was.
  let jumpedY = 0;
  let alignedTop = 0;
  let frame = 0;
  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    for (const name of INPUT_EVENTS) window.removeEventListener(name, stop);
  };
  for (const name of INPUT_EVENTS) window.addEventListener(name, stop, { passive: true });

  const jump = (target: HTMLElement) => {
    scrollTo(target, "instant");
    jumpedY = window.scrollY;
    alignedTop = target.getBoundingClientRect().top;
  };

  const tick = () => {
    if (stopped) return;
    const now = performance.now();
    const target = document.getElementById(id);

    if (target) {
      if (!found) {
        found = true;
        foundAt = now;
        jump(target);
        moveFocusTo(target);
      } else {
        const scrolled = window.scrollY - jumpedY;
        const moved = target.getBoundingClientRect().top - alignedTop;
        const windowMoved = Math.abs(scrolled) > STILL_PX;
        if (Math.abs(moved) > STILL_PX) {
          // A scroll of the window moves the section on screen by the same
          // distance the other way. When that accounts for the move, the
          // window moved and the page did not: the reader is scrolling. When
          // it does not, the page above the section grew or shrank, or the
          // section is sliding into place as it fades in, and it goes back
          // where it was.
          if (windowMoved && Math.abs(moved + scrolled) <= EASING_PX) return stop();
          jump(target);
        } else if (windowMoved) {
          // The section is where the last jump left it and the window is
          // not: the browser moved the window to keep the section in place
          // as the page above changed, which a browser that anchors the
          // scroll does. That move is not the reader's, so a scroll by the
          // reader counts from here.
          jumpedY = window.scrollY;
        }
      }
      if (now - foundAt > SETTLE_MS) return stop();
    } else if (now - started > GIVE_UP_MS) {
      return stop();
    }

    frame = requestAnimationFrame(tick);
  };
  tick();

  return stop;
}

/**
 * The part of the browser's Navigation API used here. TypeScript's own types
 * do not have it yet, and not every browser does.
 */
type NavigateEvent = Event & {
  navigationType: "push" | "replace" | "reload" | "traverse";
  canIntercept: boolean;
  destination: { url: string; sameDocument: boolean };
  intercept(options: { scroll: "after-transition"; focusReset: "manual" }): void;
};

/**
 * Has the browser restore the reader's place on Back and Forward, within the
 * site, to an address with a "#", where Chrome can otherwise scroll to the
 * element the "#" names. Focus is left where it is. Returns how to stop.
 */
function restorePlaceOnBackAndForward(): () => void {
  const navigation = (window as Window & { navigation?: EventTarget }).navigation;
  if (!navigation) return () => {};
  const onNavigate = (event: Event) => {
    const move = event as NavigateEvent;
    if (move.navigationType !== "traverse" || !move.canIntercept || !move.destination.sameDocument) {
      return;
    }
    if (!new URL(move.destination.url).hash) return;
    move.intercept({ scroll: "after-transition", focusReset: "manual" });
  };
  navigation.addEventListener("navigate", onNavigate);
  return () => navigation.removeEventListener("navigate", onNavigate);
}

/** Where the window last stood, for each history entry this tab has visited. */
const places = new Map<string, number>();

/**
 * Puts the window back at `y` once the page is tall enough to reach it, and
 * keeps it there while the page settles, unless the reader moves first.
 */
function returnTo(y: number): () => void {
  const started = performance.now();
  let placedAt = 0;
  let frame = 0;
  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    for (const name of INPUT_EVENTS) window.removeEventListener(name, stop);
  };
  for (const name of INPUT_EVENTS) window.addEventListener(name, stop, { passive: true });

  const tick = () => {
    if (stopped) return;
    const now = performance.now();
    const reachable = document.documentElement.scrollHeight - window.innerHeight >= y - STILL_PX;
    if (reachable) {
      if (Math.abs(window.scrollY - y) > STILL_PX) window.scrollTo({ top: y, behavior: "instant" });
      if (!placedAt) placedAt = now;
      if (now - placedAt > SETTLE_MS) return stop();
    } else if (now - started > GIVE_UP_MS) {
      return stop();
    }
    frame = requestAnimationFrame(tick);
  };
  tick();

  return stop;
}

/** What was decided for one location, so that a second run for it decides the same. */
type Visit = {
  at: string;
  pathname: string;
  samePage: boolean;
  backOrForward: boolean;
};

export function useHashScroll() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef<Visit | null>(null);

  useEffect(() => restorePlaceOnBackAndForward(), []);

  // The entry the window's scroll position belongs to. It changes before the
  // browser paints the new page, so a scroll the new page causes (a shorter
  // page cutting the window short) is never saved for the entry just left.
  const entry = useRef(key);
  useLayoutEffect(() => {
    entry.current = key;
  }, [key]);
  useEffect(() => {
    const save = () => places.set(entry.current, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, []);

  useEffect(() => {
    // A re-run for the very same location (React's development double-run)
    // repeats the earlier decisions. Otherwise it is the same page only when
    // the path did not change, and the move is Back or Forward when
    // react-router says "POP" and this is not the first run: it says "POP"
    // for the first load too.
    // The kind of move is part of it: with the page drawn in a transition, a
    // reader who goes Back before the next page is drawn returns to the very
    // entry they left, and that return must count as Back, not as a re-run of
    // the link that first brought them there.
    const at = `${navigationType} ${key} ${pathname}${hash}`;
    const last = previous.current;
    const visit: Visit =
      last?.at === at
        ? last
        : {
            at,
            pathname,
            samePage: last?.pathname === pathname,
            backOrForward: last !== null && navigationType === "POP",
          };
    previous.current = visit;

    // The browser puts the reader back where they were, and this makes sure
    // of it once the page is drawn.
    if (visit.backOrForward) {
      const y = places.get(key);
      return y === undefined ? undefined : returnTo(y);
    }
    if (!hash) return;
    const id = sectionId(hash);
    if (!id) return;

    if (visit.samePage) {
      const target = document.getElementById(id);
      if (target) {
        scrollTo(target, "auto");
        moveFocusTo(target);
        return;
      }
      // Not drawn yet: the address reached this page before its chunk did.
      // Wait for the section as a move from another page does.
    }

    return arriveAt(id);
  }, [pathname, hash, key, navigationType]);
}
