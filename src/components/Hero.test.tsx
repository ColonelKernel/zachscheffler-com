import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { POSITIONING } from "@/content/positioning";

import Hero from "./Hero";

/**
 * The hero is the first thing a hiring reader sees, so it is held to the
 * approved wording in positioning.ts instead of to a copy of it, and to being
 * text: the photograph it replaced said "music studio" before the headline
 * said anything.
 */
const renderHero = () =>
  render(
    <MemoryRouter>
      <Hero />
    </MemoryRouter>,
  );

describe("Hero", () => {
  it("has one top-level heading that carries both tiers of the headline", () => {
    renderHero();
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(POSITIONING.role);
    expect(headings[0]).toHaveTextContent(POSITIONING.focus);
  });

  it("puts the role before the focus", () => {
    renderHero();
    const text = screen.getByRole("heading", { level: 1 }).textContent ?? "";
    expect(text.indexOf(POSITIONING.role)).toBeGreaterThanOrEqual(0);
    expect(text.indexOf(POSITIONING.role)).toBeLessThan(text.indexOf(POSITIONING.focus));
  });

  it("says where he is, that he is available, what he does and who the work was for", () => {
    const { container } = renderHero();
    const hero = container.querySelector("section#hero");
    expect(hero).not.toBeNull();
    expect(hero).toHaveTextContent(POSITIONING.location);
    expect(hero).toHaveTextContent(POSITIONING.availability);
    expect(hero).toHaveTextContent(POSITIONING.supporting);
    expect(hero).toHaveTextContent(POSITIONING.clients);
  });

  it("offers the work first and the CV second", () => {
    renderHero();
    const work = screen.getByRole("link", { name: /selected work/i });
    const cv = screen.getByRole("link", { name: "CV" });
    expect(work).toHaveAttribute("href", "#evidence");
    expect(cv).toHaveAttribute("href", ROUTE_META.cv.path);
    expect(work.compareDocumentPosition(cv) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("is text: no photograph, no decorative waveform, and not a full screen tall", () => {
    const { container } = renderHero();
    expect(container.querySelector("img, picture, video, canvas")).toBeNull();
    const source = readFileSync(join(__dirname, "Hero.tsx"), "utf8");
    expect(source).not.toMatch(/hero-photo|min-h-screen|WAVEFORM/);
    // Colours come from the theme, so the contrast checks can measure them.
    expect(source).not.toMatch(/text-white|bg-black/);
  });
});
