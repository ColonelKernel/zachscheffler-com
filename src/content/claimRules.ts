/**
 * The never-claim list, as checks.
 *
 * Zach's working plan of 27 November 2026 lists what this site must not claim:
 * fare implementation, formal budget authority, agency commissioning, causal
 * impacts, independent official forecasts, or a Title VI determination. The
 * headline describes work he is pursuing, so a seventh rule covers the
 * neighbouring mistake: wording that reads as employment at a transit agency.
 *
 * Each rule matches the shape of a sentence that makes the claim, not a word.
 * "Causal inference" and "Forecasting" are skills on the CV and stay legal;
 * "the fare cut caused ridership to rise" does not.
 *
 * A sentence that denies the claim passes ("no agency asked for it", "not a
 * Title VI determination"). Saying what the work is not is the honest version
 * of the same sentence, and the Limit line on each evidence card depends on it.
 *
 * This is a tripwire, not a proof. It catches the phrasings listed under
 * `mustCatch` and their close relatives; it cannot catch a claim worded in a
 * way nobody anticipated. The owner's read of the page is still the real check.
 *
 * Keep this module free of imports. The Playwright suite loads it by relative
 * path, where the "@/" alias does not resolve.
 */

export interface ClaimRule {
  id: string;
  /** What the rule forbids, in the owner's words. */
  forbids: string;
  /** Any one of these matching a sentence is a hit. */
  patterns: RegExp[];
  /** When set, the sentence must also match this for a hit to count. */
  requires?: RegExp;
  /** Sentences the rule has to catch. */
  mustCatch: string[];
  /** Sentences that sit close to the line and are fine. */
  mustPass: string[];
}

/** Bay Area operators and funders by name, plus the names of their fare products. */
const NAMED_AGENCY =
  "BART|Bay Area Rapid Transit|MTC|Metropolitan Transportation Commission|SFMTA|Muni|VTA|" +
  "AC Transit|Caltrain|SamTrans|Golden Gate Transit|SFCTA|WETA";

/** A named agency, or "an agency" / "the operator" / "agencies" in general. */
const ANY_AGENCY =
  `(?:${NAMED_AGENCY}|(?:an?|the|any|that|this|one|each|transit|public|regional)\\s+` +
  "(?:transit\\s+|public\\s+|regional\\s+)?(?:agency|operator|district)|agencies|operators)";

/** Verbs a CV bullet opens with when it claims delivery. */
const DELIVERY_VERB =
  "implement(?:ed|ing)|launch(?:ed|ing)|roll(?:ed|ing) out|deploy(?:ed|ing)|administer(?:ed|ing)|" +
  "design(?:ed|ing)|restructur(?:ed|ing)|introduc(?:ed|ing)|deliver(?:ed|ing)|led|managed|ran";

/** Transit outcomes a causal sentence would be about. */
const OUTCOME =
  /\b(?:ridership|boardings|riders|trips|fares?|fare revenue|revenue|recovery|mode share|transit use|service levels?)\b/i;

export const CLAIM_RULES: ClaimRule[] = [
  {
    id: "fare-implementation",
    forbids: "fare implementation",
    patterns: [
      // First person, or a bullet that opens with the verb.
      new RegExp(`(?:^|\\b(?:I|we|my|our)\\b[^.;:]{0,40})\\b(?:${DELIVERY_VERB})\\b[^.;:]{0,60}\\bfares?\\b`, "i"),
      /\bfare\s+(?:implementation|roll-?out|launch)\b/i,
    ],
    mustCatch: [
      "I implemented a fare-capping pilot for the agency.",
      "Designed and launched the new fare structure.",
      "Led fare implementation across three operators.",
    ],
    mustPass: [
      "Transportation policy analyst | Transit fares, access, and performance",
      "Before an agency sets ridership assumptions for its fare and service plans, how far has its rail ridership recovered?",
      "Nothing on this site is fare implementation.",
    ],
  },
  {
    id: "budget-authority",
    forbids: "formal budget authority",
    patterns: [
      /\bbudget(?:ary)?\s+authority\b/i,
      /(?:^|\b(?:I|we)\b[^.;:]{0,40})\b(?:managed|oversaw|controlled|owned|held|administered|approved|allocated|set)\b[^.;:]{0,40}\bbudgets?\b/i,
      /\b(?:responsible|accountable)\s+for\b[^.;:]{0,40}\bbudgets?\b/i,
      /\$\s?\d[\d.,]*\s?(?:k|m|mm|bn|million|billion)?\s+(?:annual\s+|operating\s+|capital\s+|program(?:me)?\s+)?budget\b/i,
    ],
    mustCatch: [
      "Managed a $4 million operating budget.",
      "I held budget authority for the program.",
      "Responsible for the division's capital budget.",
    ],
    mustPass: [
      "I use public data to help agencies understand who benefits, what a policy costs, and what to measure next.",
      "Managed and supervised 14 field teams across two provinces.",
      "Agencies publish their budgets, and I read them as public data.",
    ],
  },
  {
    id: "agency-commissioning",
    forbids: "agency commissioning",
    patterns: [
      new RegExp(
        `\\b(?:commissioned|requested|contracted|sponsored|funded|adopted|endorsed|approved|ordered|asked for)\\s+by\\s+(?:the\\s+)?${ANY_AGENCY}\\b`,
        "i",
      ),
      new RegExp(
        `\\b${ANY_AGENCY}\\b[^.;:]{0,30}\\b(?:commissioned|requested|contracted|sponsored|hired|engaged|asked|adopted|endorsed)\\b`,
        "i",
      ),
      new RegExp(
        `\\b(?:prepared|produced|built|written|developed|delivered|conducted|completed)\\s+(?:for|on behalf of)\\s+(?:the\\s+)?(?:${NAMED_AGENCY})\\b`,
        "i",
      ),
    ],
    mustCatch: [
      "This analysis was commissioned by BART.",
      "MTC asked me to compare transfer discounts.",
      "Prepared for SFMTA's fare team.",
      "The comparison was requested by a transit agency.",
    ],
    mustPass: [
      "Independent project on public data; no agency asked for it.",
      "I use public data, program evaluation, and maps to help agencies understand who benefits.",
      "Funded by the Robert Wood Johnson Foundation.",
      "BART carried 48.5% of its 2019 rail boardings.",
      "Assembled from OpenStreetMap and open agency data.",
    ],
  },
  {
    id: "transit-agency-employment",
    forbids: "employment at a transit agency",
    patterns: [
      new RegExp(
        "\\b(?:work(?:ed|ing|s)?|employed|staff(?:ed)?|served|serving|position|role|job|analyst|planner|" +
          "intern(?:ed|ship)?|consultant|contractor|joined|hired)\\b[^.;:|]{0,25}\\b(?:at|for|with|by|to)\\s+(?:the\\s+)?" +
          `(?:${NAMED_AGENCY}|an?\\s+transit\\s+(?:agency|operator|district)|the\\s+transit\\s+(?:agency|operator|district))\\b`,
        "i",
      ),
    ],
    mustCatch: [
      "Transportation policy analyst at BART.",
      "I worked for SFMTA on fare policy.",
      "Consultant to a transit agency on rider access.",
    ],
    mustPass: [
      "Transportation policy analyst | Transit fares, access, and performance",
      "BART carried 48.5% (61.8M against 127.6M).",
      "The federal count runs higher than BART's own published ridership.",
      "This describes work I am pursuing, not a role at a transit agency.",
    ],
  },
  {
    id: "causal-impact",
    forbids: "causal impacts",
    requires: OUTCOME,
    patterns: [
      /\bcaus(?:e|es|ed|ing)\b/i,
      /\b(?:led|leads|leading)\s+to\b/i,
      /\bresult(?:s|ed|ing)?\s+in\b/i,
      /\b(?:drove|drives|driven\s+by)\b/i,
      /\b(?:due\s+to|because\s+of|thanks\s+to|as\s+a\s+result\s+of|attributable\s+to)\b/i,
      /\b(?:the\s+)?(?:effect|impact)s?\s+of\b[^.;:]{0,60}\bon\b/i,
      /\b(?:increas|rais|boost|reduc|lower|cut)(?:es|ed|ing|s)\s+(?:ridership|boardings|fare revenue|revenue)\b/i,
    ],
    mustCatch: [
      "The fare cut caused ridership to rise.",
      "Service cuts led to lower ridership.",
      "BART's slow recovery is due to remote work.",
      "The impact of fare capping on ridership was 12%.",
      "Free transfers increased ridership on the corridor.",
    ],
    mustPass: [
      "A description, not an explanation.",
      "Causal inference",
      "Line openings are not controlled for.",
      "Systems with more stations report higher ridership.",
      "Ridership scales sublinearly with population.",
      "I led the data strategy practice.",
      "Nothing here says what caused the gap in ridership.",
    ],
  },
  {
    id: "official-forecast",
    forbids: "independent official forecasts",
    patterns: [
      /\b(?:official|independent|agency|adopted|budget)\s+(?:ridership\s+|revenue\s+|fare\s+|demand\s+)?(?:forecasts?|projections?)\b/i,
      /\b(?:I|we)\s+(?:forecast(?:ed)?|project(?:ed)?|predict(?:ed)?)\b[^.;:]{0,40}\b(?:ridership|revenue|fares?|demand|boardings)\b/i,
      /\b(?:forecast(?:ed|s)?|projected|predicted)\s+(?:ridership|revenue|fare revenue|demand|boardings)\b/i,
      /\b(?:ridership|revenue|demand|boardings)\s+(?:forecasts?|projections?)\b/i,
    ],
    mustCatch: [
      "My independent ridership forecast shows recovery by 2028.",
      "I forecast fare revenue under three scenarios.",
      "Official forecasts of ridership through 2030.",
      "Ridership projections for the extension.",
    ],
    mustPass: [
      "Forecasting",
      "Statistical modeling",
      "What to measure next.",
      "Before an agency sets ridership assumptions for its fare and service plans.",
      "This is not a ridership forecast.",
    ],
  },
  {
    id: "title-vi",
    forbids: "a Title VI determination",
    patterns: [
      /\bTitle\s+(?:VI|6)\b/i,
      /\bdisparate[-\s]impact\b/i,
      /\bdisproportionate\s+burden\b/i,
      /\b(?:fare|service)\s+equity\s+(?:analysis|determination|finding|assessment)\b/i,
    ],
    mustCatch: [
      "A Title VI equity analysis of the fare change.",
      "The change imposes a disparate impact on low-income riders.",
      "Fare equity analysis for the proposed increase.",
    ],
    mustPass: [
      "This is not a Title VI determination.",
      "Who benefits, what a policy costs, and what to measure next.",
      "Fare affordability and rider access.",
    ],
  },
];

/**
 * Sentences allowed through by exact text, each with the reason.
 *
 * Empty on purpose. An entry here is a decision the owner made about one
 * sentence; claims.test.ts fails when an entry's text no longer appears in the
 * scanned sources, so none can outlive the sentence it was written for.
 */
export const CLAIM_EXCEPTIONS: Array<{ rule: string; text: string; why: string }> = [];

/** A word that turns a claim into its denial when it comes first. */
const NEGATOR =
  /\b(?:no|not|never|without|neither|nor|cannot|nothing|none)\b|n['’]t\b/i;

export interface ClaimHit {
  rule: string;
  forbids: string;
  sentence: string;
}

/**
 * Splits prose into sentences.
 *
 * `wrapped` is for source files, where a line break is only a line wrap and a
 * sentence runs across several of them. Rendered text is the opposite: a line
 * break there is a block boundary, and two headings must not be read as one
 * sentence.
 */
export function sentences(text: string, { wrapped = false }: { wrapped?: boolean } = {}): string[] {
  const blocks = wrapped ? [text] : text.split(/[\n\r]+/);
  const out: string[] = [];
  for (const block of blocks) {
    const flat = block.replace(/\s+/g, " ").trim();
    if (!flat) continue;
    for (const part of flat.split(/(?<=[.!?])["'”’)]*\s+(?=["'“‘(]*[A-Z0-9])/)) {
      const sentence = part.trim();
      if (sentence) out.push(sentence);
    }
  }
  return out;
}

function hitIn(rule: ClaimRule, sentence: string): boolean {
  if (rule.requires && !rule.requires.test(sentence)) return false;
  for (const pattern of rule.patterns) {
    const match = pattern.exec(sentence);
    if (!match) continue;
    // A negator anywhere up to the end of the match makes this a denial.
    if (NEGATOR.test(sentence.slice(0, match.index + match[0].length))) continue;
    return true;
  }
  return false;
}

/** Every sentence in `text` that makes a claim on the never-claim list. */
export function findClaims(text: string, options: { wrapped?: boolean } = {}): ClaimHit[] {
  const hits: ClaimHit[] = [];
  for (const sentence of sentences(text, options)) {
    for (const rule of CLAIM_RULES) {
      if (!hitIn(rule, sentence)) continue;
      const excused = CLAIM_EXCEPTIONS.some(
        (exception) => exception.rule === rule.id && sentence.includes(exception.text),
      );
      if (!excused) hits.push({ rule: rule.id, forbids: rule.forbids, sentence });
    }
  }
  return hits;
}

/**
 * Turns a source file into something close to the prose it renders: comments
 * out, JSX tags and `{" "}` spacers out, whitespace collapsed.
 *
 * The line-comment pattern needs whitespace or punctuation before the slashes
 * so that the "//" in "https://" is not read as the start of a comment, which
 * would hide the rest of that line from the scan.
 */
export function proseOf(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|[\s;{}(),])\/\/[^\n]*/g, "$1")
    .replace(/\{\s*["'`]\s*["'`]\s*\}/g, " ")
    .replace(/<\/?[A-Za-z][^<>]*>/g, " ")
    .replace(/\\u2014/g, "—")
    .replace(/&(?:rsquo|lsquo);/g, "'")
    .replace(/&(?:rdquo|ldquo);/g, '"')
    .replace(/&(?:ndash|mdash);/g, "—")
    .replace(/&amp;/g, "&");
}
