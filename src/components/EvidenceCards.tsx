import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import LabelledRows from "@/components/ui/LabelledRows";
import { cardClasses } from "@/components/ui/card";
import {
  EVIDENCE_CARDS,
  inOrder,
  partsOf,
  textOf,
  type EvidenceCard,
} from "@/content/evidence";
import { useFadeIn } from "@/hooks/useFadeIn";

/**
 * The selected work: the second thing on the home page, straight under the
 * headline.
 *
 * Each card answers the same five questions in the same order, so a reader
 * can compare two pieces of work without learning two layouts. What the cards
 * say is in content/evidence.ts; this file only draws them.
 *
 * The section keeps the id "evidence". The bar at the top, the hero button
 * and the atlas page all link to it.
 */

/** Whose work it was, in two words above the title. */
const PROVENANCE: Record<EvidenceCard["provenance"], string> = {
  independent: "Independent project",
  employment: "Paid work",
};

const Card = ({ card }: { card: EvidenceCard }) => (
  <article
    aria-labelledby={`${card.id}-title`}
    data-provenance={card.provenance}
    className={cardClasses({ padding: "none", flush: true }, "fade-up")}
  >
    <header className="px-5 pb-5 pt-6">
      <p className="eyebrow mb-3">{PROVENANCE[card.provenance]}</p>
      <h3 id={`${card.id}-title`} className="font-display text-xl font-semibold tracking-tight">
        {card.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.standing}</p>
    </header>

    <LabelledRows
      card={false}
      labels="narrow"
      className="border-y border-border"
      rows={partsOf(card).map(({ label, part }) => ({
        label,
        // A stated finding is the one line a reader came for, so it is set in
        // the page's main text colour. A part that is held back is not.
        value:
          label === "Finding" && "text" in part ? (
            <span className="text-foreground">{part.text}</span>
          ) : (
            textOf(part)
          ),
      }))}
    />

    <div className="flex flex-wrap gap-x-6 gap-y-3 px-5 py-4 text-sm">
      {card.links.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className="inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          {link.label} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      ))}
    </div>
  </article>
);

interface EvidenceCardsProps {
  /** Defaults to the site's own. A test passes its own to check the order. */
  cards?: readonly EvidenceCard[];
}

const EvidenceCards = ({ cards = EVIDENCE_CARDS }: EvidenceCardsProps) => {
  const ref = useFadeIn();

  return (
    <section
      id="evidence"
      aria-labelledby="evidence-title"
      className="section-padding-tight bg-background"
      ref={ref}
    >
      <div className="container mx-auto">
        <div className="fade-up mb-8 max-w-3xl">
          <h2 id="evidence-title" className="type-h1">
            Selected work
          </h2>
          {/* The five things named here are the five labels on every card,
              in the same order. A card may hold back its evidence or its
              finding, and then it prints the reason in that place. */}
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Each piece gives the decision it bears on, my role, the evidence, the finding and
            its limit. Where one of those cannot be shown, the card says why.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-2">
          {inOrder(cards).map((card) => (
            <Card key={card.id} card={card} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default EvidenceCards;
