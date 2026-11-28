import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { PROFESSIONAL_PROFILES } from "@/content/profiles";

import Navbar from "./Navbar";

/**
 * jsdom applies no stylesheet, so the desktop row is always "there" and the
 * phone menu appears beside it once opened. tests/e2e/navigation.spec.ts and
 * tests/e2e/mobile-layout.spec.ts check which of the two a real screen shows.
 */
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Navbar />
    </MemoryRouter>,
  );

const linkNames = () =>
  within(screen.getByRole("navigation", { name: "Main" }))
    .getAllByRole("link")
    .map((link) => link.getAttribute("aria-label") ?? link.textContent);

const SITE_LINKS = ["Selected Work", "About", "CV", "Contact"];

describe("Navbar", () => {
  it("lists the selected work, About, the CV and Contact, then the two profiles", () => {
    open(ROUTE_META.cv.path);
    expect(linkNames()).toEqual(["ZS", ...SITE_LINKS, "GitHub", "LinkedIn"]);

    const nav = within(screen.getByRole("navigation", { name: "Main" }));
    expect(nav.getByRole("link", { name: "Selected Work" })).toHaveAttribute("href", "/#evidence");
    expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("href", "/#about");
    expect(nav.getByRole("link", { name: "CV" })).toHaveAttribute("href", ROUTE_META.cv.path);
    expect(nav.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/#contact");
    expect(nav.getByRole("link", { name: "ZS" })).toHaveAttribute("href", "/");
  });

  it("lists the same on the home page", () => {
    open(ROUTE_META.home.path);
    expect(linkNames()).toEqual(["ZS", ...SITE_LINKS, "GitHub", "LinkedIn"]);
  });

  it("offers no way to the music pages or the project list", () => {
    open(ROUTE_META.home.path);
    for (const name of ["Home", "Systems", "Work", "Projects", "Analytics", "Spotify", "Instagram"]) {
      expect(screen.queryByRole("link", { name }), name).toBeNull();
    }
  });

  it("opens each profile in a new tab", () => {
    open(ROUTE_META.home.path);
    const profiles: Array<[string, string]> = [
      ["GitHub", PROFESSIONAL_PROFILES.github],
      ["LinkedIn", PROFESSIONAL_PROFILES.linkedin],
    ];
    for (const [name, href] of profiles) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("says which page the reader is on", () => {
    open(ROUTE_META.cv.path);
    expect(screen.getByRole("link", { name: "CV" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Contact" })).not.toHaveAttribute("aria-current");
  });

  describe("on the home page", () => {
    /**
     * jsdom lays nothing out, so each section's distance from the top of the
     * screen is whatever the test says. With no stylesheet the line a section
     * has to reach is the top of the screen itself.
     */
    const tops: Record<string, number> = {};
    let sections: HTMLElement[] = [];

    const place = (next: Record<string, number>) => Object.assign(tops, next);
    const marked = () =>
      within(screen.getByRole("navigation", { name: "Main" }))
        .getAllByRole("link")
        .filter((link) => link.getAttribute("aria-current"))
        .map((link) => `${link.textContent}:${link.getAttribute("aria-current")}`);

    beforeEach(() => {
      place({ evidence: 700, about: 1500, contact: 2300 });
      sections = Object.keys(tops).map((id) => {
        const section = document.createElement("section");
        section.id = id;
        section.getBoundingClientRect = () => ({ top: tops[id] }) as DOMRect;
        document.body.append(section);
        return section;
      });
    });

    afterEach(() => {
      for (const section of sections) section.remove();
      Reflect.deleteProperty(window, "scrollY");
    });

    it("marks nothing while the reader is still above the first section", () => {
      open(ROUTE_META.home.path);
      expect(marked()).toEqual([]);
    });

    it("marks the section whose top edge has reached the line under the bar", async () => {
      open(ROUTE_META.home.path);

      // The reader followed the About link: About's top edge is on the line,
      // the selected work is above the screen and Contact is still below it.
      place({ evidence: -800, about: 0, contact: 800 });
      fireEvent.scroll(window);
      await waitFor(() => expect(marked()).toEqual(["About:location"]));

      // Not yet at Contact, however close.
      place({ evidence: -1500, about: -700, contact: 100 });
      fireEvent.scroll(window);
      await waitFor(() => expect(marked()).toEqual(["About:location"]));

      place({ evidence: -1600, about: -800, contact: 0 });
      fireEvent.scroll(window);
      await waitFor(() => expect(marked()).toEqual(["Contact:location"]));
    });

    it("marks the last section at the end of the page, even if it never reaches the line", async () => {
      open(ROUTE_META.home.path);

      // Contact is short: the page runs out before its top edge gets to the line.
      place({ evidence: -1400, about: -600, contact: 300 });
      Object.defineProperty(window, "scrollY", { value: 2000, configurable: true });
      fireEvent.scroll(window);
      await waitFor(() => expect(marked()).toEqual(["Contact:location"]));
    });

    it("marks no section on any other page", () => {
      place({ evidence: -800, about: 0, contact: 800 });
      open(ROUTE_META.cv.path);
      expect(marked()).toEqual(["CV:page"]);
    });
  });

  it("gives the phone menu the same four links, and closes it when one is followed", () => {
    open(ROUTE_META.cv.path);
    const toggle = screen.getByRole("button", { name: "Toggle menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    // The desktop row, then the menu's own copy of it.
    expect(linkNames()).toEqual([
      "ZS",
      ...SITE_LINKS,
      "GitHub",
      "LinkedIn",
      ...SITE_LINKS,
      "GitHub",
      "LinkedIn",
    ]);

    fireEvent.click(screen.getAllByRole("link", { name: "About" })[1]);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getAllByRole("link", { name: "About" })).toHaveLength(1);
  });

  it("keeps the tool pages' own links, with a way out to the CV", () => {
    open("/tools/rhythm");
    expect(linkNames()).toEqual([
      "ZS",
      "Overview",
      "Rhythm",
      "Harmony",
      "Circle",
      "Tonnetz",
      "Projects",
      "CV",
      "GitHub",
      "LinkedIn",
    ]);
    expect(screen.getByRole("link", { name: "CV" })).toHaveAttribute("href", ROUTE_META.cv.path);
  });

  it("keeps the analytics page's way out too", () => {
    open(ROUTE_META.musicAnalytics.path);
    expect(linkNames()).toEqual(["ZS", "Home", "Projects", "CV", "GitHub", "LinkedIn"]);
  });
});
