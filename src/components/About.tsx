import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { useFadeIn } from "@/hooks/useFadeIn";
import { ROUTE_META } from "@/app/routeMeta";

/**
 * About, in one paragraph.
 *
 * It says the one thing no other part of the page says: how a policy degree
 * and fieldwork turned into someone who also writes the software, and the
 * habit that carried over, plus the transportation research and the transit
 * work under way now, as the LinkedIn About (Dec 2026) tells it. The roles,
 * dates and education are on the CV, one link away, and are not repeated here.
 *
 * The last sentence is the only mention of music on the home page, and it
 * holds the only links from this page to the music page, the instruments and
 * the project list. That is deliberate: those pages stay on the site, out of
 * the navigation, behind one clause.
 */
const linkClass =
  "text-foreground underline underline-offset-4 transition-colors hover:text-primary";

const About = () => {
  const ref = useFadeIn();

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="section-padding-tight border-y border-border/60 bg-secondary/50"
      ref={ref}
    >
      <div className="container mx-auto">
        <div className="fade-up max-w-2xl">
          <h2 id="about-title" className="type-h1 mb-6">
            About
          </h2>

          <p className="leading-relaxed text-muted-foreground">
            I came to data work through public policy: an M.P.P. at UCLA in transportation and
            urban development, field research for the World Bank in Peru, and computational social
            science at NORC, where I wrote the scrapers for a USAID country strategy. At the UCLA
            Institute of Transportation Studies I collected time-use data from Uber, Lyft and taxi
            drivers and studied how ride-hail uses the curb on Melrose Avenue. I learned to build
            software because the analysis kept needing it. The habit I carry into transit
            work is deciding what a number means before trusting it, and saying so when it turns
            out not to mean that. On the transit atlas, that cost me the result I wanted. Now I am
            building a Bay Area GTFS database from 511 open data and testing whether a small delay
            makes late-shift BART and AC Transit trips home infeasible. I also
            make music and write software for it: the music is{" "}
            <Link to={ROUTE_META.work.path} className={linkClass}>
              on its own page
            </Link>
            , the{" "}
            <Link to={ROUTE_META.toolsIndex.path} className={linkClass}>
              browser instruments
            </Link>{" "}
            can be played here, and the rest is listed under{" "}
            <Link to={ROUTE_META.projects.path} className={linkClass}>
              all projects
            </Link>
            .
          </p>

          <Link
            to={ROUTE_META.cv.path}
            className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary"
          >
            Full CV <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default About;
