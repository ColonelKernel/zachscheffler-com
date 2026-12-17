import { act, render, screen } from "@testing-library/react";
import { Suspense } from "react";
import { describe, expect, it, vi } from "vitest";

import { lazy } from "./lazyPage";
import { preloadPath, registerPages } from "./routePreload";
import { ROUTE_META, type RouteKey } from "./routeMeta";

const Hello = () => <p>hello</p>;

describe("lazy pages", () => {
  it("draws a preloaded page at once, without the fallback", async () => {
    const load = vi.fn(async () => ({ default: Hello }));
    const Page = lazy(load);
    await Page.preload();

    render(
      <Suspense fallback={<p>loading</p>}>
        <Page />
      </Suspense>,
    );
    expect(screen.getByText("hello")).toBeInTheDocument();
    expect(screen.queryByText("loading")).toBeNull();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("still suspends, and loads once, when drawn before it is preloaded", async () => {
    const load = vi.fn(async () => ({ default: Hello }));
    const Page = lazy(load);

    render(
      <Suspense fallback={<p>loading</p>}>
        <Page />
      </Suspense>,
    );
    expect(screen.getByText("loading")).toBeInTheDocument();
    expect(await screen.findByText("hello")).toBeInTheDocument();
    await act(() => Page.preload());
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("tries again after a failed load", async () => {
    const load = vi
      .fn<() => Promise<{ default: typeof Hello }>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue({ default: Hello });
    const Page = lazy(load);

    await expect(Page.preload()).rejects.toThrow("offline");
    await expect(Page.preload()).resolves.toBeUndefined();
    expect(load).toHaveBeenCalledTimes(2);
  });
});

describe("preloadPath", () => {
  const preloaded: string[] = [];
  const table = Object.fromEntries(
    (Object.keys(ROUTE_META) as RouteKey[]).map((key) => [
      key,
      Object.assign(() => null, {
        preload: async () => {
          preloaded.push(key);
        },
      }),
    ]),
  ) as unknown as Parameters<typeof registerPages>[0];

  it("loads the page each address leads to, the old ones and unknown ones included", async () => {
    registerPages(table);
    for (const path of ["/", "/cv", "/projects/transit-atlas", "/groove-atlas", "/tools/map", "/no-such-page"]) {
      await preloadPath(path);
    }
    expect(preloaded).toEqual(["home", "cv", "transitAtlas", "rhythm", "rhythm", "notFound"]);
  });

  it("never rejects, so a failed preload cannot stop the first render", async () => {
    registerPages({
      ...table,
      cv: Object.assign(() => null, { preload: () => Promise.reject(new Error("offline")) }),
    });
    await expect(preloadPath("/cv")).resolves.toBeUndefined();
  });
});
