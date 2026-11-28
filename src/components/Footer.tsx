import { Link } from "react-router-dom";

import { POSITIONING } from "@/content/positioning";
import { FOOTER_LINKS } from "@/content/siteNav";

/**
 * The footer: the same few ways onward at the end of every page.
 *
 * The links come from siteNav.ts, which the bar at the top reads too, so the
 * two agree. There is no music profile here and no link to the research site:
 * the owner asked for both to stay off this site's shared chrome until the
 * music site is live.
 *
 * This stays a plain <footer> with no <nav> inside it. On the tool pages a
 * test finds the CV link by looking inside <nav>, and a second CV link in a
 * second <nav> would make that lookup ambiguous.
 */
const linkClasses = "transition-colors hover:text-foreground";

const Footer = () => (
  <footer className="border-t border-border bg-background py-12">
    <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
      <div className="flex flex-col items-center md:items-start gap-1">
        <span className="font-display font-bold text-foreground">ZS</span>
        <span>{POSITIONING.location}</span>
      </div>

      {/* Wraps on a narrow screen instead of widening the page. */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        {FOOTER_LINKS.map((link) =>
          "to" in link ? (
            <Link key={link.label} to={link.to} className={linkClasses}>
              {link.label}
            </Link>
          ) : (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClasses}
            >
              {link.label}
            </a>
          ),
        )}
      </div>

      <p>© {new Date().getFullYear()} All rights reserved.</p>
    </div>
  </footer>
);

export default Footer;
