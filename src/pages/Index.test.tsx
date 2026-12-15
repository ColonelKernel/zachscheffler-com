import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { CV_PROFILE } from "@/content/cv";
import { PROFESSIONAL_PROFILES } from "@/content/profiles";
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
    const { container } = renderHome();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    // One each, in page order. What a heading says is checked with its section.
    const below = [...container.querySelectorAll("main > section")].slice(1);
    expect(below).toHaveLength(3);
    for (const section of below) {
      expect(section.querySelectorAll("h2"), section.id).toHaveLength(1);
    }
  });

  it("links to the project list exactly once", () => {
    // A browser test finds the project list from here by that name, and fails
    // on none or on two.
    renderHome();
    expect(screen.getAllByRole("link", { name: /all projects/i })).toHaveLength(1);
  });

  it("leaves the site only for email and LinkedIn, and reaches the music pages only from About", () => {
    const { container } = renderHome();
    const links = [...container.querySelectorAll<HTMLAnchorElement>("main a[href]")];
    const external = links
      .map((link) => link.getAttribute("href") ?? "")
      .filter((href) => /^(?:[a-z]+:|\/\/)/i.test(href));
    expect(external.sort()).toEqual([`mailto:${CV_PROFILE.email}`, PROFESSIONAL_PROFILES.linkedin].sort());

    // The music, the instruments and the project list stay on the site, out
    // of the way: one sentence in About leads to them, and nothing else here.
    // The transit atlas page is the work sample, not one of them, though its
    // address sits under the project list's.
    const leadsAside = (href: string) => {
      const path = href.split("#")[0];
      if (path === ROUTE_META.transitAtlas.path) return false;
      return (
        ([ROUTE_META.work.path, ROUTE_META.projects.path, ROUTE_META.musicAnalytics.path] as string[]).includes(path) ||
        path.startsWith(`${ROUTE_META.toolsIndex.path}/`) ||
        path === ROUTE_META.toolsIndex.path ||
        path.startsWith(`${ROUTE_META.projects.path}/`)
      );
    };
    const outside = links.filter(
      (link) => leadsAside(link.getAttribute("href") ?? "") && !link.closest("section#about"),
    );
    expect(outside.map((link) => link.getAttribute("href"))).toEqual([]);
  });

  it("carries no player, embed or image", () => {
    const { container } = renderHome();
    expect(container.querySelector("main iframe, main audio, main video, main img")).toBeNull();
  });
});
