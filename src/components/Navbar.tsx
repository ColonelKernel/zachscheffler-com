import { useEffect, useState } from "react";
import { Github, Linkedin, Menu, X, type LucideIcon } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";

import { ROUTE_META } from "@/app/routeMeta";
import { NAV_LINKS, SITE_PROFILES, sectionOf, type ProfileKey } from "@/content/siteNav";
import { TOOL_NAV_LINKS } from "@/content/tools";
import { cn } from "@/lib/utils";

/**
 * The bar at the top of every page.
 *
 * What it lists, and in what order, is in content/siteNav.ts: the selected
 * work, About, the CV and Contact, then two profile icons. The desktop row and
 * the phone menu both draw that one list, so they cannot differ.
 *
 * Three of the four lead to a section of the home page. They are router links,
 * not plain "#section" anchors, so they work from any page, and
 * app/useHashScroll.ts takes the reader to the section when they arrive.
 */

/** The animated underline every non-CTA desktop link carries. */
const Underline = ({ active }: { active: boolean }) => (
  <span
    className={cn(
      "absolute -bottom-0.5 left-0 h-px w-full origin-left bg-current transition-transform duration-200 ease-out",
      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
    )}
  />
);

/** The drawing for each profile. Which profiles, and their addresses, are in siteNav.ts. */
const PROFILE_ICON: Record<ProfileKey, LucideIcon> = {
  github: Github,
  linkedin: Linkedin,
};

/** The home-page sections the bar links to, in the order they sit on the page. */
const SECTION_IDS = NAV_LINKS.map((link) => sectionOf(link.to)).filter(
  (id): id is string => id !== null,
);

/** How far short of its landing line a section may be and still count as reached. */
const SECTION_SLACK_PX = 8;

/** The reader has scrolled once the page has moved this far. */
const SCROLLED_PX = 40;

const pixels = (value: string) => Number.parseFloat(value) || 0;

/**
 * The section of the home page the reader is in, or null above the first one.
 *
 * A link to a section scrolls its top edge to a fixed line below the bar: the
 * page's scroll padding plus the section's own scroll margin, both set in
 * index.css. A section counts as reached once its top edge is at that line.
 * This used to compare against a number typed in here, 140, while the
 * stylesheet's two offsets added up to 160. So a reader who followed the
 * "About" link arrived with the link before it still marked.
 *
 * The last section can be too short to ever reach the line. At the very end
 * of the page it is the one being read.
 */
function currentSection(): string | null {
  const pagePadding = pixels(getComputedStyle(document.documentElement).scrollPaddingTop);
  let reached: string | null = null;
  let last: string | null = null;

  for (const id of SECTION_IDS) {
    const section = document.getElementById(id);
    if (!section) continue;
    last = id;
    const landingLine = pagePadding + pixels(getComputedStyle(section).scrollMarginTop);
    if (section.getBoundingClientRect().top <= landingLine + SECTION_SLACK_PX) reached = id;
  }

  const atEnd =
    window.scrollY > SCROLLED_PX &&
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  return atEnd ? last : reached;
}

/**
 * The way back out of a subnav.
 *
 * On the tool pages and the analytics page this bar swaps the site's links
 * for that area's own, and the tool pages have no link of their own in the
 * page body. Six of twenty routes could not reach the CV except through the
 * wordmark. The subnav stays; it just no longer traps anyone.
 */
const SUBNAV_ESCAPE = [
  { to: ROUTE_META.projects.path, label: "Projects" },
  { to: ROUTE_META.cv.path, label: "CV" },
];

const Navbar = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const isToolsRoute = location.pathname.startsWith(ROUTE_META.toolsIndex.path);
  const isAnalyticsRoute = location.pathname === ROUTE_META.musicAnalytics.path;
  const isHomePage = location.pathname === ROUTE_META.home.path;

  useEffect(() => {
    if (!isHomePage) {
      setScrolled(true);
      setActiveSection(null);
      return;
    }

    const updateNavigationState = () => {
      setScrolled(window.scrollY > SCROLLED_PX);
      setActiveSection(currentSection());
    };

    // rAF-throttle: finding the current section reads each section's position,
    // which forces layout, so coalesce it to at most once per frame.
    let ticking = false;
    let rafId = 0;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      rafId = requestAnimationFrame(() => {
        updateNavigationState();
        ticking = false;
      });
    };

    updateNavigationState();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateNavigationState);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateNavigationState);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isHomePage]);

  /**
   * Whether a link is where the reader is now, and how to say so to a screen
   * reader: a section of this page is a "location", another page is a "page".
   */
  const stateOf = (to: string) => {
    const section = sectionOf(to);
    const active = section ? isHomePage && activeSection === section : location.pathname === to;
    const current = active ? (section ? ("location" as const) : ("page" as const)) : undefined;
    return { active, current };
  };

  const renderSiteLinks = () =>
    NAV_LINKS.map((link) => {
      const { active, current } = stateOf(link.to);

      if (link.cta) {
        return (
          <Link
            key={link.to}
            to={link.to}
            aria-current={current}
            className={cn(
              "inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              active
                ? "border-foreground/40 text-foreground"
                : "border-border text-foreground hover:border-foreground/40 hover:bg-secondary/60",
            )}
          >
            {link.label}
          </Link>
        );
      }

      return (
        <Link
          key={link.to}
          to={link.to}
          aria-current={current}
          className={cn(
            "group relative px-0.5 py-1.5 text-sm font-medium transition-colors",
            active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {link.label}
          <Underline active={active} />
        </Link>
      );
    });

  const renderToolLinks = () =>
    TOOL_NAV_LINKS.map((link) => (
      <NavLink
        key={link.to}
        to={link.to}
        end={link.end}
        className={({ isActive }) =>
          cn(
            "group relative text-sm font-medium transition-colors px-0.5 py-1.5",
            isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )
        }
      >
        {({ isActive }) => (
          <>
            {link.label}
            <Underline active={isActive} />
          </>
        )}
      </NavLink>
    ));

  const renderAnalyticsNav = () => (
    <>
      <Link
        to={ROUTE_META.home.path}
        className="group relative text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-0.5 py-1.5"
      >
        Home
      </Link>
      <span className="text-sm font-medium text-foreground px-0.5 py-1.5">Analytics</span>
    </>
  );

  const renderSubnavEscape = () => (
    <div className="flex items-center gap-5 border-l border-border pl-4">
      {SUBNAV_ESCAPE.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {link.label}
        </Link>
      ))}
    </div>
  );

  /** The same escape, in the mobile sheet. @see SUBNAV_ESCAPE */
  const renderMobileSubnavEscape = () => (
    <div className="mt-2 space-y-2 border-t border-border pt-3">
      {SUBNAV_ESCAPE.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          onClick={() => setMenuOpen(false)}
          className="block rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
        >
          {link.label}
        </Link>
      ))}
    </div>
  );

  const renderProfileIcons = (size: number) =>
    SITE_PROFILES.map((profile) => {
      const Icon = PROFILE_ICON[profile.key];
      return (
        <a
          key={profile.key}
          href={profile.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-foreground"
          aria-label={profile.label}
        >
          <Icon size={size} />
        </a>
      );
    });

  return (
    // The two backgrounds give their opacity in brackets on purpose. Tailwind
    // writes no rule for a step that is not on its scale, and 88 and 96 are
    // not: written the short way, they left the bar and the phone menu with no
    // background at all. src/app/tailwindOpacity.test.ts holds the line.
    <nav
      aria-label="Main"
      className={cn(
        "fixed left-0 right-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-200 ease-out",
        scrolled
          ? "border-b border-border bg-background/[0.88] backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between">
        {/* The wordmark is the way home. On the home page itself the address
            does not change, so nothing would move the reader: take them to the
            top, which is what the old "Home" link did. */}
        <Link
          to={ROUTE_META.home.path}
          onClick={() => {
            if (isHomePage) window.scrollTo({ top: 0, left: 0 });
          }}
          className="font-display text-lg font-bold tracking-tight text-foreground"
        >
          ZS
        </Link>

        {/* Desktop nav starts at lg, not md. When this row held eight links,
            768–1023px was tight enough that the longest wrapped to two lines.
            The tool pages still put seven links here, so that range keeps the
            menu. */}
        <div className="hidden items-center gap-6 whitespace-nowrap lg:flex">
          {isToolsRoute
            ? renderToolLinks()
            : isAnalyticsRoute
              ? renderAnalyticsNav()
              : renderSiteLinks()}

          {(isToolsRoute || isAnalyticsRoute) && renderSubnavEscape()}

          <div className="ml-2 flex items-center gap-3 border-l border-border pl-4">
            {renderProfileIcons(16)}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          className="rounded-xl border border-border/70 bg-background/70 p-2 text-foreground lg:hidden"
          aria-expanded={menuOpen}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="site-menu"
          className="border-b border-border bg-background/[0.96] px-6 pb-6 pt-2 backdrop-blur-xl lg:hidden"
        >
          <div className="space-y-2">
            {isToolsRoute ? (
              <>
                {TOOL_NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "block rounded-2xl px-4 py-3 text-sm font-medium",
                        isActive
                          ? "bg-secondary text-foreground"
                          : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                {renderMobileSubnavEscape()}
              </>
            ) : isAnalyticsRoute ? (
              <>
                <Link
                  to={ROUTE_META.home.path}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                >
                  Home
                </Link>
                <div className="block rounded-2xl px-4 py-3 text-sm font-medium bg-secondary text-foreground">
                  Analytics
                </div>
                {renderMobileSubnavEscape()}
              </>
            ) : (
              NAV_LINKS.map((link) => {
                const { active, current } = stateOf(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    aria-current={current}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "block rounded-2xl px-4 py-3 text-sm font-medium",
                      link.cta && "border border-border",
                      active
                        ? "bg-secondary text-foreground"
                        : link.cta
                          ? "text-foreground hover:bg-secondary/70"
                          : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })
            )}
          </div>

          <div className="mt-4 flex items-center gap-4 border-t border-border pt-4">
            {renderProfileIcons(18)}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
