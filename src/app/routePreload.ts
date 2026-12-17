import { matchRoutes } from "react-router-dom";

import type { Page } from "./lazyPage";
import { ROUTE_META, type RouteKey } from "./routeMeta";

/**
 * Starts loading the page an address leads to, before it is drawn.
 * See lazyPage.tsx for why. App.tsx hands over its page table with
 * `registerPages`; main.tsx and Layout ask for addresses with `preloadPath`.
 */

type PageRoute = { path: string; key: RouteKey };

const ROUTES: PageRoute[] = [
  ...(Object.keys(ROUTE_META) as RouteKey[]).map((key) => ({ path: ROUTE_META[key].path, key })),
  // The old addresses App.tsx sends on to the rhythm engine.
  { path: "/groove-atlas", key: "rhythm" },
  { path: "/groove-intelligence", key: "rhythm" },
  { path: "/tools/map", key: "rhythm" },
];

let pages: Record<RouteKey, Page> | undefined;

export function registerPages(table: Record<RouteKey, Page>) {
  pages = table;
}

/** Settles once the page for `pathname` has loaded, or failed to. Never rejects. */
export function preloadPath(pathname: string): Promise<void> {
  const key = matchRoutes(ROUTES, pathname)?.[0]?.route.key;
  if (!pages || !key) return Promise.resolve();
  // A failed load is reported where it matters: when the page is drawn, its
  // own load fails again and the route's error boundary says so.
  return pages[key].preload().catch(() => {});
}
