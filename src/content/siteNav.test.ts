import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";

import { CV_PROFILE } from "./cv";
import { ARTIST_PROFILES, PROFESSIONAL_PROFILES } from "./profiles";
import { FOOTER_LINKS, HOME_SECTIONS, NAV_LINKS, SITE_PROFILES, sectionOf } from "./siteNav";

/**
 * The navigation is a decision, not a layout detail: the work, About, the CV
 * and Contact, with GitHub and LinkedIn beside them, and no way to the music
 * pages from the bar or the footer. These tests hold the list to that.
 */

const root = process.cwd();
const read = (...parts: string[]) => readFileSync(join(root, ...parts), "utf8");

const destination = (link: { to?: string; href?: string }) => link.to ?? link.href ?? "";

/** Every place the bar and the footer can send a reader. */
const everyDestination = [
  ...NAV_LINKS.map(destination),
  ...SITE_PROFILES.map(destination),
  ...FOOTER_LINKS.map(destination),
];

describe("the bar at the top", () => {
  it("lists the four destinations in order", () => {
    expect(NAV_LINKS.map((link) => [link.label, link.to])).toEqual([
      ["Selected Work", "/#evidence"],
      ["About", "/#about"],
      ["CV", ROUTE_META.cv.path],
      ["Contact", "/#contact"],
    ]);
  });

  it("draws a border round the CV and nothing else", () => {
    expect(NAV_LINKS.filter((link) => link.cta).map((link) => link.label)).toEqual(["CV"]);
  });

  it("shows GitHub and LinkedIn as its only profiles", () => {
    expect(SITE_PROFILES.map((profile) => [profile.label, profile.href])).toEqual([
      ["GitHub", PROFESSIONAL_PROFILES.github],
      ["LinkedIn", PROFESSIONAL_PROFILES.linkedin],
    ]);
  });
});

describe("the footer", () => {
  it("lists contact, the CV and the two profiles", () => {
    expect(FOOTER_LINKS.map((link) => [link.label, destination(link)])).toEqual([
      ["Contact", "/#contact"],
      ["CV", ROUTE_META.cv.path],
      ["GitHub", PROFESSIONAL_PROFILES.github],
      ["LinkedIn", PROFESSIONAL_PROFILES.linkedin],
    ]);
  });

  it("keeps links inside the site apart from links that leave it", () => {
    for (const link of FOOTER_LINKS) {
      if ("to" in link) expect(link.to, link.label).toMatch(/^\//);
      else expect(link.href, link.label).toMatch(/^https:\/\//);
    }
  });
});

describe("what the bar and the footer leave out", () => {
  it("names no music profile and not the research site", () => {
    const music = [
      ARTIST_PROFILES.spotify,
      ARTIST_PROFILES.soundcloud,
      ARTIST_PROFILES.youtube,
      ARTIST_PROFILES.instagram,
    ];
    for (const url of music) expect(everyDestination).not.toContain(url);
    for (const url of everyDestination) {
      expect(url).not.toMatch(/spotify|soundcloud|youtube|instagram|research\.zachscheffler/i);
    }
  });

  it("leads to none of the pages held out of the navigation", () => {
    const heldOut = [
      ROUTE_META.work.path,
      ROUTE_META.projects.path,
      ROUTE_META.toolsIndex.path,
      ROUTE_META.musicAnalytics.path,
    ];
    for (const url of everyDestination) {
      for (const path of heldOut) {
        expect(url === path || url.startsWith(`${path}/`), `${url} leads to ${path}`).toBe(false);
      }
    }
  });
});

describe("the home page's section addresses", () => {
  it("are the home page's path with a section name after it", () => {
    expect(HOME_SECTIONS).toEqual({
      evidence: "/#evidence",
      about: "/#about",
      contact: "/#contact",
    });
  });

  it("each name a section the home page's source really has", () => {
    // Read as text, which is enough to say the id is written somewhere.
    // tests/e2e/hash-links.spec.ts lands on each one in a real browser.
    const componentsDir = join(root, "src", "components");
    const sources = [
      read("src", "pages", "Index.tsx"),
      ...readdirSync(componentsDir)
        .filter((name) => name.endsWith(".tsx") && !/\.test\.tsx$/.test(name))
        .map((name) => readFileSync(join(componentsDir, name), "utf8")),
    ].join("\n");

    for (const address of Object.values(HOME_SECTIONS)) {
      const id = sectionOf(address);
      expect(id, address).not.toBeNull();
      expect(sources, `no section with id="${id}"`).toContain(`id="${id}"`);
    }
  });

  it("tell a section address from a page address", () => {
    expect(sectionOf("/#contact")).toBe("contact");
    // The CV's "Get in touch" is written in cv.ts, which the build loads and
    // which cannot import this module. It has to be the same address.
    expect(CV_PROFILE.contactPath).toBe(HOME_SECTIONS.contact);
    expect(sectionOf(ROUTE_META.cv.path)).toBeNull();
    expect(sectionOf(ROUTE_META.home.path)).toBeNull();
  });
});

describe("what siteNav.ts loads", () => {
  it("imports the route list and the profile addresses, and nothing else", () => {
    // Navbar and Footer are in the first chunk of every page, so anything
    // imported here is paid for on every page. The CV module, the project
    // list or the atlas rows would each add kilobytes for no reader's benefit.
    const source = read("src", "content", "siteNav.ts");
    const imports = [...source.matchAll(/^import\s[^;]*?from\s+"([^"]+)";/gm)].map((m) => m[1]);
    expect(imports.sort()).toEqual(["../app/routeMeta", "./profiles"]);
  });
});
