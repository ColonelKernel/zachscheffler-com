import type { ReactNode } from "react";

import { cardClasses } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * A list of labelled rows: the label on the left, what it says on the right,
 * one above the other on a phone.
 *
 * The case-study pages draw their "at a glance" block with this, and the
 * selected work on the home page draws each card's five parts with it. It was
 * written out inside CaseStudyLayout, where a value could only be a string;
 * here a value is any content, so a row can carry a link or say that
 * something is not published.
 */
export interface LabelledRow {
  label: string;
  value: ReactNode;
}

interface LabelledRowsProps {
  rows: readonly LabelledRow[];
  /** How much room the labels get: `wide` on a full page, `narrow` inside a card. */
  labels?: "wide" | "narrow";
  /** Draws the rows as a card of their own. Off when they sit inside one. */
  card?: boolean;
  className?: string;
}

const COLUMNS = {
  wide: "sm:grid-cols-[10rem_1fr]",
  narrow: "sm:grid-cols-[6.5rem_1fr]",
} as const;

const LabelledRows = ({ rows, labels = "wide", card = true, className }: LabelledRowsProps) => (
  <dl
    className={cn(
      card && cardClasses({ padding: "none", flush: true }),
      "divide-y divide-border",
      className,
    )}
  >
    {rows.map((row) => (
      <div key={row.label} className={cn("grid gap-1 px-5 py-4 sm:gap-6", COLUMNS[labels])}>
        <dt className="text-sm font-medium text-foreground">{row.label}</dt>
        <dd className="text-sm leading-relaxed text-muted-foreground">{row.value}</dd>
      </div>
    ))}
  </dl>
);

export default LabelledRows;
