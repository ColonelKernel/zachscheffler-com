import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { ATLAS_SECTIONS, RECOVERY_PROOF } from "@/content/atlasFacts";
import { POSITIONING } from "@/content/positioning";
import { HOME_SECTIONS } from "@/content/siteNav";

import Hero from "./Hero";

/**
 * The hero is the first thing a hiring reader sees, so it is held to the
 * wording in positioning.ts instead of to a copy of it, and to being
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

  it("names him, above the headline, without making the name a second heading", () => {
    const { container } = renderHero();
    const name = container.querySelector("[data-hero-name]");
    expect(name).toHaveTextContent(POSITIONING.name);
    expect(name?.tagName).toBe("P");
    const headline = screen.getByRole("heading", { level: 1 });
    expect(
      (name?.compareDocumentPosition(headline) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(headline).not.toHaveTextContent(POSITIONING.name);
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
    expect(work).toHaveAttribute("href", HOME_SECTIONS.evidence);
    expect(cv).toHaveAttribute("href", ROUTE_META.cv.path);
    expect(work.compareDocumentPosition(cv) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("shows one line of proof from the first piece of work, linked to the comparison", () => {
    const { container } = renderHero();
    const proof = container.querySelector("[data-hero-proof]");
    expect(proof).not.toBeNull();
    expect(proof).toHaveTextContent(RECOVERY_PROOF);

    const link = screen.getByRole("link", { name: "See the comparison" });
    expect(proof).toContainElement(link);
    expect(link).toHaveAttribute(
      "href",
      `${ROUTE_META.transitAtlas.path}#${ATLAS_SECTIONS.comparison}`,
    );

    // After who the work was for, and before the buttons.
    const clients = screen.getByText(POSITIONING.clients);
    const work = screen.getByRole("link", { name: /selected work/i });
    expect(clients.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(link.compareDocumentPosition(work) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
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
