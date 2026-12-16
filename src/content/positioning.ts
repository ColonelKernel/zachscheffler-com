/**
 * How the site introduces Zach, in one place.
 *
 * These words are settled, and a test pins them. The headline names the work I
 * am looking for. It is not a job title held at a transit agency, and nothing
 * built from these strings may read as one; src/content/claimRules.ts checks.
 *
 * Hero.tsx, cv.ts and routeMeta.ts import this module. Three places cannot, and
 * positioning.test.ts holds each of them to it instead:
 *   - index.html, which is hand-written and read by crawlers before any script
 *   - scripts/generate-og-card.mjs, which draws the link-preview image
 *   - public/og-image.meta.json, the record of what that script last drew
 *
 * Keep this module free of imports and of anything that needs a browser. The
 * Vite build plugins load it through routeMeta.ts and cv.ts, where the "@/"
 * alias does not resolve and there are no DOM types.
 */

export const POSITIONING = {
  name: "Zach Scheffler",
  /** First tier of the headline: the role being pursued. */
  role: "Policy Analyst: Transportation & Data",
  /** Second tier: the subjects inside it. */
  focus: "Bay Area transit service, fares and rider access",
  /**
   * What the work answers, and how it is done. Two sentences, matching the
   * opening of the LinkedIn About (Dec 2026), so a recruiter meets the same
   * pitch in both places.
   */
  supporting:
    "Transit agencies need to know whether a service or fare change reached the riders it was meant for. I answer that kind of question with field data, GTFS feeds and program evaluation.",
  location: "San Francisco Bay Area",
  availability: "Open to new roles",
  /**
   * Who the earlier work was for. USAID and CMS were reached through an
   * employer, and the sentence says so rather than listing them as direct
   * clients.
   */
  clients:
    "Past work for the World Bank, and for USAID and CMS through NORC and Rios Partners. UCLA ITS research; M.P.P., UCLA.",
} as const;

/** The headline as one line, for surfaces that cannot set it in two tiers. */
export const HEADLINE = `${POSITIONING.role} | ${POSITIONING.focus}`;

/** Document title of the home page, and the title of every link preview of it. */
export const HOME_TITLE = `${POSITIONING.name} — ${HEADLINE}`;

/**
 * Meta description of the home page. Built only from the sentences above, so a
 * search result or a link preview cannot say something the page does not.
 */
export const HOME_DESCRIPTION = `${POSITIONING.supporting} ${POSITIONING.clients} ${POSITIONING.location}.`;
