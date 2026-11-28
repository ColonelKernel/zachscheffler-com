import { useEffect, useRef } from "react";

/**
 * Fades a block in the first time it comes into the window.
 *
 * A block marked "fade-up" starts invisible and is shown once any part of it
 * is 40px in from the bottom edge of the window.
 *
 * The test is a distance on purpose. It used to be a share: a tenth of the
 * block's own height had to be on screen. A block taller than ten windows can
 * never have a tenth of itself on screen, so it stayed invisible however far
 * the reader scrolled. The body of the transit atlas case page is one block,
 * about 6,800px tall on a phone, and on a phone window under about 720px tall
 * the page stopped after its summary. A tall card had the same problem in a
 * milder form: its top could sit in the window, unseen, until the reader
 * scrolled further.
 */
const REVEAL: IntersectionObserverInit = { threshold: 0, rootMargin: "0px 0px -40px 0px" };

export function useFadeIn() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observedNodes = new WeakSet<Element>();

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    }, REVEAL);

    const observeFadeElements = (node: Element) => {
      if (node.classList.contains("fade-up") && !observedNodes.has(node)) {
        observedNodes.add(node);
        observer.observe(node);
      }

      node.querySelectorAll(".fade-up").forEach((child) => {
        if (!observedNodes.has(child)) {
          observedNodes.add(child);
          observer.observe(child);
        }
      });
    };

    observeFadeElements(el);

    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof Element) {
            observeFadeElements(node);
          }
        });
      });
    });

    mutationObserver.observe(el, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  return ref;
}
