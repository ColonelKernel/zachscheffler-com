import { act, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate, type NavigateFunction } from "react-router-dom";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Layout from "./Layout";

/**
 * The shell decides two things on every move: where the page is scrolled to,
 * and where keyboard focus goes. A new page starts at its top with focus on
 * its content. Back and Forward leave the scroll position to the browser,
 * which puts the reader back where they were.
 */

let go: NavigateFunction;

const Page = ({ name }: { name: string }) => {
  const navigate = useNavigate();
  // Handed out after render, which is when React allows it.
  useEffect(() => {
    go = navigate;
  });
  return <h1>{name}</h1>;
};

const renderShell = (start: string) =>
  render(
    <MemoryRouter initialEntries={[start]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Page name="Home" />} />
          <Route path="/cv" element={<Page name="CV" />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

const move = async (to: string | number) => {
  await act(async () => {
    if (typeof to === "number") go(to);
    else go(to);
  });
};

/** The wrapper round the page's content, which takes focus when the page changes. */
const content = () => screen.getByRole("heading", { level: 1 }).closest("[tabindex='-1']");

describe("the page shell", () => {
  let scrollTo: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    scrollTo.mockRestore();
  });

  it("leaves the first page as the browser loaded it", () => {
    renderShell("/cv");
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(document.body);
  });

  it("starts a new page at its top, with focus on its content", async () => {
    renderShell("/");
    await move("/cv");
    expect(screen.getByRole("heading", { level: 1, name: "CV" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "instant" });
    expect(document.activeElement).toBe(content());
  });

  it("does not scroll on Back or Forward, and still moves focus to the page", async () => {
    renderShell("/");
    await move("/cv");
    scrollTo.mockClear();
    (document.activeElement as HTMLElement).blur();

    await move(-1);
    expect(screen.getByRole("heading", { level: 1, name: "Home" })).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(content());

    (document.activeElement as HTMLElement).blur();
    await move(1);
    expect(screen.getByRole("heading", { level: 1, name: "CV" })).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(content());
  });

  it("moves focus on Back to a page that was left at one of its sections", async () => {
    // The section link is the hash hook's business on the way in. On the way
    // back nothing scrolls, and the page still takes focus.
    renderShell("/#about");
    await move("/cv");
    scrollTo.mockClear();
    (document.activeElement as HTMLElement).blur();

    await move(-1);
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(content());
  });

  it("leaves focus alone on Back between two sections of one page", async () => {
    renderShell("/");
    await move("/#about");
    await move("/#contact");
    scrollTo.mockClear();
    const before = document.activeElement;

    await move(-1);
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(before);
  });
});
