import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { POSITIONING } from "@/content/positioning";

import Hero from "./Hero";

/**
 * The hero is the first thing a hiring reader sees, so its heading is held to
 * the approved wording in positioning.ts instead of to a copy of it.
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
});
