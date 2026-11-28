/**
 * The site's navigation, once.
 *
 * The bar at the top, the menu a phone gets in its place, and the footer each
 * used to write out their own list. All three read this file now, so they
 * cannot disagree about where a reader can go.
 *
 * The order is the owner's: the work, then who he is, then the CV, then how to
 * reach him. Nothing here leads to the music pages. They are still on the
 * site, at their own addresses and behind one sentence in About.
 *
 * Navbar and Footer render on every page, so whatever this file imports is
 * loaded on every page. It reads two small modules, the route list and the
 * profile addresses, and a test holds it to those two.
 */
import { ROUTE_META } from "../app/routeMeta";
import { PROFESSIONAL_PROFILES } from "./profiles";

/**
 * The home page's sections, as addresses that work from any page.
 *
 * The part after "#" is the id of a section on the home page. A test reads
 * the page's source to hold each one to a section that exists.
 */
export const HOME_SECTIONS = {
  evidence: "/#evidence",
  about: "/#about",
  contact: "/#contact",
} as const;

/** The section an address points at, or null when it leads to another page. */
export const sectionOf = (to: string): string | null => (to.startsWith("/#") ? to.slice(2) : null);

export interface SiteNavLink {
  label: string;
  /** A path inside the site. */
  to: string;
  /** Drawn with a border: the one link the bar asks a reader to follow. */
  cta?: boolean;
}

export const NAV_LINKS: readonly SiteNavLink[] = [
  { label: "Selected Work", to: HOME_SECTIONS.evidence },
  { label: "About", to: HOME_SECTIONS.about },
  { label: "CV", to: ROUTE_META.cv.path, cta: true },
  { label: "Contact", to: HOME_SECTIONS.contact },
];

export type ProfileKey = keyof typeof PROFESSIONAL_PROFILES;

export interface SiteProfile {
  key: ProfileKey;
  label: string;
  href: string;
}

/** The two profiles a hiring reader checks. Drawn as icons in the bar. */
export const SITE_PROFILES: readonly SiteProfile[] = [
  { key: "github", label: "GitHub", href: PROFESSIONAL_PROFILES.github },
  { key: "linkedin", label: "LinkedIn", href: PROFESSIONAL_PROFILES.linkedin },
];

/** A link inside the site has `to`; a link that leaves it has `href`. */
export type FooterLink = { label: string } & ({ to: string } | { href: string });

export const FOOTER_LINKS: readonly FooterLink[] = [
  { label: "Contact", to: HOME_SECTIONS.contact },
  { label: "CV", to: ROUTE_META.cv.path },
  ...SITE_PROFILES.map(({ label, href }) => ({ label, href })),
];
