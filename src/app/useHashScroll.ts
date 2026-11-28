import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * Takes the reader to the section a link's "#name" points at.
 *
 * A browser does this by itself only for a section that already exists when
 * the page loads. Here nothing exists at load: the page is an empty root that
 * React fills in, and each route arrives as its own chunk. So a link such as
 * "/#evidence" opened cold, or followed from another page, used to leave the
 * reader at the top of the home page.
 *
 * Arriving from another page, or on first load, the section may not be on the
 * page yet and the sections above it may still be growing. So this waits for
 * it, jumps to it, and keeps it in place for a short while as the page
 * settles. Any scroll, key or touch from the reader ends that at once: the
 * page is theirs.
 *
 * On the same page, the section is already there. This scrolls once and
 * leaves the speed to the stylesheet, which is smooth unless the reader has
 * asked for reduced motion.
 *
 * In both cases focus moves to the section, as it would for a plain browser
 * jump, so the next Tab continues from there and not from the top of the page.
 */

/** How long to wait for a section that has not been drawn yet. */
const GIVE_UP_MS = 4000;
/** How long to hold the section in place after it is first found. */
const SETTLE_MS = 1500;

const INPUT_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

function sectionId(hash: string): string {
  const raw = hash.replace(/^#/, "");
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function moveFocusTo(target: HTMLElement) {
  if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
  }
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

  const tick = () => {
    if (stopped) return;
    const now = performance.now();
    const target = document.getElementById(id);

    if (target) {
      const first = !found;
      if (first) {
        found = true;
        foundAt = now;
      }
      // Move only when the section is not where the last jump left it, so a
      // page that has settled is left alone.
      if (first || Math.abs(target.getBoundingClientRect().top - alignedTop) > 1) {
        scrollTo(target, "instant");
        alignedTop = target.getBoundingClientRect().top;
      }
      if (first) moveFocusTo(target);
      if (now - foundAt > SETTLE_MS) return stop();
    } else if (now - started > GIVE_UP_MS) {
      return stop();
    }

    frame = requestAnimationFrame(tick);
  };
  tick();

  return stop;
}

export function useHashScroll() {
  const { pathname, hash, key } = useLocation();
  const previous = useRef<{ at: string; pathname: string; samePage: boolean } | null>(null);

  useEffect(() => {
    // A re-run for the very same location (React's development double-run)
    // repeats the earlier decision; otherwise it is the same page only when
    // the path did not change.
    const at = `${key} ${pathname}${hash}`;
    const samePage =
      previous.current?.at === at ? previous.current.samePage : previous.current?.pathname === pathname;
    previous.current = { at, pathname, samePage };

    if (!hash) return;
    const id = sectionId(hash);
    if (!id) return;

    if (samePage) {
      const target = document.getElementById(id);
      if (!target) return;
      scrollTo(target, "auto");
      moveFocusTo(target);
      return;
    }

    return arriveAt(id);
  }, [pathname, hash, key]);
}
