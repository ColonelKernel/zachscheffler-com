/**
 * Claims this site must never make, as sentence checks.
 *
 * There are seven. The site must not claim fare implementation, formal budget
 * authority, agency commissioning, causal impacts, independent official
 * forecasts or a Title VI determination. The seventh covers the neighbouring
 * mistake: wording that reads as a job at a transit agency. The headline names
 * the work I am looking for, not a job title held at a transit agency.
 *
 * What a rule is. Each rule is a list of patterns for the shape of a sentence
 * that makes the claim: who did what, to what, for whom. No rule fires on a
 * word or a term alone. "Causal inference", "Forecasting", "Title VI" and
 * "budget oversight" are words a page can use; "the fare cut caused ridership
 * to rise" is a claim. A term counts only where a line is nothing but a label
 * for it ("Fare equity analysis for the proposed increase"), never where a
 * sentence goes on to say something about it ("A Title VI analysis is required
 * before a fare change").
 *
 * Whose claim. Most patterns need the claim to be mine: a subject of "I" or
 * "we", my name ("Zach Scheffler, who worked at ..." too), "my" or "our"
 * something, "it was my job to"; or a line that opens with its verb, the way a
 * CV bullet does. An aside in commas or in brackets may stand between the
 * subject and its verb: "Zach Scheffler (he/him) worked at ...". Meta
 * descriptions and structured data speak of me in the third person, so "he"
 * and "his" count as me wherever they stand, "his" work as my work, unless
 * somebody else comes before them in the sentence. Somebody else is "I", "me",
 * "my", "we", "us" or "our" (a sentence that calls me "I" means another man by
 * "he"); "she" or "her"; "someone"; a verb of saying, thinking or thanks
 * ("told", "says", "thinks", "according to", "thanks to"); or one person named
 * by a job or a relation after "a", "the", "another" or a possessive ("a
 * planner", "the analyst", "BART's planner") where a subject stands: at the
 * start of a sentence or a clause, or after "by", "to" or "from". Not the
 * object of a verb or of another preposition, and not a job of mine: "if you
 * need a fare analyst, he ...", "writes for the analyst who sets a fare; he
 * ...", "Zach worked as a planner; he ...". So "a planner told me he worked at
 * BART" is the planner's. A person named only by name, or by a title and a
 * name ("Dr. Lee", "Mayor Lee"), is not somebody else to these rules: "Sam Lee
 * checked the counts; he worked at BART" is read as my claim. Nor is a
 * description with "a" or "an" that opens the sentence and that "he" closes:
 * in "A policy analyst, he studies fares; his two years at BART ..." both are
 * me, and the claim is read from "he", so "A planner with no agency
 * background, he worked at BART" makes it. A job in such a description is mine
 * as well ("A former BART planner, he now studies fares"), unless he is quoted
 * or the sentence goes on to speak as "I": "A planner at VTA, he says, ...", "A
 * former BART planner, he read my draft". "The agency launched a fare cap",
 * "the regional plan forecasts ridership" and "my grandfather worked for
 * SEPTA" say nothing about me, and neither does a line shaped like a bullet
 * that is really a sentence about fares: "Lower fares would cost BART $40
 * million". Where a verb is also the everyday verb of analysis ("built",
 * "wrote", "ran", "handled"), its object decides: "I built the fare-capping
 * pilot" is a claim, "I built a table of fares" or "a fare-capping explainer"
 * is not. The causal patterns need no subject: a cause stated by anyone is a
 * claim, unless it is put as a hope, an expectation, an assumption or a
 * question, whoever holds it ("I hope fare capping boosts ridership", "whether
 * a cap would raise ridership"), or reported as somebody else's finding or
 * belief ("most studies find that lower fares increase ridership"). A finding,
 * a belief or a statement of mine is not such a view: "I found that fare
 * capping raised ridership by 8%" claims the cause. Nor is a cost set out on a
 * stated basis a cause: "a daily cap would reduce fare revenue by about $12
 * million a year, holding ridership at 2025 levels".
 *
 * Agencies. The commissioning and employment rules have to know an agency when
 * they see one. AGENCY_NAMES lists them by hand: the Bay Area operators and
 * funders; every agency in the site's own rail comparison, by the name a rider
 * uses and by its federal name; the other agencies in the federal dataset that
 * meet the comparison's rule, by their federal names and by the names riders
 * use where those stand alone; and a few large operators besides. A name of the
 * usual institutional form, such as "San Francisco County Transportation
 * Authority", counts too. Names match as written or in capitals, so "metro
 * transit systems", "sound transit policy" and "cats" are not agencies. Each
 * name is replaced by NAMED before the patterns run, so a pattern says "an
 * agency by name" in one word. An agency's own things are not a job or a
 * client: "I worked with BART's 2019 and 2025 totals" names data, while "a
 * planner at SFMTA's fare programs office" names a job.
 *
 * Denials. A negator denies a claim when it comes before the claim's words in
 * the same clause, or inside them: "no agency asked for it", "this was not
 * commissioned by BART". A clause ends at a stop (not the one in "U.S."), a
 * semicolon, "but", a dash that opens no aside, a comma before "I", "we", "he",
 * "my", "our" or "Zach" ("..., I implemented", "..., and Zach set"), the comma
 * that closes an opening phrase ("Though no evaluation was done, ..."), and in
 * source at a quotation mark that opens or closes a string. Any other comma
 * leaves the clause whole, so "not requested, commissioned or funded by BART"
 * is one denial (and "No agency asked, BART commissioned this comparison"
 * passes, one of the limits below). Nor does a quotation mark that follows a
 * word inside a sentence end one: 'I have never held a title like "fare analyst
 * at BART"' is one denial in either mode. A colon ends one too, except straight
 * after a bare denial ("What this is not: a ridership forecast"). A pair of
 * dashes sets an aside apart, and so does a contrast between commas: "Remote
 * work, not fares, drove the drop" claims a cause. A denial straight after the
 * claim's words counts as well: "Budget authority: none", "the reasons behind
 * it are not something this table can show". Some phrases open with a negator
 * and deny nothing: "not only", "no doubt", "not surprisingly", "none other
 * than", "didn't just". A forecast can be made in the negative ("ridership
 * won't recover until 2035"), so a negator inside a forecast's own words does
 * not deny it. A question asserts nothing and is not read.
 *
 * Asks. The employment rule reads words of looking for work ("looking for",
 * "open to", "my goal is", "Next:") as an ask: the role or employer that
 * follows closely, in the same clause, is one I am seeking. Nothing that
 * reports the past may stand between them, and the claim's own words must not
 * report a job held: "open to new roles after my time at SFMTA", "looking for a
 * role like the one I held at BART" and "I want to say that I worked at BART"
 * each still state a job.
 *
 * Source files. Read as source, a file is one run of text with code between its
 * strings. In that mode a sentence also ends at a closing quotation mark
 * followed by a comma, bracket or brace, and at a blank line, and a clause
 * ends at any quotation mark with code on its outer side (`open ? "Not public"
 * : "Commissioned by BART"`), so that one string's denial cannot cover the
 * next string's claim. proseOf() ends a sentence at each block element, and
 * keeps the copy a component passes as a prop (a heading in title=, an
 * aria-label) as a sentence of its own.
 *
 * What the rules cannot do. They read one sentence at a time, so they miss a
 * claim split across two sentences, or made by layout alone: a job title on one
 * line and an employer on the next. claims.test.ts covers that one case by
 * checking the CV's employer and client fields, and the home page's line of
 * past clients, for agency names. They know the agencies listed here and names
 * of the usual form, and no others. They do not understand a sentence: a claim
 * in a wording nobody thought of passes, and so does one put as a question, or
 * one that sits in the same clause as an unrelated "no" or "not": "No agency
 * asked, BART commissioned this comparison". A description that opens the
 * sentence is mine only when "he", my name, "I" or "we" closes it: "An
 * economist by training, his budget was ..." passes. Nor do they know who
 * "he" is when somebody else is named only by name or by a title and a name,
 * in the same sentence or the one before, or by a relation in a description
 * that opens the sentence: "Sam Lee checked the counts; he worked at BART",
 * "Sam Lee checked my counts. He worked at BART." and "A colleague, he worked
 * at BART" are all read as mine. A false alarm on a credit line is the safe
 * side for this check. In source, a straight quotation mark or a
 * backtick straight after a bracket, a colon or a comma reads as the start of
 * a string, so it ends the clause there:
 * '<p>I have never held a title ("fare analyst at BART").</p>' is one denial
 * rendered but a claim in source. Curly quotes, or a word before the quote,
 * keep it one denial in both.
 * This is a tripwire, not a proof. A person's read of the page is still the
 * real check.
 *
 * Keep this module free of imports. The Playwright suite loads it in Node,
 * outside Vite, and anything it imported would load there too: a module that
 * needs Vite or a browser to load would stop the suite.
 */

export interface ClaimRule {
  id: string;
  /** What the rule forbids, as the never-claim list words it. */
  forbids: string;
  /**
   * Any one of these matching a sentence is a hit, unless the sentence denies
   * it (see excused() below). They run on the sentence after each agency name
   * in it has been replaced by NAMED.
   */
  patterns: RegExp[];
  /** When set, the sentence must also match this for a hit to count. */
  requires?: RegExp;
  /**
   * Words of asking for something. They excuse a match they govern: one that
   * follows them closely in the same clause, with nothing between them that
   * reports the past, and no job held in the match's own words.
   */
  excusedBy?: RegExp;
  /** Sentences the rule has to catch. */
  mustCatch: string[];
  /** Sentences that sit close to the line and are fine. */
  mustPass: string[];
}

/**
 * Transit agencies the rules know by name.
 *
 * A name is written as far as it stays distinctive: "Valley Metro" also covers
 * "Valley Metro Rail, Inc.", and "City of Charlotte" covers the federal "City
 * of Charlotte North Carolina". A leading "The" is left off; the patterns
 * allow one.
 *
 * "Metro" on its own is not here. It is too common a word, in "Paris Metro"
 * and "201 metro, light-rail and tram systems", to stand for the St. Louis
 * operator. "Metro Transit", "LA Metro", "Houston METRO", "Valley Metro" and
 * "Metro (Bi-State)" are.
 */
const AGENCY_NAMES: readonly string[] = [
  // Bay Area operators and funders.
  ...["BART", "Bay Area Rapid Transit", "San Francisco Bay Area Rapid Transit District"],
  ...["Muni", "SFMTA", "San Francisco Municipal Transportation Agency", "City and County of San Francisco"],
  ...["VTA", "Santa Clara Valley Transportation Authority"],
  ...["MTC", "Metropolitan Transportation Commission"],
  ...["AC Transit", "Caltrain", "SamTrans", "Golden Gate Transit", "SFCTA", "WETA"],

  // The rest of the rail comparison, RECOVERY_ROWS in atlasFacts.ts. One
  // system to a line: the name a rider uses, a shorter form where there is
  // one, and the name the federal dataset gives.
  ...["MARTA", "Metropolitan Atlanta Rapid Transit Authority"],
  ...["MTA Maryland", "Maryland Transit Administration"],
  ...["MBTA", "Massachusetts Bay Transportation Authority"],
  ...["CATS", "City of Charlotte"],
  ...["CTA", "Chicago Transit Authority"],
  ...["DART", "Dallas Area Rapid Transit"],
  ...["RTD", "Denver Regional Transportation District"],
  ...["Houston METRO", "Metropolitan Transit Authority of Harris County"],
  ...["LA Metro", "Los Angeles County Metropolitan Transportation Authority"],
  ...["Miami-Dade Transit", "County of Miami-Dade"],
  ...["Metro Transit"],
  ...["MTA New York City Transit", "MTA"],
  ...["SEPTA", "Southeastern Pennsylvania Transportation Authority"],
  ...["Valley Metro Rail", "Valley Metro"],
  ...["TriMet", "Tri-County Metropolitan Transportation District"],
  ...["SacRT", "Sacramento Regional Transit District"],
  ...["UTA", "Utah Transit Authority"],
  ...["San Diego MTS", "MTS", "San Diego Metropolitan Transit System"],
  ...["Sound Transit", "Central Puget Sound Regional Transit Authority"],
  ...["Metro (Bi-State)", "Bi-State", "Bi-State Development Agency"],
  ...["WMATA", "Washington Metropolitan Area Transit Authority"],

  // The other federal reporters, OTHER_REPORTERS: the federal name, and the
  // name riders use where it is distinctive enough to stand alone.
  "Jacksonville Transportation Authority",
  "Pittsburgh Regional Transit",
  "Greater Cleveland Regional Transit Authority",
  ...["Port Authority Transit Corporation", "PATCO"],
  "Niagara Frontier Transportation Authority",
  ...["Transportation District Commission of Hampton Roads", "Hampton Roads Transit"],
  ...["Staten Island Rapid Transit Operating Authority", "Staten Island Railway"],
  "Port Authority Trans-Hudson Corporation",
  "Denton County Transportation Authority",
  "North County Transit District",
  ...["Detroit Transportation Corporation", "Detroit People Mover"],
  ...["Capital Metropolitan Transportation Authority", "CapMetro"],
  ...["New Jersey Transit", "NJ Transit"],
  ...["Alternativa de Transporte Integrado", "Tren Urbano"],
  ...["City of Seattle", "Seattle Center Monorail"],

  // Large operators outside the comparison whose names come up in writing
  // about US transit.
  ...["King County Metro", "Metra", "Metrolink", "Long Island Rail Road", "LIRR", "Metro-North"],
];

/** What an agency's name is replaced with before the patterns run. */
const NAMED = "XNAMEDAGENCYX";

const literal = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const oneWord = (name: string) => !/\s/.test(name);

/**
 * Each name as written and in capitals: "BART", "Muni", "MUNI", "Sound
 * Transit", "SOUND TRANSIT". Lower case is left alone, because "cats", "dart",
 * a `cta` in source code and "metro transit systems" are not agencies.
 */
const asWritten = (names: readonly string[]) => [...new Set(names.flatMap((name) => [name, name.toUpperCase()]))];

const SHORT_NAME = `\\b(?:${asWritten(AGENCY_NAMES.filter(oneWord)).map(literal).join("|")})(?!\\w)`;

/** A name of several words, longest first. A hyphen may also be a space or nothing. */
const LONG_NAME =
  "\\b(?:" +
  asWritten(AGENCY_NAMES.filter((name) => !oneWord(name)))
    .sort((a, b) => b.length - a.length)
    .map((name) => literal(name).replace(/-/g, "[-\\s]?").replace(/\s+/g, "\\s+"))
    .join("|") +
  ")(?!\\w)";

/**
 * A name of the usual institutional form that is not on the list: one to four
 * capitalised words before "Transit Authority", "Transportation District",
 * "County Metro" and the like. Words that only describe ("Regional", "Public",
 * "The", a word in "-ing") make no name of their own: "Regional Transit
 * Authority" is a kind of body, not one body, and they are left out of the
 * name when they lead it. Nor is it a name when another capitalised word or a
 * number follows, as in "Transit Authority Act".
 */
const GENERIC_NAME = new RegExp(
  "\\b((?:[A-Z][a-z]+(?:-[A-Z][a-z]+)?\\s+){1,4})" +
    "(County\\s+(?:Metro|Transit)|(?:Transit|Transportation)\\s+(?:Authority|District|Agency|Commission|Corporation))" +
    "(?![-\\s]+[A-Z0-9])(?!\\w)",
  "g",
);
const DESCRIPTIVE =
  /^(?:Bus|Light|Rail|Rapid|Mass|Public|Urban|Regional|Local|Metropolitan|National|Federal|State|World|Global|International|Selected|Featured|Interactive|Independent|Transit|Transportation|County|City|Area|The|A|An|And|Of|For|In|On|At|To|By|With|From|Every|Each|Any|All|Some|No|Other|This|That|These|Those|Its|Their|Our|My|What|Which|How|Why|Where|When|Who|Whose|\w+ing|\w+ed)$/;

/** The words of a generic name's match that make the name, or null if none does. */
function genericName(lead: string, suffix: string): { kept: string; name: string } | null {
  const leading = lead.trim().split(/\s+/);
  const own = leading.findIndex((word) => !DESCRIPTIVE.test(word));
  if (own < 0) return null;
  return { kept: leading.slice(0, own).join(" "), name: [...leading.slice(own), suffix.replace(/\s+/g, " ")].join(" ") };
}

const LONG_NAME_ONCE = new RegExp(LONG_NAME);
const SHORT_NAME_ONCE = new RegExp(SHORT_NAME);
const LONG_NAME_EACH = new RegExp(LONG_NAME, "g");
const SHORT_NAME_EACH = new RegExp(SHORT_NAME, "g");

/**
 * The transit agency named in `text`, as it is written there, or null if it
 * names none. For checks that do not depend on the shape of a sentence: a
 * field that holds an employer or a client must not hold one of these.
 */
export function agencyNamedIn(text: string): string | null {
  const long = LONG_NAME_ONCE.exec(text);
  if (long) return long[0];
  for (const found of text.matchAll(GENERIC_NAME)) {
    const name = genericName(found[1], found[2]);
    if (name) return name.name;
  }
  return SHORT_NAME_ONCE.exec(text)?.[0] ?? null;
}

const withAgenciesMarked = (sentence: string) =>
  sentence
    .replace(LONG_NAME_EACH, NAMED)
    .replace(GENERIC_NAME, (whole: string, lead: string, suffix: string) => {
      const name = genericName(lead, suffix);
      if (!name) return whole;
      return name.kept ? `${name.kept} ${NAMED}` : NAMED;
    })
    .replace(SHORT_NAME_EACH, NAMED);

const rx = (...parts: string[]) => new RegExp(parts.join(""), "i");

/**
 * Up to `max` characters of the same clause: no stop, colon, dash or quotation
 * mark, and none of the words in `barred`.
 */
const gap = (max: number, barred = "") =>
  barred ? `(?:(?!\\b(?:${barred})\\b)[^.;:!?—–"“”\`]){0,${max}}` : `[^.;:!?—–"“”\`]{0,${max}}`;

/** One word, or one figure with its commas and stops: "3,000", "$2.5M", "48.5%". */
const WORD = "(?:\\$?\\d[\\d,.]*\\d%?|[$\\w][\\w'’%.$-]*)";

/**
 * One word as WORD reads it, in quotation marks or not: "'free'", "“free”",
 * "‘fare-free’". A closing single mark is already part of WORD.
 */
const QUOTED_WORD = `[‘'“"]?${WORD}[”"]?`;

/** Up to `max` words in a row, none of them one of `barred`. */
const words = (max: number, barred = "") => `(?:${barred ? `(?!(?:${barred})\\b)` : ""}${WORD}\\s+){0,${max}}?`;

/** A preposition or a relative: the word after which a new phrase begins. */
const LINKING =
  "of|on|about|for|from|that|which|to|with|into|in|at|by|across|between|behind|against|over|under|" +
  "per|than|as|via|through|during|after|before|since|when|while|whether|if|like";

/** Words that join two phrases, so that what follows is not the object of the verb before. */
const JOINING = "and|or|but|then|so|yet|nor";

/** Participles that start a phrase about a subject: "a memo comparing fare capping". */
const STUDYING =
  "comparing|summari[sz]ing|tracking|covering|showing|listing|describing|explaining|estimating|measuring|" +
  "modell?ing|analy[sz]ing|mapping|charting|reviewing|examining|assessing|evaluating|documenting|testing|" +
  "checking|scraping|collecting|counting|reporting|projecting|forecasting|ranking";

/** Things written about a subject, or made from figures: what a fare can be the subject of. */
const STUDY =
  "comparisons?|calculators?|calculations?|analys[ei]s|datasets?|databases?|data|models?|simulat(?:or|ion)s?|" +
  "maps?|dashboards?|trackers?|explorers?|stud(?:y|ies)|reviews?|surveys?|scrapers?|tables?|tools?|viewers?|" +
  "visuali[sz]ations?|estimat(?:es?|ors?)|elasticit(?:y|ies)|research|memos?|reports?|briefs?|audits?|" +
  "assumptions?|affordability|figures?|numbers?|charts?|graphs?|methods?|methodolog(?:y|ies)|columns?|" +
  "rows?|fields?|values?|records?|series|sections?|chapters?|pages?|notes?|summar(?:y|ies)|histor(?:y|ies)|" +
  "trends?|scenarios?|questions?|talks?|workshops?|lectures?|courses?|papers?|articles?|posts?|essays?|" +
  "explainers?|demos?|prototypes?|slides?|decks?|timelines?|evaluations?|assessments?|primers?|guides?|" +
  "overviews?|write-?ups?|FAQs?|glossar(?:y|ies)|infographics?|videos?|podcasts?|diagrams?|inputs?|" +
  "parameters?|variables?|questionnaires?|discussions?|seminars?|sessions?|panels?|debates?|evasion|" +
  "concerns?|equity|debate|literature|examples?|cases?";

/**
 * One man other than me, by job or by relation. Not a group, such as "riders"
 * or "people", and not a plural: neither can be the "he" that follows.
 */
const PERSON =
  "analyst|planner|intern|consultant|contractor|manager|director|engineer|scientist|economist|specialist|" +
  "associate|fellow|officer|advisor|adviser|coordinator|researcher|supervisor|administrator|strategist|" +
  "developer|modell?er|staffer|employee|official|person|man|woman|grandfather|grandmother|father|mother|dad|" +
  "mom|parent|brother|sister|uncle|aunt|cousin|son|daughter|wife|husband|partner|spouse|friend|colleague|" +
  "classmate|neighbou?r|mentor|professor|teacher|boss|driver|reporter|journalist|author|writer|expert|chair|" +
  "member";

/**
 * Where a person named by job or relation is the subject of something, or
 * stands beside a subject: at the start, after a stop of any kind, after a
 * word that joins or opens a clause, or after "by", "to" or "from" ("checked
 * by the analyst", "thanks to a planner"). Not after a verb, where the person
 * is its object ("If you need a fare analyst, he worked at BART"), and not
 * after any other preposition, where the person is what a phrase is about:
 * "writes for the analyst who sets a fare", "works with a planner at each
 * agency", "as a planner".
 */
const SUBJECT_SLOT =
  "(?<=(?:^|[,;:(\\[—–\"“]|\\b(?:by|to|from|that|which|when|while|if|after|before|since|" +
  `${JOINING}|because|though|although|whereas|until|unless)\\b)\\s*)`;

/** A word of a description that is not mine to give of myself: "a friend of mine". */
const NOT_OF_ME = "(?!(?:I|me|my|mine|we|us|our|ours)\\b)";

/**
 * A description with "a" or "an", of up to six words, that "he" closes: "A
 * policy analyst, he", "An economist by training, he". At the start of a
 * sentence it describes me, unless it is somebody I know: "A friend of mine,
 * he".
 */
const DESCRIBED_THEN_HE = `an?\\s+(?:${NOT_OF_ME}[\\w'’-]+\\s+){0,5}?${NOT_OF_ME}[\\w'’-]+\\s*,\\s*he\\b`;

/** Verbs of saying or thinking, which make the one who does them somebody I quote. */
const SAYING =
  "says?|said|tells?|told|recalls?|recalled|explains?|explained|argues?|argued|thinks?|thought|believes?|believed";

/**
 * Words before a "he" or a "his" that make it somebody else's: "I", "me",
 * "my", "mine", "we", "us" or "our", since a sentence that calls me "I" means
 * another man by "he"; "she", "her" or "hers"; "someone" or "somebody"; a verb
 * of saying or thinking ("says", "told", "recalls", "explains", "argues",
 * "thinks", "believes", "according to") or of thanks ("thanks", "grateful");
 * or one person named by a job or a relation after an article, "another",
 * "one" or a possessive ("a planner", "the analyst", "BART's planner"), where
 * a subject stands (see above). A job said of me is not somebody else:
 * "Zach Scheffler is a policy analyst; he ...", "Zach, a planner, ...", "as a
 * planner", and a description that opens the sentence and that "he" closes:
 * "A policy analyst, he studies fares; his ...". A person named only by name,
 * or by a title and a name ("Mayor Lee"), is not on this list, so the "he"
 * after one is read as me.
 */
const SOMEBODY_ELSE =
  `\\b(?:I|me|my|mine|we|us|our|she|her|hers|someone|somebody|${SAYING}|according|thanks?|thanked|grateful|` +
  `${SUBJECT_SLOT}(?<!\\b(?:as|Zach|Scheffler)\\s*,?\\s*)(?!(?<=^[\\s"“'‘(\\[]*)${DESCRIBED_THEN_HE})` +
  `(?:an?|the|another|one|my|our|his|her|their|your|[\\w-]+['’]s)\\s+(?:[\\w'’-]+\\s+){0,3}(?:${PERSON}))\\b`;

/**
 * "He" or "his" as me. Meta descriptions and structured data speak of me in
 * the third person, and the site's copy speaks of nobody else that way, so the
 * word counts wherever it stands, unless one of the words above comes before
 * it in the sentence: "a planner told me he worked at BART" is the planner's.
 * The look back stops at 200 characters, about two lines of a sentence, so
 * each "he" or "his" costs the same however long the text is. A sentence of
 * ordinary length is read in milliseconds; text made of little but "he" is
 * slow, about a second for three thousand characters of it.
 */
const thirdPerson = (word: string) => `\\b${word}\\b(?<!${SOMEBODY_ELSE}[^]{0,200}\\b${word})`;

/**
 * Words that number a part: "Phase I", "Title I", "World War I". The "I" after
 * one is a numeral, unless a DETERMINER comes before the word, with at most
 * one other word between them: "in this section I show", "in the next section
 * I argue" and "for the most part I think" are me, and so is "The Phase I
 * pilot implemented ...". The patterns ignore case, so "section", "stage" and
 * "table" are part words too.
 */
const NUMBERED_PART =
  "Phase|Part|Stage|Tier|Title|Zone|Group|War|Chapter|Round|Volume|Section|Article|Appendix|Table|Figure";

/**
 * Words that make the part word after them a noun ("this section", "the next
 * round"): articles and "one", "this", "that", "these" and "those",
 * possessives, "first" to "third", "next", "last" and "final", "each",
 * "every", "any", "another", "same", "whole" and "most".
 */
const DETERMINER =
  "the|this|that|these|those|an?|one|any|another|each|every|same|whole|most|my|our|his|her|their|its|" +
  "first|second|third|next|last|final";

/**
 * Me, by pronoun or by name, or my name with a clause of its own: "Zach
 * Scheffler, who worked at ...". Not the numeral in "Phase I, a two-year
 * pilot, implemented fare capping". The "he" after a description that opens the
 * sentence is me ("A policy analyst, he worked at BART"), and a claim made
 * that way is read from "he", so a negator in the description does not deny
 * it: "A planner with no agency background, he worked at BART". That holds
 * when the description has a belief or another person in it ("An economist
 * who believes fares matter, he", "A planner she trusts, he"), but not when it
 * speaks of me: "A friend of mine, he worked at BART" is the friend.
 */
const I_SUBJ =
  `(?:\\b(?:(?<!(?<!\\b(?:${DETERMINER})\\s+(?:[\\w'’-]+\\s+)?)\\b(?:${NUMBERED_PART})\\s+)I|we|Zach(?:\\s+Scheffler)?|Scheffler)\\b(?:\\s*,\\s*who\\b)?|` +
  `${thirdPerson("he")}|` +
  `(?<=^[\\s"“'‘(\\[]*an?\\s+(?:${NOT_OF_ME}[\\w'’-]+\\s+){0,5}?${NOT_OF_ME}[\\w'’-]+\\s*,\\s*)he\\b)` +
  "(?:['’](?:ve|d|m|ll|s)\\b)?";

/** My or our, by pronoun or by name. */
const POSS = `(?:\\b(?:my|our|Zach['’]s|Scheffler['’]s)\\b|${thirdPerson("his")})`;

/**
 * Words that may stand between a subject and its verb: "I have also", "I no
 * longer". So may an aside between commas or in brackets: "Zach Scheffler, a
 * policy analyst in the San Francisco Bay Area, worked", "Zach Scheffler
 * (he/him) worked".
 */
const AUX_WORDS =
  "also|then|later|once|briefly|previously|formerly|still|now|currently|first|recently|already|just|ever|" +
  "never|not|n['’]t|no\\s+longer|used\\s+to|have|has|had|did|do|does|was|am|is|were|are|been|will|would|" +
  "went\\s+on\\s+to|began|started|continued|got\\s+to";
const BRACKET_ASIDE = "\\s*[(\\[][^()\\[\\].;:!?]{1,90}[)\\]]";
const AUX_CHAIN = `(?:\\s*,[^,.;:!?]{1,90},|${BRACKET_ASIDE}|\\s+(?:${AUX_WORDS})\\b)*\\s+`;

/** Where a line opens: the start of the sentence, or after a bullet, a colon, a semicolon, a dash or an opening quotation mark. */
const LINE_OPEN = '(?:^|(?:[;:•·"“`]|—|\\s[–-]\\s)\\s*)';

/**
 * Where a clause opens with its verb, as a CV bullet does. An adverb and other
 * verbs may come first: "Designed and launched", "Successfully scoped, built
 * and launched", "Designing and launching". A verb in -ing counts as one of
 * those only with a comma or "and", "then" or "&" after it, so a gerund that
 * is the subject is not passed over: "Funding approved by MTC covers the
 * pilot" does not open with "approved".
 */
const OPENS =
  `${LINE_OPEN}(?:\\w+ly\\s+)?` +
  "(?:(?:\\w+ed|built|led|ran|set|wrote|made|drew|took|grew|began|oversaw|held|kept|won|brought),?\\s+" +
  "(?:(?:and|then|&)\\s+)?|\\w+ing(?:\\s*,\\s*(?:(?:and|then|&)\\s+)?|\\s+(?:and|then|&)\\s+)){0,3}?";

/** The verbs of a sentence, as opposed to a bullet or a label: "is", "would", "costs". */
const AUX =
  "is|are|was|were|isn['’]t|aren['’]t|wasn['’]t|weren['’]t|be|been|would|will|can|could|should|may|might|" +
  "must|shall|has|have|had|does|do|did|costs?|requires?|means?|remains?|depends?|vary|varies|sits?|lies|" +
  "belongs?|falls?";
const SUBORDINATE =
  "so|that|which|who|whom|whose|because|while|when|whenever|if|although|though|whereas|where|unless|until|" +
  "since|after|before|once";

/**
 * A line that opens with its verb and has no other verb before its first
 * comma or subordinate clause: "Set fares for the regional pass program". Not
 * "Lower fares would cost BART $40 million", which opens on an adjective and
 * goes on as a sentence.
 */
const OPENS_BULLET = `${OPENS}(?!(?:(?!\\b(?:${SUBORDINATE})\\b)[^,.;:!?—])*?\\b(?:${AUX})\\b)`;

/** Where a label can open: like LINE_OPEN, with an opening bracket or quotation mark allowed after it. */
const LINE_START = '(?:^|(?:[;:•·]|—|\\s[–-]\\s)\\s*)[\\[(]?\\s*["“\'‘`]?\\s*';

/** Verbs that turn a label into a sentence about it: "A Title VI analysis is required", "projections ... assume". */
const LABEL_VERBS =
  "assumes?|assumed|suggests?|suggested|predicts?|predicted|expects?|expected|turned|found|finds?|says?|said|" +
  "holds?|held|treats?|treated|includes?|included|excludes?|excluded|appears?|appeared|rel(?:y|ies|ied)|" +
  "reflects?|reflected|differs?|differed|cites?|cited|claims?|claimed|recommends?|recommended|concludes?|" +
  "concluded|estimated|shows?|showed|shown|uses?|used|stays?|stayed|stands?|stood|sat|went|came|took|made|" +
  "gave|saw|told|wrote|built|led|ran|published|confirmed|explained|argued|noted|checked|answered|asked|helped|" +
  "opened|carried|started|ended|became|got|need|needs|needed|matters?|mattered|puts?|covers?|covered|lists?|" +
  "listed|gives?|compares?|compared";

/** A label, not a sentence: nothing after it in the clause is a verb. */
const LABEL_LOOK = `(?![^.;:!?—]*?\\b(?:${AUX}|${LABEL_VERBS})\\b)`;

/**
 * Words that, between "I" and a verb, mean the verb is somebody else's or is
 * only supposed: "I studied how agencies set fares", "I think the region set
 * fares too high", "my grandfather worked for SEPTA".
 */
const NOT_MINE =
  `${NAMED}|agenc(?:y|ies)|operators?|riders?|passengers?|boards?|council|planners?|staff|they|he|she|it|` +
  "governments?|cities|city|states?|regions?|count(?:y|ies)|districts?|authorit(?:y|ies)|commission|transit|" +
  "grandfather|grandmother|father|mother|dad|mom|parents?|brother|sister|uncle|aunt|cousin|son|daughter|" +
  "wife|husband|partner|spouse|friends?|colleagues?|classmates?|neighbou?rs?|mentor|professor|boss|" +
  "manager|supervisor|consultants?|saw|found|noticed|read|learned|heard|think|thought|believe|argue|" +
  "watched|noted|observed|suspect|doubt|wonder|show|shows|showed|says?|said|finds|notes|reports|suggests|" +
  "explains|describes|what|how|why|who|whom|where|until|once|would|could|should|might|may|can|" +
  LINKING;

/** "It was my job to", "My role was to": a duty, which states the work as done. */
const DUTY =
  `\\b(?:it\\s+(?:was|is|has\\s+been)\\s+)?${POSS}\\s+` +
  "(?:(?:main|first|chief|sole|whole|core|primary|day-to-day)\\s+)?" +
  "(?:job|role|task|responsibility|duty|remit|mandate|assignment|brief)\\s+(?:(?:was|is|has\\s+been)\\s+)?to\\s+";

/**
 * Who a sentence is about when it makes a claim: me, by subject, by duty or as
 * "the one who", or nobody, where a line opens with its verb as a CV bullet
 * does. An aside in commas or in brackets may follow the subject: "Zach
 * Scheffler, a planner in Oakland, managed", "Zach Scheffler (a policy analyst
 * in Oakland) managed". Ends just before that verb.
 */
const SELF =
  `(?:${OPENS_BULLET}|(?:${I_SUBJ}|${POSS})(?:\\s*,[^,.;:!?]{1,90},|${BRACKET_ASIDE})?${gap(40, NOT_MINE)}|${DUTY}|` +
  `${I_SUBJ}(?:\\s+(?:was|am|were|are|is)|['’]m)\\s+the\\s+(?:one|ones|person|people|analyst|planner|lead)\\s+(?:who|that)\\s+)`;

/** Verbs a line opens with when the work was done alongside others: "Helped roll out", "Tasked with managing". */
const HELPING =
  "help(?:ed|ing|s)?|work(?:ed|ing)|support(?:ed|ing)|assist(?:ed|ing)|tasked|brought\\s+in|hired|asked";
const HELP = `(?:(?:${HELPING})\\s+(?:to\\s+|with\\s+)?)?`;

/** Verbs that claim something was put into service. */
const DELIVER =
  "implement(?:ed|ing|s)?|launch(?:ed|es|ing)?|roll(?:ed|ing|s)?\\s+out|deploy(?:ed|ing|s)?|" +
  "administer(?:ed|ing|s)?|introduc(?:e|ed|es|ing)|deliver(?:ed|ing|s)?|restructur(?:e|ed|es|ing)|" +
  "pilot(?:ed|ing)|institut(?:e|ed|es|ing)|enact(?:ed|ing|s)?|put\\s+in\\s+place";

/** Verbs that claim it only when their object is the thing itself, not a study of it. */
const MAKE =
  "(?:re-?)?design(?:ed|ing|s)?|built|build(?:ing|s)?|develop(?:ed|ing|s)?|creat(?:e|ed|es|ing)|" +
  "wr(?:ote|ite|ites|iting|itten)|draft(?:ed|ing|s)?|author(?:ed|ing)|led|lead(?:ing|s)?|" +
  "manag(?:e|ed|es|ing)|ran|run(?:ning|s)?|overs(?:aw|ee|ees|eeing)|direct(?:ed|ing|s)?|own(?:ed|ing|s)?|" +
  "stood\\s+up|set\\s+up|establish(?:ed|es|ing)?|operat(?:e|ed|es|ing)|simplif(?:y|ied|ies|ying)|" +
  "overhaul(?:ed|ing|s)?|reform(?:ed|ing|s)?|revamp(?:ed|ing|s)?|rework(?:ed|ing|s)?";

/** Verbs that change a price: "set fares", "raised fares on Caltrain". Not "set out" or "priced out" a cost. */
const PRICE =
  "set(?:s|ting)?(?!\\s+(?:out|up|aside|about|apart|off|down|forth)\\b)|rais(?:e|ed|es|ing)|cut(?:s|ting)?|" +
  "lower(?:ed|ing|s)?|increas(?:e|ed|es|ing)|reduc(?:e|ed|es|ing)|chang(?:e|ed|es|ing)|" +
  "pric(?:e|ed|es|ing)(?!\\s+out\\b)|hik(?:e|ed|es|ing)|froze|freez(?:e|es|ing)|approv(?:e|ed|es|ing)|" +
  "capp(?:ed|ing)|caps?";

/**
 * The words between a verb and its object's head: articles, possessives,
 * numbers and adjectives. A study word, a preposition, a participle or a
 * question word among them means the head is something else: "built a table
 * of fares", "wrote a memo comparing fare capping", "wrote up how fare
 * capping works".
 */
const OBJECT_LEAD = words(4, `${LINKING}|${JOINING}|${STUDY}|${STUDYING}|how|what|why|where|who`);

/** What "fare" heads when the fare is the thing delivered: a policy instrument. */
const INSTRUMENT =
  "polic(?:y|ies)|structures?|changes?|increases?|hikes?|cuts?|reductions?|caps?|capping|discounts?|" +
  "pass(?:es)?|program(?:me)?s?|pilots?|rules?|schedules?|levels?|products?|reforms?|integration|" +
  "restructuring|collection|strateg(?:y|ies)|systems?|free|implementation|roll-?outs?";

/**
 * Up to two words inside a compound: "fare-capping". "Fare and service" is two
 * things, not one, and "the fare of each system" is a fare, not a system.
 */
const COMPOUND = `(?:(?!(?:${JOINING}|${LINKING})\\b)\\w+[-\\s]+){0,2}?`;

/** Not the head of a study: "a fare-capping case study", "a fare policy white paper". */
const NOT_A_STUDY = `(?![-\\s]+(?:(?!(?:${LINKING}|${JOINING})\\b)[\\w-]+[-\\s]+){0,2}(?:${STUDY})\\b)`;

/** The fare as a thing delivered: "fares", "the fare-capping pilot", "free transfers". Not "a fare-capping calculator". */
const FARE_THING =
  `(?:fares\\b|fare[-\\s]+${COMPOUND}(?:${INSTRUMENT})\\b|` +
  "(?:transfer|low-income|youth|senior|student)[-\\s]+(?:discounts?|pass(?:es)?)\\b|" +
  `pass\\s+programs?\\b|free\\s+transfers\\b)${NOT_A_STUDY}`;

/** A single fare standing alone: "the fare for the pass", "a $2 youth fare". Not "fare evasion" or "fare inputs". */
const ONE_FARE = `fare\\b(?=\\s*(?:$|[.,;:!?)]|\\s+(?:${LINKING}|${JOINING})\\b))`;

/** The fare as a thing delivered, or a single fare as the object of a price verb: "set the fare for the pass". */
const FARE_PRICE = `(?:${FARE_THING}|${ONE_FARE})`;

/** Up to two words inside a compound, none of them a study: "fare-capping", not "fare data collection". */
const COMPOUND_NOT_A_STUDY = `(?:(?!(?:${JOINING}|${LINKING}|${STUDY})\\b)\\w+[-\\s]+){0,2}?`;

/**
 * A fare instrument by name, as something a person can be responsible for:
 * "fare policy", "the fare-capping rollout", "youth passes". Not fares on
 * their own: "responsible for fares and ridership in the comparison" is a
 * division of analysis.
 */
const FARE_INSTRUMENT =
  `(?:fare[-\\s]+${COMPOUND_NOT_A_STUDY}(?:${INSTRUMENT})\\b|` +
  "(?:transfer|low-income|youth|senior|student)[-\\s]+(?:discounts?|pass(?:es)?)\\b|" +
  `pass\\s+programs?\\b|free\\s+transfers\\b)${NOT_A_STUDY}`;

/** Verbs of carrying out what may have been decided elsewhere: "coordinated", "handled". */
const CARRY_OUT = "coordinat(?:e|ed|es|ing)|handl(?:e|ed|es|ing)";

/**
 * A change to fares as an act, which is what those verbs claim: "the
 * fare-capping rollout", "the fare increase", "fare policy". Fares on their
 * own, a fare table or a fare schedule are what an analysis handles.
 */
const FARE_ACT =
  `fare[-\\s]+${COMPOUND_NOT_A_STUDY}(?:roll-?outs?|launch(?:es)?|implementation|changes?|increases?|` +
  `hikes?|cuts?|reductions?|caps?|capping|pilots?|programs?|integration|reforms?|restructuring|` +
  `polic(?:y|ies))\\b${NOT_A_STUDY}`;

/** Putting a thing into service, as a noun: "the rollout of fare capping", "design and launch of". */
const PUTTING_IN = "implementation|roll-?out|launch|deployment|introduction|(?:re-?)?design|overhaul";

/**
 * Work done on a model rather than on a fare system: "in the model, I set the
 * fare to $2.50", "under three assumptions". With `underACap`, pricing under a
 * cap counts too: "I priced each fare product under a daily cap" is
 * arithmetic. Putting fare capping into service under a daily cap is the
 * policy itself, so for the verbs of delivery a cap is no model.
 */
const hypothetical = (underACap: boolean) =>
  "\\b(?:in|into|for|through|with)\\s+(?:the|my|our|this|a|each)\\s+(?:[\\w-]+\\s+){0,2}?" +
  "(?:model|calculator|simulation|scenarios?|spreadsheet|sandbox)\\b|" +
  "\\bunder\\s+(?:a|an|the|each|every|three|two|four|several|different|\\d+)\\s+(?:[\\w-]+\\s+){0,2}?" +
  `(?:${underACap ? "cap|caps|" : ""}assumptions?|scenarios?)\\b|\\bas\\s+(?:model\\s+)?inputs?\\b`;
const notHypothetical = (underACap: boolean) =>
  `(?<!(?:${hypothetical(underACap)})[^.;!?]{0,80})(?![^.;!?]*?(?:${hypothetical(underACap)}))`;
const NOT_A_MODEL = notHypothetical(false);
const NOT_PRICED_IN_A_MODEL = notHypothetical(true);

/** A sum of money: "$4 million", "$2.5M", "$300k". */
const MONEY = "\\$\\s?\\d[\\d,]*(?:\\.\\d+)?(?:[\\s-]?(?:k|m|mm|bn|b|million|billion|thousand)\\b)?";

/** A budget of money that someone holds: not a performance budget, a budget hearing or the budget numbers. */
const BUDGET =
  "(?<!\\b(?:bundle|performance|gzip|size|weight|latency|error|time|token|byte|memory|frame)\\s)budgets?\\b" +
  "(?![-\\s]+(?:problems?|issues?|cuts?|constraints?|shortfalls?|deficits?|gaps?|pressures?|crisis|documents?|" +
  `books?|hearings?|meetings?|cycles?|seasons?|requests?|proposals?|lines?|${STUDY})\\b)`;

/** Verbs of control over money. */
const CONTROL =
  "manag(?:e|ed|es|ing)|overs(?:aw|ee|ees|eeing)|controll?(?:ed|ing|s)?|own(?:ed|ing|s)?|held|hold(?:ing|s)?|" +
  "administer(?:ed|ing|s)?|approv(?:e|ed|es|ing)|allocat(?:e|ed|es|ing)|" +
  "set(?:s|ting)?(?!\\s+(?:out|up|aside|about|apart|off|down|forth)\\b)|direct(?:ed|ing|s)?|ran|" +
  "run(?:ning|s)?|led|lead(?:ing|s)?|supervis(?:e|ed|es|ing)|steward(?:ed|ing)|handl(?:e|ed|es|ing)|" +
  "disburs(?:e|ed|ing)|sign(?:ed|ing)?\\s+off\\s+on|had|have|has|having|(?:was\\s+|am\\s+)?in\\s+charge\\s+of|" +
  "(?:was\\s+|am\\s+)?(?:charged|entrusted)\\s+with";

/** A person's job at an agency, which makes "a former agency analyst" a person. */
const TITLE_WORDS =
  "analysts?|planners?|interns?|consultants?|managers?|directors?|engineers?|scientists?|economists?|staffers?|" +
  "employees?|officials?|staff|people|veterans?";

/** A word for transit, and a word for a body that runs it: "transit agency", "rail operator". */
const TRANSIT_KIND = "(?:public\\s+)?(?:transit|transportation|rail|bus|metro|subway)";
const NOT_AN_ADJECTIVE = "\\w+ing|that|which|who|firm|firms|company|consultancy|any|every|each|no|other|the|an?";

/**
 * "a transit agency", with one or two ordinary adjectives allowed: "a regional
 * rail operator", "a Bay Area transit authority". A word in "-ing" is not one,
 * so "a firm advising transit agencies" is left alone, and neither is "any":
 * "built for any transit agency to use" names no client. In the plural it
 * needs a number, "two transit agencies": "roles at transit agencies" names a
 * kind of work, not a place.
 */
const A_TRANSIT_AGENCY =
  `(?:(?:(?:an?|the|one|another|my|our)\\s+)?${words(2, NOT_AN_ADJECTIVE)}${TRANSIT_KIND}\\s+` +
  "(?:agency|operator|district|authority)|" +
  `(?:two|three|four|five|six|several|multiple|many|\\d+)\\s+${words(2, NOT_AN_ADJECTIVE)}${TRANSIT_KIND}\\s+` +
  "(?:agencies|operators|districts|authorities))\\b";

/**
 * Any agency at all, for the commissioning rule: "an agency", "three Bay Area
 * agencies", "agencies". Not "every agency" or "any agency", which describe
 * what all of them do: "the count used by every agency".
 */
const SOME_AGENCY =
  `(?:${words(4, "every|each|any|no|other")}(?:agenc(?:y|ies)|operators?)\\b(?![-\\s]+(?:${TITLE_WORDS})\\b)|` +
  `${A_TRANSIT_AGENCY})`;

/** After a preposition: an agency by name, a grant of one ("an MTC grant"), or agencies in general. */
const AN_AGENCY =
  `(?:(?:an?\\s+|the\\s+)?${NAMED}[-\\s]+(?:grants?|contracts?|awards?|funds?|funding|programs?)\\b|` +
  `(?:the\\s+)?${NAMED}\\b|${SOME_AGENCY})`;

/**
 * An agency's own things, which a sentence can name without naming a job or a
 * client there: "with BART data", "for BART riders", "at BART stations".
 */
const ITS_THINGS =
  "data|figures|numbers|counts|ridership|boardings|trips|exits|entries|records|feeds?|tables?|reports?|" +
  "totals?|series|schedules?|GTFS|API|riders|passengers|commuters|trains|cars|buses|bus|tracks|tunnels|" +
  "stops|routes|corridors|stations?|lines?|network|service|system|fares?|shares?|rows?|recovery|maps?|" +
  "budgets?|extensions?|portal|website|dataset|meetings?|hearings?|workshops?|conferences?|events?|minutes|" +
  "agendas?|platforms?|projects?|plans?|polic(?:y|ies)|proposals?|documents?|filings?|summaries|" +
  "dashboards?|open\\s+data|origin-destination|O-D|Clipper|light[-\\s]rail|heavy[-\\s]rail|cable\\s+cars?|" +
  "streetcars?|deficit|finances|cap";

/** Its people, which name a job or a client however its things are worded: "SFMTA's fare programs office". */
const ITS_PEOPLE =
  "team|staff|office|department|unit|group|division|planners?|managers?|directors?|board|leadership|desk|" +
  "section|branch|bureau|programs?|practice|lab|cent(?:er|re)|committee|analysts?|engineers?|scientists?|" +
  "economists?|employees?|officials?|executives?";

/** Verbs in the past, which end a run of modifiers: "BART left", "SFMTA paid". */
const PAST_VERBS =
  "set|ran|led|built|wrote|made|took|held|left|cut|did|had|got|put|sent|spent|went|came|became|began|brought|" +
  "kept|oversaw|grew|drew|won|saw|knew|read|met|paid|joined|worked|served|was|were|is|are";

/**
 * Words that start something new after an agency's name, and so are never a
 * word before one of its things: an article, a pronoun, or a word that opens
 * a clause. "I worked at BART the year ridership collapsed", "I worked at BART
 * and its fares rose" and "an analyst at BART where fares are set" name a job.
 */
const NOT_A_MODIFIER =
  "the|an?|this|these|those|me|us|him|her|them|you|I|we|he|she|they|it|its|their|his|until|unless|where|" +
  "whose|who|whom";

/**
 * A word before one of its things: "BART's 2019 and 2025 totals", "VTA light
 * rail figures", "SFMTA planning documents". "Planning" counts only before a
 * document: "planner at SFMTA planning bus routes" names a job.
 */
const MODIFIER =
  "(?:own|published|reported|adjusted|unlinked|linked|scheduled|estimated|audited|recorded|counted|monthly|" +
  "annual|federal|operating|reporting|existing|" +
  "planning(?=\\s+(?:data|documents?|reports?|records|files|figures|tables?|stud(?:y|ies)|models?|" +
  "assumptions|projections|totals|numbers|maps?))|" +
  `(?!(?:${LINKING}|${PAST_VERBS}|${NOT_A_MODIFIER})\\b)(?![\\w-]+(?:ed|ing)\\b)[\\w-]+)\\s+`;

/**
 * Not followed by its things, unless they are the name of its people: "BART
 * riders" are its things, "SFMTA's fare programs office" and "MTC's data and
 * analytics section" its people. "BART riders and planners" are two things
 * side by side, not an office. A name with "and" in it ends on its people
 * word, where the line ends, where a mark, a bracket or a year follows
 * ("MTC's data and analytics section (2019–2021)", "... section 2019–2021",
 * "SFMTA's fare and planning office | 2019–2021"), or where a preposition, a
 * joining word or "who" does ("MTC's data and analytics section who studied
 * fares"); and it has no article or
 * possessive after the "and": "BART data and planning staff memos" and
 * "BART's data and the board's minutes" are documents.
 */
const NOT_ITS_THINGS =
  `(?!(?:['’]s)?\\s+(?:${MODIFIER}){0,5}?(?:${ITS_THINGS})\\b(?![-\\s]+(?:` +
  `(?:and|&)\\s+(?:(?!(?:${JOINING}|the|an?|its|their|his|her|this|these|those)\\b)[\\w-]+\\s+){1,2}?` +
  `(?:${ITS_PEOPLE})\\b(?=\\s*(?:$|[,.;:!?()[\\]·•|/—–-]|(?:19|20)\\d\\d\\b)|\\s+(?:${LINKING}|${JOINING}|who|whom|whose|where)\\b)|` +
  `(?:(?!(?:${JOINING})\\b)[\\w-]+\\s+){0,2}?(?:${ITS_PEOPLE})\\b)))`;

/** Where someone works: an agency by name, or a transit agency in general. */
const EMPLOYER = `(?:(?:the\\s+)?${NAMED}\\b|${A_TRANSIT_AGENCY})${NOT_ITS_THINGS}`;

/** Job titles. */
const TITLE =
  "analyst|planner|intern|consultant|contractor|manager|director|engineer|scientist|economist|specialist|" +
  "associate|fellow|officer|advisor|adviser|coordinator|researcher|supervisor|administrator|strategist|" +
  "developer|modell?er|staffer|employee";

/** One job, held or sought. "The role of fares" and "BART's position in the table" are not jobs. */
const POST_ONE =
  `${TITLE}|position(?!\\s+(?:of|in)\\b)|role(?!\\s+of\\b)|job(?!\\s+of\\b)|internship|fellowship|` +
  "secondment|post(?=\\s+(?:at|with)\\b)";

/** Jobs in the plural, which name a kind of work: "analyst roles at transit agencies". */
const POSTS = "roles|positions|jobs|posts|internships|fellowships|openings|vacancies|opportunities";

/**
 * A level after a job title: "Planner III", "Analyst 2", "Planner I at BART",
 * or two of them joined: "Planner I–II", "Planner I and II, SFMTA", "Planner I
 * and then II". A lone "I" with a word after it is a new subject, not a level
 * ("a planner I met at VTA"), unless the word is a preposition that follows a
 * title ("Planner I at BART") or joins the level to another ("Planner I
 * through III"). After a dash or a joining word ("and", "or", "then",
 * "through", "to" or "&", with "then" after it or not), an "I" with a word
 * after it starts a sentence: "Research Associate II – I compared fares".
 */
const LEVEL =
  "(?:\\s+(?:III|II|IV|I(?!\\s+(?!(?:at|for|to|with|within|inside|in|of|on)\\b|(?:and|or|then|through|to|&)(?:\\s+then)?\\s+(?:III|II|IV|V|I)\\b)[a-z])|V|[1-5])" +
  "(?:(?:\\s*[–—-]\\s*|\\s+(?:and|or|then|through|to|&)(?:\\s+then)?\\s+)(?:III|II|IV|V|I(?!\\s+[a-z])|[1-5])\\b)?)?";

/**
 * Who closes a description that opens the sentence, when the description is
 * mine: "A policy analyst at BART, I ...", "A former BART planner, he ...".
 * "He" only after "a" or "an" ("The planner at VTA, he ..." is somebody
 * else), and my name or "he" not as someone quoted, or in a sentence that
 * goes on to speak as "I": "A planner at VTA, he says, ...", "A former BART
 * planner, he read my draft".
 */
const CLOSES_AS_ME =
  `(?:I|we|(?:Zach|(?<=^[\\s"“'‘(\\[]*an?\\s[^]*)he)\\b(?!\\s*,?\\s*(?:${SAYING})\\b)` +
  "(?![^.;:!?]*\\b(?:I|me|my|mine|we|our)\\b))\\b";

/**
 * What may stand between a job title and the "at" of its employer: a level, a
 * subject, years, "placed me", a set of pronouns ("(he/him)"). Not a plural
 * job, and not a new subject or a verb of saying, which start a sentence about
 * somebody: "a planner told me he worked at BART", "a planner I met at VTA".
 */
const TITLE_TO_PLACE =
  `(?:(?!\\b(?:${POSTS}|told|tells|said|says)\\b|(?<!\\/\\s*)\\b(?:I|we|you|he|she|they)\\b(?!\\s*\\/))` +
  '[^.;:!?—–"“”`|]){0,25}?';

/** A stretch of time spent somewhere: "two years", "a summer", "more than a decade". */
const SPELL =
  "(?:(?:over|nearly|almost|about|more\\s+than)\\s+)?" +
  "(?:\\d+|an?|one|two|three|four|five|six|seven|eight|nine|ten|several|many|a\\s+few|a\\s+couple\\s+of)\\s+" +
  "(?:(?:good|full|happy|short)\\s+)?(?:years?|months?|summers?|decades?)\\s+";

/** Things a person hands over: what "for BART" would be attached to. */
const DELIVERABLE =
  "memos?|memorand(?:um|a)|analys[ei]s|reports?|stud(?:y|ies)|briefs?|briefings?|comparisons?|dashboards?|" +
  "models?|tools?|papers?|presentations?|decks?|assessments?|evaluations?|reviews?|audits?|research|work|" +
  "projects?|deliverables?|scorecards?|recommendations?|findings|consulting|maps?|charts?|tables?|" +
  "calculators?|forecasts?|estimates|surveys?";

/** The ones handed to a client, as opposed to ones that cover several agencies as rows. */
const CLIENT_DELIVERABLE =
  "memos?|memorand(?:um|a)|reports?|briefs?|briefings?|presentations?|decks?|recommendations?|consulting|" +
  "work|projects?|deliverables?|scorecards?";

/** The same, in a pattern where case matters: each word in lower case or with a capital. */
const CLIENT_DELIVERABLE_ANY_CASE = CLIENT_DELIVERABLE.replace(
  /(^|\|)([a-z])/g,
  (_, bar: string, first: string) => `${bar}[${first.toUpperCase()}${first}]`,
);

/** One client in a list, by its name in capitals: "the World Bank", "NORC", "Rios Partners". */
const CLIENT_NAME = "(?:the\\s+)?[A-Z][\\w&'’-]*(?:\\s+(?:of\\s+(?:the\\s+)?)?[A-Z][\\w&'’-]*){0,5}";

/** What stands between two clients in a list: ", ", " and ", ", and for ". */
const CLIENT_JOIN = "(?:\\s*,\\s*(?:(?:and|&|or)\\s+)?|\\s+(?:and|&|or)\\s+)(?:for\\s+)?";

/** The ones that hold several agencies as rows: "Tables built for BART, VTA and Muni". */
const ROW_DELIVERABLE = "comparisons?|tables?|charts?|dashboards?|maps?|figures?";

/** The site's own work, as the subject or the object of "commissioned", "uses" or "reviewed". */
const WORK_NOUN =
  "comparisons?|analys[ei]s|atlas|work|tools?|models?|memos?|reports?|findings|dashboards?|tables?|scripts?|" +
  "research|stud(?:y|ies)|recommendations|forecasts?|site|pages?|figures|numbers|estimates|results|charts?|" +
  "maps?|briefs?|papers?|project|calculators?";
const THE_WORK_NOUN =
  "comparisons?|analys[ei]s|atlas|memos?|reports?|dashboards?|tools?|stud(?:y|ies)|findings|scripts?|figures|" +
  "numbers|tables?|models?|maps?|research|estimates";
const THIS_OWN =
  `(?:\\b(?:this|my|our|these|Zach['’]s|Scheffler['’]s)\\b|${thirdPerson("his")})\\s+` +
  `${words(2)}(?:case\\s+stud(?:y|ies)|${WORK_NOUN})\\b`;
const THIS_WORK =
  `(?:${THIS_OWN}|\\bthe\\s+${words(2, `same|agency['’]s|federal|its|their|other|${NAMED}|[\\w-]+['’]s`)}` +
  `(?:case\\s+stud(?:y|ies)|${THE_WORK_NOUN})\\b)`;
const THIS_PRONOUN = "\\b(?:(?:part|all|some|most|much|none|any)\\s+of\\s+)?(?:this|it|these|that)\\b";

/**
 * The site's own work as the object of an agency's verb: "BART commissioned
 * the comparison", "VTA funded the atlas", "MTC paid for the analysis". Not
 * one that a description makes somebody else's ("MTC requested the
 * comparison of fare products from each operator"), and a word that any study
 * can be ("the study", "the analysis") only where the clause ends on it: "MTC
 * funded the study in 2019" is about MTC's own study.
 */
const THE_SITE_WORK =
  "\\bthe\\s+(?:[\\w-]+\\s+)?(?:case\\s+study|comparison|atlas|memo)\\b(?!\\s+(?:of|from|that|which|by)\\b)|" +
  "\\bthe\\s+(?:study|analysis|report|research|table|dashboard|model|map|work|findings)\\b(?=\\s*(?:$|[.;:!?—–]))";

/** Who or what a piece of work is attached to: the work itself, "it", or me. */
const SUBJ_WORK = `(?:${THIS_WORK}|${THIS_PRONOUN}|${I_SUBJ})`;

/** Verbs that say an agency asked or paid for a piece of work, in the form that fits "this" and "it". */
const COMMISSIONED_STRONG =
  "commissioned|requested|contracted|sponsored|paid\\s+for|procured|solicited|asked\\s+for|engaged|invited";

/** The same, with verbs that also fit an agency's own projects: "the extension was funded by VTA". */
const COMMISSIONED =
  `${COMMISSIONED_STRONG}|funded|financed|underwritten|adopted|endorsed|approved|used|reviewed|vetted|` +
  "validated|cited|accepted|relied\\s+on";

/** A modal verb: "an agency could use this comparison" says what is possible, not what happened. */
const MODAL = "could|can|may|might|would|should|will|must|shall|cannot";

/** Verbs of putting a piece of work together. */
const PREPARED =
  "prepared|produced|built|written|developed|delivered|conducted|completed|created|designed|drafted|" +
  "compiled|carried\\s+out|undertaken|performed|wrote|made";

/** The words between a piece of work and whom it was for: "prepared for", "built on behalf of". */
const MADE_FOR = `\\s*,?\\s+(?:${PREPARED})\\s+(?:for|on\\s+behalf\\s+of)\\s*:?\\s+`;

/** Not "funded by VTA and the state, the Berryessa extension": a subject of somebody else's follows. */
const NOT_THEIR_SUBJECT = `(?!${gap(40)},\\s*(?:the|an?|its|their)\\s+(?!${words(2)}(?:${WORK_NOUN})\\b))`;


/** Words for the authority that comes with a budget. */
const AUTHORITY_PREFIX =
  "budget(?:ary)?|spending|signing|signature|approval|purchasing|procurement|fiscal|financial|contracting|" +
  "P\\s?&\\s?L";
const AUTHORITY_NOUN =
  "authority|responsibilit(?:y|ies)|oversight|ownership|sign-?off|accountability|control|holder|owner|" +
  "manager|approver";

/** Not some other text's cut: "I cut fare capping from the scope of the first memo". */
const NOT_FROM_SCOPE =
  `(?!${gap(40)}\\bfrom\\s+(?:the|my|this|our)\\s+(?:[\\w-]+\\s+){0,2}?` +
  "(?:scope|memo|page|draft|list|analysis|comparison|table|model)\\b)";


/** Somebody else's job, met through a preposition or a verb of meeting: "thanks to a planner at VTA". */
const PREP_ART =
  "(?<!\\b(?:to|from|with|by|of|than|like|about|interviewed|met|asked|called|emailed|thanked|cited|quoted|" +
  "contacted|spoke|talked)\\s+(?:an?|the|one|another|two|three|several|some)\\s+(?:[\\w'’-]+\\s+){0,3})";

/** Not a sentence that opens on somebody else: "A consultant for BART estimated", "The chief economist at MTC wrote". */
const NOT_AT_START = "(?<!^[\\s\"“'‘(\\[]*(?:an?|the|one|another)\\s+(?:[\\w'’-]+\\s+){0,3})";

/**
 * Words of looking for work: "looking for", "open to", "my goal is", "Next:",
 * "I'd like", "Ideally,". They excuse the role or employer that follows them
 * closely; see asked() below.
 */
const LOOKING_FOR =
  /\b(?:look(?:s|ed|ing)?\s+for|seek(?:s|ing)?|open\s+to|available\s+for|wants?\s+to|(?:['’]d|would)\s+(?:like|love)(?:\s+to)?|would\s+be\s+glad\s+to|interested\s+in|hop(?:e|es|ing)\s+to|aim(?:s|ing)?\s+to|plan(?:s|ning)?\s+to|intend(?:s|ing)?\s+to|keen\s+to|eager\s+to|ready\s+to|targeting|pursuing|(?:my|the)\s+(?:goal|aim|target|ambition|hope|plan|next\s+step)\s+is(?:\s+to)?|(?:my|the)\s+next(?=\s+(?:role|job|step|position|move|post)\b)|next\s*:|ideal(?:ly)?(?:\s+next)?(?:\s+role)?\s*:|target\s+roles?\s*:|appl(?:y|ying|ied)\s+for|want(?:s|ed)?\s*:|ideally)/i;

/**
 * Words between an ask and a role that report the past: "open to new roles
 * after my time at SFMTA", "a role that builds on my four years at SFMTA".
 */
const PAST_MARKER =
  /\b(?:(?:my|our|his)\s+(?:[\w-]+\s+)?(?:time|years?|months?|decades?|tenure|stint|days|experience|background|career|history)|leaving|left|held|spent|having|former(?:ly)?|previous(?:ly)?|because|since|after|following|that|which|who|like|as\s+an?|builds?\s+on|draws?\s+on|when|while|before)\b/i;

/** Words in a match that report a job held, whatever ask comes before them. */
const PAST_JOB =
  /\b(?:worked|served|interned|consulted|joined|left|leaving|joining|spent|held|was|were|been|employed|hired|stationed|seconded|embedded|started|began)\b|['’]m\b|\b(?:my|our)\s+(?:[\w-]+\s+)?(?:time|years?|months?|tenure|stint|work|role|job|position|internship|experience)\b|\b(?:after|following)\s+(?:[\w-]+\s+){0,2}(?:years?|months?|decades?|summers?)\b/i;

/** What a causal or a forecasting sentence would be about. */
const OUTCOME_WORDS =
  "ridership|boardings|riders|trips|fares?|fare\\s+revenue|revenue|recovery|mode\\s+share|transit\\s+use|" +
  "service\\s+levels?";

/** The same, without the words that also describe a plain fact about riders and fares. */
const OUTCOME_STRONG =
  "ridership|boardings|trips|fare\\s+revenue|revenue|recovery|mode\\s+share|transit\\s+use|demand";

/** A transit outcome anywhere in the sentence: what a causal sentence has to be about. */
const OUTCOME = rx(`\\b(?:${OUTCOME_WORDS})\\b`);

/** The outcomes a number moves: what "raised" or "forecast" takes as its object. */
const MEASURE =
  "ridership|boardings|fare\\s+revenue|farebox\\s+\\w+|revenue|trips|riders|demand|transit\\s+use|mode\\s+share";

/**
 * Not the outcome but a count of it, or a piece of work about it: "ridership
 * figures", "BART's ridership share", "the ridership comparison", "trips per
 * person". Moving or forecasting a figure is arithmetic, not an outcome.
 */
const NOT_THE_FIGURES =
  "(?![-\\s]+(?:data|figures?|counts?|numbers?|records|series|tables?|files?|totals?|shares?|ranks?|" +
  "rankings?|columns?|estimates?|definitions?|comparisons?|analys[ei]s|questions?|stud(?:y|ies)|charts?|maps?|" +
  "per\\s+(?:person|capita|head|resident))\\b)";

/** Words that make a figure a measurement rather than an outcome: "reported ridership", "a higher share". */
const MEASURED =
  "reported|measured|counted|recorded|published|share|shares|figures?|counts?|totals?|numbers?|ranks?|" +
  "rankings?|percentages?|medians?|estimates?";

/**
 * Causes that are ways of counting or of writing, not things done to transit:
 * "the effect of counting rules", "due to rounding", "because of how agencies
 * count", "due to space", "the checks led to dropping a measure".
 */
const METHOD =
  "(?:(?:the|a|an|its|their|each|every|this|that)\\s+)?(?:[\\w-]+\\s+)?(?:counting|counts?|rounding|revisions?|" +
  "definitions?|conventions?|rules?|methods?|methodolog(?:y|ies)|estimates?|adjustments?|reporting|" +
  "weighting|pooling|matching|sampling|modes?|base\\s+years?|checks?|tests?|space|length|scope|brevity|" +
  "clarity|readability|simplicity|data(?:sets?)?|sources?|tables?)\\b|how\\b";

/** A clause that opens on a way of counting: "Counting commuter rail raises Denver's boardings". */
const COUNTED_BY =
  "(?<!(?:^|[,;:—–]\\s*)(?:counting|adding|including|excluding|leaving\\s+out|using|summing|dropping|" +
  "pooling|weighting|switching|clustering|grouping|splitting|sorting)\\b[^.;:]{0,60})" +
  "(?<!\\b(?:left\\s+out|excluded|included|counted|dropped|removed)\\b[^.;:]{0,40})";

/** An outcome that went one way: the half of a sentence that "because" then explains. */
const SHIFT =
  "recover(?:ed|s|ing)|fell|falls|dropped(?!\\s+out\\b)|drops|declined|declines|rose|rises|grew|grows|lags?|" +
  "lagged|trails?|trailed|rebounded|collapsed|slumped|plunged|surged|climbed|shrank|returned|came\\s+back|" +
  "(?:is|are|was|were|remains?|stays?|stayed|sits?)\\s+(?:still\\s+|so\\s+|much\\s+|far\\s+)?" +
  "(?:lower|higher|down|up|slower|faster|weaker|stronger|behind|ahead|below|above|low|high|slow)";

/** Verbs for moving an outcome, in the forms that state it happened. */
const MOVED =
  "(?:increas|rais|reduc|doubl|improv|halv|restor)(?:es|ed|ing)|(?:boost|lift|lower|depress|suppress)(?:s|ed|ing)|" +
  "cuts|cutting|cut|grew|hurt|added|adds|drove\\s+(?:up|down)|pushed\\s+(?:up|down)|brought\\s+(?:back|down)";

/**
 * Words that may not stand between such a verb and its outcome. "Seattle
 * increased its ridership" says the count went up, which is a description; "the
 * pilot increased weekend ridership" says what did it. Nor may "what" or "how
 * much": "a cap would reduce what riders pay" is about a price.
 */
const NOT_ITS_OWN = `${LINKING}|its|their|what|how\\s+much`;

/**
 * A basis stated for a cost: "under these assumptions", "holding ridership at
 * 2025 levels", "with ridership held constant", "assuming demand is unchanged",
 * "ridership held at 2025 levels", "at 2025 ridership", "before any new
 * riders", and "ridership unchanged" or "demand fixed" at the start or after a
 * comma ("Ridership unchanged, a daily cap would ..."). What was observed is
 * not a basis: "even though ridership was unchanged", "while demand held up",
 * "as ridership held at 2024 levels", "though ridership was held at 2024
 * levels", "as ridership stood at 2024 levels". After "when", "since",
 * "because", "as" and the like the present tense is still a basis: "when
 * ridership is held constant", "since demand is held fixed", "when ridership is
 * held at 2025 levels".
 */
const STATED_BASIS =
  "\\bunder\\s+(?:these|those|the|my|our|its|three|two|four|several|different|stated|\\d+)\\s+(?:[\\w-]+\\s+){0,2}?assumptions?\\b|" +
  "\\bholding\\s+(?:ridership|demand|trips|boardings)\\b|\\b(?:with|assuming|keeping|if)\\s+(?:\\w+\\s+)?(?:ridership|demand|trips|boardings)\\s+" +
  "(?:is\\s+|was\\s+|stays\\s+|remains\\s+)?(?:held|fixed|constant|unchanged)\\b|" +
  "(?<!\\b(?:while|whilst|though|although|as|since|because|when|whereas|yet|but)\\s+(?=\\w+\\s+(?!(?:is|are)\\b)))" +
  "\\b(?:ridership|demand|trips|boardings)\\s+(?:is\\s+|was\\s+)?(?:held|fixed|kept)\\s+(?:at|constant|fixed|flat|level)\\b|" +
  "\\bif\\s+(?:ridership|demand)\\s+(?:stays?|stayed|holds?|held|remains?|remained)\\b|" +
  "(?:^|,\\s*)(?:ridership|demand|trips|boardings)\\s+(?:(?:held|kept)\\s+)?(?:fixed|constant|unchanged|flat)\\b|" +
  "(?<!\\b(?:while|whilst|though|although|as|since|because|when|whereas|yet|but)\\s+(?:ridership|demand|trips|boardings)\\s+" +
  "(?=(?:was|were|held|stayed|remained|kept|fixed|stood|sat|hovered)\\b)(?:[\\w'’-]+\\s+){1,2})\\b(?:at|on)\\s+\\d{4}\\s+(?:ridership|levels)\\b|" +
  "\\bbefore\\s+any\\s+(?:new\\s+)?riders\\b";

/**
 * Text inside one clause: no stop, semicolon, comma, question mark or
 * exclamation mark, though a comma or a stop between digits ("$12,000",
 * "$1.2 million") is part of a number.
 */
const IN_CLAUSE = "(?:[^.;!?,]|(?<=\\d)[.,](?=\\d))*";

/**
 * Text as far as the end of the sentence or a semicolon, though a stop
 * between digits ("$1.2 million") is part of a number.
 */
const IN_SENTENCE = "(?:[^.;!?]|(?<=\\d)\\.(?=\\d))*";

/**
 * Not fare or farebox revenue at a stated basis: what a cap would cost on
 * stated terms, not what it did to riders. The basis may come before the
 * revenue, with at most one comma between them ("Holding ridership at 2025
 * levels, a daily cap would reduce fare revenue by about $12 million a
 * year"). After the revenue it has to be in the same clause, or straight
 * after the comma that ends it ("..., holding ridership at 2025 levels"),
 * and a figure restated after a comma may come first ("by 3%, or $2 million,
 * holding ridership constant"). A projection, with "would" or "will" just
 * before the verb ("would reduce", "would not cut"), may state its basis
 * anywhere in the sentence, as far as a semicolon. Otherwise a basis in
 * another clause does not cover the revenue: "Fare capping cut fare revenue
 * by 3%, though under these assumptions the loss would be smaller" is
 * flagged, and so is "a fare cap would reduce fare revenue by 3%".
 */
const NOT_REVENUE_AT_A_BASIS =
  `(?!(?:fare(?:box)?\\s+)?revenue\\b(?:(?<=(?:${STATED_BASIS})${IN_CLAUSE}(?:,${IN_CLAUSE})?)|` +
  `(?=${IN_CLAUSE}(?:,\\s*(?:or\\s+)?(?:(?:about|roughly|around|nearly|almost|some)\\s+)?[$\\d]${IN_CLAUSE})?(?:,\\s*)?(?:${STATED_BASIS}))|` +
  `(?<=\\b(?:would|will)\\s+(?:[\\w'’-]+\\s+){1,3}(?:fare(?:box)?\\s+)?revenue)` +
  `(?:(?<=(?:${STATED_BASIS})${IN_SENTENCE})|(?=${IN_SENTENCE}(?:${STATED_BASIS})))))`;

/**
 * Not an agency moving its own count ("BART added riders in 2024"), and not
 * systems, agencies or operators doing so: "20 of the 24 systems increased
 * ridership between 2023 and 2025", "most systems increased ridership once
 * offices reopened". It is a cause again when the rest of the sentence, as far
 * as a semicolon (a stop between digits, as in "1.5%", does not end it), names
 * a means: "by" with an -ing word, "by means of", "with", "after", "through",
 * "thanks to", "because", "due to", "following", "on the back of", "as a result
 * of" or "in response to"; "when", "whenever", "once", "where" or "wherever"
 * before "they" or the systems, agencies or operators themselves, unless
 * "were", "was", "are", "is", "had", "have", "reported", "report", "counted",
 * "measured" or "compared" comes next and no fare, cap, transfer, discount,
 * pass or service follows in the clause ("when they reported twelve full
 * months", "where they had the most room to recover"; but "when they were given
 * a fare cap" names a means); fares falling ("when fares fell", "as fares were
 * cut"); one of those words or "as", then "they", "it" or the systems, agencies
 * or operators, and one or two words before a fare, cap, transfer, discount,
 * pass or service, or "cheaper" ("as they cut fares", "as it got cheaper to
 * ride", "once it capped fares"); or "using", "via" or "from" before one ("via
 * free transfers"). A fare, cap, transfer, discount, pass or service is not a
 * means before "card", "data", "count", "tap", "records", "box", "collection",
 * "payment", "media" or "revenue": "counted using fare-card taps". "When it" or
 * "where it" alone is a time or a place, not a means: "Operators increased
 * ridership when it mattered most" passes. Any "with" counts, so "with Seattle
 * in the lead" is read as a means.
 */
const NOT_BY_AN_AGENCY =
  `(?<!\\b${NAMED}\\s+(?:(?:also|then|later|quickly|slowly|steadily)\\s+)?)` +
  `(?<!\\b(?:systems|agencies|operators)\\s+(?=\\w+\\s+(?!${IN_SENTENCE}\\b(?:by\\s+(?:\\w+ing|means\\s+of)|with|after|through|` +
  "thanks\\s+to|because|due\\s+to|following|on\\s+the\\s+back\\s+of|as\\s+a\\s+result\\s+of|in\\s+response\\s+to|" +
  "(?:when(?:ever)?|once|where(?:ver)?)\\s+(?:they|agencies|operators|systems)\\b(?!\\s+(?:were|was|are|is|had|have|reported|report|counted|measured|compared)\\b" +
  `(?!${IN_CLAUSE}\\b(?:fares?|caps?|capping|transfers?|discounts?|pass(?:es)?|service|cheaper)\\b(?![-\\s]+(?:cards?|data|counts?|taps?|records|box|collection|payments?|media|revenue)\\b)))|` +
  "(?:when(?:ever)?|once|where(?:ver)?|as)\\s+(?:the\\s+)?fares?\\s+(?:fell|dropped|went\\s+down|came\\s+down|were\\s+(?:cut|capped|lowered|reduced))|" +
  "(?:(?:as|when(?:ever)?|once|where(?:ver)?)\\s+(?:they|it|agencies|operators|systems)\\s+(?:\\w+\\s+){1,2}?|(?:using|via|from)\\s+(?:\\w+\\s+)?)" +
  "(?:fares?|caps?|capping|transfers?|discounts?|pass(?:es)?|service|cheaper)(?![-\\s]+(?:cards?|data|counts?|taps?|records|box|collection|payments?|media|revenue)\\b))\\b)))";

/** Publishers of transit figures that are not agencies: "the NTD", "TCRP", "APTA". */
const PUBLISHER = "NTD|National\\s+Transit\\s+Database|TCRP|APTA|FTA|TRB|GAO|CBO";

/**
 * A possessive that makes what follows somebody else's, even after "my" or
 * "our": a person's or a client's ("my colleague's memo", "our client's
 * report").
 */
const SOMEONE_ELSES = `(?:${PERSON}|client)s?['’]s\\b`;

/**
 * Another source named in a sentence: an agency's own study ("SFMTA's
 * evaluation", "BART's 2023 ridership study"); an agency that ran, published,
 * estimated, found, reported, released, evaluated or modelled something ("SFMTA
 * ran a regression"); an agency, or up to two words after it, saying, telling,
 * thinking, hearing or presenting something, or being told it ("Metra's board
 * heard that", "Metra's board hears that", "MBTA planners told the board
 * that"); "according to"; "per" an agency or a PUBLISHER ("Per the NTD"; not
 * "per trip"), or "per" anyone else where a clause or an aside begins ("Per one
 * planner, the data show", "The data, per the agency, show"; not "Per capita",
 * "Per my analysis" or "Per the memo"); a fact book after a possessive or a
 * PUBLISHER ("APTA's 2024 fact book", "the APTA fact book"); a PUBLISHER before
 * a numbered table or figure ("TCRP Table 2"); or a word for a study, one or
 * more ("In the TCRP report", "In several studies"), unless it is this one,
 * mine, ours or his, with up to two words between and perhaps a possessive that
 * is not SOMEONE_ELSES ("our two published reports", "as stated in my team's
 * report"), or one I or we wrote, built, published or the like ("the reports I
 * wrote"). An agency named for another reason is not a source: "For BART, the
 * analysis shows".
 */
const ANOTHER_SOURCE =
  `${NAMED}(?:['’]s\\s+(?:[\\w-]+\\s+){0,2}?(?:evaluation|study|studies|report|paper|review|analysis|model|regression|` +
  "estimates?|findings?|research|survey)|\\s+(?:ran|published|estimated|found|reported|released|evaluated|modell?ed)|" +
  `(?:['’]s)?\\s+(?:[\\w-]+\\s+){0,2}?(?:${SAYING}|hears?|heard|presents?|presented|was\\s+told|were\\s+told))|` +
  "according\\s+to|(?<!\\b(?:this|my|our|his)\\s+(?:[\\w-]+\\s+){0,2}" +
  `(?:(?!${SOMEONE_ELSES})[\\w-]+['’]s\\s+(?:[\\w-]+\\s+)?)?)\\b(?:evaluations?|stud(?:y|ies)|reports?|papers?|reviews?)` +
  "(?!\\s+(?:I|we)\\s+(?:wrote|built|published|prepared|made|ran|did|authored|drafted)\\b)|" +
  `\\bper\\s+(?:the\\s+)?(?:${NAMED}|${PUBLISHER})\\b|` +
  `(?<=(?:^|[,;:(\\[—–])[\\s"“'‘(\\[]*)\\bper\\s+(?!(?:(?:the|an?)\\s+)?(?:my|our|this|his|capita|cent|annum|se|diem|` +
  "comparison|analys[ei]s|model|memo|regression|table|chart|data|figure|number|atlas|trip|ride|rider|boarding|mile|" +
  "hour|day|week|month|year|person|head|passenger|vehicle)s?\\b)[\\w-]+|" +
  `(?:['’]s|\\b(?:${PUBLISHER}))\\s+(?:[\\w-]+\\s+){0,2}?fact\\s*book|` +
  `\\b(?:${PUBLISHER})\\s+(?=(?:table|figure)\\s+(?:[IVX]+|\\d+)\\b)`;

/**
 * A quotation I take up as my own: after its closing mark, and before the
 * next stop, "and", "but", "which" or a semicolon, then "I" or "we" and
 * "agree", "concur" or "share", with "with her", "with him", "with them",
 * "with it", "with this" or "with that" or not, where the clause ends: "...,
 * one planner told me, and I agree", "..., which I share", "...; I agree",
 * "..., and I agree with her.". Agreement that goes on is a view of its own and
 * does not count: "I agree that ...", "I agree it deserves a proper study", "I
 * agree only that ...", "I share her doubts".
 */
const ENDORSED =
  `[^“”"]*[”"][^.!?]*?(?:\\b(?:and|but|which)\\s+|;\\s*)(?:I|we)\\s+(?:agree|concur|share)\\b(?:\\s+with\\s+(?:her|him|them|it|this|that))?(?=\\s*(?:[.;!?,)”"]|$))`;

/**
 * My own work, or my own team, as the one that gives a quotation: "my memo
 * notes", "our 2024 report adds", "this memo says", "the atlas notes", "the
 * atlas memo notes", "the memo adds", "our team concluded", "my two-person
 * research team concluded". Not my notes: "my interview notes say" gives
 * somebody else's words. Not SOMEONE_ELSES work: "my colleague's memo notes".
 * Not a group I only sit in, hire or study: "my focus group said", "our law
 * firm said", "my client's team replied". Not a team after "on", "in", "from",
 * "at", "with", "for", "among", "told", "tells", "emailed" or "of" ("in the
 * words of" aside), where somebody else speaks or is spoken to: "a planner on
 * my team said", "“...,” one planner told my team".
 */
const MY_WORK_SAYS =
  `(?:(?:${POSS}|\\b(?:this|these))\\s+(?:(?!${SOMEONE_ELSES})[\\w'’-]+\\s+){0,2}?(?!notes?\\b)(?:${STUDY}|${WORK_NOUN})|` +
  `(?<!\\b(?:on|in|from|at|with|for|among|told|tells|emailed)\\s+|(?<!\\bwords\\s+)\\bof\\s+)` +
  `\\b(?:my|our)\\s+(?:(?!(?:${PERSON}|client|focus|user|study|discussion|reading|peer|control|law)\\b|[\\w-]+['’]s\\b)[\\w'’-]+\\s+){0,2}?(?:team|group|lab|firm)|` +
  `\\bthe\\s+(?:atlas(?:\\s+(?!notes?\\b)(?:${STUDY}|${WORK_NOUN}))?|memo))\\b`;

/**
 * Somebody else's piece of work: "one planner's memo", "her report", "SFMTA's
 * 2024 fare policy memo", "my colleague's memo". Not mine or my team's: "Zach's
 * memo", "my team's memo", "this site's memo", "the atlas's memo", "my memo's
 * summary".
 */
const OTHERS_WORK =
  `(?:(?!(?:Zach|Scheffler)['’]s|(?<=\\b(?:my|our|his|this|these)\\s+(?:[\\w'’-]+\\s+)?)(?!${SOMEONE_ELSES})[\\w-]+['’]s|(?<=\\bthe\\s+)atlas['’]s)[\\w-]+['’]s|\\b(?:her|their|its))\\s+(?:[\\w'’-]+\\s+){0,4}?(?:${STUDY}|${WORK_NOUN})\\b`;

/**
 * Verbs that give a quotation to whoever does them: SAYING, "put it", "puts
 * it", "wrote", "noted", "added", "replied", "answered", "observed",
 * "admitted", "stated", "concluded" and the like, and "according to" or "in the
 * words of" somebody who is not my own work. "Notes" and "adds" right after
 * "my", "the" or another such word are nouns.
 */
const ATTRIBUTING =
  `${SAYING}|puts?\\s+it|wrote|writes|noted|(?<!\\b(?:my|our|his|her|their|its|your|the|these|those|[\\w-]+['’]s)\\s+)(?:notes|adds)|` +
  "added|replied|replies|answered|answers|responded|observed|remarked|commented|admitted|conceded|insisted|stated|" +
  "states|concluded|concludes|testified|emailed|recounted|acknowledged|cautioned|warned|stressed|emphasi[sz]ed|" +
  `disagreed|agreed|(?:according\\s+to|in\\s+the\\s+words\\s+of)(?!\\s+${MY_WORK_SAYS})|in\\s+(?:her|their)\\s+(?:own\\s+)?words`;

/**
 * The words between a verb of ATTRIBUTING and the opening mark of the quotation
 * it gives: up to ten, each after a space, a comma or a dash, and each may sit
 * in brackets or hold a stop or a sign ("U.S.", "$1.2"): "One planner told me
 * in 2024, “I think ...”", "One planner told my class during a long call in the
 * spring of 2024, “...”", "One planner said — in a 2024 interview — “...”",
 * "One planner put it this way: “...”", "One planner told Zach in 2024, “...”",
 * "One planner told me, when I asked, “...”", "One planner told me after
 * reading my memo, “...”". The words stop where a clause of mine may begin: at
 * another such verb (not "recall" in "as I recall"), "but" or "he"; at "I" or
 * "we", unless "when", "as", "after", "while", "since", "because", "if" or a
 * word like them comes just before and does not itself follow a comma or a dash
 * and "and", "or", "so", "then" or "yet" ("Others said so, and when I checked,
 * “I found ...”" is mine), or "quote" and a comma, a colon or a dash follow
 * ("and I quote,"); at "my" or "our" before a word for my work, with no
 * SOMEONE_ELSES between (not "in my colleague's memo"), after "in", "from",
 * "by", "on" (not "commented on", "remarked on" or "based on"), "and to" or a
 * word like them ("in my memo", "and to my own analysis"; not "One planner
 * commented on my memo: “...”"), or after "as", "like", "according to", "in
 * line with", "consistent with" or "in keeping with" ("as my memo shows"); at
 * "my", "our" or my name after a comma, with "and", "so" or "then" or not, or
 * after "by"; and, after a comma and "and", "so" or "then", at MY_WORK_SAYS or
 * at "the memo", "the analysis" and the like. So the quotation is mine in "One
 * planner said in 2024 that fares matter, and I said, “I found ...”", "Others
 * said otherwise, but the atlas memo is clear: “We found ...”" and "Others said
 * so, and the memo concludes: “I found ...”".
 */
const BEFORE_THE_QUOTE =
  `(?:\\s+(?:my|our)(?<=\\b(?:told|tells)\\s+(?:my|our)))?` +
  `(?:(?:,?\\s+|\\s*[—–]\\s*)(?!(?:${ATTRIBUTING}|puts?|he|but)\\b(?<!\\bas\\s+(?:I|we)\\s+recall)|` +
  `(?<!(?<![,—–]\\s*(?:and|or|so|then|yet)\\s+(?:then\\s+)?)\\b(?:when|whenever|as|after|before|while|once|since|because|if|until)\\s+)(?:I|we)\\b(?!\\s+quote\\s*[,:—–])|` +
  `(?<=\\b(?:in|from|by|(?<!\\b(?:commented|comments|commenting|remarked|based)\\s+)on|per|under|through|via|(?:and|or)\\s+to)\\s+)` +
  `(?:my|our)\\s+(?:(?!${SOMEONE_ELSES})[\\w'’-]+\\s+){0,2}?(?!notes?\\b)(?:${STUDY}|${WORK_NOUN})\\b|` +
  `(?<=\\b(?:as|like|according\\s+to|(?:in\\s+line|consistent|in\\s+keeping)\\s+with)\\s+)(?:my|our)\\s+(?:(?!${SOMEONE_ELSES})[\\w'’-]+\\s+){0,2}?(?:${WORK_NOUN})\\b|` +
  `(?<=(?:,|\\bby)\\s+(?:(?:and|so|then)\\s+)?)(?:my|our|Zach|Scheffler)\\b|` +
  `(?<=,\\s+(?:and|so|then)\\s+)(?:${MY_WORK_SAYS}|the\\s+(?:comparison|analysis|model|memo|regression)\\b))` +
  `[(\\[]?[\\w'’$.%-]+[)\\]]?){0,10}`;

/**
 * Words that may stand between me and a verb of ATTRIBUTING: "I have since
 * told", "I then wrote". Not a verb: "a planner I interviewed told me" is the
 * planner's.
 */
const SAID_AUX = `(?:(?:${AUX_WORDS}|since|myself|ourselves|both|\\w+ly)\\s+){0,3}?`;

/**
 * Words that end a phrase after my work and may begin somebody else's clause:
 * "my memo to the board" goes on, "my memo to one planner who" does not.
 */
const NOT_MY_ASIDE =
  "who|whom|whose|which|that|where|when|while|after|before|as|because|since|if|until|and|or|but|she|he|they|" +
  "her|him|them|his|their|it|its|I|we|me|us|literature|stud(?:y|ies)|research|evidence|papers?|findings|reviews?|" +
  `evaluations?|(?:${PERSON})s?`;

/**
 * Who gives a quotation when it is me: "I said", "I have since told", "Zach, a
 * planner in Oakland, told", "Zach Scheffler (he/him) told", my own work or
 * papers ("my memo notes", "the atlas memo notes", "my CV states"; not
 * SOMEONE_ELSES: "my advisor's thesis states"), also with an aside or a short
 * phrase after them ("My memo, published in 2024, concluded", "My memo (2024)
 * concluded", "Our memo to the board concluded", "My memo, which one planner
 * reviewed, concludes"), but not after "to", "on", "about", "regarding",
 * "against" or "with" ("One planner's reply to my memo said" is the planner's);
 * my work through "which" or "that" ("One planner disagreed with my memo, which
 * concluded"; not "a reply to my memo, which said"); work I wrote, ran, led or
 * the like ("The memo I wrote in 2024 concludes", "The team I led concluded";
 * not "The report I read concludes"); "the analysis", "the comparison", "the
 * model" or "the regression" at the start of a sentence, after a short opening
 * phrase, or after a comma and "and", "so", "then" or "but", unless
 * ANOTHER_SOURCE comes before it ("The analysis concluded"; not "SFMTA ran a
 * regression, and the model concluded"); nobody, in a passive with no "by" in
 * the four words after its verb, no "by" before "a", "one", "her", a possessive
 * or the like in the nine ("by one planner", "by SFMTA's board"), and no other
 * source or other person's work ("As noted in the memo", "As explained above";
 * not "As noted by one planner", "As noted at the 2024 hearing by one planner",
 * "As stated in the TCRP report", "As noted in one planner's memo"); nobody at
 * the start of a sentence, with a past-tense verb of ATTRIBUTING but "wrote",
 * "put" and those of SAYING ("added", "noted", "stated", "concluded",
 * "testified" and the like), then "in", "on", "at" or the like, no "by" in the
 * four words after the verb and no other source or other person's work after
 * "in" ("Added in the 2025 revision: “...”", "Testified at the 2024 hearing:
 * “...”"; not "Added one planner:", "Stated in her report:"); or nobody in
 * source code, where a verb at the start of a line or after a bracket, then a
 * colon and a straight mark, is a key: 'notes: "I found ..."'.
 */
const I_GIVE =
  `\\b(?:I|we|Zach|Scheffler)(?:\\s*,[^,.;:!?“”"]{1,90},|${BRACKET_ASIDE})?\\s+${SAID_AUX}|` +
  `(?<!\\b(?:to|on|about|regarding|against|with)\\s+)(?:${MY_WORK_SAYS}|\\bthe\\s+(?:CV|cover\\s+letter)\\b|` +
  `\\b(?:my|our)\\s+(?:(?!${SOMEONE_ELSES})[\\w'’-]+\\s+)?(?:CV|cover\\s+letter|thesis|dissertation|portfolio|website|testimony|statement|proposal|slides|deck|presentation|talk|essay|article|letter)\\b)` +
  `(?:\\s*,[^,.;:!?“”"]{1,90},|${BRACKET_ASIDE}|\\s+(?:for|to|on|at|in|from|about)(?:\\s+(?!(?:${NOT_MY_ASIDE})\\b)[\\w'’$.%-]+){1,3}?)?\\s+${SAID_AUX}|` +
  `(?<!\\b(?:to|on|about|regarding|against|of|in|for|from|at)\\s+)${MY_WORK_SAYS}\\s*,\\s*(?:which|that)\\s+${SAID_AUX}|` +
  `\\bthe\\s+(?:(?!(?:${NAMED}|${PUBLISHER})\\b|[\\w-]+['’]s\\b)[\\w'’-]+\\s+)?(?:${STUDY}|${WORK_NOUN}|team|group|lab|firm)\\s*,?\\s+(?:(?:which|that)\\s+)?(?:I|we)\\s+` +
  `(?:(?:also|then|later|first|have|had|just|recently)\\s+)?(?:wrote|built|made|led|ran|prepared|published|authored|drafted|produced|designed|created|sent|submitted|gave|presented|delivered|finished|completed)\\b` +
  `(?:\\s+(?!(?:${NOT_MY_ASIDE}|whether)\\b)[\\w'’$.%-]+){0,4}?,?\\s+${SAID_AUX}|` +
  `(?:^[\\s"“'‘(\\[]*(?:[\\w'’$.%-]+(?:\\s+[\\w'’$.%-]+){0,2}\\s*,\\s+)?|,\\s+(?:and|so|then|but)\\s+)(?<!(?:${ANOTHER_SOURCE})\\b[^.!?]*)` +
  `the\\s+(?:(?!(?:${NAMED}|${PUBLISHER})\\b|[\\w-]+['’]s\\b)[\\w'’-]+\\s+)?(?:comparisons?|analys[ei]s|models?|regressions?)\\s+${SAID_AUX}|` +
  `\\bas\\s+(?!\\w+(?:\\s+[\\w'’-]+){0,3}\\s+by\\b|\\w+(?:\\s+[\\w'’-]+){4,8}\\s+by\\s+(?:an?|one|two|three|several|some|another|her|his|their|[\\w-]+['’]s)\\s|\\w+\\s+in\\s+(?:[\\w'’-]+\\s+){0,3}?(?:(?:${ANOTHER_SOURCE})\\b|${OTHERS_WORK}))|` +
  `^[\\s"“'‘(\\[]*(?=(?:added|noted|replied|answered|responded|observed|remarked|commented|admitted|conceded|insisted|` +
  "stated|concluded|testified|emailed|recounted|acknowledged|cautioned|warned|stressed|emphasi[sz]ed|disagreed|agreed)" +
  `\\s+(?:in|on|at|later|since|earlier|above|below)\\b)(?!\\w+(?:\\s+[\\w'’-]+){0,3}\\s+by\\b|\\w+\\s+in\\s+(?:[\\w'’-]+\\s+){0,3}?` +
  `(?:(?:${ANOTHER_SOURCE})\\b|${OTHERS_WORK}))|` +
  `(?:^|[{(\\[])\\s*(?=(?:${ATTRIBUTING})\\s*:\\s*")`;

/**
 * Somebody other than me, by pronoun or by job or relation: "she", "her",
 * "they", "one planner", "a BART planner", "two analysts", "my advisor". Not
 * a job set beside me or after "as": "Zach Scheffler, a transit planner:",
 * "as a planner".
 */
const THIRD_PARTY =
  `\\b(?:she|her|hers|they|their|someone|somebody)\\b|` +
  `(?<!\\b(?:I|me|we|us|Zach|Scheffler)(?:${BRACKET_ASIDE})?\\s*,\\s*|\\bas\\s+)` +
  `\\b(?:an?|the|another|one|two|three|several|some|many|my|our|[\\w-]+['’]s)\\s+(?:[\\w'’-]+\\s+){0,3}?(?:${PERSON})s?\\b`;

/** What I did to the people whose words I give: "one of the planners I interviewed said". */
const MET_THEM =
  "\\s+(?:interviewed|asked|spoke\\s+(?:to|with)|talked\\s+(?:to|with)|met|surveyed|quoted|emailed|called|reached)\\b";

/**
 * Me as the one who holds a view, just before the word for it: "I found", "Zach
 * Scheffler (he/him) found", "my analysis shows", "my estimates", "our model of
 * BART data shows", "my study of SFMTA's evaluation data shows", "the atlas
 * shows", "the data suggest", "Table I shows". Not someone of mine or
 * SOMEONE_ELSES work ("my advisor found", "our partners found", "my colleague's
 * analysis shows"), and not my account of other people's work: a word for my
 * work with "of", "on" or "from" and then, within three words, the literature,
 * studies, research, evidence, papers, findings, reviews, evaluations,
 * elasticities, meta-analyses, or published, prior, past, previous, existing or
 * recent work ("my summary of the literature finds", "my notes from the TCRP
 * review say"), unless data, figures, numbers, totals or counts follow. An "I"
 * or "we" that opens a quotation is mine when I am the one quoted, before it by
 * I_GIVE ("I said, “I found ...”", "My memo notes, “I found ...”", "As noted
 * above, “We found ...”", 'notes: "I found ..."') or after it by me, my name,
 * "he" or my work ("“I think ...,” I wrote", "“I found ...,” Zach Scheffler
 * said", "“I found ...,” he said", "“I found ...,” notes my memo"), when I take
 * the quotation up (ENDORSED), or when it is said of me ("“He found ...,” a
 * colleague said of me", "“I found ...,” said Zach"; but "“I think ...,” one
 * planner told Zach" is the planner's), and not when somebody else is quoted
 * ("“I think ...,” one planner told me", "“I think ...,” he told me", "One
 * planner told me in 2024, “I think ...”", "“I think ...” is how one planner
 * put it", "Her answer: “I think ...”", "“I think ...” — one planner, in a 2024
 * interview", "Her reply, as noted above: “I think ...”"). Somebody named
 * before a colon or a dash keeps the quotation only as far as a verb of
 * ATTRIBUTING that does not follow "as"; past such a verb the verb decides:
 * "One planner said so, and the memo answered: “I found ...”" and "My memo,
 * which one planner reviewed, concludes: “I found ...”" are mine. "He" before
 * the verb is not read as me: "He said, “I found ...”" passes. An "I" or "we"
 * further into a quotation is read as mine whoever is quoted: "One planner told
 * me, “Honestly, I think ...”" is flagged. "The analysis", "the model", "the
 * data" and the like, and a numbered table or figure, are not mine in a
 * sentence that names ANOTHER_SOURCE before them ("In SFMTA's evaluation, the
 * model shows"), or right after them, after a comma or in a bracket, as an
 * agency, a PUBLISHER or another source ("Table 2 (from SFMTA's 2024
 * evaluation) shows", "The data, from SFMTA's 2024 evaluation, show", "Table 3
 * (TCRP, 2019) shows"), unless that aside says "I", "we", "my", "our" or "mine"
 * ("Table 2, which I built from the federal counts, shows"); nor is a numbered
 * table or figure after a possessive ("SFMTA's Table 2 shows"). "Could" is not
 * among the words that may follow: "I could argue that ..." is not a finding.
 */
const MY_VIEW =
  `(?:(?:(?=(?<=[“"]\\s*)${ENDORSED})|(?<!(?<!${I_GIVE})\\b(?:${ATTRIBUTING})${BEFORE_THE_QUOTE}\\s*[,:—–]?\\s*[“"]\\s*)` +
  `(?<![“"]\\s*(?=(?:I|we|he)\\b[^“”"]*[”"]\\s*,?\\s*(?:(?!(?:I|we)\\b(?!(?<=[\\w'’-]\\s+(?:I|we))${MET_THEM})|(?:Zach|Scheffler)\\b|` +
  `he\\b(?!\\s+${SAID_AUX}[\\w'’-]+(?:\\s+to)?\\s+(?:me|us)\\b)|${MY_WORK_SAYS}|as\\s+(?:${ATTRIBUTING})\\b(?!(?:\\s+[\\w'’-]+){0,3}\\s+by\\b|(?:\\s+[\\w'’-]+){4,8}\\s+by\\s+(?:an?|one|two|three|several|some|another|her|his|their|[\\w-]+['’]s)\\s|` +
  `\\s+in\\s+(?:[\\w'’-]+\\s+){0,3}?(?:(?:${ANOTHER_SOURCE})\\b|${OTHERS_WORK})))` +
  `[\\w'’-]+\\s+){0,8}?(?:${ATTRIBUTING})\\b(?!(?<!\\b(?:told|tells|emailed))\\s+(?:Zach|Scheffler)\\b|\\s+of\\s+(?:me|us)\\b|\\s+${MY_WORK_SAYS})))` +
  `(?<!(?:${THIRD_PARTY})(?:(?!\\b(?:I|we|me|us|my|our|mine|Zach|Scheffler)\\b|(?<!\\bas\\s+)\\b(?:${ATTRIBUTING})\\b)[^.;!?“”"])*?[:—–.]\\s*[“"]\\s*)` +
  `(?<![“"]\\s*(?=(?:I|we|he)\\b[^“”"]*[”"]\\s*[,—–]?\\s*(?:${THIRD_PARTY})(?=\\s*[,.;)]|\\s*$|\\s+(?:in|at|on|from|during)\\b))))${I_SUBJ}|` +
  `${POSS}(?:\\s+(?:(?!(?:${LINKING})\\b|${SOMEONE_ELSES})[\\w'’-]+\\s+){0,2}?(?:${STUDY}|${WORK_NOUN}|results?|regressions?|team|group|lab|firm)\\b` +
  "(?!\\s*[(\\[]?\\s*(?:of|on|from)\\s+(?:[\\w'’-]+\\s+){0,3}?(?:literature|stud(?:y|ies)|research|evidence|papers?|findings|" +
  "reviews?|evaluations?|elasticities|meta-analys[ie]s|(?:published|prior|past|previous|existing|recent)\\s+work)\\b" +
  "(?!\\s+(?:data|figures|numbers|totals|counts)\\b))" +
  "(?:\\s+(?:of|for|on|in|from|with|using|across)\\s+(?:[\\w'’-]+\\s+){0,3}?[\\w'’-]+)?)?|" +
  "(?:\\bthis\\s+(?:atlas|comparison|analysis|model|memo|regression|table|chart)|\\bthe\\s+atlas|" +
  `(?<!(?:${ANOTHER_SOURCE})\\b[^.!?]*)` +
  "(?:\\bthe\\s+(?:comparison|analysis|model|memo|regression|table|chart|data|figures|numbers)|" +
  "(?<!['’]s\\s+)\\b(?:table|figure)\\s+(?:[IVX]+|\\d+)\\b)" +
  `(?!\\s*(?:,\\s*|[(\\[]\\s*)(?![^.;:!?()\\[\\]]{0,90}?\\b(?:I|we|my|our|mine)\\b)(?:(?:the\\s+)?(?:${NAMED}|${PUBLISHER})\\b|` +
  `[^.;:!?()\\[\\]]{0,90}?(?:${ANOTHER_SOURCE}|\\b(?:${PUBLISHER}))\\b)))` +
  "(?:['’]s\\s+[\\w'’-]+)?)" +
  `(?:\\s*,[^,.;:!?]{1,90},|${BRACKET_ASIDE})?` +
  "(?:\\s+(?:also|first|then|later|once|recently|previously|since|already|just|ever|now|still|clearly|consistently|" +
  "repeatedly|independently|actually|really|strongly|firmly|can|have|has|had|did|do|does|was|is|am|were|are|" +
  "been|will|would))*\\s+";

/**
 * Somebody else's view of a cause, or a question about one: "Agencies hope
 * fare capping boosts ridership", "most studies find that lower fares increase
 * ridership", "LA Metro reports that its program increased ridership",
 * "whether a cap would raise ridership", "how much a cap would raise
 * ridership". A hope, an expectation or an assumption is a view whoever holds
 * it. A finding, a belief, a report or a statement is one only when it is not
 * mine: "I found that fare capping raised ridership by 8%" and "my analysis
 * shows that ..." claim the cause. "Reported" after "the", "a", "its",
 * "widely" and the like describes the thing, not a report: "The widely
 * reported fare cut increased ridership by 8%" claims the cause. Up to five
 * words, figures and words in quotation marks among them, may stand between
 * the view and the cause: "published elasticities suggest that a 10% fare cut
 * would ...", "studies suggest that 'free' transit increases ridership". After
 * "how much" or "how far" they may not end in "and", "but" or "then": "A cap
 * reduced how much riders spent and raised ridership by 4%" claims the cause.
 */
const NOT_A_VIEW =
  `(?<!\\bhow\\s+(?:much|far)\\s+(?:${QUOTED_WORD}\\s+){0,5}(?<!\\b(?:and|but|then)\\s+))` +
  "(?<!\\b(?:hope|hopes|hoped|hoping|expect|expects|assume|assumes|whether|if|" +
  `(?<!${MY_VIEW})(?:claim|claims|claimed|believe|believes|argue|argues|say|says|said|report|reports|(?<!\\b(?:the|a|an|its|their|this|that|these|those|widely|officially|first|initially|originally)\\s+)reported|` +
  "think|thinks|find|finds|found|show|shows|showed|suggest|suggests|estimates?|estimated|estimating))\\s+(?:that\\s+)?" +
  `(?:${QUOTED_WORD}\\s+){0,5})`;

/** A change in an outcome, as a noun: what "explains" takes as its object. */
const CHANGE =
  "drop|fall|decline|rise|gap|increase|decrease|loss|gain|shortfall|recovery|rebound|slump|collapse|lag|" +
  "growth|surge|jump|dip|shift";

/**
 * The same verbs bare, as they follow "would" or a plural subject. Not after
 * "to", which states a purpose ("cut fares to increase ridership"), unless the
 * "to" follows "helped"; and not after "may", "might", "can" or "could", which
 * name a possibility: "higher fares may reduce ridership".
 */
const MOVE =
  "(?<!(?<!\\bhelp(?:s|ed|ing)?\\s)\\bto\\s)(?<!\\b(?:may|might|can|could)\\s+(?:\\w+\\s+)?)" +
  "(?:increase|raise|reduce|double|improve|boost|lift|depress|suppress|restore)";

/** Measures a forecast is of, as nouns. */
const MEASURE_N = "ridership|boardings|fare\\s+revenue|revenue|demand|travel\\s+demand|recovery";
const FORECAST_N = "forecasts?|projections?|predictions?";

/**
 * Not a forecast reported from somebody else, or put as a question: "BART's
 * budget says fare revenue is expected to", "when ridership will return".
 */
const NOT_REPORTED =
  "(?<!\\b(?:says?|said|reports?|reported|according\\s+to|shows?|showed|assumes?|assumed|when|whether|if|" +
  `how\\s+(?:much|far|fast|soon|quickly)|(?:${NAMED}|agenc(?:y|ies)|plans?|boards?|budgets?)(?:['’]s)?\\s+` +
  "(?:\\w+\\s+)?(?:expects?|projects?|forecasts?|predicts?|anticipates?))\\b[^.;:!?]{0,60})";

/** What a forecast says ridership will do. Not "will be revised", "will reach out" or "will be at risk". */
const FORECAST_VERB =
  "(?:recover|reach(?!\\s+out\\b)|return|rise|grow|fall|exceed|hit|rebound|climb|decline|drop|surpass|" +
  "increase|double|top|pass|plateau|settle|(?:stay|remain)\\s+(?:below|above|under|over|at|near|flat|low|high|\\d)|" +
  "be\\s+(?:back|above|below|higher|lower|over|under|at\\s+(?:\\d|its|their|the\\s+\\d|\\$|pre)|\\d))\\b" +
  "(?!\\s+(?:revised|updated|restated|reported|counted))";

/** Words for a judgement about fairness, as Title VI work produces. */
const EQUITY_WORK =
  "analys[ei]s|determinations?|findings?|assessments?|evaluations?|reviews?|stud(?:y|ies)|reports?";

/** The kinds of fairness analysis Title VI asks of an agency. */
const EQUITY_TERM =
  "Title[-\\s]+(?:VI|6)|civil[-\\s]+rights|(?:fare|service)\\s+equity|DI\\s*\\/\\s*DB|disparate[-\\s]+impact|" +
  "disproportionate[-\\s]+burden|environmental[-\\s]+justice";

/** Who a Title VI analysis is about. */
const PROTECTED =
  "minority|low-income|lower-income|riders\\s+of\\s+colou?r|communities\\s+of\\s+colou?r|Black|Latino|Latina|" +
  "Hispanic|limited-English|disabled";

/** Patterns whose own words may hold a negator without being denied by it: "ridership won't recover until 2035". */
const NEGATION_IS_CONTENT = new Set<RegExp>();
const negationIsContent = (pattern: RegExp) => {
  NEGATION_IS_CONTENT.add(pattern);
  return pattern;
};
export const CLAIM_RULES: ClaimRule[] = [
  {
    id: "fare-implementation",
    forbids: "fare implementation",
    patterns: [
      // "I implemented a fare-capping pilot", "Helped roll out the new fares",
      // "I wrote BART's fare policy", "It was my job to set BART's fares". The
      // fare has to be the object: "I wrote a memo comparing fare capping" is
      // about fares, and passes, and so does work on a model of them.
      rx(SELF, HELP, `\\b(?:${DELIVER}|${MAKE})\\s+`, OBJECT_LEAD, FARE_THING, NOT_A_MODEL),
      // "I rolled out the new fare", "I launched a $2 youth fare": one fare,
      // put into service. The verbs of making take it only as an instrument,
      // and "the fare of each system" is somebody else's.
      rx(SELF, HELP, `\\b(?:${DELIVER})\\s+`, OBJECT_LEAD, ONE_FARE, "(?!\\s+of\\b)", NOT_A_MODEL),
      // "I coordinated the fare-capping rollout", "Handled the fare increase".
      // Not "I handled fares and ridership separately", which is analysis.
      rx(SELF, HELP, `\\b(?:${CARRY_OUT})\\s+`, OBJECT_LEAD, FARE_ACT, NOT_A_MODEL),
      // "I set BART's fares", "I raised fares on Caltrain", "Set fare policy for Muni".
      rx(SELF, HELP, `\\b(?:${PRICE})\\s+`, OBJECT_LEAD, FARE_PRICE, NOT_FROM_SCOPE, NOT_PRICED_IN_A_MODEL),
      // "Supported the rollout of fare capping", "I led the launch of the fare
      // cap", "Led design and rollout of fare capping on Clipper".
      rx(
        SELF,
        `\\b(?:${HELPING}|${DELIVER}|${MAKE}|${CARRY_OUT})\\s+(?:(?:the|a|an)\\s+)?`,
        `(?:(?:${PUTTING_IN})\\s+(?:and|&)\\s+)?(?:${PUTTING_IN})\\s+of\\s+`,
        OBJECT_LEAD,
        FARE_THING,
      ),
      // The claim as a label: "Fare implementation across three operators".
      // Not a sentence about it: "Fare implementation is out of scope".
      rx(
        LINE_START,
        "(?:(?:the|a|an|new)\\s+)?",
        `fares?[-\\s]+${COMPOUND}(?:implementation|roll-?outs?|launch(?:es)?|deployment)\\b`,
        LABEL_LOOK,
      ),
      rx(POSS, `\\s+(?:own\\s+)?fares?[-\\s]+${COMPOUND}(?:implementation|roll-?outs?|launch(?:es)?|deployment)\\b`),
      // "Fare capping pilot, delivered for three operators". Not a description
      // that runs on: "Fare capping, introduced with Clipper 2, limits ...".
      rx(
        LINE_START,
        `(?:(?:the|a|an)\\s+)?${FARE_THING}${gap(30)}(?:,|\\s[—–-])\\s*`,
        "(?:delivered|implemented|launched|rolled\\s+out|deployed|introduced|administered|piloted|designed|built|",
        "developed)\\s+(?:for|with|on\\s+behalf\\s+of)\\b(?![^.;:!?]*,)",
      ),
      // "The fare structure I designed", "BART's fare-capping pilot, which I
      // led". Not "the fares I ran through the model".
      rx(
        `\\b${FARE_THING},?\\s+(?:that\\s+|which\\s+)?${I_SUBJ}\\s+(?:helped\\s+(?:to\\s+)?)?`,
        `(?:${DELIVER}|${PRICE}|(?:re-?)?design(?:ed)?|wrote|drafted|developed|created|led|`,
        "ran(?!\\s+(?:through|past|by|against|into|across|over)\\b)|oversaw|managed|directed|owned|headed|",
        "championed|spearheaded)\\b",
      ),
      // "The fare cap at Muni was my project".
      rx(
        `\\b${FARE_THING}${gap(40)}\\b(?:was|is|has\\s+been)\\s+${POSS}\\s+`,
        "(?:(?:own|main|first|biggest|signature|flagship)\\s+)?",
        "(?:project|initiative|responsibility|work|doing|program(?:me)?|pilot|baby|idea|call|decision)\\b",
      ),
      // "Fares implemented by my team".
      rx(`\\b${FARE_THING}${gap(60)}\\b(?:${DELIVER}|${MAKE}|${PRICE})\\s+by\\s+(?:me|us|him|Zach|my|our)\\b`),
      // "Led the team that implemented fare capping". Not "I led the team that
      // studied fare capping".
      rx(
        SELF,
        "(?:led|lead|managed|manage|ran|run|headed|oversaw|supervised|directed)\\s+(?:(?:a|the|my|our)\\s+)?",
        "(?:[\\w-]+\\s+)?(?:team|group|unit|staff|office|division|effort)\\s+(?:that|which|who)\\s+",
        `(?:${DELIVER})\\s+`,
        OBJECT_LEAD,
        FARE_THING,
        NOT_A_MODEL,
      ),
      // "I was on the team that launched fare capping at BART", "Member of the
      // team that rolled out fare capping". Not "I was on the team that studied
      // fare capping".
      rx(
        `(?:${I_SUBJ}${AUX_CHAIN}(?:was|were|am|are|been)\\s+(?:on|in|part\\s+of|a\\s+member\\s+of|one\\s+of)|`,
        `${LINE_START}(?:(?:a\\s+)?member|part)\\s+of)\\s+(?:(?:a|the|my|our)\\s+)?`,
        "(?:[\\w-]+\\s+)?(?:team|group|unit|staff|office|division|effort)s?\\s+(?:that|which|who)\\s+",
        `(?:${DELIVER})\\s+`,
        OBJECT_LEAD,
        FARE_THING,
        NOT_A_MODEL,
      ),
      // "Under my leadership, BART introduced fare capping". Not "under my
      // supervision, the class studied fare capping".
      rx(
        `\\bunder\\s+${POSS}\\s+(?:leadership|direction|management|supervision|watch|tenure|guidance|stewardship)`,
        `\\s*,?\\s+(?:(?:the|our|my)\\s+)?`,
        `(?:${NAMED}|agency|operator|team|division|office|department|unit|program(?:me)?|we|I)\\b`,
        AUX_CHAIN,
        `(?:${DELIVER})\\s+`,
        OBJECT_LEAD,
        FARE_THING,
        NOT_A_MODEL,
      ),
      // "Responsible for setting Muni fares", "In charge of the fare-capping
      // rollout". Not "responsible for the fare comparison".
      rx(
        `(?:${OPENS_BULLET}|${I_SUBJ}${AUX_CHAIN}(?:was|am|were|are|been)\\s+)`,
        "(?:(?:directly|solely|fully|personally)\\s+)?(?:(?:responsible|accountable)\\s+for|in\\s+charge\\s+of)\\s+",
        `(?:(?:the\\s+)?(?:${DELIVER}|${PRICE}|${MAKE}|${CARRY_OUT})\\s+${OBJECT_LEAD}${FARE_PRICE}|`,
        `${OBJECT_LEAD}${FARE_INSTRUMENT})`,
        NOT_A_MODEL,
      ),
    ],
    mustCatch: [
      "I implemented a fare-capping pilot for the agency.",
      "Designed and launched the new fare structure.",
      "Led fare implementation across three operators.",
      "I helped implement a fare-capping pilot.",
      "I set fares for the regional pass program.",
      "I built the fare-capping pilot that went live in 2024.",
      "Fare capping pilot, delivered for three operators.",
      "I set BART's fares.",
      "I set fares at BART.",
      "At BART I set fares.",
      "Set fare policy for Muni.",
      "I wrote BART's fare policy.",
      "I changed the fare structure at SFMTA.",
      "I raised fares on Caltrain.",
      "I oversaw fare changes across three operators.",
      "I built Clipper's fare-capping rules.",
      "With no budget and no staff, I implemented the fare-capping pilot for BART.",
      "Not a forecast: I implemented the fare cap for Muni.",
      "Supported the rollout of fare capping across three operators.",
      "Policy Analyst — implemented fare capping for three operators",
      "The fare structure I designed is still in use.",
      "Zach implemented fare capping.",
      "He launched fare capping on Clipper.",
      "Zach set BART's fares.",
      "It was my job to set BART's fares.",
      "My role was to implement fare capping.",
      "I redesigned BART's fare structure in 2023.",
      "I simplified Muni's fare structure.",
      "I overhauled the agency's fare policy.",
      "I capped fares on Clipper at $5 a day.",
      "Responsible for setting Muni fares.",
      "I was responsible for implementing the fare-capping pilot.",
      "BART's fare-capping pilot, which I led.",
      "The fare-capping pilot I ran is now permanent.",
      "The fare increase I oversaw took effect in July.",
      "The fare cap at Muni was my project from start to finish.",
      "Without new funding, our team implemented fare capping across three operators.",
      "Without question, I set fares at BART.",
      "I rolled out fare capping on Clipper under a daily cap.",
      "I implemented fare capping on Muni under a daily cap of $5.",
      "I coordinated the fare-capping rollout across three operators.",
      "I handled the fare-capping rollout.",
      "Responsible for the fare-capping rollout.",
      "In charge of the fare-capping rollout.",
      "Not a guess, Zach set BART's fares.",
      "Nothing was published, my team implemented fare capping.",
      "No agency asked, he implemented fare capping anyway.",
      "I rolled out the new fare.",
      "I launched a $2 youth fare.",
      "I introduced a weekend fare on Caltrain.",
      "Led the team that implemented fare capping.",
      "I was on the team that launched fare capping at BART.",
      "Under my leadership, BART introduced fare capping.",
      "Under my leadership, the agency rolled out fare capping.",
      "Led design and rollout of fare capping on Clipper.",
      "He was the one who implemented fare capping.",
      // A person named only by name is not somebody else to these rules, so
      // the "he" or "his" after one is read as mine (see the header).
      "Sam Lee worked at BART, where he set fares.",
      "Sam Lee consulted for SFMTA, and his firm set fares there.",
      // A job said of me, after "as", is not somebody else.
      "Zach worked as a planner; he set fares at BART.",
      "Zach Scheffler, a planner in Oakland, implemented fare capping on Muni.",
      "Designing and launching BART's fare-capping pilot.",
      "Within the group I set fares for the regional pass program.",
    ],
    mustPass: [
      "Transportation policy analyst | Transit fares, access, and performance",
      "Before an agency sets ridership assumptions for its fare and service plans, how far has its rail ridership recovered?",
      "Before an agency sets ridership assumptions for its fare and service plans, how far has its rail ridership recovered compared with other US rail systems?",
      "Nothing on this site is fare implementation.",
      "I am looking for transportation policy and data roles on transit fares, rider access, and performance, with public agencies, regional planning bodies, and the research groups and consultancies that work with them.",
      "I designed the comparison and checked every fare and ridership figure against the federal data.",
      "I designed the fare comparison and wrote the method.",
      "I ran the numbers on fares and ridership myself.",
      "I managed field teams in Peru and now study transit fares.",
      "I wrote a memo comparing fare capping across three operators.",
      "I built a table of fares for 24 systems from public data.",
      "I am writing a comparison of transfer discounts and fares.",
      "Built from public fare tables; no agency asked for it.",
      "I set out what a fare cap would cost under three assumptions.",
      "The agency launched a fare-capping pilot in 2024.",
      "I built a comparison of fare structures across 24 agencies.",
      "I built a fare-capping calculator from published fare tables.",
      "I estimated what cutting fares would cost an agency.",
      "I studied how agencies set fares after 2020.",
      "Reduced fares for seniors and riders with disabilities are required by federal law.",
      "Lower fares would cost BART about $40 million a year.",
      "Raising fares is the usual response to a deficit.",
      "Cutting fares by 10% would cost the agency $20 million.",
      "Setting fares is a board decision, not a staff one.",
      "I built a fare-capping explainer for riders.",
      "I built a fare-capping demo for riders.",
      "I built a fare-capping prototype for the memo.",
      "I built a fare-capping timeline for the memo.",
      "I wrote a fare-capping blog post.",
      "I wrote a fare-capping case study for the memo.",
      "I wrote up how fare capping works in three cities.",
      "I compare fare-capping rollouts in three cities.",
      "Fare capping, introduced with Clipper 2, limits what a rider pays in a day.",
      "I priced out a daily fare cap under three assumptions.",
      "I designed the fare-capping evaluation as a comparison of three operators.",
      "I think the region set fares too high in 2019.",
      "Fare implementation is out of scope for this page.",
      "In the model, I set the fare to $2.50 and the cap to $5 a day.",
      "I cut fare capping from the scope of the first memo.",
      "The fare structure diagram I created is on page two.",
      "I priced each operator's fare products under a daily cap.",
      "I handled fares and ridership separately in the comparison.",
      "I coordinated fare data collection for the survey.",
      "I was responsible for the fare comparison.",
      "I led the team that studied fare capping.",
      "I wrote down the fare of each system.",
      "I was on the team that studied fare capping.",
      "My grandfather was on the team that launched fare capping at BART.",
      "Under my supervision, the class studied fare capping.",
      "I led the design and evaluation of a fare comparison.",
      "A planner told me he was the one who implemented fare capping.",
      "Phase I, a two-year pilot on twelve bus routes, implemented fare capping on Muni.",
      "Phase I implemented fare capping on Muni.",
      "Phase I implemented fare capping on twelve routes; Phase II extended it to all routes.",
    ],
  },
  {
    id: "budget-authority",
    forbids: "formal budget authority",
    patterns: [
      // The claim as a label with what it covers: "Budget owner for a $3M
      // program", "Signature authority for contracts up to $1 million". A term
      // on its own ("Budget oversight") or a sentence about one ("Budget
      // oversight sits with each agency's board") is not a claim.
      rx(
        LINE_START,
        "(?:(?:formal|full|sole|direct|delegated|final)\\s+)?",
        `(?:${AUTHORITY_PREFIX})\\s+(?:${AUTHORITY_NOUN})\\s+(?:for|over|of|up\\s+to|on)\\b`,
        LABEL_LOOK,
      ),
      rx(LINE_START, `(?:${AUTHORITY_PREFIX})\\s+(?:${AUTHORITY_NOUN})\\s*:\\s*(?:\\$|up\\s+to\\b|over\\b|\\d)`),
      // "I held budget authority for the program", "with full spending authority".
      rx(
        SELF,
        "(?:held|hold(?:s|ing)?|had|have|has|having|gained|exercised|exercise|carried|was\\s+given|",
        "was\\s+granted|given|granted|assigned|delegated)\\s+",
        words(3, `${LINKING}|${JOINING}`),
        `(?:${AUTHORITY_PREFIX})\\s+(?:authority|oversight|ownership|sign-?off|responsibility|control|accountability)\\b`,
      ),
      rx(I_SUBJ, gap(40, NOT_MINE), "\\bwith\\s+(?:(?:full|sole|formal)\\s+)?", `(?:${AUTHORITY_PREFIX})\\s+authority\\b`),
      // "My budget authority covered $4 million", "his spending authority".
      rx(
        POSS,
        "\\s+(?:(?:formal|full|sole|own|delegated|final)\\s+)?",
        `(?:${AUTHORITY_PREFIX})\\s+(?:authority|oversight|sign-?off|control)\\b`,
      ),
      // "I had authority over a $4 million budget".
      rx(
        SELF,
        "(?:(?:had|have|has|held|with)\\s+)?(?:(?:full|sole|formal|final)\\s+)?(?:authority|control|oversight)\\s+over\\s+",
        OBJECT_LEAD,
        `(?:${BUDGET}|${MONEY})`,
      ),
      // "I had sign-off on the program's $4 million budget", "Final say on a
      // $5 million budget". Not a sentence about whose it is: "Final say on the
      // budget rests with each agency's board".
      rx(
        SELF,
        "(?:had|have|has|held|hold(?:s|ing)?|gained|exercised|was\\s+given|given|granted)\\s+",
        "(?:(?:the|full|sole|formal)\\s+)?(?:final\\s+say|(?:final\\s+)?sign-?off|final\\s+approval|veto)\\s+",
        "(?:on|over|for)\\s+",
        OBJECT_LEAD,
        BUDGET,
      ),
      rx(
        LINE_START,
        "(?:(?:full|sole|formal)\\s+)?(?:final\\s+say|(?:final\\s+)?sign-?off|final\\s+approval)\\s+(?:on|over|for)\\s+",
        OBJECT_LEAD,
        BUDGET,
        "(?=\\s*(?:$|[.;:!?)]))",
      ),
      // "I was given a $3 million budget to run the pilot". Not "a $0 budget".
      rx(
        SELF,
        "(?:was|were|been)\\s+(?:given|handed|allocated|assigned|entrusted\\s+with)\\s+(?:(?:a|an|the)\\s+)?",
        "(?!\\$\\s?0\\b(?!\\.\\d))",
        MONEY,
        "\\s+(?:(?:annual|operating|capital|program(?:me)?|project)\\s+)?",
        BUDGET,
      ),
      // "I managed a $4 million operating budget", "I had a budget of $4
      // million", "Managed 14 field teams and a $1 million budget", "Managed a
      // staff of 12 and a $4 million budget". The budget has to be the object:
      // "I led a review of agency budgets" passes.
      rx(
        SELF,
        HELP,
        `\\b(?:${CONTROL})\\s+`,
        `(?:(?:${words(5, `${LINKING}|${JOINING}`)}|(?:an?|the)\\s+(?:[\\w-]+\\s+)?(?:staff|team|crew)\\s+of\\s+[\\w-]+\\s+)`,
        "(?:and|&)\\s+(?=(?:a|an|the|\\$|\\d|budgets\\b)))?",
        OBJECT_LEAD,
        BUDGET,
      ),
      rx(
        `(?:${OPENS_BULLET}|${I_SUBJ}${AUX_CHAIN}(?:was|am|were|are|been)\\s+)`,
        "(?:(?:directly|solely|fully|personally)\\s+)?(?:responsible|accountable)\\s+for\\s+",
        OBJECT_LEAD,
        BUDGET,
      ),
      // "My budget was $4 million a year", "my $2M program budget".
      rx(
        POSS,
        "\\s+(?:(?:annual|operating|capital|program(?:me)?|project|team|division|department(?:al)?|total|overall|own)\\s+){0,2}",
        BUDGET,
        "(?=\\s+(?:was|is|of|totall?ed|came\\s+to|ran\\s+to|reached|stood\\s+at)\\b|\\s*[(,:—–]?\\s*\\$)",
      ),
      rx(POSS, "\\s+", MONEY, "\\s+(?:(?:annual|operating|capital|program(?:me)?|project)\\s+)?budget"),
      // "The $4 million budget I managed covered three programs". Not "the
      // budget I managed to find" or "the budget I ran through the model".
      rx(
        `\\bthe\\s+(?:${MONEY}\\s+)?(?:(?:annual|operating|capital|program(?:me)?|project)\\s+)?budgets?\\s+`,
        "(?:that\\s+|which\\s+)?",
        I_SUBJ,
        AUX_CHAIN,
        "(?:managed(?!\\s+to\\b)|oversaw|controlled|administered|directed|owned|supervised|approved|allocated|",
        "ran(?!\\s+(?:through|past|by|against|into|across|over)\\b))\\b",
      ),
      // A role with its budget beside it: "Program lead ($4M budget)",
      // "Program manager, $4 million budget". Not an agency's: "BART ($1.1
      // billion budget)".
      rx(
        "\\b(?:lead|manager|director|owner|head|officer|chief)\\s*(?:[(,·|]|[—–]|\\s-)\\s*",
        MONEY,
        "\\s+(?:(?:annual|operating|capital|program(?:me)?|project)\\s+)?budget\\b",
      ),
      // Money under control with no "budget" in the sentence: "Managed $4 million in program funds".
      rx(
        SELF,
        HELP,
        `\\b(?:${CONTROL})\\s+(?:(?:a|an|the|over|nearly|about|almost|roughly|more\\s+than|up\\s+to)\\s+)?`,
        MONEY,
        "(?:\\s+(?:a|per)\\s+year|\\s+annually)?\\s+(?:(?:in|of)\\s+)?(?:[\\w-]+\\s+){0,2}",
        "(?:funds?|funding|grants?|budgets?|spending|money|dollars|contracts?|appropriations?|awards?)\\b",
      ),
    ],
    mustCatch: [
      "Managed a $4 million operating budget.",
      "I held budget authority for the program.",
      "Responsible for the division's capital budget.",
      "My budget was $4 million a year.",
      "I directed a budget of $2.5 million.",
      "Managed $4 million in program funds.",
      "Budget owner for a $3M program.",
      "I managed a $4 million operating budget.",
      "Consultant — oversaw a $2M annual budget",
      "I had a $4 million budget.",
      "I had a budget of $4 million.",
      "My job was to manage a $4 million budget.",
      "I was in charge of a $4 million budget.",
      "I had authority over a $4 million budget.",
      "Managed 14 field teams and a $1 million budget.",
      "Led a 12-person team and a $4 million budget.",
      "Signature authority for contracts up to $1 million.",
      "Approval authority for expenditures up to $250,000.",
      "Zach managed a $4 million budget.",
      "Not a small budget: I managed $40 million in program funds.",
      "My budget authority covered $4 million.",
      "His spending authority covered contracts up to $1 million.",
      "Tasked with managing a $4 million budget.",
      "Managed staff and budgets for 14 field teams.",
      "Program lead ($4M budget).",
      "Managed a staff of 12 and a $4 million budget.",
      "The $4 million budget I managed covered three programs.",
      "I was given a $3 million budget to run the pilot.",
      "Final say on a $5 million budget.",
      "I had sign-off on the program's $4 million budget.",
      // A person named only by name is not somebody else to these rules, so
      // the "his" after one is read as mine (see the header).
      "Sam Lee led SFMTA's fare team, and his budget was $4 million a year.",
      "Zach Scheffler, a planner in Oakland, managed a $4 million budget.",
      "Zach Scheffler (a policy analyst in Oakland) managed a $4 million budget.",
      "Zach Scheffler (a policy analyst based in the San Francisco Bay Area) managed a $4 million budget.",
      "At that stage I managed a $4 million budget.",
    ],
    mustPass: [
      "I use public data to help agencies understand who benefits, what a policy costs, and what to measure next.",
      "I use public data, program evaluation, and maps to help agencies understand who benefits, what a policy costs, and what to measure next.",
      "Managed and supervised 14 field teams across two provinces.",
      "Agencies publish their budgets, and I read them as public data.",
      "Performance budgets",
      "A lightweight React portfolio with shared audio state, route metadata, a bundle budget, and accessibility checks across all twenty routes.",
      "The agency's operating budget of $1.1 billion is public.",
      "The agency's $1.1 billion operating budget is public.",
      "I led a review of agency budgets.",
      "I ran the numbers on the agency's budget.",
      "I held no budget authority.",
      "Agencies need spending authority from their boards before a fare change.",
      "Each agency's budget manager signs off on fare changes.",
      "Budget oversight sits with each agency's board.",
      "Budget authority: none.",
      "Budget oversight.",
      "Contracting authority.",
      "The memo explains who holds fiscal authority over fares in the region.",
      "I ran the budget numbers for three agencies.",
      "I interviewed a budget manager at a transit agency for the memo.",
      "My budget authority: none.",
      "My budget authority was nil.",
      "Our budget was zero: public data and free tools.",
      "BART ($1.1 billion budget) carried 48.5% of its 2019 boardings.",
      "Final say on the budget rests with each agency's board.",
      "I had no sign-off on the budget.",
      "The budget I managed to find online is BART's.",
      "The $1.1 billion budget I read covers three programs.",
      "Given a $3 million budget, an agency could run a fare-capping pilot.",
      "I managed a team of 12 and no budget.",
    ],
  },
  {
    id: "agency-commissioning",
    forbids: "agency commissioning",
    patterns: [
      // "Commissioned by BART.", "Funded by an MTC grant.", "Commissioned by:
      // BART planning staff". A line that opens with the verb. Not one whose
      // sentence turns to a subject of somebody else's: "Funded by VTA and the
      // state, the Berryessa extension opened in 2020".
      rx(
        OPENS,
        "(?:now\\s+|currently\\s+|already\\s+|later\\s+|originally\\s+|jointly\\s+)?",
        `(?:${COMMISSIONED})\\s+(?:by|at)\\s*:?\\s+`,
        AN_AGENCY,
        NOT_THEIR_SUBJECT,
      ),
      // "This comparison was commissioned by LA Metro", "The case study was
      // commissioned by BART", "It was requested by MTC". Somebody else's work
      // passes ("the extension was funded by VTA"), and so does a count that
      // agencies use: "this comparison uses the count used by agencies".
      rx(
        "(?:",
        `${THIS_WORK}${gap(40)}\\b(?:is|are|was|were|has\\s+been|have\\s+been|had\\s+been|being|be)\\s+(?:\\w+\\s+){0,2}?(?:${COMMISSIONED})|`,
        `${THIS_WORK}\\s*,\\s*(?:\\w+\\s+)?(?:${COMMISSIONED})|`,
        `\\b(?:this|these)\\s+(?:is|are|was|were|has\\s+been|had\\s+been)\\s+(?:\\w+\\s+){0,2}?(?:${COMMISSIONED})|`,
        `\\b(?:it|that)\\s+(?:is|was|has\\s+been|had\\s+been)\\s+(?:\\w+\\s+){0,2}?(?:${COMMISSIONED_STRONG})|`,
        `\\b(?:was|is|were|are)\\s+(?:this|it|these)\\s+(?:\\w+\\s+)?(?:${COMMISSIONED})`,
        ")\\s+(?:by|at|through|with)\\s*:?\\s+",
        AN_AGENCY,
      ),
      // "Fare analysis commissioned by SFMTA": a piece of work, bare, as a CV
      // line or a label. Not the subject of a report on somebody else's study:
      // "A study commissioned by BART in 2023 found that riders value frequency".
      rx(
        OPENS,
        `(?:[\\w-]+\\s+){0,2}?(?:${DELIVERABLE})\\s*,?\\s+(?:${COMMISSIONED})\\s+(?:by|at)\\s*:?\\s+`,
        AN_AGENCY,
        LABEL_LOOK,
      ),
      // "I was asked by BART to compare fares".
      rx(
        I_SUBJ,
        `(?:${AUX_CHAIN}(?:was|were|am|been|got)\\s+|\\s+)(?:(?:first|later|then|also|once|originally)\\s+)?`,
        "(?:commissioned|asked|hired|retained|approached|engaged|contracted|brought\\s+in|tapped|invited|paid|",
        "funded|recruited|selected|chosen)\\s+by\\s+",
        AN_AGENCY,
      ),
      // "MTC asked me to compare transfer discounts", "An agency asked for it",
      // "BART, not MTC, commissioned this comparison", "BART commissioned the
      // case study". The object has to be me or the work: "BART commissioned
      // a ridership survey" is BART's own study.
      rx(
        `\\b(?:${NAMED}|agenc(?:y|ies)|operators?)\\b(?:['’]s)?`,
        "(?:\\s*,\\s*(?:not|rather\\s+than|instead\\s+of)\\s+[^,.;:!?]{1,40},)?",
        `\\s+${words(3, MODAL)}`,
        "(?:(?:commissioned|requested|contracted|sponsored|hired|engaged|retained|funded|paid(?:\\s+for)?|",
        "asked(?:\\s+for)?|approached|contacted|tapped|recruited|invited|chose|selected)\\s+",
        `(?:me|us|him|this|for\\s+(?:it|this|me|us)|${THIS_OWN}|${THE_SITE_WORK})|`,
        "(?:commissioned|requested|contracted|sponsored|paid\\s+for|asked\\s+for)\\s+it|",
        "brought\\s+(?:me|us|him)\\s+in)\\b",
      ),
      // "BART asked for a ridership comparison, and I built it": the agency's
      // ask, then my work as the answer to it. Not "BART asked for a ridership
      // survey in 2023, and I read it".
      rx(
        `(?:\\b${NAMED}|\\b(?:the|an?)\\s+(?:transit\\s+)?(?:agency|operator))\\b\\s+`,
        "(?:(?:first|once|originally|later|then|also)\\s+)?(?:asked\\s+for|requested|commissioned|wanted|needed)\\s+",
        `(?:a|an|the)\\s+${words(2)}(?:${DELIVERABLE})\\b`,
        gap(40),
        ",?\\s+(?:and|so)\\s+",
        I_SUBJ,
        AUX_CHAIN,
        "(?:built|wrote|made|prepared|delivered|did|produced|drafted|designed|developed|created|ran|put\\s+together)\\s+",
        "(?:it|one|that|them)\\b",
      ),
      // "Prepared for SFMTA", "Built ridership dashboards for VTA", "I built
      // dashboards for SFMTA's planning team". After my name or the work's, a
      // list of agencies is a list of rows: "I designed the comparison for
      // BART, VTA and Muni".
      rx(
        OPENS,
        `(?:${PREPARED})(?:\\s+${words(3, `${LINKING}|${JOINING}`)}(?:${DELIVERABLE}))?`,
        "\\s+(?:for|on\\s+behalf\\s+of)\\s*:?\\s+",
        EMPLOYER,
      ),
      // The same as a label that names the work first: "Memo prepared for
      // BART", "Fare memo, prepared for SFMTA", "Dashboards built for VTA".
      // Not a sentence about a row: "The same analysis built for BART gives
      // 48.5%". After a table, a chart or a comparison, a list of agencies is
      // a list of rows ("Tables built for BART, VTA and Muni"); after a memo,
      // a report or a study it is still a list of clients. Not a line that
      // credits a source or data: "Source: figures prepared for BART's board",
      // "Data: figures prepared for VTA's board of directors".
      rx(
        "(?<!\\b(?:sources?|data)\\s*)",
        LINE_START,
        `(?:(?:an?|the)\\s+)?${words(2, "same|other")}`,
        `(?:(?:${ROW_DELIVERABLE})${MADE_FOR}${EMPLOYER}(?!\\s*(?:,|and|&|or)\\s*(?:the\\s+)?${NAMED})|`,
        `(?!(?:${ROW_DELIVERABLE})\\b)(?:${DELIVERABLE})${MADE_FOR}${EMPLOYER})`,
        LABEL_LOOK,
      ),
      rx(
        SUBJ_WORK,
        gap(60),
        `\\b(?:${PREPARED})(?:\\s+${words(3, `${LINKING}|${JOINING}`)}(?:${DELIVERABLE}))?`,
        "\\s+(?:for|on\\s+behalf\\s+of)\\s*:?\\s+",
        EMPLOYER,
        `(?!\\s*(?:,|and|&|or)\\s*(?:the\\s+)?${NAMED})`,
      ),
      // "A fare memo for BART.", "Analysis for the Metropolitan Transportation
      // Commission." The name has to end the phrase, or be followed by its
      // people: "the comparison for BART shows" and "the same analysis for
      // BART's heavy rail" describe a row, and pass. A list of names is a list
      // of clients only after something a client is handed, such as a memo.
      // Work sought is not work done: "work" after "to" passes ("I would like
      // to work for BART", "Open to work for BART, VTA or MTC"), unless
      // "hired", "contracted", "brought on" or another word for being taken
      // on comes before the "to": "Hired to work for SFMTA's fare team".
      rx(
        `(?<!\\bsame\\s+(?:[\\w-]+\\s+)?)(?!(?<=(?<!\\b(?:hired|added|brought(?:\\s+(?:on|in))?|contracted|assigned|recruited|retained|engaged|appointed|seconded|employed|paid)\\s+)\\bto\\s+)work\\b)\\b(?:${DELIVERABLE})\\s+for\\s+(?:the\\s+)?${NAMED}\\b`,
        `(?=\\s*(?:$|[.;:—–)!?])|(?:['’]s?)?\\s+(?:[\\w-]+\\s+)?(?:${ITS_PEOPLE})\\b)`,
      ),
      rx(
        `(?<!\\bsame\\s+(?:[\\w-]+\\s+)?)(?!(?<=(?<!\\b(?:hired|added|brought(?:\\s+(?:on|in))?|contracted|assigned|recruited|retained|engaged|appointed|seconded|employed|paid)\\s+)\\bto\\s+)work\\b)\\b(?:${CLIENT_DELIVERABLE})\\s+for\\s+(?:the\\s+)?${NAMED}\\b`,
        `(?:(?:\\s*,\\s*|\\s+(?:and|&|or)\\s+)(?:the\\s+)?${NAMED}\\b)+(?=\\s*(?:$|[.;:—–)!?]))`,
      ),
      // The same list with other clients in it, told by their capitals, so
      // case matters here: "Past work for BART and the World Bank", "Past work
      // for the World Bank, and for MTC through NORC". Not "reports for BART
      // and VTA riders", and not "work" after "to", whatever comes before it.
      new RegExp(
        `(?<![Ss]ame\\s+(?:[\\w-]+\\s+)?)(?!(?<=\\b[Tt]o\\s+)[Ww]ork\\b)\\b(?:${CLIENT_DELIVERABLE_ANY_CASE})\\s+for\\s+` +
          `(?:${CLIENT_NAME}${CLIENT_JOIN})*?(?:the\\s+)?${NAMED}\\b(?:${CLIENT_JOIN}${CLIENT_NAME})*` +
          "(?=\\s*(?:$|[.;:—–)!?])|\\s*,?\\s+(?:through|via)\\b)",
      ),
      // "Built at the request of BART planning staff", "at SFMTA's request".
      rx("\\bat\\s+the\\s+(?:request|direction|invitation|behest|suggestion|instruction)\\s+of\\s*:?\\s+", AN_AGENCY),
      rx(`\\b(?:at|on|upon|by)\\s+(?:the\\s+)?${NAMED}['’]s?\\s+(?:request|invitation|direction)\\b`),
      // "Caltrain is using this comparison", "BART staff reviewed and used this
      // comparison". Not what is possible: "any agency can use this comparison".
      rx(
        `\\b(?:${NAMED}|agenc(?:y|ies)|operators?)\\b(?:['’]s?)?`,
        `(?:\\s+(?!(?:${MODAL})\\b)[\\w'’-]+){0,4}?\\s+`,
        "(?:us(?:e|es|ed|ing)|review(?:s|ed|ing)?|adopt(?:s|ed|ing)?|endors(?:e|es|ed|ing)|cit(?:e|es|ed|ing)|",
        "rel(?:y|ies|ied|ying)\\s+on|appl(?:y|ies|ied|ying)|incorporat(?:e|es|ed|ing)|draws?\\s+on|built\\s+on)\\s+",
        THIS_OWN,
      ),
      rx(THIS_WORK, gap(30), "\\bin\\s+use\\s+(?:by|at)\\s+", AN_AGENCY),
      // "Produced in partnership with Sound Transit", "under contract to SFMTA",
      // "presented to the MTC". The work or I have to be the subject: "VTA built
      // the Berryessa extension in partnership with BART" is VTA's.
      rx(
        `(?:${OPENS}|${SUBJ_WORK}${gap(60)})`,
        "\\b(?:in\\s+(?:partnership|collaboration|cooperation|consultation|coordination)\\s+with|",
        "(?:on|under)\\s+contract\\s+(?:to|with|for)|for\\s+use\\s+by|presented\\s+to|delivered\\s+to|",
        "(?:advisor|adviser|consultant)\\s+to|engagements?\\s+(?:with|for|at))\\s*:?\\s+",
        EMPLOYER,
      ),
      rx(`(?:${THIS_WORK}|\\b(?:${DELIVERABLE}))${gap(40)}\\bsubmitted\\s+to\\s+`, EMPLOYER),
      // "Partnered with BART", "Zach advised SFMTA on fare policy". Somebody
      // else's partnership is not a claim, and talking with an agency's
      // planners is not consulting for it.
      rx(
        SELF,
        "\\b(?:partner(?:ed|ing|s)?\\s+with|collaborat(?:e|ed|es|ing)\\s+with|advis(?:e|ed|es|ing)|brief(?:ed|ing|s)?|",
        "consult(?:ed|ing|s)?\\s+(?:for|to))\\s+",
        EMPLOYER,
      ),
      // "A BART-commissioned memo", "my SFMTA-funded study". Not a report of
      // somebody else's: "An MTC-commissioned study recommended fare integration".
      rx(
        `(?:${NAMED}-|\\b(?:an?|the|my|our)\\s+${NAMED}\\s+)(?:funded|commissioned|sponsored|backed)\\s+`,
        `${words(2)}(?:${DELIVERABLE})\\b`,
        LABEL_LOOK,
      ),
      rx(POSS, `\\s+${words(1)}${NAMED}[-\\s](?:funded|commissioned|sponsored|backed)\\b`),
      // "Client: SFMTA", "Clients include BART, MTC and SFMTA", "BART was a client".
      rx(
        "\\bclients?\\b\\s*(?:(?:include|included|including|are|were|was|is)\\b)?\\s*:?\\s*",
        `${words(2)}(?:the\\s+)?${NAMED}\\b`,
      ),
      rx(
        `\\b${NAMED}\\b${gap(15)}\\b(?:is|was|were|are|as)\\s+(?:a|an|my|our)\\s+`,
        "(?:(?:former|past|recent|current)\\s+)?clients?\\b",
      ),
      // "With funding from the Metropolitan Transportation Commission".
      rx(
        `(?:${OPENS}|${SUBJ_WORK}${gap(60)})`,
        `\\b(?:with|through|under|using)\\s+${words(2)}`,
        "(?:funding|grants?|support|contracts?|money|financing|sponsorship)\\s+(?:from|by)\\s+",
        AN_AGENCY,
      ),
    ],
    mustCatch: [
      "This analysis was commissioned by BART.",
      "MTC asked me to compare transfer discounts.",
      "Prepared for SFMTA's fare team.",
      "The comparison was requested by a transit agency.",
      "This comparison was commissioned by LA Metro.",
      "Built at the request of BART planning staff.",
      "Caltrain is using this comparison in its service planning.",
      "A fare memo for BART.",
      "Analysis for the Metropolitan Transportation Commission.",
      "BART staff reviewed and used this comparison.",
      "Prepared for SFMTA",
      "No agency asked for the atlas, but this comparison was commissioned by BART.",
      "It was not easy; the analysis was commissioned by BART.",
      "An agency asked for it.",
      "Commissioned by BART.",
      "Produced in partnership with Sound Transit.",
      "This comparison is used by SFMTA planners.",
      "Client: SFMTA",
      "Clients: BART, MTC and SFMTA",
      "Prepared for: San Francisco Municipal Transportation Agency",
      "Commissioned by: BART planning staff",
      "Funded by an MTC grant.",
      "With funding from the Metropolitan Transportation Commission.",
      "BART approached me to do this analysis.",
      "SFMTA paid me to build this comparison.",
      "This study was commissioned by a regional transit authority.",
      "This comparison was commissioned by King County Metro.",
      "Built ridership dashboards for VTA.",
      "I built dashboards for SFMTA's planning team.",
      "The case study was commissioned by BART.",
      "The fare memo was requested by MTC.",
      "The ridership comparison was funded by SFMTA.",
      "These figures were requested by BART planners.",
      "BART paid me to build this comparison.",
      "BART, not MTC, commissioned this comparison.",
      "Not surprisingly, BART commissioned this comparison.",
      "None other than BART commissioned this comparison.",
      "No surprise: BART commissioned this comparison.",
      "Zach advised SFMTA on fare policy.",
      "This comparison was BART's idea, and BART paid for it.",
      "Memo prepared for BART.",
      "Analysis prepared for SFMTA.",
      "Report written for MTC.",
      "Dashboards built for VTA.",
      "A fare memo written for SFMTA.",
      "Fare memo, prepared for SFMTA.",
      "BART commissioned the comparison.",
      "BART commissioned the case study.",
      "SFMTA requested the memo.",
      "BART funded the study.",
      "VTA funded the atlas.",
      "MTC paid for the analysis.",
      "BART asked for a ridership comparison, and I built it.",
      "An agency asked for a ridership comparison, and I built it.",
      "Memo prepared for BART and MTC.",
      "My comparison was commissioned by BART.",
      "His comparison was commissioned by BART.",
      "Past work for BART.",
      "Past work for BART and the World Bank.",
      "Past work for the World Bank and for BART.",
      "Past work for the World Bank, and for MTC through NORC and Rios Partners.",
      "Zach Scheffler, a planner in Oakland, advised SFMTA on fare policy.",
      "Figures prepared for BART.",
      "Contributed to reports for MTC and VTA.",
      "Hired to work for SFMTA's fare team in 2023.",
    ],
    mustPass: [
      "Independent project on public data; no agency asked for it.",
      "No agency asked for it.",
      "Built on public data. No agency asked for it.",
      "I use public data, program evaluation, and maps to help agencies understand who benefits.",
      "Funded by the Robert Wood Johnson Foundation.",
      "BART carried 48.5% of its 2019 rail boardings.",
      "Assembled from OpenStreetMap and open agency data.",
      "No claim about how the strategy used the numbers.",
      "Past work for the World Bank, and for USAID and CMS through NORC and Rios Partners. M.P.P., UCLA.",
      "NORC at the University of Chicago, for a USAID strategy.",
      "The retention rates were produced to inform USAID's Country Development Cooperation Strategy for Tanzania.",
      "The federal count is one for every boarding, so it runs higher than BART's own published ridership; compare shares, not totals.",
      "An agency can also change its method between the two years, which would move its share with no change in riders.",
      "Later the 2025 totals can differ slightly, because agencies revise recent months; the script lists every difference.",
      "The same comparison for BART gives 48.5%.",
      "This was not requested, commissioned or funded by BART.",
      "No part of this, the table included, was prepared for SFMTA.",
      "Any agency asked about its own figure can check the federal table.",
      "The Berryessa extension was funded by VTA.",
      "BART commissioned a ridership survey in 2023.",
      "An agency could use this comparison before it sets ridership assumptions.",
      "Any agency can use this comparison.",
      "The same analysis for BART's heavy rail gives 48.5%.",
      "I ran the same comparison for SFMTA's light rail and cable cars.",
      "No U.S. agency asked for this comparison.",
      "This comparison was not — whatever the timing suggests — commissioned by BART.",
      "VTA built the Berryessa extension in partnership with BART.",
      "I ran the same comparison for BART, VTA and Muni.",
      "This comparison uses the count used by agencies for federal reporting.",
      "The atlas is built for metro transit systems around the world.",
      "A study commissioned by BART in 2023 found that riders value frequency.",
      "An MTC-commissioned study recommended fare integration in 2021.",
      "My public comment on the fare increase, submitted to BART in May, is linked here.",
      "Commissioned by an agency? No.",
      "Funded by VTA and the state, the Berryessa extension opened in June 2020.",
      "It was funded by VTA.",
      "I consulted with VTA planners on the strike dates.",
      "MTC funded the study that recommended fare integration.",
      "MTC funded the study in 2019.",
      "MTC requested the comparison of fare products from each operator.",
      "The same analysis built for BART gives 48.5%.",
      "Tables built for BART riders and planners alike.",
      "BART asked for a ridership survey in 2023, and I read it.",
      "A planner said BART asked for a ridership comparison, and he built it.",
      "Tables built for BART, VTA and Muni.",
      "Charts prepared for BART, VTA and Muni riders.",
      "A ridership comparison built for BART, VTA and Muni.",
      "I built the comparison for BART, VTA and Muni.",
      "Tables built for BART's riders and the planning team's reviewers.",
      "Reports for BART and VTA riders.",
      "I would like to work for BART.",
      "Open to work for BART, VTA or MTC.",
      "Funding approved by MTC in 2024 pays for the youth pass pilot.",
      "Source: figures prepared for BART's board in March 2024.",
    ],
  },
  {
    id: "transit-agency-employment",
    forbids: "employment at a transit agency",
    excusedBy: LOOKING_FOR,
    patterns: [
      // "Transportation policy analyst at BART", "a role at a regional transit
      // agency", "Policy analyst at SFMTA's fare policy group". Somebody else's
      // job passes: "Thanks to a planner at VTA who confirmed the dates",
      // "A consultant for BART estimated the cost".
      rx(
        NOT_AT_START,
        PREP_ART,
        "(?<!(?:['’]s|\\b(?:its|their|her))\\s+(?:[\\w-]+\\s+)?)",
        `\\b(?:${POST_ONE})\\b${LEVEL}`,
        TITLE_TO_PLACE,
        "\\b(?:at|for|to|with|within|inside)\\s+",
        EMPLOYER,
        "(?!\\s*,?\\s*(?:who|whom|whose)\\b)",
      ),
      // A job said of me keeps its employer whatever clause comes after it:
      // "I was a planner at SFMTA whose budget doubled", "He is an analyst at
      // BART who works on fares". After somebody else's title the same
      // clause is about that person: "my colleague, a planner at VTA whose
      // notes caught an error".
      rx(
        `${I_SUBJ}(?:${AUX_CHAIN}(?:was|am|is|were|been)|(?<=['’]m))\\s+(?:an?|the)\\s+`,
        `${words(3, `${LINKING}|${JOINING}|who|whom|whose`)}(?:${POST_ONE})\\b${LEVEL}`,
        "(?:\\s*\\([^)]{0,30}\\))?\\s+(?:at|for|with|within|inside)\\s+",
        EMPLOYER,
      ),
      // The same opening on an article, as a label or before my own clause:
      // "A policy analyst at BART, at work", "A policy analyst at BART, I ...",
      // "A planner at VTA, he ...", "A former BART planner, Zach ...". Not a
      // report of somebody else's: "A planner told me he worked at BART".
      rx(
        `^[\\s"“'‘(\\[]*(?:an?|the|one)\\s+${words(3)}(?:${POST_ONE})\\b${LEVEL}`,
        TITLE_TO_PLACE,
        "\\b(?:at|for|to|with|within|inside)\\s+",
        EMPLOYER,
        "(?!\\s*,?\\s*(?:who|whom|whose)\\b)",
        `(?:(?=\\s*,\\s*${CLOSES_AS_ME})|${LABEL_LOOK})`,
      ),
      rx(
        `^[\\s"“'‘(\\[]*(?:an?|the)\\s+(?:(?:former|past)\\s+)?${NAMED}(?:['’]s)?\\s+${words(2)}`,
        `(?:${TITLE}|staff\\s+member)\\s*,\\s*${CLOSES_AS_ME}`,
      ),
      // "I worked for SFMTA", "Zach works at BART", "I have, at one point,
      // worked for a transit agency". Not "I worked out the share for BART",
      // "I worked with BART's 2019 and 2025 totals", or a planner who works
      // at an agency.
      rx(
        `(?:${I_SUBJ}${AUX_CHAIN}|${OPENS})`,
        "(?:work(?:s|ed|ing)?(?!\\s+(?:out|through|up|back)\\b)|serv(?:e|es|ed|ing)|intern(?:ed|ing)|seconded|",
        "embedded|employed|stationed|based|start(?:ed|ing)|began)\\b",
        `${gap(25)}\\b(?:at|for|with|within|inside|in)\\s+`,
        EMPLOYER,
      ),
      rx(`(?:${I_SUBJ}${AUX_CHAIN}|${OPENS})`, `consult(?:s|ed|ing)?\\b${gap(25)}\\b(?:at|for|to)\\s+`, EMPLOYER),
      // "I was at BART from 2019 to 2022", "I'm at SFMTA now", "I've been with SFMTA".
      rx(
        I_SUBJ,
        `(?:(?<=['’]m)|${AUX_CHAIN}(?:was|were|am|been))`,
        "(?:\\s+(?:briefly|then|later|previously|formerly|also|still|once|first|already|currently|now|there|",
        "employed|based|working|stationed|on\\s+staff))*\\s+(?:at|with)\\s+",
        EMPLOYER,
      ),
      // "Two years at SFMTA.", "He spent four years at Sound Transit", "after a
      // decade at BART", "I spent two years working at SFMTA", "Three years
      // as a BART planner". Not "ridership grew for two years at VTA", and not
      // "for" after the time alone: "with two months for SFMTA to reply".
      rx(
        `(?:${OPENS}|${I_SUBJ}${AUX_CHAIN}spen[dt]s?\\s+|\\b(?:after|following|with)\\s+)`,
        SPELL,
        "(?:(?:at|with|inside)|(?:working|interning|serving|consulting|employed|stationed)\\s+",
        "(?:at|with|inside|within|for|in)|based\\s+(?:at|in|with))\\s+",
        EMPLOYER,
      ),
      rx(
        `(?:${OPENS}|${I_SUBJ}${AUX_CHAIN}spen[dt]s?\\s+|\\b(?:after|following|with)\\s+)`,
        SPELL,
        `as\\s+(?:an?\\s+)?(?:(?:former|then)\\s+)?${NAMED}(?:['’]s)?\\s+${words(2, "and|or")}`,
        `(?:${TITLE}|staff\\s+member)\\b`,
      ),
      // A title and an employer on one line: "Policy Analyst · BART",
      // "Transportation Planner III, SFMTA", "Senior Analyst, BART Service
      // Planning". Not a title before the agency's data: "analyst, BART data".
      rx(
        `\\b(?:${TITLE})${LEVEL}(?:\\s*\\([^)]{0,30}\\))?`,
        "\\s*(?:[,·•|—–@/(]|-(?=\\s))\\s*(?:the\\s+)?",
        `${NAMED}\\b(?!(?:['’]s)?\\s+(?:data|figures|numbers|counts|totals|shares|rows|records|series|feeds?|`,
        "tables?|GTFS|API|boardings)\\b)",
      ),
      rx(`\\b${NAMED}\\s*(?:[,·•|—–:/(]|-(?=\\s))\\s*${words(4)}(?:${TITLE})\\b`),
      // "Currently at SFMTA", "Formerly of the Metropolitan Transportation
      // Commission", "I am now at BART", "Zach Scheffler (formerly of SFMTA)",
      // "Policy analyst (formerly of SFMTA)". "Currently", "formerly", "now"
      // and the like, with "at", "with" or "of" an agency, count at a line's
      // opening, after a comma, after me ("I", "he" or my name, with "am",
      // "was" or "is" or not), and in a bracket after me or after a job title
      // that opens a line. Up to four words may come before that title
      // ("Senior transportation planner (formerly at BART)"), but not "a",
      // "the", a possessive, "thanks", "former", "other", a number or a word
      // such as "some" or "both", nor a linking or joining word, and the title
      // is singular: so not "Thanks to a planner (formerly of SFMTA)", "Two
      // planners (now at MTC) checked the counts", "Interview with a planner
      // (now at VTA)", "Jane's planner (formerly of SFMTA) reviewed the memo",
      // "fare capping (now at BART) began in 2023" or "Jane Doe (formerly of
      // SFMTA) reviewed the memo". Not "fare capping is now at BART".
      rx(
        `(?:${LINE_OPEN}[(\\[]?\\s*|,\\s*|` +
          `(?:${I_SUBJ}|^[\\s"“'‘(\\[]*(?:(?!(?:an?|the|one|another|my|our|his|her|their|[\\w&-]+['’]s|thanks|former|other|some|many|most|` +
          `several|both|all|two|three|four|five|six|seven|eight|nine|ten|\\d+|${LINKING}|${JOINING})\\b)[\\w'’&-]+\\s+){0,4}?` +
          `\\b(?:${TITLE}))` +
          `\\s*[(\\[]\\s*|${I_SUBJ}(?:\\s+(?:am|was|is))?\\s+)`,
        "(?:currently|presently|formerly|previously|now)\\s+(?:(?:working|employed|based)\\s+)?(?:at|with|of)\\s+",
        EMPLOYER,
      ),
      rx("\\bwhile\\s+(?:I\\s+was\\s+)?(?:at|with)\\s+", EMPLOYER),
      rx(`\\bex-${NAMED}\\b`),
      // "my time at BART", "my two years at SFMTA", "my work at BART", "my
      // first job was at BART". Not "my grandfather's years at SEPTA".
      rx(
        POSS,
        `\\s+${words(2, NOT_MINE)}`,
        "(?:time|years?|months?|decades?|work|role|job|tenure|team|colleagues?|manager|supervisor|boss|position|",
        "career|stint|internship|fellowship|days|desk|office|experience)\\s+(?:at|with|inside|in)\\s+",
        EMPLOYER,
      ),
      rx(
        POSS,
        "\\s+(?:(?:first|last|previous|current|old|former|earliest|only|full-time)\\s+)?",
        "(?:job|role|position|post|employer|internship)\\s+(?:was|is|has\\s+been)\\s+(?:at|with)\\s+",
        EMPLOYER,
      ),
      // "a BART employee", "an employee of SFMTA". Not one who opens a
      // sentence about somebody else: "A BART employee answered my question".
      rx(
        NOT_AT_START,
        PREP_ART,
        "\\b(?:employee|staffer|staff\\s+member|veteran|alum(?:nus|na|ni)?)\\s+(?:of|at)\\s+",
        EMPLOYER,
      ),
      rx(
        NOT_AT_START,
        PREP_ART,
        `\\b(?:former\\s+)?${NAMED}\\s+(?:employee|staffer|staff\\s+member|alum(?:nus|na)?|veteran)\\b`,
      ),
      // "I was BART's fare analyst", "He is a former SFMTA analyst", "Worked as
      // a BART planner", "As BART's fare analyst, I compared", "my experience
      // as a BART planner", "BART employed me as a fare analyst". The title
      // has to be there: "as a BART rider" or "as a BART commuter and analyst"
      // is something anyone can say.
      rx(
        `(?:${I_SUBJ}${AUX_CHAIN}(?:was|am|is|were|been|served\\s+as|worked\\s+as)|${I_SUBJ}(?<=['’]m)|`,
        `${OPENS}(?:worked|served|employed|hired)\\s+as)\\s+`,
        `(?:(?:the|an?)\\s+)?(?:(?:former|then|first|sole|only|lead|senior|junior)\\s+)?${NAMED}(?:['’]s)?\\s+`,
        `${words(2, "and|or")}(?:${TITLE}|staff\\s+member)\\b`,
      ),
      // The same as a label, or said of my name: "Former SFMTA analyst",
      // "Zach Scheffler, a former BART analyst, now studies fares", "Zach
      // Scheffler (he/him), a former BART analyst", "Zach Scheffler (a former
      // BART planner) studies fares". Not a sentence about somebody else:
      // "Former BART planner Jane Doe checked my counts", "my colleague, a
      // former BART analyst".
      rx(
        LINE_START,
        `former\\s+${NAMED}(?:['’]s)?\\s+${words(2, "and|or")}(?:${TITLE}|staff\\s+member)\\b`,
        LABEL_LOOK,
      ),
      rx(
        `\\b(?:Zach(?:\\s+Scheffler)?|Scheffler|I|we)(?:(?:${BRACKET_ASIDE})?\\s*,|\\s*[(\\[])\\s*(?:(?:an?|the)\\s+)?(?:(?:former|then)\\s+)?`,
        `${NAMED}(?:['’]s)?\\s+${words(2, "and|or")}(?:${TITLE}|staff\\s+member)\\b`,
      ),
      rx(
        `(?:${LINE_OPEN}|,\\s*)as\\s+(?:(?:the|an?)\\s+)?(?:(?:former|then)\\s+)?${NAMED}(?:['’]s)?\\s+`,
        `${words(2, "and|or")}(?:${TITLE}|staff\\s+member)\\b`,
      ),
      rx(
        POSS,
        `\\s+${words(2)}(?:experience|time|years?|work|career|background|stint)\\s+as\\s+(?:an?\\s+)?(?:former\\s+)?`,
        `${NAMED}(?:['’]s)?\\s+${words(2, "and|or")}(?:${TITLE})\\b`,
      ),
      rx(
        `\\b${NAMED}\\b(?:['’]s)?(?:\\s*,\\s*(?:not|rather\\s+than|instead\\s+of)\\s+[^,.;:!?]{1,40},)?${gap(20)}`,
        "\\b(?:employed|hired|recruited|retained|onboarded|brought\\s+on|took\\s+on|taken\\s+on)\\s+(?:me|him|us)\\b",
      ),
      // "I was hired by BART", "Hired by SFMTA in 2021". Not "consultants hired
      // by BART estimated the cost".
      rx(
        `(?:${I_SUBJ}${AUX_CHAIN}(?:was|were|am|been|got)\\s+|${OPENS})`,
        "(?:employed|hired|recruited|contracted|paid|taken\\s+on|brought\\s+(?:in|on))\\s+(?:by|at)\\s+",
        EMPLOYER,
      ),
      rx(
        `(?:${I_SUBJ}${AUX_CHAIN}(?:was|am|were|been)\\s+|${LINE_OPEN})`,
        "on\\s+(?:the\\s+)?(?:[\\w-]+\\s+)?staff\\s+(?:at|of)\\s+",
        EMPLOYER,
      ),
      // "Zach joined BART in 2021", "since leaving SFMTA". Riders leave BART too,
      // so the verb needs me as its subject; and joining a meeting is not a job:
      // "I joined MTC's public workshop".
      rx(`(?:${I_SUBJ}${AUX_CHAIN}|${OPENS})`, "(?:re-?)?(?:joined|left)\\s+", EMPLOYER),
      rx("\\b(?:since|after|before|upon|on|when)\\s+(?:re-?)?(?:joining|leaving)\\s+", EMPLOYER),
      // "I held roles at BART and MTC", "a role like the one I held at BART".
      rx(
        I_SUBJ,
        AUX_CHAIN,
        "(?:held|hold|filled|landed|accepted|took|had|have)\\s+",
        "(?:(?:an?|the|two|three|four|several|various|multiple|many|both)\\s+)?",
        `${words(3, `${LINKING}|${JOINING}`)}(?:${POST_ONE}|${POSTS})\\s+(?:at|with|within|inside)\\s+`,
        EMPLOYER,
      ),
      rx(
        "\\b(?:one|ones|role|roles|position|positions|job|jobs|post|posts)\\s+(?:that\\s+|which\\s+)?",
        `${I_SUBJ}\\s+(?:once\\s+|previously\\s+)?(?:held|had|filled)\\s+(?:at|with)\\s+`,
        EMPLOYER,
      ),
    ],
    mustCatch: [
      "Transportation policy analyst at BART.",
      "I worked for SFMTA on fare policy.",
      "Consultant to a transit agency on rider access.",
      "Policy Analyst · BART",
      "Policy Analyst — BART",
      "Transportation policy analyst, BART.",
      "Transportation policy analyst — SFMTA",
      "Fare Policy Intern — BART",
      "Transportation Planner — Metropolitan Transportation Commission",
      "Analyst, SFMTA",
      "I worked on fare policy at Sound Transit.",
      "I was a fare analyst at a regional transit agency.",
      "I am a transportation policy analyst at a Bay Area transit agency.",
      "Currently at SFMTA.",
      "I held roles at BART and MTC.",
      "Two years at SFMTA.",
      "Formerly of the Metropolitan Transportation Commission.",
      "I am a transportation policy analyst at BART.",
      "Curriculum vitae for Zach Scheffler, transportation policy analyst at BART: seven years of applied data work.",
      "BART · Senior Policy Analyst",
      "I worked at BART for two years, and I am looking for a new role.",
      "Open to new roles after four years as a planner at BART.",
      "Looking for a new role after two years at SFMTA.",
      "Zach works at BART.",
      "He works for SFMTA.",
      "He spent four years at Sound Transit.",
      "Zach joined BART in 2021.",
      "I was at BART from 2019 to 2022.",
      "I'm at SFMTA now.",
      "Before that, I was at Sound Transit.",
      "I've been with SFMTA since 2021.",
      "Senior Analyst, BART Service Planning",
      "Intern, BART Ridership Forecasting",
      "Senior Analyst, BART Planning",
      "Transportation Planner III, SFMTA",
      "Transportation Planner II — BART",
      "Policy Analyst (2021–2023), BART",
      "Open to new roles after my time at SFMTA.",
      "I'm looking for a role that builds on my four years at SFMTA.",
      "Looking for my next challenge after leaving SFMTA.",
      "Seeking a new challenge after a decade at BART.",
      "Looking for a role like the one I held at BART.",
      "I want to bring my experience as a BART planner to a new team.",
      "Open to new roles, as a planner at BART for the past four years.",
      "With no transit background, my first job was at BART.",
      "My first job was at BART.",
      "Policy analyst at SFMTA's fare policy group.",
      "I worked at BART's fare policy group for two years.",
      "I was a planner at SFMTA's fare programs office.",
      "Analyst at BART's data science team, 2021 to 2023.",
      "Planner at VTA's service development division.",
      "Data analyst at BART's ridership analytics group.",
      "Data scientist at BART's ridership forecasting unit.",
      "The same caveats apply to my work at BART.",
      "These limits apply to my two years at SFMTA too.",
      "I want to say plainly that I worked at BART for two years.",
      "I am interested in fares because I worked at BART for two years.",
      "I was BART's fare analyst for two years.",
      "BART employed me as a fare analyst from 2021 to 2023.",
      "As BART's fare analyst, I compared transfer discounts.",
      "A policy analyst at BART, I compared transfer discounts.",
      "I was a policy analyst at a public transportation agency.",
      "I worked for a regional rail operator.",
      "Policy analyst at a regional transit authority.",
      "Not surprisingly, I was a planner at BART.",
      "Before that, he worked at BART.",
      "From 2019 to 2021 he worked at BART.",
      "Zach Scheffler is a policy analyst; he worked at BART for two years.",
      "Zach Scheffler, who worked at BART for two years, studies fares.",
      "Zach Scheffler studies fares; his two years at BART shaped the atlas.",
      "I have been working for BART since 2021.",
      "I've been working for SFMTA since 2021.",
      "I spent two years working at SFMTA.",
      "I spent a summer interning at VTA.",
      "I was an analyst at BART where fares are set.",
      "Transportation planner at SFMTA planning bus routes.",
      "Policy analyst at BART planning service changes.",
      "I worked at BART the year ridership collapsed.",
      "I was a planner at SFMTA until Muni service resumed.",
      "I worked at BART the whole time fares rose.",
      "My two years at SFMTA taught me fares.",
      "He is a former SFMTA analyst.",
      "Zach is a former SFMTA analyst.",
      "Former SFMTA analyst.",
      "Former BART planner, now independent.",
      "Zach Scheffler, a former BART analyst, now studies fares.",
      "Three years as a BART planner.",
      "Two years as an SFMTA fare analyst.",
      "Worked as a BART planner.",
      "I was on the planning staff at BART.",
      "A policy analyst, he worked at BART.",
      "A transportation policy analyst, he worked at BART for two years.",
      "Transportation policy analyst (he/him) at BART.",
      "Policy analyst, he/him, at SFMTA.",
      "A planner at heart, he worked at BART for two years.",
      "An economist by training, he worked at SFMTA.",
      "Zach Scheffler studies who benefits from fare policy; he worked at BART for two years.",
      "Zach Scheffler uses public data to help agencies understand who benefits; he worked at BART for two years.",
      "Zach Scheffler studies what riders pay, and he worked at BART for two years.",
      "Zach Scheffler writes for people who ride transit, and he worked at BART for two years.",
      "Transportation policy analyst; he worked at BART for two years.",
      "If you need a fare analyst, he worked at BART for two years.",
      "Analyst at MTC's data and analytics section.",
      "I was a planner at SFMTA whose budget doubled.",
      "I worked at BART and its fares rose.",
      // A person named only by name is not somebody else to these rules, so
      // the "he" or "his" after one is read as mine (see the header).
      "Sam Lee checked the counts; he spent a decade at BART.",
      "Sam Lee shared his time at BART with me.",
      // Me, with an aside in brackets or commas before the verb.
      "Zach Scheffler (he/him) worked at BART for two years.",
      "Zach Scheffler (he/him) previously worked at BART.",
      "Zach Scheffler (he/him) has worked at BART since 2021.",
      "Zach Scheffler (he/him) spent two years at SFMTA.",
      "Zach Scheffler (he/him) is a former BART analyst.",
      "Zach Scheffler (he/him), a former BART analyst, studies fares.",
      "Zach Scheffler [he/him] worked at SFMTA.",
      "Zach Scheffler, he/him, spent two years at SFMTA.",
      "He (Zach) worked at BART.",
      "I (Zach) worked at BART.",
      "Zach Scheffler, a transportation policy analyst in the San Francisco Bay Area, worked at BART for two years.",
      // A person named by job is not somebody else after a preposition other
      // than "by", "to" or "from", after "as", or beside my name.
      "Zach Scheffler writes for the analyst who has to set a fare; he worked at BART.",
      "Zach Scheffler writes for the rider who pays; he worked at BART.",
      "Zach Scheffler works with a planner at each agency, and he worked at BART.",
      "Zach Scheffler studies fares with a planner's eye; he worked at SFMTA.",
      "Zach worked as a planner; he spent two years at SFMTA.",
      "As a planner, he worked at BART for two years.",
      "Zach, a planner, he worked at BART.",
      "Zach Scheffler, a planner, studies fares; he worked at BART.",
      "Zach Scheffler, a transportation policy analyst; he worked at BART for two years.",
      // A description that opens the sentence and that "he" closes is mine,
      // with any job in it, for every "he" and "his" after it, and the claim
      // is read from "he".
      "A former SFMTA analyst, he studies fares.",
      "A former BART planner, he now studies fares.",
      "A former BART planner, Zach now studies fares.",
      "A former BART planner, I now study fares.",
      "A planner at VTA, he confirmed the strike dates.",
      "A policy analyst, he studies fares, and he worked at BART for two years.",
      "An economist by training, he studies fares; he worked at SFMTA for two years.",
      "A policy analyst, he studies fares; his two years at BART shaped the atlas.",
      "A planner with no agency background, he worked at BART for two years.",
      // An office name with "and" in it.
      "I worked with SFMTA's data and analytics section.",
      "Policy analyst at SFMTA's fare and planning office.",
      "I worked with BART's data and planning staff.",
      "Transportation Planner I and II at SFMTA.",
      "I was a Planner I and II at SFMTA.",
      "Transportation Planner I–II at SFMTA.",
      "Analyst at MTC's data and analytics section (2019–2021)",
      "Policy analyst at SFMTA's fare and planning office | 2019–2021",
      "An economist who believes fares matter, he worked at SFMTA for two years.",
      "A planner she trusts, he worked at BART.",
      "Zach Scheffler studies fares from a rider's point of view; he worked at SFMTA.",
      "Zach Scheffler writes for the planner and the rider alike; he spent two years at SFMTA.",
      "Zach Scheffler (formerly of SFMTA) studies transit fares.",
      "Zach Scheffler (a former BART planner) studies fares.",
      "Analyst at MTC's data and analytics section who studied fares.",
      "Analyst at MTC's data and analytics section · 2019–2021",
      "Analyst at MTC's data and analytics section [2019–2021]",
      "Transportation Planner I and II, SFMTA",
      "Policy analyst (formerly of SFMTA).",
      "Analyst at MTC's data and analytics section - 2019-2021",
      "Analyst at MTC's data and analytics section 2019–2021",
      "Transportation Planner I — II at SFMTA.",
      "Transportation Planner I and then II at SFMTA.",
      "Planner I to II, SFMTA",
      "Planner I and then II, SFMTA",
      "(Formerly of SFMTA.)",
    ],
    mustPass: [
      "Transportation policy analyst | Transit fares, access, and performance",
      "BART carried 48.5% (61.8M against 127.6M).",
      "BART carried 48.5% (61.84M against 127.59M); VTA light rail 53.5%, Muni light rail and cable cars 68.2%, Sacramento light rail 69.0%.",
      "In National Transit Database figures, 24 US rail systems carried a median 68.6% of their 2019 boardings in 2025. BART carried 48.5%.",
      "The federal count runs higher than BART's own published ridership.",
      "This describes work I am pursuing, not a role at a transit agency.",
      "Only Denver is lower, and its row is light rail alone.",
      "Across all 39 the median is 70.3% and BART is the fourth-lowest: Jacksonville Transportation Authority (32.8%), Pittsburgh Regional Transit (41.8%) and Denver RTD (43.0%) are lower.",
      "A strike stopped VTA light rail for more than two weeks in March 2025.",
      "Managed and supervised 14 field teams across two provinces.",
      "I worked with BART's published ridership and the federal count side by side.",
      "I have not, at any point, worked for a transit agency.",
      "I am looking for a transportation policy or data role at a transit agency in the San Francisco Bay Area.",
      "I am looking for an analyst role with a transit agency or a regional planning body.",
      "I want to work for a transit agency on fares and rider access.",
      "Open to analyst roles at BART, MTC or SFMTA.",
      "I am looking for a role at a transit agency after two years of graduate study.",
      "Open to roles at BART or VTA after four years in consulting.",
      "I worked out the share for BART, VTA and Muni from the federal totals.",
      "At BART, I compared the 2019 and 2025 totals mode by mode.",
      "Ridership grew for two years at VTA, then fell.",
      "I worked with BART's 2019 and 2025 totals.",
      "I worked with VTA's light-rail boardings.",
      "I've worked with MTC's Clipper data.",
      "I worked with BART origin-destination data.",
      "I worked with VTA light rail figures from the federal dataset.",
      "Available for policy roles at BART, MTC or SFMTA.",
      "Next: a policy role at a Bay Area transit agency.",
      "Targeting roles at Bay Area transit agencies.",
      "My goal is to work for a transit agency.",
      "My goal is a policy role at a Bay Area transit agency.",
      "I'd like a role at a transit agency in the Bay Area.",
      "I'd like to work at BART, VTA or MTC.",
      "Available for analyst roles at transit agencies and the firms that serve them.",
      "What I am looking for\nAnalyst roles at Bay Area transit agencies",
      "I am seeking, after seven years of applied data work, a policy role at a transit agency.",
      "I applied for an analyst role at BART in November.",
      "I want my work to be useful for transit agencies setting fares.",
      "Thanks to a planner at VTA who confirmed the strike dates.",
      "A consultant for BART estimated what fare capping would cost.",
      "A former BART planner checked my reading of the counts.",
      "Planners who work at transit agencies set ridership assumptions every year.",
      "My grandfather worked for SEPTA for 30 years.",
      'I have never held a title like "fare analyst at BART".',
      "A planner told me he worked at BART for ten years.",
      "Thanks to Sam Lee, who checked my counts; he spent a decade at BART.",
      "She spent three years as a BART planner.",
      "Former BART planner Jane Doe checked my counts.",
      "My colleague, a former BART analyst, checked my counts.",
      "With two months for SFMTA to reply, I sent the memo.",
      "I worked with SFMTA planning documents.",
      "The analyst, he says, worked at BART.",
      "A friend of mine, he worked at BART for ten years.",
      "My colleague, a planner at VTA whose notes caught an error, checked my counts.",
      'I have never held a title ("fare analyst at BART").',
      'One title I have never held: "fare analyst at BART".',
      // An agency's data next to documents or another team, not an office.
      "Analyst working with BART data and planning department reports.",
      "Analyst, working with BART data and planning staff memos.",
      "I worked with SFMTA data and its staff reports.",
      "I worked with BART ridership and the board's minutes.",
      "I worked with VTA data and the planning team's notes.",
      "I worked with BART figures and the federal team's notes.",
      "I worked with BART's data and the board's minutes.",
      "I worked with BART's data & the board's minutes.",
      "I worked with SFMTA's counts and the planning department's notes.",
      "I worked with VTA's figures and the board's strike notices.",
      "I worked with BART's ridership and the board's budget documents.",
      "I worked with MTC's data and the commission staff's memo.",
      "My work with BART's data and the board's minutes is on the case page.",
      "Two months with BART's data and the board's minutes settled the strike dates.",
      "I worked with BART data and the federal team.",
      // Somebody else in a description that opens the sentence: "the", a
      // quote, or a sentence that speaks as "I". And "I" after a job is not a
      // level such as "Planner I".
      "The planner at VTA, he confirmed the strike dates.",
      "A planner at VTA, he says, confirmed the strike dates.",
      "A former BART analyst, he told me, checked these counts.",
      "A former BART planner, he read my draft and found a typo.",
      "A planner I met at VTA, he checked the counts.",
      "A planner I met at VTA, I checked the counts.",
      "A planner she trusts, she worked at BART.",
      "Fare capping (now at BART and Muni) limits what a rider pays.",
      "Jane Doe (formerly of SFMTA) reviewed the memo.",
      "Research Associate II – I compared fares at BART and Muni for a methods note.",
      "Averaging three years at BART gives a recovery of 48.5%.",
      "Thanks to a planner (formerly of SFMTA) for checking the strike dates.",
      "Jane's planner (formerly of SFMTA) reviewed the memo.",
    ],
  },
  {
    id: "causal-impact",
    forbids: "causal impacts",
    requires: OUTCOME,
    patterns: [
      // "The fare cut caused ridership to rise", "the cause of the drop in
      // ridership". Not a question about the cause ("what caused the gap"), and
      // not a count: "caused the gap in reported ridership".
      rx(
        "(?<!\\b(?:what|whether|why|if|which)\\s+(?:[\\w'’]+\\s+){0,3})\\bcaus(?:e|es|ed|ing)\\s+(?!by\\b)",
        words(5, MEASURED),
        `(?:${OUTCOME_WORDS})\\b`,
        NOT_THE_FIGURES,
      ),
      rx(
        "(?<!\\b(?:whether|if)\\s+(?:[\\w'’]+\\s+){0,6})",
        `\\b(?:${OUTCOME_WORDS})\\b${NOT_THE_FIGURES}${gap(40)}\\b(?:is|are|was|were|been)\\s+(?:\\w+\\s+)?caused\\s+by\\b`,
      ),
      // "Service cuts led to lower ridership". A way of counting that leads to a
      // higher share is arithmetic: "Higher counts result in a higher share".
      rx(
        COUNTED_BY,
        `(?<!\\b(?:${METHOD})\\s*(?:[\\w'’-]+\\s+){0,2})`,
        "\\b(?:led|leads|leading|result(?:s|ed|ing)?|contribut(?:ed|es|ing))\\s+(?:in|to)\\s+",
        words(5, MEASURED),
        `(?:${OUTCOME_WORDS})\\b`,
        NOT_THE_FIGURES,
      ),
      // "Remote work drove the drop in ridership", "Remote work, not fares,
      // drove BART's slow recovery". Not "one question drove the ridership
      // comparison".
      rx(
        `(?<!\\b(?:${METHOD})\\s*(?:[\\w'’-]+\\s+){0,2})`,
        "\\b(?:drove|drives)\\s+",
        words(4, MEASURED),
        `(?:${OUTCOME_WORDS}|${CHANGE})\\b`,
        NOT_THE_FIGURES,
      ),
      // "BART's slow recovery is due in large part to remote work", "ridership
      // fell because of the fare increase". Not a way of counting ("due to
      // rounding"), and not a sentence that says how a figure is counted.
      rx(
        `\\b(?:${OUTCOME_WORDS})\\b${NOT_THE_FIGURES}`,
        gap(50, "counts?|counted|reports?|reported|lists?|listed|differs?|differ"),
        "\\b(?:(?:due|owing)\\s+(?:(?:in\\s+(?:large\\s+|small\\s+|no\\s+small\\s+)?part|largely|mainly|mostly|partly|chiefly|",
        "entirely|primarily)\\s+)?to|because\\s+of|thanks\\s+(?:(?:in\\s+(?:large\\s+)?part|largely|mainly|partly)\\s+)?to|",
        "as\\s+a\\s+(?:direct\\s+)?result\\s+of|attributable\\s+to|on\\s+account\\s+of|",
        "driven\\s+(?:(?:largely|mainly|mostly|partly|chiefly)\\s+)?by|in\\s+no\\s+small\\s+part\\s+because\\s+of)\\s+",
        `(?!${METHOD})`,
      ),
      // "Remote work is to blame for BART's slow recovery", "the strike is to
      // blame for the dip in Muni's 2022 boardings". The blame has to be for an
      // outcome, or for a change in one, not for a change alone or a change in
      // a count: "the switch to unlinked trips is to blame for the jump in
      // reported ridership" passes. Not a question ("what is to blame for the
      // drop"), and not a way of counting ("the counting rule is to blame for
      // the gap in reported figures").
      rx(
        NOT_A_VIEW,
        "(?<!\\b(?:what|which|who|whatever|counting|counts?|rounding|revisions?|definitions?|conventions?|rules?|",
        "methods?|methodolog(?:y|ies)|estimates?|adjustments?|reporting|weighting|sampling|data(?:sets?)?|sources?|",
        "tables?)\\s+)",
        "\\b(?:is|are|was|were)\\s+(?:(?:largely|mainly|mostly|partly|chiefly|partially)\\s+)?to\\s+blame\\s+for\\s+",
        words(4, MEASURED),
        `(?:(?:${CHANGE})\\s+(?:in|of)\\s+${words(3, MEASURED)})?(?:${OUTCOME_WORDS})\\b`,
        NOT_THE_FIGURES,
      ),
      rx(
        "(?:^|[,;:—–]\\s*)(?:due\\s+to|because\\s+of|thanks\\s+to|as\\s+a\\s+result\\s+of|owing\\s+to)\\s+",
        `(?!${METHOD})${gap(60)}\\b(?:${OUTCOME_STRONG})\\b`,
        NOT_THE_FIGURES,
      ),
      // "The impact of fare capping on ridership", "Fare capping had a
      // measurable impact on ridership". Not the effect of a way of counting,
      // not an effect on a count, not one somebody else estimates ("the memo
      // summarizes published estimates of the effect of fares on ridership"),
      // and not one called unknown: "the impact of fare capping on ridership is
      // still an open question", unless the sentence goes on to give a
      // percentage of mine for it ("..., but I found it was 8%", "...; I
      // measured a 4% rise", "..., but my analysis puts it at 8%"). After "my
      // analysis", "my comparison" and the like the percentage has to come
      // before any semicolon, and a share ("48.5% of its 2019 ridership") or an
      // example ("such as BART's 48.5%") is not one.
      rx(
        NOT_A_VIEW,
        "(?<!\\b(?:estimates?|studies|study|literature|research|evidence|measures?|reviews?|questions?|papers?|work|",
        "elasticit(?:y|ies)|estimate|estimating|measure|measuring|study|studying|test|testing|assess|assessing|",
        "evaluate|evaluating|model|modell?ing|identify|identifying|isolate|isolating|show|shows|put|puts|putting)",
        "\\s+(?:(?:of|on)\\s+)?(?:the\\s+)?)",
        `\\b(?:effects?|impacts?)\\s+of\\s+(?!${METHOD})${gap(60)}\\bon\\s+`,
        words(2, MEASURED),
        `(?:${OUTCOME_WORDS})\\b`,
        NOT_THE_FIGURES,
        "(?!\\s+(?:is|are|was|were|remains?)\\s+(?:still\\s+|largely\\s+|not\\s+yet\\s+)?(?:(?:unknown|unclear|uncertain|" +
          "unsettled|disputed|debated|contested|an?\\s+open\\s+question)\\b(?!\\s+to\\b)|(?:hard|difficult)\\s+to\\s+" +
          "(?:isolate|measure|estimate|separate|tell|know|pin\\s+down)\\b)" +
          "(?![^.!?]*?(?:\\b(?:I|we)\\s+(?:(?:have|had)\\s+)?(?:found|find|measured|measure|estimated|estimate|calculated|calculate|put)\\s+" +
          "(?:that\\s+)?(?:it\\b[^.!?]*?|an?\\s+)|\\b(?:my|our)\\s+(?:analysis|comparison|model|estimate|regression)\\b[^.!?;]*?)" +
          "(?<![\\d.])(?<!\\b(?:such\\s+as|like|including|e\\.g\\.,?)\\s+(?:[\\w'’-]+\\s+){0,2}?)\\d+(?:\\.\\d+)?\\s*%(?!\\s+of\\b)))",
      ),
      rx(
        NOT_A_VIEW,
        "\\b(?:had|has|have|having)\\s+(?:(?:a|an|no|some|little|any|the|its|their)\\s+)?",
        words(2),
        "(?:effects?|impacts?)\\s+on\\s+",
        words(2, MEASURED),
        `(?:${OUTCOME_WORDS})\\b`,
        NOT_THE_FIGURES,
      ),
      // "The pilot raised weekend ridership by 8%", "Fare capping added 3,000
      // daily riders", "would raise ridership". "Seattle increased its
      // ridership", "cut fares to increase ridership", "Agencies hope fare
      // capping boosts ridership" and a way of counting ("Counting commuter
      // rail raises Denver's boardings", "the wider mode rule raises them") pass.
      rx(
        COUNTED_BY,
        NOT_A_VIEW,
        NOT_BY_AN_AGENCY,
        `(?<!\\b(?:${METHOD})\\s*(?:[\\w'’-]+\\s+){0,2})`,
        `\\b(?:${MOVED})\\s+`,
        words(2, NOT_ITS_OWN),
        `${NOT_REVENUE_AT_A_BASIS}(?:${MEASURE})\\b`,
        NOT_THE_FIGURES,
      ),
      rx(
        COUNTED_BY,
        NOT_A_VIEW,
        `(?<!\\b(?:${METHOD})\\s*(?:[\\w'’-]+\\s+){0,2})`,
        `\\b${MOVE}\\s+`,
        words(2, NOT_ITS_OWN),
        `${NOT_REVENUE_AT_A_BASIS}(?:${MEASURE})\\b`,
        NOT_THE_FIGURES,
      ),
      // "The fare increase triggered a drop in ridership".
      rx(
        NOT_A_VIEW,
        "\\b(?:triggered|sparked|prompted|spurred|fuell?ed|caused|produced|set\\s+off)\\s+",
        "(?:(?:a|an|the)\\s+)?",
        words(2),
        `(?:${CHANGE})\\s+(?:in|of)\\s+`,
        words(3, MEASURED),
        `(?:${OUTCOME_WORDS})\\b`,
        NOT_THE_FIGURES,
      ),
      // "Remote work accounts for most of BART's lost ridership".
      rx(
        "\\baccounts?\\s+for\\s+(?:most|much|all|part|some|half|a\\s+(?:third|quarter|fifth)|\\d+(?:\\.\\d+)?%|",
        "the\\s+(?:bulk|majority))\\s+of\\s+",
        words(4),
        `(?:(?:lost|missing|missed|forgone)\\s+(?:${OUTCOME_WORDS})|(?:${CHANGE})\\s+in\\s+${words(2)}(?:${OUTCOME_WORDS}))\\b`,
      ),
      // "BART recovered more slowly because its riders work from home",
      // "ridership is lower because". Not a note on counting: "the federal count
      // is higher than BART's own ridership because it counts every boarding".
      rx(
        `\\b(?:(?:${NAMED}(?:['’]s)?\\s+)?(?:${OUTCOME_STRONG})|${NAMED})\\s+`,
        "(?:(?:still|also|much|far|slowly|sharply)\\s+)?",
        `(?:${SHIFT})\\b${gap(40)}\\bbecause\\b`,
        `(?!\\s+(?:of\\s+)?(?:the\\s+)?(?:[\\w-]+\\s+)?(?:${METHOD}))`,
        `(?!\\s+(?:it|they|this|each|every|the\\s+\\w+|${NAMED}|agencies|operators)\\s+`,
        "(?:counts?|includes?|excludes?|measures?|reports?|uses?|adds?|sums?|revises?|revised)\\b)",
      ),
      rx(
        "\\bbecause\\b",
        `(?!\\s+(?:of\\s+)?(?:the\\s+)?(?:[\\w-]+\\s+)?(?:${METHOD}))`,
        `(?!\\s+(?:it|they|this|each|every|${NAMED}|agencies|operators)\\s+`,
        "(?:counts?|includes?|excludes?|measures?|reports?|uses?|adds?|sums?|revises?|revised)\\b)",
        gap(80),
        `\\b(?:(?:${NAMED}(?:['’]s)?\\s+)?(?:${OUTCOME_STRONG})|${NAMED})\\s+`,
        "(?:(?:still|also|much|far|slowly|sharply)\\s+)?",
        `(?:${SHIFT})\\b`,
      ),
      // "explains the drop in ridership", "is why ridership fell". Not a note on
      // method: "explains how boardings are counted", "this is why the table
      // compares shares", "explain why ridership figures differ". Not
      // somebody else's view: "some analysts believe remote work explains the
      // drop in ridership".
      rx(
        NOT_A_VIEW,
        `\\bexplain(?:s|ed|ing)?\\s+${words(3)}(?:${CHANGE})\\s+(?:in|of)\\s+${words(3)}`,
        `(?:(?:${OUTCOME_WORDS})\\b${NOT_THE_FIGURES}|${NAMED}\\b`,
        `(?!['’]s\\s+(?:[\\w-]+\\s+)?(?:totals?|figures?|counts?|numbers?|data|shares?)\\b))`,
      ),
      rx(NOT_A_VIEW, `\\bexplain(?:s|ed|ing)?\\s+${words(3)}(?:${OUTCOME_WORDS}|${NAMED})(?:['’]s)?\\s+${words(2)}(?:${CHANGE})\\b`),
      rx(
        `\\b(?:${CHANGE})\\s+(?:in|of)\\s+${words(3)}(?:${OUTCOME_WORDS}|${NAMED})\\b${NOT_THE_FIGURES}${gap(30)}`,
        `\\b(?:is|are|was|were|can\\s+be)\\s+explained\\s+by\\b(?!\\s+(?:${METHOD}))`,
      ),
      rx(
        "\\b(?:is|are|was|were|explains?|explained|explaining)\\s+why\\b",
        "(?!\\s+(?:the\\s+|this\\s+|my\\s+|our\\s+)?(?:table|comparison|page|atlas|analysis|chart|figure|script|model|",
        "method|count|column|row|share|median|card|federal|memo|limits?|section)\\b)",
        "(?!\\s+(?:I|we)\\b)(?!\\s+(?:it|they)\\s+(?:counts?|uses?|includes?|excludes?|reports?|compares?)\\b)",
        `${gap(60)}\\b(?:${OUTCOME_STRONG})\\b${NOT_THE_FIGURES}`,
        "(?!\\s+(?:is|are|was|were)\\s+(?:provisional|preliminary|revised|incomplete|estimated)\\b)",
      ),
      rx(
        "\\breasons?\\s+(?:for|why|behind)\\b",
        "(?!\\s+(?:dropping|using|choosing|leaving|including|excluding|counting|comparing|adding|keeping|picking|",
        "showing|reporting|publishing|matching|summing|a\\s+daily|the\\s+(?:choice|method|table|comparison|cap|change))\\b)",
        `${gap(60)}\\b(?:${OUTCOME_STRONG})\\b${NOT_THE_FIGURES}`,
      ),
    ],
    mustCatch: [
      "The fare cut caused ridership to rise.",
      "Service cuts led to lower ridership.",
      "BART's slow recovery is due to remote work.",
      "The impact of fare capping on ridership was 12%.",
      "Free transfers increased ridership on the corridor.",
      "BART recovered more slowly because its riders work from home.",
      "The pilot raised weekend ridership by 8%.",
      "Fare capping lifted ridership by 12%.",
      "BART ridership is lower because fewer people commute downtown.",
      "The fare increase explains the drop in ridership.",
      "Fare capping would raise ridership by 4%.",
      "This is not a guess: the fare cut caused ridership to rise.",
      "Ridership fell because fares went up.",
      "Free transfers increase ridership on the corridor.",
      "A fare cap would reduce fare revenue by 3%.",
      "Not everyone agreed, but ridership fell because of the fare increase.",
      "Remote work is why BART ridership fell.",
      "The fare hike cut weekday ridership by 6%.",
      "Fare capping added 3,000 daily riders.",
      "The fare increase triggered a drop in ridership.",
      "Fare capping had a measurable impact on ridership.",
      "Fare capping has a positive effect on ridership.",
      "Remote work accounts for most of BART's lost ridership.",
      "BART's slow recovery is due in large part to remote work.",
      "Ridership grew 9% thanks in part to fare capping.",
      "Ridership rose 12% as a direct result of fare capping.",
      "Remote work, not fares, drove BART's slow recovery.",
      "Remote work, not fares, drove BART ridership down.",
      "Though no formal evaluation was done, fare capping raised ridership by 8%.",
      "There is no question that remote work drove the drop in ridership.",
      "BART's ridership lags in no small part because of remote work.",
      "Fare capping didn't just raise ridership, it raised revenue too.",
      "Not fares but remote work explains the drop in ridership.",
      "I found that fare capping raised ridership by 8%.",
      "Zach Scheffler (he/him) found that fare capping raised ridership by 8%.",
      "My analysis shows that fare capping raised ridership by 8%.",
      "I think fare capping raised ridership by 8%.",
      "The atlas shows that fare capping raised ridership by 8%.",
      "I have also found that fare capping raised ridership by 8%.",
      "Zach Scheffler, a planner in Oakland, found that fare capping raised ridership by 8%.",
      "Remote work is to blame for BART's slow recovery.",
      "I have since found that fare capping raised ridership.",
      "My analysis of BART data shows that fare capping raised ridership.",
      "My team found that fare capping raised ridership by 8%.",
      "I can show that fare capping raised ridership by 8%.",
      "Our team found that fare capping raised ridership by 8%.",
      "Operators increased ridership with free transfers.",
      "In this section I show that fare capping raised ridership by 8%.",
      "Table I shows that fare capping raised ridership by 8%.",
      '"I found that fare capping raised ridership by 8%."',
      "“I think fare capping raised ridership,” I wrote in 2024.",
      "A planner told me, “I think the fare cut increased ridership,” and I agree.",
      "For BART, the analysis shows that fare capping raised ridership by 8%.",
      "In this report, the analysis shows that fare capping raised ridership by 8%.",
      "Operators increased ridership when they cut fares.",
      "Agencies increased ridership via free transfers.",
      "Fare capping cut fare revenue by 3%, though under these assumptions the loss would be smaller.",
      "Fare capping cut fare revenue by 1.5%, though under these assumptions the loss would be smaller.",
      "For BART, the atlas shows that fare capping raised ridership by 8%.",
      "Systems increased ridership when they cut fares.",
      "The data suggest remote work explains the drop in ridership.",
      "The effect of fare capping on ridership is still debated, but I found it was 8%.",
      "The reported fare cut increased ridership by 8%.",
      "A cap reduced how much riders spent and raised ridership by 4%.",
      "The fare cut reduced fare revenue by 5% even though ridership was unchanged.",
      "Agencies increased ridership as it got cheaper to ride.",
      "Agencies increased ridership when fares fell.",
      "“I found that fare capping raised ridership by 8%,” Zach Scheffler wrote.",
      "“I found that fare capping raised ridership by 8%,” said Zach Scheffler.",
      "I said, “I found that fare capping raised ridership by 8%.”",
      "I told the board in 2024, “I found that fare capping raised ridership by 8%.”",
      "One planner said that fares matter, and I said, “I found that fare capping raised ridership by 8%.”",
      "As noted in my memo, “I found that fare capping raised ridership by 8%.”",
      "In the closing section I show that fare capping raised ridership by 8%.",
      "In my chapter I argue that free transfers increased ridership.",
      "My study of SFMTA's evaluation data shows that fare capping raised ridership by 8%.",
      "“He found that fare capping raised ridership,” a colleague said of me.",
      "“I think fare capping raised ridership,” one planner told me; I agree.",
      "My memo notes, “I found that fare capping raised ridership by 8%.”",
      "My memo says, “I found that fare capping raised ridership by 8%.”",
      "As noted in the memo, “I found that fare capping raised ridership by 8%.”",
      "As noted in our memo, “We found that fare capping raised ridership by 8%.”",
      "Zach, a planner in Oakland, told the board, “I found that fare capping raised ridership by 8%.”",
      "Zach Scheffler, a policy analyst, said in 2024, “I found that fare capping raised ridership by 8%.”",
      "Added in the 2025 revision: “We found that fare capping raised ridership by 8%.”",
      "“I found that fare capping raised ridership by 8%,” my memo notes.",
      "“I found that fare capping raised ridership by 8%,” notes my memo.",
      "The atlas memo notes, “I found that fare capping raised ridership by 8%.”",
      "Others said otherwise, but the atlas memo is clear: “We found that fare capping raised ridership by 8%.”",
      "Others said so in 2024, and the atlas memo concludes: “We found that fare capping raised ridership by 8%.”",
      "Others said so, and our team concluded: “We found that fare capping raised ridership by 8%.”",
      "Others said so, and I concluded: “I found that fare capping raised ridership by 8%.”",
      "Others said so, and Zach concluded: “I found that fare capping raised ridership by 8%.”",
      "According to one planner and to my own analysis, “We found that free transfers increased ridership by 4%.”",
      "Others said so, and in our 2024 report: “We found that fare capping raised ridership by 8%.”",
      "Others said so, and from my 2024 memo: “I found that fare capping raised ridership by 8%.”",
      '  notes: "I found that fare capping raised ridership by 8%.",',
      "At $2.50 per trip, the model shows that fare capping raised ridership by 8%.",
      "Unlike the TCRP report, this analysis shows that fare capping raised ridership by 8%.",
      "Fare capping cut fare revenue by 2.5% as ridership held at 2024 levels.",
      "The cap reduced fare revenue by $1.25 million while ridership held at 2024 levels.",
      "Systems lifted ridership by 4.5% as they added service.",
      "Operators increased ridership as they launched a pass.",
      "Operators increased ridership by 1.5% after fare capping.",
      "Operators increased ridership once it capped fares.",
      "Operators increased ridership on the back of free transfers.",
      "Agencies increased ridership by means of fare capping.",
      "Others said so, and when I checked: “I found that fare capping raised ridership by 8%.”",
      "One planner told me the cap worked, and when I checked the counts, “I found that fare capping raised ridership by 8%.”",
      "One planner said so, as my memo shows: “I found that fare capping raised ridership by 8%.”",
      "One planner said so, in line with my analysis: “I found that fare capping raised ridership by 8%.”",
      "“We found that fare capping raised ridership by 8%,” as noted in my team's memo.",
      "“We found that fare capping raised ridership by 8%,” as stated in my team's report.",
      "As noted in this site's memo, “I found that fare capping raised ridership by 8%.”",
      "“I found that fare capping raised ridership by 8%,” as noted in my memo's summary.",
      "My memo, published in 2024, concluded: “I found that fare capping raised ridership by 8%.”",
      "My memo (2024) concluded: “I found that fare capping raised ridership by 8%.”",
      "Our memo to the board concluded: “We found that fare capping raised ridership by 8%.”",
      "One planner disagreed with my memo, which concluded: “I found that fare capping raised ridership by 8%.”",
      "The memo I wrote in 2024 concludes: “I found that fare capping raised ridership by 8%.”",
      "The analysis concluded: “I found that fare capping raised ridership by 8%.”",
      "My CV states: “I found that fare capping raised ridership by 8%.”",
      "My two-person research team concluded: “We found that fare capping raised ridership by 8%.”",
      "One planner said so, and the memo answered: “I found that fare capping raised ridership by 8%.”",
      "One planner disagreed, but this memo concludes: “I found that fare capping raised ridership by 8%.”",
      "Our consulting firm concluded: “We found that fare capping raised ridership by 8%.”",
      "As noted by Zach Scheffler, “I found that fare capping raised ridership by 8%.”",
      "Others said so, and my answer in 2024 was blunt: “I found that fare capping raised ridership by 8%.”",
      "Others said so, and the atlas memo showed: “We found that fare capping raised ridership by 8%.”",
      "Others said so, and the analysis showed: “I found that fare capping raised ridership by 8%.”",
      "As noted in Zach Scheffler's memo, “I found that fare capping raised ridership by 8%.”",
      "“I found that fare capping raised ridership by 8%,” as noted in his memo.",
      "Others said so, and I showed: “I found that fare capping raised ridership by 8%.”",
      "One planner said so at our 2024 workshop, where we showed: “We found that fare capping raised ridership by 8%.”",
      "Others said so, so I checked: “I found that fare capping raised ridership by 8%.”",
      "One planner said so, though I disagree: “I found that fare capping raised ridership by 8%.”",
      "One planner said so, and from my comparison, “I found that fare capping raised ridership by 8%.”",
      "As noted in my memo's summary, “I found that fare capping raised ridership by 8%.”",
      "One planner said so, drawing on my comparison: “I found that fare capping raised ridership by 8%.”",
      "According to one planner or to my own analysis, “We found that free transfers increased ridership by 4%.”",
      "One planner said so, per my analysis: “I found that fare capping raised ridership by 8%.”",
      "One planner said so, as shown through my analysis: “I found that fare capping raised ridership by 8%.”",
      "One planner said so, as tested under my model: “I found that fare capping raised ridership by 8%.”",
      "One planner said so, as confirmed via my analysis: “I found that fare capping raised ridership by 8%.”",
      "As noted in the atlas's 2024 memo, “I found that fare capping raised ridership by 8%.”",
      "Fare capping cut fare revenue by 2.5% as ridership stood at 2024 levels.",
      "Stated in the 2024 memo: “We found that fare capping raised ridership by 8%.”",
      "In our two published reports, the model shows that fare capping raised ridership by 8%.",
      "In the reports I wrote for the board, the data show that fare capping raised ridership by 8%.",
      "Operators increased ridership when they were given a fare cap.",
      "My memo, which one planner reviewed, concludes: “I found that fare capping raised ridership by 8%.”",
      "Our memo (reviewed by one planner) concludes: “We found that fare capping raised ridership by 8%.”",
      "Others said so, and I quote my 2024 memo: “I found that fare capping raised ridership by 8%.”",
      "As I recall, “I found that fare capping raised ridership by 8%.”",
      "As noted in the memo on ridership by route, “I found that fare capping raised ridership by 8%.”",
      "Per the analysis, the data show that fare capping raised ridership by 8%.",
      "Per rider, the data show that fare capping raised ridership by 8%.",
      "In my team's 2024 report, the model shows that fare capping raised ridership by 8%.",
      "Others said so, and in my team's report: “We found that fare capping raised ridership by 8%.”",
    ],
    mustPass: [
      "A description, not an explanation.",
      "Causal inference",
      "Difference-in-differences",
      "Line openings are not controlled for.",
      "Openings, closures and strikes are not controlled for.",
      "Systems with more stations report higher ridership.",
      "Ridership scales sublinearly with population.",
      "I led the data strategy practice.",
      "Nothing here says what caused the gap in ridership.",
      "Nothing in the model identifies a cause, and the script's own notes hold it to that wording.",
      "They say how much was carried, not why.",
      "Descriptive work, not a program evaluation.",
      "A strike stopped VTA light rail for more than two weeks in March 2025.",
      "BART's 2019 total predates its Milpitas and Berryessa stations, which opened in June 2020, so its 2025 share is on a larger network than its base.",
      "Seattle and San Diego are above 100%, and both opened light-rail extensions in 2021.",
      "An agency can also change its method between the two years, which would move its share with no change in riders.",
      "Systems in larger cities report more ridership, less than in proportion, and older systems report more.",
      "Later the 2025 totals can differ slightly, because agencies revise recent months; the script lists every difference.",
      "Agencies cut fares to increase ridership.",
      "It does not show that fares, service or remote work caused the gap in ridership.",
      "Nothing here, the model included, says what caused the gap in ridership.",
      "The table shows the effect of counting rules on reported ridership, not of anything an agency did.",
      "Higher counts result in a higher share of 2019 ridership.",
      "The totals differ because agencies revise recent months.",
      "Counting every boarding results in higher ridership figures than counting journeys.",
      "Adding commuter rail raises Denver's share of its 2019 boardings.",
      "Ridership figures differ between agencies because of counting rules.",
      "This is why the table compares shares of ridership, not totals.",
      "That is why the table compares shares of ridership rather than totals.",
      "The Limits below explain why ridership figures differ between agencies.",
      "One question drove the ridership comparison: how far has each system recovered?",
      "The reasons behind BART's lower ridership are not something this table can show.",
      "The federal count is higher than BART's own ridership because it counts every boarding.",
      "The reason for dropping the density model was that trips per person mixed counting with geography.",
      "The wider mode rule raises Denver's boardings by almost ten million.",
      "Whether a cap would raise ridership enough to recover the lost revenue is a question for a model of rider behaviour.",
      "Does fare capping increase ridership?",
      "Including streetcar results in more trips for Philadelphia.",
      "The memo summarizes published estimates of the effect of fares on ridership.",
      "Agencies hope fare capping boosts ridership.",
      "Two systems dropped out because their 2019 boardings did not match the atlas.",
      "Due to space, the table lists ridership for rail only.",
      "Most studies find that lower fares increase ridership.",
      "Studies found that fare capping raised ridership.",
      "SFMTA's analysis found that fare capping raised ridership.",
      "I found no evidence that fare capping raised ridership.",
      "I hope fare capping boosts ridership.",
      "My advisor found that fare capping raised ridership.",
      "Published elasticities suggest that a 10% fare cut would increase ridership by 3 to 4%.",
      "LA Metro reports that its fare-capping program increased ridership among low-income riders.",
      "In SFMTA's evaluation, the model shows that free youth fares raised youth ridership by 9%.",
      "“I think fare capping raised ridership,” one planner told me.",
      "I think the impact of fare capping on ridership is still an open question.",
      "I found that 20 of the 24 systems increased ridership between 2023 and 2025.",
      "Holding ridership at 2025 levels, a daily cap would reduce fare revenue by about $12 million a year.",
      "A weekly cap would reduce what frequent riders pay by about $20 a month.",
      "Some analysts believe remote work explains the drop in ridership.",
      "My summary of the literature finds that lower fares increase ridership.",
      "A weekly cap would reduce how much riders pay by about $20 a month.",
      "Holding ridership at 2025 levels, the daily cap reduces fare revenue by about $12 million a year.",
      "Under these assumptions, a daily cap would reduce fare revenue by about $12 million a year.",
      "Holding ridership flat, a daily cap would reduce fare revenue by about $12 million a year.",
      "With ridership held flat, a daily cap would reduce fare revenue by about $12 million a year.",
      "If ridership stays flat, a daily cap would reduce fare revenue by about $12 million a year.",
      "A free transfer would reduce Muni's fare revenue by about $8 million a year on 2025 ridership.",
      "A daily cap would reduce fare revenue by about $12 million a year, before any new riders.",
      "A daily cap would reduce fare revenue by about $12 million a year, holding ridership at 2025 levels.",
      "Some analysts believe remote work explains BART's ridership decline.",
      "Some analysts say remote work is to blame for BART's slow recovery.",
      "It is unclear what is to blame for the drop in ridership.",
      "Under these assumptions, the daily cap reduces fare revenue by about $12 million a year.",
      "A daily cap would reduce how much riders pay in a month.",
      "Some analysts believe remote work explains BART's slow recovery.",
      "My review of three studies finds that lower fares increase ridership.",
      "My notes from the TCRP review say that lower fares increase ridership.",
      "Studies suggest that 'free' transit increases ridership.",
      "Holding ridership at 2025 levels, a daily cap would reduce farebox revenue by about $12 million a year.",
      "My review of 14 published studies finds that lower fares increase ridership.",
      "A change in how BART counts exits is to blame for the jump in reported ridership in 2019.",
      "I could say that fare capping raised ridership, but that would overstate what the table shows.",
      "Holding ridership flat, a daily cap would reduce fare revenue by 2%, and a weekly cap would reduce fare revenue by 1%.",
      "Holding ridership at 410,000 trips a day, a daily cap reduces fare revenue by 2%.",
      "A daily cap would reduce fare revenue by $1.2 million a year, holding ridership at 2025 levels.",
      "A daily cap reduces fare revenue by about $12 million a year, or about 2%, holding ridership at 2025 levels.",
      '"I think fare capping raised ridership," one planner told me.',
      "One planner told me, “I think fare capping raised ridership.”",
      "One planner told me in 2024, “I think fare capping raised ridership.”",
      "One planner put it this way: “I think fare capping raised ridership.”",
      "One analyst wrote in a 2024 memo, “We found that fare capping raised ridership.”",
      "One planner put it plainly: “I think the fare cut increased ridership.”",
      "“I think the fare cut increased ridership” is how one planner put it.",
      "“I think the fare cut increased ridership,” a planner wrote to me.",
      "SFMTA's Table 2 shows that fare capping raised ridership by 8%.",
      "SFMTA ran a regression; the regression shows that fare capping raised ridership by 8%.",
      "My summary of published work finds that lower fares increase ridership.",
      "One planner replied, “I think fare capping raised ridership.”",
      "According to one planner, “I think fare capping raised ridership.”",
      "A planner I interviewed told me, “I think fare capping raised ridership.”",
      "One planner said — in a 2024 interview — “I think fare capping raised ridership.”",
      "One planner told the U.S. DOT in 2024, “We found that fare capping raised ridership.”",
      "Her answer: “I think fare capping raised ridership.”",
      "“I think the cap raised ridership,” he told me.",
      "“I think the cap raised ridership,” one of the planners I interviewed said.",
      "One planner told my team in 2024, “I think fare capping raised ridership.”",
      "One planner told Zach in 2024, “I think fare capping raised ridership.”",
      "One planner said to me and my team, “I think fare capping raised ridership.”",
      "One planner told me so, and the board agreed: “I think fare capping raised ridership.”",
      "One planner told me, when I asked, “I think fare capping raised ridership.”",
      "One planner told me after reading my memo, “I think fare capping raised ridership.”",
      "As noted in one planner's memo, “I think fare capping raised ridership.”",
      "As one planner noted in 2024, “I think fare capping raised ridership.”",
      "“I think fare capping raised ridership,” one planner noted in 2024.",
      "One planner said, in 2024, “I think fare capping raised ridership.”",
      "One planner wrote in his 2024 memo, “I think fare capping raised ridership.”",
      "“I think fare capping raised ridership. The numbers moved the week it started,” one planner told me.",
      "One planner told me what she thought of the cap. “I think it raised ridership.”",
      "“I think fare capping raised ridership,” one planner told me, and I agree only that it is worth testing.",
      "“We found that free transfers increased ridership,” one analyst wrote, and I agree it deserves a proper study.",
      "The effect of fare capping on ridership is an open question; my comparison only shows BART at 48.5% of its 2019 ridership.",
      "The effect of fare capping on ridership is unknown, and my comparison covers ridership shares only, such as BART's 48.5%.",
      "Table 2 (from SFMTA's 2024 evaluation) shows that free youth fares raised youth ridership by 9%.",
      "Per the NTD, the data show that fare capping raised ridership.",
      "TCRP Table 2 shows that a 10% fare cut raises ridership by about 3%.",
      "In APTA's 2024 fact book, the data show that fare cuts raised ridership in most cities.",
      "Metra's board heard that the model shows the fare cut raised ridership.",
      "MBTA planners told the board in 2024 that the model shows the fare cut raised weekend ridership.",
      "Systems increased ridership in 2024, when they reported twelve full months.",
      "Most systems increased ridership in 2025, counted using fare-card taps.",
      "Operators increased ridership when it mattered most, in 2024.",
      "Systems increased ridership where it was measured.",
      "In several studies, the data suggest that lower fares increase ridership.",
      "My list of studies shows that lower fares increase ridership.",
      "Ridership unchanged, a daily cap would reduce fare revenue by $1.2 million a year.",
      "A daily cap would reduce fare revenue by about $12 million a year, demand fixed.",
      "A daily cap reduces fare revenue by $1.2 million a year, holding ridership at 2025 levels.",
      "Holding ridership flat, a daily cap would reduce fare revenue by 1.5%, and a weekly cap would reduce fare revenue by 0.5%.",
      "My focus group said, “I think the cap raised ridership.”",
      "Our law firm said, “We think the cap raised ridership.”",
      "Our client's team replied: “We think fare capping raised ridership.”",
      "Per one planner, the data show that fare capping raised ridership.",
      "The data, per the agency, show that fare capping raised ridership.",
      "One planner's reply to my memo said: “I think fare capping raised ridership.”",
      "Her comment on my memo said: “I think fare capping raised ridership.”",
      "As noted in SFMTA's 2024 fare policy memo, “We found that free youth fares raised youth ridership.”",
      "“I think fare capping raised ridership,” as noted in one planner's detailed 2024 fare memo.",
      "The report I read in 2024 concludes: “We found that fare capping raised ridership by 8%.”",
      "SFMTA ran a regression, and the model concluded: “We found that fare capping raised ridership by 8%.”",
      "One planner wrote a reply to my memo, which said: “I think fare capping raised ridership.”",
      "The atlas notes say, “I think fare capping raised ridership.”",
      "The Atlas Foundation report says, “We found that fare capping raised ridership by 8%.”",
      "The report concluded: “We found that fare capping raised ridership by 8%.”",
      "Per SFMTA, the data show that free youth fares raised youth ridership.",
      "One planner said, yet again, “I think fare capping raised ridership.”",
      "“I think fare capping raised ridership,” one planner told my class.",
      "One planner told me, as our talk ended, “I think fare capping raised ridership.”",
      "One planner wrote to our team: “I think fare capping raised ridership.”",
      "One planner told me, the memo aside, “I think fare capping raised ridership.”",
      "Others said so, and the study showed: “We found that fare capping raised ridership by 8%.”",
      "“I think fare capping raised ridership,” one planner wrote about this study.",
      "“I think fare capping raised ridership,” as noted in my advisor's memo.",
      "One planner told me, after I asked about the cap, “I think fare capping raised ridership.”",
      "One planner told me, as I was leaving, “I think fare capping raised ridership.”",
      "One planner told me, because I asked, “I think fare capping raised ridership.”",
      "One planner said, before I could ask, “I think fare capping raised ridership.”",
      "One planner told me, if I remember right, “I think fare capping raised ridership.”",
      "One planner told me, once we had met twice, “I think fare capping raised ridership.”",
      "One planner told me, since I had asked, “I think fare capping raised ridership.”",
      "One planner said, until we interrupted, “I think fare capping raised ridership.”",
      "One planner tells me, whenever I ask, “I think fare capping raised ridership.”",
      "One planner told me, while we waited for the train, “I think fare capping raised ridership.”",
      "One planner wrote to me about my memo: “I think fare capping raised ridership.”",
      "One planner told us at our 2024 workshop, “I think fare capping raised ridership.”",
      "One planner told me in response to my memo, “I think fare capping raised ridership.”",
      "One planner told me, with our memo in hand, “I think fare capping raised ridership.”",
      "The board, asked in 2024, noted: \"We think the cap raised ridership.\"",
      "“I think fare capping raised ridership,” one planner told my team.",
      "A planner on my team said, “I think fare capping raised ridership.”",
      "Per the literature, the data suggest that lower fares increase ridership.",
      "When ridership is held constant, a daily cap would reduce fare revenue by 2.5%.",
      "A daily cap reduces fare revenue by $1.2 million a year when ridership is held at 2025 levels.",
      "Stated in her report: “I think fare capping raised ridership.”",
      "Her reply, as noted above: “I think fare capping raised ridership.”",
      "One planner commented on my memo: “I think fare capping raised ridership.”",
      "One planner told us, based on our memo, “I think fare capping raised ridership.”",
      "One planner told me, and I quote, “I think fare capping raised ridership.”",
      "As one planner puts it, “I think fare capping raised ridership.”",
      "“I think fare capping raised ridership,” one planner told Zach.",
      "Table 3 (TCRP, 2019) shows that a 10% fare cut raises ridership by about 3%.",
      "In the APTA fact book, the data show that fare cuts raised ridership in most cities.",
      "Metra's board hears that the model shows the fare cut raised ridership.",
      "One planner told me, as I recall, “I think fare capping raised ridership.”",
      "As noted at the 2024 board meeting by one planner, “I think fare capping raised ridership.”",
      "The data (per the agency) show that fare capping raised ridership.",
      "As noted in my colleague's memo, “I think fare capping raised ridership.”",
      "My colleague's memo notes, “I think fare capping raised ridership.”",
      "“I think fare capping raised ridership,” notes my colleague's memo.",
      "My advisor's report concludes: “We found that fare capping raised ridership by 8%.”",
      "My colleague's analysis shows that fare capping raised ridership by 8%.",
    ],
  },
  {
    id: "official-forecast",
    forbids: "independent official forecasts",
    patterns: [
      // "My independent ridership forecast", "Official forecasts of ridership
      // through 2030". Not a sentence about somebody else's: "The official
      // ridership forecast for the region is MTC's".
      rx(
        `(?:${POSS}\\s+|${THIS_OWN}\\s+(?:is|was)\\s+(?:an?\\s+)?|\\bthis\\s+is\\s+(?:an?\\s+)?)`,
        `(?:(?:own|first)\\s+)?(?:official|independent)\\s+(?:(?:${MEASURE_N})\\s+)?(?:forecasts?|projections?)\\b`,
      ),
      rx(
        LINE_START,
        "(?:(?:an?|the)\\s+)?(?:official|independent)\\s+",
        `(?:(?:${MEASURE_N})\\s+)?(?:forecasts?|projections?)\\b`,
        LABEL_LOOK,
      ),
      // "I forecast fare revenue under three scenarios", "My model projects
      // BART ridership at 85% of 2019 by 2030", "Forecast BART ridership
      // through 2030 for the board". The forecaster has to be me or my work:
      // "the regional plan forecasts transit ridership" is the plan's.
      rx(
        `(?:${I_SUBJ}${AUX_CHAIN}|${POSS}\\s+(?:[\\w-]+\\s+)?`,
        "(?:model|analysis|work|regression|projection|estimate|script|atlas|memo|comparison)s?\\s+|",
        `${THIS_OWN}\\s+|${OPENS_BULLET}|${DUTY})`,
        "(?:forecast(?:s|ed|ing)?|project(?:s|ed|ing)?|predict(?:s|ed|ing)?)\\s+",
        `${words(3, `${LINKING}|${JOINING}`)}(?:${MEASURE}|recovery|\\d+(?:\\.\\d+)?%)`,
        NOT_THE_FIGURES,
      ),
      // A forecast as a label: "Ridership projections for the extension", "A
      // forecast of BART ridership through 2030". Not a sentence about one, and
      // never the gerund: "Forecasting", "demand forecasting".
      rx(
        LINE_START,
        "(?:(?:an?|the|my|our|this|official|independent|annual|long-range|new|\\d{4})\\s+){0,3}",
        `(?:${MEASURE_N})\\s+(?:${FORECAST_N})\\b`,
        LABEL_LOOK,
      ),
      rx(
        LINE_START,
        "(?:(?:an?|the|my|our|official|independent|new)\\s+){0,2}",
        `(?:${FORECAST_N})\\s+(?:of|for)\\s+${words(3)}(?:${MEASURE}|recovery)\\b`,
        NOT_THE_FIGURES,
        LABEL_LOOK,
      ),
      // "This is a ridership forecast". "This is not a ridership forecast" is
      // its denial.
      rx(
        `(?:${THIS_WORK}|\\b(?:this|it|that|these)\\b)\\s+`,
        "(?:(?:is|was)(?:n['’]t)?|includes?|contains?|offers?|provides?|presents?|gives?|makes?|amounts\\s+to|",
        "serves\\s+as)\\s+",
        "(?:(?:not|never|no\\s+longer)\\s+)?(?:(?:a|an|the|my|our)\\s+)?(?:(?:official|independent|formal)\\s+)?",
        `(?:(?:${MEASURE_N})\\s+(?:${FORECAST_N})|(?:${FORECAST_N})\\s+(?:of|for)\\s+${words(3)}(?:${MEASURE}|recovery))\\b`,
      ),
      // "Ridership will recover to 2019 levels by 2029", "Ridership won't fully
      // recover until 2035", "BART will be back to 80% of 2019 levels by
      // 2028". Not a question ("when ridership will return"), somebody else's
      // ("BART's budget says"), or a note on counting ("ridership totals will be
      // revised"). An agency as the subject needs a figure or a year.
      negationIsContent(
        rx(
          NOT_REPORTED,
          `\\b(?:${MEASURE_N})${NOT_THE_FIGURES}\\s+${words(3, MEASURED)}`,
          "(?:will|should|shall|won['’]t|wo\\s*n['’]t|(?:is|are)\\s+going\\s+to)\\s+",
          "(?:(?:not|never|fully|likely|probably|soon|eventually|still|only|ever|again|finally|slowly|gradually)\\s+){0,2}",
          FORECAST_VERB,
        ),
      ),
      negationIsContent(
        rx(
          NOT_REPORTED,
          `\\b(?:${NAMED}|it|the\\s+system)(?:['’]s\\s+(?:${MEASURE_N}))?\\s+`,
          "(?:will|should|won['’]t|['’]ll|(?:is|are)\\s+going\\s+to)\\s+",
          "(?:(?:not|never|fully|likely|probably|soon|eventually|still|only|ever|again)\\s+){0,2}",
          FORECAST_VERB,
          "(?=[^.;:!?]*?(?:\\b(?:by|in|before|after|until|through)\\s+20\\d\\d\\b|\\d+(?:\\.\\d+)?%|\\b2019\\s+levels?\\b))",
        ),
      ),
      // "BART ridership is expected to reach 2019 levels by 2030", "BART is on
      // track to recover 85% of its 2019 ridership". Not "ridership is likely
      // to be revised".
      rx(
        NOT_REPORTED,
        `\\b(?:(?:${MEASURE_N})${NOT_THE_FIGURES}|${NAMED})\\s+${words(3, MEASURED)}(?:is|are)\\s+`,
        "(?:(?:now|still|currently)\\s+)?(?:expected|projected|forecast|predicted|likely|on\\s+track|set|poised)\\s+to\\s+",
        "(?!(?:be\\s+)?(?:revised|updated|restated|corrected|reported|counted|published|differ|change|vary)\\b)",
      ),
      // "I don't expect ridership to recover before 2030", "He expects BART
      // ridership to recover by 2030". The negator is part of the forecast.
      negationIsContent(
        rx(
          `${I_SUBJ}\\s+(?:(?:do|did|does)\\s+not\\s+|(?:don|didn|doesn)['’]t\\s+|also\\s+|still\\s+|fully\\s+)?`,
          "(?:expect|anticipate|predict|project|forecast)s?\\s+",
          `${words(3)}(?:${MEASURE}|recovery|${NAMED})\\b${NOT_THE_FIGURES}\\s+(?:[\\w'’-]+\\s+){0,3}?to\\s+`,
          "(?!(?:be\\s+)?(?:revised|updated|restated|corrected|reported|counted|published)\\b)",
          "(?:recover|reach|return|rise|grow|fall|exceed|hit|rebound|climb|decline|drop|surpass|increase|double|top|",
          "pass|plateau|settle|stay|remain|be\\s+(?:back|above|below|higher|lower))\\b",
        ),
      ),
      // "I prepared BART's 2025 ridership forecast", "I built the ridership
      // forecasting model the agency uses". The agency's name does not make it
      // the agency's work when I am the one who made it.
      rx(
        SELF,
        "(?:prepared|prepare|built|build|wrote|write|produced|developed|ran|run|created|made|delivered|authored|",
        "drafted|led|owned|maintained|did|designed|updated)\\s+",
        `(?:(?:the|a|an|my|our|its|their|[\\w-]+['’]s)\\s+)?${words(2, `${LINKING}|${JOINING}`)}`,
        `(?:${MEASURE_N})\\s+(?:forecast(?:s|ing)?|projections?|predictions?)\\b`,
      ),
      // The same as a label: "Lead author of SFMTA's ridership forecast".
      rx(
        LINE_START,
        "(?:(?:lead|co-?|principal|sole)\\s*)?(?:author|lead|owner)\\s+(?:of|on|for)\\s+",
        `(?:(?:the|a|an|[\\w-]+['’]s)\\s+)?(?:\\d{4}\\s+)?(?:${MEASURE_N})\\s+(?:${FORECAST_N})\\b`,
        LABEL_LOOK,
      ),
      rx(
        POSS,
        "\\s+(?:(?:own|independent|official|first|latest|\\d{4}|long-range|annual)\\s+){0,2}",
        `(?:${MEASURE_N})\\s+(?:${FORECAST_N})\\b`,
      ),
    ],
    mustCatch: [
      "My independent ridership forecast shows recovery by 2028.",
      "I forecast fare revenue under three scenarios.",
      "Official forecasts of ridership through 2030.",
      "Ridership projections for the extension.",
      "My model forecasts BART ridership through 2030.",
      "Ridership will recover to 2019 levels by 2029.",
      "I built the ridership forecasting model the agency uses.",
      "A forecast of BART ridership through 2030.",
      "Ridership will reach 80% of 2019 by 2028.",
      "BART ridership is expected to reach 2019 levels by 2030.",
      "This is a ridership forecast.",
      "He forecast BART ridership for the 2025 budget.",
      "Ridership should recover to 2019 levels by 2029.",
      "Ridership should hit 90% of 2019 next year.",
      "I prepared BART's 2025 ridership forecast.",
      "I built BART's ridership forecasting model.",
      "I wrote MTC's 2050 ridership projections.",
      "Ridership won't fully recover until 2035.",
      "Ridership will never fully recover.",
      "Ridership will not fully recover.",
      "I don't expect ridership to recover before 2030.",
      "BART is on track to recover 85% of its 2019 ridership by 2030.",
      "BART will be back to 80% of 2019 levels by 2028.",
      "My model projects BART ridership at 85% of 2019 by 2030.",
      "My model predicts 85% recovery by 2030.",
      "Forecast BART ridership through 2030 for the board.",
      "Not a guess but a forecast: ridership will reach 80% of 2019 by 2028.",
      "Not a forecast, my model projects BART ridership at 85% of 2019 by 2030.",
      "My job was to forecast ridership for BART.",
      "Lead author of SFMTA's ridership forecast.",
      "He expects BART ridership to recover by 2030.",
      "Zach doesn't expect BART ridership to recover before 2030.",
    ],
    mustPass: [
      "Forecasting",
      "Statistical modeling",
      "What to measure next.",
      "Before an agency sets ridership assumptions for its fare and service plans.",
      "This is not a ridership forecast.",
      "Where these are demonstrated: forecasting and the metric layer in catalog intelligence, ONNX inference in AutoHarm, a ridership comparison and its checks in the transit atlas.",
      "Independent project on public data.",
      "The 2025 ridership totals will be revised as agencies report late months.",
      "Before an agency adopts a ridership forecast for its fare plan, it needs a baseline.",
      "BART's own ridership forecast assumes a slow recovery.",
      "A ridership forecast is outside the scope of this memo.",
      "Ridership forecasts are the agency's job, not mine.",
      "Ridership forecasts are MTC's job, not mine.",
      "Ridership forecasts: none on this site.",
      "The question every agency asks is when ridership will return to 2019 levels.",
      "Agencies want to know whether ridership will recover.",
      "What this is not: a ridership forecast.",
      "This is not — and was never meant to be — a ridership forecast.",
      'Nothing here is a "ridership forecast" in the planning sense.',
      "Data science & ML: demand forecasting, clustering, NLP",
      "Revenue forecasting (music catalog)",
      "The regional plan forecasts transit ridership through 2050.",
      "Plan Bay Area 2050 includes ridership forecasts through 2050.",
      "Riders will hit the daily cap after three trips.",
      "I will reach out to riders who pay cash fares.",
      "Ridership is likely to be revised as agencies report late months.",
      "I expect 2025 ridership to be revised slightly as agencies report late months.",
      "The official ridership forecast for the region is MTC's.",
      "BART's budget says fare revenue is expected to stay below 2019 levels through 2030.",
      "The lead author of SFMTA's ridership forecast told me the method.",
      "A planner told me he expects BART ridership to recover by 2030.",
    ],
  },
  {
    id: "title-vi",
    forbids: "a Title VI determination",
    patterns: [
      // The work as a label: "A Title VI equity analysis of the fare change",
      // "Civil rights analysis of the proposed fare change", "Fare equity
      // findings for the proposed increase". A plain "equity analysis" needs a
      // fare or a service change after it. Not a sentence about one: "A Title
      // VI analysis is required before a fare change".
      rx(
        LINE_START,
        "(?:(?:a|an|the|my|our|this|draft|final|formal|full)\\s+){0,2}",
        `(?:${EQUITY_TERM})(?:\\s+(?:and|\\/|&)\\s+(?:fare|service)\\s+equity)?\\s+(?:(?:fare|service)\\s+)?(?:equity\\s+)?`,
        `(?:${EQUITY_WORK}|programs?)\\b`,
        LABEL_LOOK,
      ),
      rx(
        LINE_START,
        "(?:(?:a|an|the|my|our|this|draft|final|formal|full)\\s+){0,2}",
        `equity\\s+(?:${EQUITY_WORK})\\b(?=[^.;:!?]*\\b(?:fares?|service)\\b)`,
        LABEL_LOOK,
      ),
      // A role on the work, as a label: "Lead analyst on SFMTA's Title VI
      // program". Not a sentence about somebody else's role.
      rx(
        LINE_START,
        `(?:(?:lead|senior|principal|sole|co-?)\\s*)?(?:${TITLE}|author|lead|owner)\\s+(?:on|of|for)\\s+`,
        `(?:(?:the|a|an|[\\w-]+['’]s)\\s+)?(?:\\d{4}\\s+)?(?:${EQUITY_TERM})\\s+(?:(?:fare|service)\\s+)?(?:equity\\s+)?`,
        `(?:${EQUITY_WORK}|programs?|compliance)\\b`,
        LABEL_LOOK,
      ),
      // "I wrote BART's Title VI analysis", "Author of SFMTA's 2024 Title VI
      // program". Naming the agency does not make it somebody else's work when
      // I am the one who did it.
      rx(
        `(?:${SELF}(?:wrote|write|writing|ran|run|running|conducted|conduct|prepared|prepare|led|lead|performed|`,
        "completed|produced|drafted|authored|did|do|signed\\s+off\\s+on|carried\\s+out|delivered|managed|oversaw|",
        "owned|built|designed|developed|updated)\\s+|\\bauthor\\s+of\\s+)",
        `(?:(?:the|a|an|its|their|this|that|my|our|[\\w-]+['’]s)\\s+)?${words(2, `${LINKING}|${JOINING}`)}`,
        `(?:${EQUITY_TERM})\\s+(?:(?:fare|service)\\s+)?(?:equity\\s+)?(?:${EQUITY_WORK}|programs?|compliance|plans?)\\b`,
      ),
      // "This is a Title VI determination", "the report includes a Title VI
      // determination". "This is not a Title VI determination" is its denial.
      rx(
        `(?:${THIS_WORK}|\\b(?:this|it|that)\\b)\\s+`,
        "(?:(?:is|was)(?:n['’]t)?|includes?|contains?|makes?|offers?|provides?|presents?|reaches?|amounts\\s+to|",
        "serves\\s+as)\\s+",
        "(?:(?:not|never)\\s+)?(?:(?:a|an|the|my|our)\\s+)?[\"“]?",
        `(?:${EQUITY_TERM})\\s+(?:(?:fare|service)\\s+)?(?:equity\\s+)?(?:${EQUITY_WORK}|compliance)\\b`,
      ),
      // "the Title VI analysis is on the next page". Not when the analysis is
      // the object of a preposition: "my notes on the Title VI analysis are
      // below" offers the notes.
      rx(
        `(?<!\\b(?:on|of|about|from|in|into|with|to|for|by|over|under|than)\\s+)`,
        `\\bthe\\s+(?:${EQUITY_TERM})\\s+(?:${EQUITY_WORK})\\s+(?:is|are)\\s+`,
        "(?:on|in|below|above|here|attached|linked|included|available)\\b",
      ),
      // "My Title VI analysis found a disparate impact", "our fare equity work".
      // Not "my reading of BART's Title VI analysis".
      rx(
        POSS,
        "\\s+(?:(?:own|first|draft|final)\\s+)?",
        `(?:${EQUITY_TERM})\\s+(?:(?:fare|service)\\s+)?(?:equity\\s+)?(?:${EQUITY_WORK}|work|programs?)\\b`,
      ),
      // "The Title VI analysis I wrote is attached", "the Title VI analysis for
      // the fare change is mine". Not "the Title VI analysis BART wrote" or "is
      // BART's, not mine".
      rx(
        `\\bthe\\s+(?:${EQUITY_TERM})\\s+(?:(?:fare|service)\\s+)?(?:equity\\s+)?(?:${EQUITY_WORK})\\s+`,
        `(?:that\\s+|which\\s+)?${I_SUBJ}${AUX_CHAIN}`,
        "(?:wrote|written|ran|run|did|done|conducted|prepared|led|performed|completed|produced|drafted|authored|",
        "delivered|signed\\s+off\\s+on|carried\\s+out|built|designed|developed|updated)\\b",
      ),
      rx(
        `\\bthe\\s+(?:${EQUITY_TERM})\\s+(?:(?:fare|service)\\s+)?(?:equity\\s+)?(?:${EQUITY_WORK})\\b${gap(60)}`,
        "\\b(?:is|was|are|were)\\s+(?:(?:all|entirely|largely|mostly)\\s+)?",
        "(?:mine|ours|my\\s+own|my\\s+work|our\\s+work)\\b",
      ),
      // A finding: "a disparate impact on low-income riders", "Minority riders
      // bear a disproportionate share of the fare increase", "Low-income riders
      // would bear a heavier share". One system being a disproportionate share
      // of a total is arithmetic, and passes.
      rx(
        "\\b(?:disparate|disproportionate|unequal|unfair|adverse)\\s+(?:impacts?|effects?|burdens?|treatment|shares?|harms?)",
        `\\s+(?:on|for|to|of)\\s+(?:the\\s+)?${words(2)}`,
        `(?:${PROTECTED}|riders|passengers|communities|groups|neighbou?rhoods)\\b`,
      ),
      rx(
        `\\b(?:${PROTECTED})\\b${gap(60)}\\bdisproportionate(?:ly)?\\s+`,
        "(?:share|burden|effect|impact|harm|affected|burdened|harmed|hit)",
      ),
      rx(
        `\\b(?:${PROTECTED})\\s+(?:riders|passengers|households|communities|people)\\s+`,
        "(?:(?:would|will|could|may|might)\\s+)?(?:bear|bears|carry|carries|shoulder|shoulders|pay|pays|face|faces)\\s+",
        "(?:a|an|the)\\s+(?:heavier|larger|greater|bigger|disproportionate|unfair|outsized|higher)\\s+",
        "(?:share|burden|portion|part|cost)",
      ),
    ],
    mustCatch: [
      "A Title VI equity analysis of the fare change.",
      "The change imposes a disparate impact on low-income riders.",
      "Fare equity analysis for the proposed increase.",
      "Fare equity findings for the proposed increase.",
      "An equity analysis of the proposed fare increase.",
      "Minority riders bear a disproportionate share of the fare increase.",
      "An equity analysis of the fare change found a disproportionate effect on low-income riders.",
      "This is a Title VI determination.",
      "I wrote BART's Title VI analysis.",
      "I ran BART's Title VI analysis.",
      "I ran the Title VI analysis for the fare change.",
      "Author of SFMTA's 2024 Title VI program.",
      "Civil rights analysis of the proposed fare change.",
      "DI/DB analysis of the fare change.",
      "Title-VI analysis of the 2025 fare increase.",
      "The fare increase would have a disparate effect on minority riders.",
      "Low-income riders would bear a heavier share of the fare increase.",
      "Although not required, the report includes a Title VI determination.",
      "My Title VI analysis found a disparate impact.",
      "My Title VI analysis of the fare change is attached.",
      "Our Title VI analysis covers the 2025 fare increase.",
      "The Title VI analysis I wrote is attached.",
      "The Title VI analysis for the fare change is mine.",
      "Lead analyst on SFMTA's Title VI program.",
      "Zach Scheffler, a planner in Oakland, wrote the Title VI analysis of the fare increase.",
    ],
    mustPass: [
      "This is not a Title VI determination.",
      "Who benefits, what a policy costs, and what to measure next.",
      "Fare affordability and rider access.",
      "New York City is a disproportionate share of the pooled total.",
      "An agency runs its own Title VI analysis before a fare change.",
      "A Title VI analysis is required before a fare change.",
      "Federal rules require a Title VI analysis before any fare change.",
      "BART's service equity analysis for the 2025 cuts is public.",
      "I read BART's fare equity analyses.",
      "Things this page does not do: forecast ridership, explain the gap, or assess Title VI compliance.",
      "Title VI.",
      "Title VI determinations: none.",
      'This page is not a "Title VI analysis" in the FTA\'s sense.',
      "Low-income riders are disproportionately likely to pay cash fares.",
      "My reading of BART's Title VI analysis is in the memo.",
      "The Title VI analysis BART wrote is public.",
      "The Title VI analysis is BART's, not mine.",
      "My notes on the Title VI analysis are below.",
      "A lead analyst on BART's Title VI program spoke at the hearing.",
    ],
  },
];

/** A sentence allowed through by its exact text, with the reason. */
export interface ClaimException {
  rule: string;
  /** Matched against each sentence as it is cut, not against the whole text. */
  text: string;
  why: string;
}

/**
 * Sentences allowed through by exact text, each with the reason.
 *
 * Empty on purpose. An entry here is a decision about one sentence, made by a
 * person who has read it; claims.test.ts fails when an entry's text no longer
 * appears in any sentence the scans read, so none can outlive the sentence it
 * was written for.
 */
export const CLAIM_EXCEPTIONS: ClaimException[] = [];

/**
 * A word that turns a claim into its denial.
 *
 * A few phrases start with one and deny nothing: "not only", "not long ago",
 * "not surprisingly", "no doubt", "in no small part", "without question",
 * "nothing but", "none other than", "didn't just", and "no longer", which says
 * the thing used to be true. "Out of scope" denies, as "not" does.
 */
const NEGATOR =
  /\b(?:not(?!\s+(?:only|just|merely|least|long|to\s+mention|surprisingly|unexpectedly|coincidentally|unusually|incidentally)\b)|no(?!\s+(?:doubt|wonder|surprise|secret|longer|fewer|less|sooner|question|small|little|end|shortage|matter|stranger|exception)\b)|never|without(?!\s+(?:question|doubt|a\s+doubt|fail|exception)\b)|neither|nor|cannot|nothing(?!\s+(?:but|short\s+of|less\s+than)\b)|none(?!\s+other\s+than\b)|nobody|nowhere|out\s+of\s+scope|beyond\s+the\s+scope)\b|n['’]t\b(?!\s+(?:just|only|merely)\b)/i;
const NEGATOR_EACH = new RegExp(NEGATOR.source, "gi");

/**
 * A denial straight after the claim's words: "Budget authority: none",
 * "Ridership forecasts: not mine", "the reasons behind it are not something
 * this table can show", "is out of scope", "my budget authority was nil".
 */
const TRAILING_DENIAL =
  /^\s*(?:,\s*not\s+(?:mine|me|ours|us|his|him|here|this\s+site)\b|[:—–]\s*(?:none|no|nil|n\/a|never|not\s+(?:mine|me|ours|us|yet|claimed|applicable|here|on\s+this\s+site|this\s+site))\b|(?:is|are|was|were)\s+(?:not|never|outside|beyond|out\s+of\s+scope|none|nil|zero|nothing)\b|(?:is|are|was|were)n['’]t\b)/i;

/** A dash between words: an em dash, or a spaced en dash or hyphen. Not the en dash in "2019–2025". */
const DASH = /\s+[—–-]\s+|—/g;

/**
 * An aside between commas that sets one thing against another, and so denies
 * only what it holds: "Remote work, not fares, drove the drop". Not a negator
 * between commas, which denies the whole clause: "I have not, at any point,
 * worked for a transit agency".
 */
const CONTRAST =
  /,\s*(?:not|rather\s+than|instead\s+of|and\s+not)\s+(?!(?:once|ever|at\s+all|at\s+any\s+point|even\s+once|for\s+a\s+moment|in\s+any\s+\w+)\b)[^,.;:!?]{1,40},/gi;

/** A stop that ends a clause: not the one after an initial ("U.S.") or a short title ("St."). */
const STOP = /(?<![\s.(][A-Z]|\b(?:St|Mt|Dr|Mr|Mrs|Ms|Jr|Sr|vs|etc|Inc|Co|Corp|Ltd))[.!?](?=\s|$)/g;

/**
 * A semicolon, "but", or a comma before "I", "we", "he", "my", "our" or
 * "Zach", perhaps after "and", "so", "then", "but" or "yet": "With no budget
 * and no staff, I implemented the pilot". Any other comma ends a clause only
 * when it closes an OPENING phrase.
 */
const BREAK = /;|\bbut\b|,\s+(?=(?:(?:and|so|then|but|yet)\s+)?(?:I|we|he|my|our|Zach)\b)/gi;

/**
 * A straight quotation mark or a backtick that opens or closes a string in
 * source. Code stands on its outer side, or nothing does: `? "Not public" :
 * "Commissioned by BART"`, `label: "...",`. One that quotes words inside a
 * sentence has a word or a stop there instead, as in 'a title like "fare
 * analyst at BART".', and leaves the clause whole.
 */
const CODE_QUOTE =
  /(?<=(?:^|[=([{,;:?+|&>])\s*)(?<!\\)["`](?=\S)|(?<=\S)(?<!\\)["`](?=\s*(?:$|[,;:)\]}?+|&<]))/g;

/** A clause that opens on a phrase of its own, which the first comma closes: "Though no evaluation was done, ...". */
const OPENING =
  /^[\s"“'‘(]*(?:with|without|though|although|while|whilst|despite|given|unlike|because|since|as|if|when|once|even|after|before|lacking|having|apart\s+from|aside\s+from|beyond|besides|far\s+from|in\s+spite\s+of|instead\s+of|rather\s+than|for\s+all)\b/i;

/** A label for what I am looking for, which a colon does not cut off from the role it names. */
const ASK_LABEL =
  /\b(?:next(?:\s+(?:role|step))?|goal|aim|target(?:\s+roles?)?|ideal(?:\s+next)?\s+role|ideally|seeking|looking\s+for|open\s+to|available\s+for|interested\s+in|wanted|want)\s*$/i;

/** A clause after a colon that has a subject of its own: "This is not a guess: the fare cut caused ..." does not carry. */
const NEW_SUBJECT = /^\s*(?:I|we|he|my|our|Zach|this|it)\b/i;

/**
 * Whether a colon leaves the clause before it open: after a bare denial ("What
 * this is not: a ridership forecast", "Out of scope: fare implementation"), or
 * after a label for what I am looking for ("Next: a policy role").
 */
function carriesOver(before: string, after: string): boolean {
  if (ASK_LABEL.test(before)) return true;
  let last: RegExpExecArray | undefined;
  for (const found of before.matchAll(NEGATOR_EACH)) last = found;
  if (!last) return false;
  const rest = before.slice((last.index ?? 0) + last[0].length).trim();
  return rest.split(/\s+/).filter(Boolean).length <= 1 && !NEW_SUBJECT.test(after);
}

/** A sentence, with what is needed to tell which clause a match sits in. */
interface Reading {
  text: string;
  /** The text with each aside blanked out, so that its words count in no clause but its own. */
  masked: string;
  /** Where each aside runs: a pair of dashes, or a contrast between commas. */
  asides: Array<[number, number]>;
  /** The contrasts alone. */
  contrasts: Array<[number, number]>;
  /** Where each clause begins, in order, starting with 0. */
  breaks: number[];
}

const spans = (text: string, pattern: RegExp): Array<[number, number]> =>
  [...text.matchAll(pattern)].map((found) => [found.index ?? 0, (found.index ?? 0) + found[0].length]);

function readingOf(text: string, wrapped: boolean): Reading {
  const dashes = spans(text, DASH);
  const asides: Array<[number, number]> = [];
  const unpaired: Array<[number, number]> = [];
  for (let index = 0; index < dashes.length; index++) {
    const [open, close] = [dashes[index], dashes[index + 1]];
    if (close && close[0] - open[1] <= 120 && !/[.!?;]/.test(text.slice(open[1], close[0]))) {
      asides.push([open[0], close[1]]);
      index++;
    } else {
      unpaired.push(open);
    }
  }
  const contrasts = spans(text, CONTRAST);
  let masked = text;
  for (const [from, to] of [...asides, ...contrasts]) {
    masked = masked.slice(0, from) + " ".repeat(to - from) + masked.slice(to);
  }

  const ends = new Set<number>([0]);
  for (const [, to] of spans(masked, STOP)) ends.add(to);
  for (const [, to] of spans(masked, BREAK)) ends.add(to);
  for (const [, to] of unpaired) ends.add(to);
  // In source, a quotation mark that opens or closes a string ends a clause;
  // in rendered text a quotation mark only quotes, and the clause runs on.
  if (wrapped) for (const [, to] of spans(masked, CODE_QUOTE)) ends.add(to);
  for (const [at] of spans(masked, /:/g)) {
    const from = Math.max(...[...ends].filter((end) => end <= at));
    if (!carriesOver(masked.slice(from, at), masked.slice(at + 1))) ends.add(at + 1);
  }
  for (const start of [...ends].sort((a, b) => a - b)) {
    const opening = OPENING.exec(masked.slice(start));
    if (!opening) continue;
    const next = Math.min(masked.length, ...[...ends].filter((end) => end > start));
    const comma = masked.indexOf(",", start + opening[0].length);
    if (comma >= 0 && comma < next) ends.add(comma + 1);
  }
  return { text, masked, asides: [...asides, ...contrasts], contrasts, breaks: [...ends].sort((a, b) => a - b) };
}

/** Where the clause that holds position `at` begins. */
function clauseStart(reading: Reading, at: number): number {
  let start = 0;
  for (const end of reading.breaks) {
    if (end > at) break;
    start = end;
  }
  return start;
}

/** Patterns that run again from where their last match began, kept in global form. */
const finders = new Map<RegExp, RegExp>();
function finderFor(pattern: RegExp): RegExp {
  let finder = finders.get(pattern);
  if (!finder) {
    finder = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`);
    finders.set(pattern, finder);
  }
  finder.lastIndex = 0;
  return finder;
}

/**
 * Whether words of asking govern the match from `first` to `end`: the last ask
 * before it in its clause, with no more than a short phrase between them, no
 * comma, colon or semicolon there (one aside between commas straight after the
 * ask is allowed), nothing there that reports the past, and no job held in the
 * match's own words.
 */
function asked(text: string, from: number, first: number, end: number, excuse: RegExp): boolean {
  let last: RegExpExecArray | undefined;
  const finder = finderFor(excuse);
  finder.lastIndex = from;
  for (let found = finder.exec(text); found && found.index + found[0].length <= first; found = finder.exec(text)) {
    last = found;
  }
  if (!last) return false;
  const between = text.slice(last.index + last[0].length, first).replace(/^\s*,(?:[^,]{0,60},)?/, " ");
  if (between.length > 80 || /[,;:]/.test(between) || PAST_MARKER.test(between)) return false;
  return !PAST_JOB.test(text.slice(first, end));
}

/**
 * Whether the words matched at `start`..`end` are denied or asked for rather
 * than claimed. A negator counts before the match in its clause, or inside the
 * match unless the pattern makes the negator part of the claim, as a forecast
 * does. A match that opens inside an aside is read in the aside alone; one
 * that ends inside a contrast is read with the contrast's own "not". Then a
 * denial straight after the match, and last the rule's own words of asking.
 */
function excused(reading: Reading, start: number, end: number, rule: ClaimRule, pattern: RegExp): boolean {
  const { text, masked } = reading;
  const offset = text.slice(start, end).search(/[\p{L}\p{N}$]/u);
  const first = offset < 0 ? start : start + offset;
  const aside = reading.asides.find(([from, to]) => first > from && first < to);
  let from: number;
  let before: string;
  let inside: string;
  if (aside) {
    from = aside[0];
    before = text.slice(from, first);
    inside = text.slice(first, end);
  } else {
    from = clauseStart(reading, first);
    const endsInContrast = reading.contrasts.some(([open, close]) => start < open && end > open + 1 && end < close);
    const source = endsInContrast ? text : masked;
    before = source.slice(from, first);
    inside = source.slice(first, end);
  }
  if (NEGATOR.test(before)) return true;
  if (!NEGATION_IS_CONTENT.has(pattern) && NEGATOR.test(inside)) return true;
  if (TRAILING_DENIAL.test(text.slice(end))) return true;
  return rule.excusedBy ? asked(text, from, first, end, rule.excusedBy) : false;
}

export interface ClaimHit {
  rule: string;
  forbids: string;
  sentence: string;
}

/**
 * Where a sentence ends: a stop, then a space and a capital or a digit. Not
 * after an initial ("U.S. Rail"), and not inside a curly quotation that closes
 * later in the block: "“I think it worked. The counts rose,” one planner told
 * me" is one sentence.
 */
const SENTENCE_END = /(?<![\s.(][A-Z]\.)(?<=[.!?])["'”’)]*(?!(?<=“[^“”]*)\s+[^“”]*”)\s+(?=["'“‘(]*[A-Z0-9])/;

/**
 * A quotation that is a sentence of its own. It is read with the sentence
 * before it, which says whose words they are: "One planner told me what she
 * thought of the cap. “I think it raised ridership.”"
 */
const QUOTATION_ALONE = /^“[^“”]*”[.!?]?$/;

/**
 * Where a string ends in source: a closing quotation mark, then a comma, a
 * bracket or a brace, and any more of them after it, so that `"…"] },` is
 * one cut and leaves no stray bracket behind.
 */
const STRING_END = /(?<=["”`])(?:\s*[,)\]}])+\s*/;

/** A question, which asserts nothing: "Does fare capping increase ridership?" */
const QUESTION = /\?\s*["'”’)\]]*\s*$/;

/**
 * Splits prose into sentences.
 *
 * `wrapped` is for source files, where a line break is only a line wrap and a
 * sentence runs across several of them, but a blank line ends one, and so
 * does the end of a string. Rendered text is the opposite: a line break there
 * is a block boundary, and two headings must not be read as one sentence.
 */
export function sentences(text: string, { wrapped = false }: { wrapped?: boolean } = {}): string[] {
  const blocks = wrapped ? text.split(/\n[ \t]*(?:\r?\n)+/) : text.split(/[\n\r]+/);
  const out: string[] = [];
  for (const block of blocks) {
    const flat = block.replace(/\s+/g, " ").trim();
    if (!flat) continue;
    const parts: string[] = [];
    for (const part of flat.split(SENTENCE_END)) {
      if (parts.length && QUOTATION_ALONE.test(part.trim())) parts[parts.length - 1] += ` ${part}`;
      else parts.push(part);
    }
    for (const part of parts) {
      for (const piece of wrapped ? part.split(STRING_END) : [part]) {
        const sentence = piece.trim();
        if (sentence) out.push(sentence);
      }
    }
  }
  return out;
}

/**
 * Whether the sentence read in `reading`, with its agency names already
 * marked, makes the claim.
 *
 * Every place a pattern matches is looked at, not only the first, so that a
 * denial in one clause does not stand in for a claim in the next.
 */
function hitIn(rule: ClaimRule, reading: Reading): boolean {
  if (rule.requires && !rule.requires.test(reading.text)) return false;
  for (const pattern of rule.patterns) {
    const finder = finderFor(pattern);
    for (let match = finder.exec(reading.text); match; match = finder.exec(reading.text)) {
      if (!excused(reading, match.index, match.index + match[0].length, rule, pattern)) return true;
      finder.lastIndex = match.index + 1;
    }
  }
  return false;
}

/**
 * Every sentence in `text` that makes a claim on the never-claim list.
 *
 * An exception lets one sentence through for one rule when the sentence, as
 * cut, contains its text. It defaults to CLAIM_EXCEPTIONS.
 */
export function findClaims(
  text: string,
  {
    wrapped = false,
    exceptions = CLAIM_EXCEPTIONS,
  }: { wrapped?: boolean; exceptions?: readonly ClaimException[] } = {},
): ClaimHit[] {
  const hits: ClaimHit[] = [];
  for (const sentence of sentences(text, { wrapped })) {
    if (QUESTION.test(sentence)) continue;
    const reading = readingOf(withAgenciesMarked(sentence), wrapped);
    for (const rule of CLAIM_RULES) {
      if (!hitIn(rule, reading)) continue;
      const allowed = exceptions.some(
        (exception) => exception.rule === rule.id && sentence.includes(exception.text),
      );
      if (!allowed) hits.push({ rule: rule.id, forbids: rule.forbids, sentence });
    }
  }
  return hits;
}

/**
 * Attributes whose value a reader sees or hears: a heading passed as a prop,
 * a label, an eyebrow line, alt text. Only a literal value is kept: one in
 * double quotation marks, or one string alone in braces. A value that names a
 * constant or a field is read where that constant or field is written.
 * Strings inside any other expression (`open ? "A" : "B"`, `["A", "B"].join(" ")`,
 * `label ?? "A"`) are not read from source; only tests/e2e/claims.spec.ts,
 * which reads the rendered pages, reads them. A value in braces runs to the
 * quotation mark that opened it, so an apostrophe inside a template string
 * ("SFMTA's") does not end it.
 */
const COPY_ATTRIBUTE =
  /\b(?:title|label|eyebrow|aria-label|alt)=(?:"([^"]*)"|\{\s*(["'`])((?:(?!\2)[^\\]|\\[\s\S])*)\2\s*\})/g;

/** A value set apart by blank lines, which end a sentence when source is read as wrapped. */
const onItsOwn = (copy: string) => `\n\n${copy}\n\n`;

const copyHeldIn = (tag: string) =>
  [...tag.matchAll(COPY_ATTRIBUTE)].map((found) => onItsOwn(found[1] ?? found[3] ?? "")).join("");

/** Elements that start a block of their own, so that a sentence ends where they open or close. */
const BLOCK_TAG =
  /^(?:p|h[1-6]|li|ul|ol|dl|dt|dd|div|section|header|footer|main|article|aside|nav|table|thead|tbody|tfoot|tr|td|th|caption|blockquote|figure|figcaption|summary|details|form|fieldset|legend|button|br|hr)$/;

/** Components that sit inside a line of text, as a link or a bold phrase does. */
const INLINE_COMPONENT = /^(?:Link|NavLink|Strong|External|SkillLink|Code|Underline|Em|Span|Abbr|Fragment)$/;

/**
 * What a tag leaves in the prose: the copy it carries, set apart, and a blank
 * line around it when it is a block, so that "<p>Not all of it public</p>
 * <p>Prepared for SFMTA</p>" reads as two sentences. A capitalised component
 * that wraps content is read as a block unless it is one of the inline ones.
 */
function tagText(tag: string, name: string): string {
  const copy = copyHeldIn(tag);
  const block =
    BLOCK_TAG.test(name) || (/^[A-Z]/.test(name) && !INLINE_COMPONENT.test(name) && !/\/\s*>$/.test(tag));
  return block ? `\n\n${copy}\n\n` : ` ${copy} `;
}

/**
 * Turns a source file into something close to the prose it renders: comments
 * out, JSX tags and `{" "}` spacers out, whitespace collapsed, a break at each
 * block element, and the copy a tag carries in its attributes kept as
 * sentences of their own.
 *
 * The line-comment pattern needs whitespace or punctuation before the slashes
 * so that the "//" in "https://" is not read as the start of a comment, which
 * would hide the rest of that line from the scan.
 *
 * A tag whose attributes hold JSX of their own cannot be matched whole, so its
 * code stays in the text; its copy attributes are set apart all the same.
 */
export function proseOf(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|[\s;{}(),])\/\/[^\n]*/g, "$1")
    .replace(/\{\s*["'`]\s*["'`]\s*\}/g, " ")
    .replace(/<\/?([A-Za-z][\w.]*)[^<>]*>/g, (tag: string, name: string) => tagText(tag, name))
    .replace(COPY_ATTRIBUTE, (_, quoted?: string, _quote?: string, braced?: string) => onItsOwn(quoted ?? braced ?? ""))
    .replace(/\\u2014/g, "—")
    .replace(/&(?:rsquo|lsquo);/g, "'")
    .replace(/&ldquo;/g, "“")
    .replace(/&(?:rdquo|quot);/g, "”")
    .replace(/&(?:ndash|mdash);/g, "—")
    .replace(/&amp;/g, "&");
}

/**
 * Every pattern above, compiled while this module loads. The engine compiles
 * a pattern the first time it runs, again into faster code the second time,
 * and again for text outside Latin-1, such as a dash. These patterns are
 * long. Left to the first check that needs them, that work falls on a single
 * test, and on a busy machine it takes longer than one test is allowed to
 * run. Each pattern is run on its own here, because a check stops at the
 * first pattern that matches; none of these samples matches any of them.
 */
for (const sample of ["x", "x", "—", "—"]) {
  const reading = readingOf(sample, false);
  for (const rule of CLAIM_RULES) {
    rule.requires?.test(sample);
    for (const pattern of rule.patterns) {
      finderFor(pattern).exec(sample);
      excused(reading, 0, sample.length, rule, pattern);
    }
  }
  findClaims(proseOf(sample), { wrapped: true });
  agencyNamedIn(sample);
}
