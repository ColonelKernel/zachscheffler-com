import { describe, expect, it } from "vitest";

import { ROUTE_META } from "./routeMeta";
import { CV_JSONLD, HOME_JSONLD, ROUTE_JSONLD, WORK_JSONLD } from "./routeStructuredData";
import { CV_PROFILE } from "../content/cv";
import { ARTIST_PROFILES, PROFESSIONAL_PROFILES } from "../content/profiles";
import { findPhoneNumbers, isWebAddress, joinLines, valuesIn } from "../content/surfaceRules";

/**
 * ROUTE_JSONLD feeds both the hydrated <RouteHead> and the build-time static
 * stamping (build/stampRouteHeadsPlugin.ts). These tests pin the map to
 * ROUTE_META and to the verified content modules so neither surface can ship
 * divergent or malformed structured data.
 */

describe("routeStructuredData", () => {
  it("only contains keys that exist in ROUTE_META, and covers every real route", () => {
    const metaKeys = new Set(Object.keys(ROUTE_META));
    for (const key of Object.keys(ROUTE_JSONLD)) {
      expect(metaKeys).toContain(key);
    }

    // Every real (non-404) route ships structured data.
    const expected = Object.keys(ROUTE_META).filter((key) => key !== "notFound");
    expect(Object.keys(ROUTE_JSONLD).sort()).toEqual(expected.sort());
  });

  it("every entry carries the required schema.org fields", () => {
    for (const [key, entry] of Object.entries(ROUTE_JSONLD)) {
      expect(entry["@context"], key).toBe("https://schema.org");
      expect(entry["@type"], key).toBeTruthy();
      expect(entry.name, key).toBeTruthy();
      expect(entry.description, key).toBeTruthy();
    }
  });

  it("the CV entry mirrors the verified CV profile", () => {
    expect(CV_JSONLD["@type"]).toBe("Person");
    expect(CV_JSONLD.name).toBe(CV_PROFILE.name);
    expect(CV_JSONLD.jobTitle).toBe(CV_PROFILE.headline);
    expect(CV_JSONLD.description).toBe(CV_PROFILE.summary);
    expect(CV_JSONLD.sameAs).toEqual(Object.values(CV_PROFILE.profiles));
  });

  it("describes the same person on the home page and on the CV, with no employer", () => {
    expect(HOME_JSONLD["@type"]).toBe("Person");
    expect(HOME_JSONLD.name).toBe(CV_JSONLD.name);
    expect(HOME_JSONLD.jobTitle).toBe(CV_JSONLD.jobTitle);
    // jobTitle is the site headline, which names work he is pursuing. Neither
    // entry may add an employer beside it.
    for (const entry of [HOME_JSONLD, CV_JSONLD]) {
      expect(Object.keys(entry)).not.toContain("worksFor");
    }
  });

  it("ties the person to LinkedIn and GitHub, and to no music profile", () => {
    // sameAs tells a search engine "this is the same entity". On the two pages
    // that introduce a policy analyst, that must not be a Spotify artist page.
    const professional = Object.values(PROFESSIONAL_PROFILES);
    for (const entry of [HOME_JSONLD, CV_JSONLD]) {
      expect(entry.sameAs).toEqual(professional);
      for (const url of entry.sameAs as string[]) {
        expect(url).not.toMatch(/spotify|soundcloud|youtube|instagram|research\.zachscheffler/i);
      }
    }
  });

  it("the work entry mirrors the verified artist profiles", () => {
    expect(WORK_JSONLD["@type"]).toBe("MusicGroup");
    expect(WORK_JSONLD.sameAs).toEqual([
      ARTIST_PROFILES.spotify,
      ARTIST_PROFILES.soundcloud,
      ARTIST_PROFILES.youtube,
    ]);
  });

  it("never leaks a phone number", () => {
    // Every value on its own, as one line, numbers as well as strings: JSON-LD
    // can give a value without quotes, and a crawler reads it all the same.
    // A web address is read for numbers written in groups, not for ten digits
    // in a row: on the music page one can name an album or an artist by a
    // catalogue number that long.
    const found = valuesIn(ROUTE_JSONLD).flatMap((value) =>
      findPhoneNumbers(joinLines(value), { unbroken: !isWebAddress(value) }),
    );
    expect(found).toEqual([]);
  });
});

describe("stamped and hydrated payloads cannot diverge", () => {
  /**
   * build/stampRouteHeadsPlugin.ts states twice that this is impossible,
   * because both surfaces read ROUTE_JSONLD. It was not quite true. The
   * stamper writes each route's own URL, while RouteHead resolves
   * `jsonLd.url ?? canonicalPath` — so any entry carrying a `url` that is not
   * its own route silently wins on the client and loses on the server.
   *
   * createPersonStructuredData hardcoded "/", which is truthy, so /cv stamped
   * ".../cv" and then hydrated to ".../". Every other route happened to set
   * its own path. This is the assertion that makes the plugin's comment true.
   */
  it("gives every route's JSON-LD its own path, so neither surface rewrites the other", () => {
    for (const [key, jsonLd] of Object.entries(ROUTE_JSONLD)) {
      if (!jsonLd || !("url" in jsonLd) || jsonLd.url === undefined) continue;
      const expected = ROUTE_META[key as keyof typeof ROUTE_META].path;
      expect(jsonLd.url, `${key} JSON-LD url must be its own route`).toBe(expected);
    }
  });
});
