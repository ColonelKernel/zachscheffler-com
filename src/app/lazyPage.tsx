import { lazy as reactLazy, type ComponentType } from "react";

/** A routed page that can start loading before it is drawn. */
export type Page = ComponentType & {
  /** Starts loading the page's chunk, once, and settles when it has arrived. */
  preload: () => Promise<void>;
};

/**
 * React's `lazy`, for the routed pages, plus a way to load the page early.
 *
 * React 19 holds back content that arrives after a Suspense fallback has been
 * shown for up to about 300 ms, so that a run of fallbacks resolving one after
 * another does not flicker. Every page here is its own chunk behind the one
 * Suspense boundary in Layout, so with plain `lazy` every page showed
 * "Loading route…" and then appeared about 300 ms after its chunk had arrived.
 *
 * So a page is loaded before it is drawn: main.tsx waits for the first page's
 * chunk before the first render, and Layout starts the chunk for a link as
 * soon as the reader points at it, focuses it or presses it. Once the chunk is
 * in, the page draws straight away and never suspends. A page drawn before its
 * chunk is in (a move made from code, or Back to a page this tab has not yet
 * loaded) still suspends as it would with plain `lazy`.
 */
export function lazy(load: () => Promise<{ default: ComponentType }>): Page {
  let loaded: ComponentType | undefined;
  let loading: Promise<void> | undefined;

  const preload = () => {
    loading ??= load().then(
      (module) => {
        loaded = module.default;
      },
      (error: unknown) => {
        // Let the next attempt try again, as a fresh load would.
        loading = undefined;
        throw error;
      },
    );
    return loading;
  };

  // `loaded` is set before React hears that this resolved, so the render
  // after the suspension already takes the branch below that skips it.
  const Suspending = reactLazy(() => preload().then(() => ({ default: loaded! })));

  const LoadedPage = () => {
    const Loaded = loaded;
    return Loaded ? <Loaded /> : <Suspending />;
  };

  return Object.assign(LoadedPage, { preload });
}
