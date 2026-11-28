import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { HOME_SECTIONS, sectionOf } from "@/content/siteNav";

import Index from "./Index";

/**
 * The home page is four sections in one order, all there as soon as the page
 * is. tests/e2e holds the built page to the same shape in a real browser.
 */
const renderHome = () =>
  render(
    <MemoryRouter>
      <Index />
    </MemoryRouter>,
  );

describe("the home page", () => {
  it("is the hero, the selected work, About and Contact, in that order", () => {
    const { container } = renderHome();
    const sections = [...container.querySelectorAll("main > section")].map((section) => section.id);
    expect(sections).toEqual(["hero", "evidence", "about", "contact"]);
  });

  it("has every section the navigation links to, with nothing left to load", () => {
    const { container } = renderHome();
    for (const address of Object.values(HOME_SECTIONS)) {
      expect(container.querySelector(`section#${sectionOf(address)}`), address).not.toBeNull();
    }
  });

  it("has one top-level heading, then one heading for each section below the hero", () => {
    renderHome();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Selected work",
      "About",
      "Get in touch",
    ]);
  });

  it("links to the project list exactly once", () => {
    // A browser test finds the project list from here by that name, and fails
    // on none or on two.
    renderHome();
    expect(screen.getAllByRole("link", { name: /all projects/i })).toHaveLength(1);
  });

  it("carries no player, embed or image", () => {
    const { container } = renderHome();
    expect(container.querySelector("main iframe, main audio, main video, main img")).toBeNull();
  });
});
