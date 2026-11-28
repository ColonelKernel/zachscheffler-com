import { ArrowDown, FileText } from "lucide-react";
import { Link } from "react-router-dom";

import { ROUTE_META } from "@/app/routeMeta";
import { buttonClasses } from "@/components/ui/button";
import { EVIDENCE_CARDS, leadingProof } from "@/content/evidence";
import { POSITIONING } from "@/content/positioning";
import { HOME_SECTIONS } from "@/content/siteNav";

/**
 * The first screen: who this is, what work he is looking for, and who the
 * earlier work was for.
 *
 * Text only, on the page's own background. The hero used to be a full-screen
 * photograph of a music studio with the headline set over it, which told a
 * hiring reader for a policy role the wrong thing first and pushed the work
 * below the fold. It is now short enough that the first piece of work starts
 * on the same screen.
 *
 * Every sentence comes from positioning.ts, except one: the line of proof
 * under the past clients. That is the first piece of selected work in one
 * sentence, with a link straight to the comparison behind it, so a reader who
 * goes no further than this screen has still been shown something checkable.
 * It is read from evidence.ts, and whichever piece is first there supplies it.
 *
 * Nothing here is written twice.
 */
const Hero = () => {
  const proof = leadingProof(EVIDENCE_CARDS);

  return (
    // pt-16 clears the fixed navigation bar, which is h-16.
    <section id="hero" className="scroll-mt-24 border-b border-border/60 bg-background pt-16">
      <div className="container mx-auto py-12 md:py-16">
        {/* Location and availability sit above the headline on purpose: a
            hiring visitor decides in seconds whether to keep reading, and
            nothing else on the page says this person is a candidate here. */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <p className="eyebrow">{POSITIONING.location}</p>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            {POSITIONING.availability}
          </span>
        </div>

        {/* The approved headline, in two tiers inside one heading: the role,
            then the subjects inside it. */}
        <h1 className="mt-6 max-w-5xl">
          <span className="block text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem]">
            {POSITIONING.role}
          </span>
          <span className="mt-3 block text-xl font-medium leading-snug tracking-tight text-muted-foreground md:text-2xl">
            {POSITIONING.focus}
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-foreground">
          {POSITIONING.supporting}
        </p>

        <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
          {POSITIONING.clients}
        </p>

        {proof && (
          <p
            data-hero-proof
            className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground"
          >
            <span className="font-medium text-foreground">Work sample: </span>
            {proof.text}{" "}
            <Link
              to={proof.link.to}
              className="whitespace-nowrap font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              {proof.link.label}
            </Link>
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={HOME_SECTIONS.evidence} className={buttonClasses({ size: "lg" })}>
            Selected work <ArrowDown size={16} aria-hidden="true" />
          </Link>
          <Link
            to={ROUTE_META.cv.path}
            className={buttonClasses({ variant: "secondary", size: "lg" })}
          >
            <FileText size={16} aria-hidden="true" /> CV
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;
