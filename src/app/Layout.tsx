import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

import RouteErrorBoundary from "./RouteErrorBoundary";
import { preloadPath } from "./routePreload";
import { useHashScroll } from "./useHashScroll";

/** What a reader does on the way to following a link, earliest first. */
const LINK_INTENT_EVENTS = ["pointerover", "focusin", "touchstart", "pointerdown", "click"] as const;

/**
 * Starts loading the page a link on this site leads to as soon as the reader
 * points at the link, focuses it or presses it, so that by the time the move
 * is drawn the page is usually in and draws without "Loading route…".
 */
function preloadLinkTarget(event: Event) {
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement)) return;
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return;
  void preloadPath(url.pathname);
}

const routeFallback = (
  <div className="min-h-screen bg-background pt-24">
    <div className="container mx-auto py-10 text-sm text-muted-foreground">Loading route…</div>
  </div>
);

/**
 * The single application shell: Navbar and Footer render exactly once here,
 * and every route renders inside a per-route error boundary (keyed by
 * pathname so navigation always remounts a clean subtree).
 */
const Layout = () => {
  const location = useLocation();
  const contentRef = useRef<HTMLDivElement>(null);
  const isInitialLoad = useRef(true);
  const lastPath = useRef(location.pathname);
  // Read through a ref so that the effect below runs when the address
  // changes and at no other time. Effects run in the order they are declared,
  // so this one has stored the new value before that effect reads it.
  const currentNavigationType = useNavigationType();
  const navigationType = useRef(currentNavigationType);
  useEffect(() => {
    navigationType.current = currentNavigationType;
  });

  // react-router keeps the window scroll position on push navigation, so a
  // click from a scrolled subnav would land the next route mid-page with no
  // signal to screen readers that anything changed. Reset scroll and move
  // focus on every pathname change — instantly, because index.css sets
  // scroll-behavior: smooth on the root. Hash locations are left alone here
  // and handled by useHashScroll below, and the initial load keeps native focus.
  //
  // Back and Forward are different. The browser puts the reader back where
  // they were on that page, and scrolling here would fight it. So the scroll
  // position is left alone, and focus still moves when the page changed, which
  // is how a screen reader hears that it did.
  useEffect(() => {
    const pathChanged = lastPath.current !== location.pathname;
    lastPath.current = location.pathname;

    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }

    if (navigationType.current === "POP") {
      if (pathChanged) contentRef.current?.focus({ preventScroll: true });
      return;
    }

    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      contentRef.current?.focus({ preventScroll: true });
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const options = { capture: true, passive: true };
    for (const name of LINK_INTENT_EVENTS) document.addEventListener(name, preloadLinkTarget, options);
    return () => {
      for (const name of LINK_INTENT_EVENTS) {
        document.removeEventListener(name, preloadLinkTarget, options);
      }
    };
  }, []);

  // A location with a "#section" goes to that section: on first load, after a
  // move from another page, and on the same page. Not on Back or Forward.
  useHashScroll();

  return (
    // Column layout so the footer sits at the bottom of the viewport on a page
    // shorter than the screen (404), instead of floating mid-page. Navbar is
    // fixed, so it contributes no height here.
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <div ref={contentRef} tabIndex={-1} className="flex-1 outline-none">
        {/* The boundary stays mounted across moves, above the per-page error
            boundary. react-router draws every move inside a transition, so a
            page that is still loading keeps the old page on screen until it
            arrives, rather than showing the fallback (which React 19 would
            then hold for up to 300 ms). The fallback shows only on a first
            draw whose page has not arrived. */}
        <Suspense fallback={routeFallback}>
          <RouteErrorBoundary key={location.pathname}>
            <Outlet />
          </RouteErrorBoundary>
        </Suspense>
      </div>
      <Footer />
    </div>
  );
};

export default Layout;
