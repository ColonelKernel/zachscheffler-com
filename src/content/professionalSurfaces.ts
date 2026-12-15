/**
 * The pages a hiring reader is sent to, and where their words come from.
 *
 * Three pages make the case for hiring me: the home page, the CV and the
 * transit atlas case study. The fourth, the project list, is one link from
 * the About section of the home page. These four are held to stricter rules
 * than the rest of the site: no placeholder text, and none of the claims in
 * claimRules.ts. The rule against a phone number or a street address holds on
 * every page.
 *
 * Two sets of checks read these pages from this list, so that both always
 * read the same ones: the never-claim checks (src/content/claims.test.ts and
 * tests/e2e/claims.spec.ts) and the checks for a phone number, a street
 * address and placeholder text (src/content/surfaceRules.test.ts and
 * tests/e2e/surface.spec.ts). The unit tests read the files named below and
 * everything they import; the browser tests open each page at its path in
 * ROUTE_META and read it as a browser draws it.
 *
 * A page's words come from its own component, from everything that component
 * imports, and from the shell that draws the bar and the footer around it.
 * src/test/importWalk.ts follows the imports from the files named here, so a
 * module a page starts to import is read from that day on. A few files put
 * words in front of a reader without any page importing them; they are
 * listed below with the way their words get there.
 *
 * Keep this module free of imports. The Playwright suite loads it in Node,
 * outside Vite, and anything it imported would load there too: a module that
 * needs Vite or a browser to load would stop the suite.
 */

export interface ProfessionalPage {
  /** The page's key in ROUTE_META (src/app/routeMeta.ts). */
  key: "home" | "cv" | "transitAtlas" | "projects";
  /** The page's own component, as App.tsx loads it. */
  source: string;
  /**
   * What shows the page has been drawn, as a selector Playwright reads: the
   * last section on the page that has an id, or, on a page whose sections
   * have none, the heading of its last section. Each of these pages draws its
   * sections in one pass, so once this one is in the document the whole page
   * is.
   */
  ready: string;
}

export const PROFESSIONAL_PAGES: readonly ProfessionalPage[] = [
  { key: "home", source: "src/pages/Index.tsx", ready: "#contact" },
  { key: "cv", source: "src/pages/CVPage.tsx", ready: "#methods" },
  { key: "transitAtlas", source: "src/pages/TransitAtlasCaseStudy.tsx", ready: "#limits" },
  { key: "projects", source: "src/pages/ProjectsPage.tsx", ready: 'h2:text-is("Supporting work")' },
];

/** The shell around every page: the bar at the top and the footer. */
export const SHELL_SOURCE = "src/app/Layout.tsx";

/** Where a walk of the imports starts: the shell, then each page. */
export const PROFESSIONAL_ENTRY_FILES: readonly string[] = [
  SHELL_SOURCE,
  ...PROFESSIONAL_PAGES.map((page) => page.source),
];

export interface ExtraSource {
  path: string;
  /** How its words reach a reader of these pages. */
  why: string;
}

/**
 * Files whose words reach a reader of these pages although no page imports
 * them.
 *
 * The route table and the structured data are not here. Every page imports
 * src/app/routeMeta.ts and src/app/routeStructuredData.ts, so the walk finds
 * both, and build/stampRouteHeadsPlugin.ts copies their words into the static
 * pages without adding any of its own.
 */
export const PROFESSIONAL_EXTRA_FILES: readonly ExtraSource[] = [
  {
    path: "index.html",
    why: "Every page is served inside it. Its title and description tags are what a crawler and a link preview read before any script runs.",
  },
  {
    path: "src/content/cvPdf.ts",
    why: "Draws the CV as a PDF when the site is built. /cv links to the file and does not import the drawing.",
  },
  {
    path: "build/emitCvPdfPlugin.ts",
    why: "Writes that PDF, and sets the title, author and subject a PDF reader shows.",
  },
  {
    path: "scripts/generate-og-card.mjs",
    why: "Draws the image a link preview shows for the site, from words typed into the script.",
  },
  {
    path: "public/og-image.meta.json",
    why: "Holds the words on that image, and is served with the site.",
  },
];
