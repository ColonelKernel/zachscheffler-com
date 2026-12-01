/**
 * What this site never shows, as checks.
 *
 * The rule has three parts. No phone number, anywhere: I am reached by email
 * and through two profiles. No street address, anywhere: the site names a
 * region and stops there. And no placeholder text on the professional pages,
 * where a line that promises work to come tells a hiring reader it is not
 * there yet.
 *
 * "Anywhere" means every form a reader or a crawler can meet: the text of a
 * page, the address inside a link, a tag in the page's head, the structured
 * data, the CV as a PDF, and the files of this repository, which is public.
 * A number can be absent from the text and still be the target of a link, so
 * the links that start a call or a message are a rule of their own.
 *
 * Each finder takes text and returns the snippets that break its rule. They
 * match shapes, not meanings, so each rule carries examples it has to catch
 * and examples near the line that it has to let through.
 *
 * These are tripwires, not parsers. They catch the shapes listed under
 * `mustCatch` and their close relatives. A number written out in words, or in
 * a national format this file does not know, gets past them, and so does an
 * address written in a form it does not know.
 *
 * Where they run:
 *   - src/content/surfaceRules.test.ts: the source files of the professional
 *     pages, their finished strings, the structured data of every route and
 *     the lines of the CV PDF, and, for phone numbers and the links that dial,
 *     the text files of the whole repository;
 *   - src/content/cv.test.ts: every string in the CV;
 *   - src/app/routeStructuredData.test.ts: every value in the structured
 *     data, for phone numbers;
 *   - src/content/evidence.test.ts and src/components/EvidenceCards.test.tsx:
 *     the cards on the home page, for placeholder text;
 *   - tests/e2e/surface.spec.ts and tests/e2e/cv.spec.ts: each page as a
 *     browser draws it.
 *
 * Every example below is made up. The US numbers use 555-0100 to 555-0199,
 * which are set aside for examples, and the numbers from other countries are
 * zeros after the country code. The streets are called Example, or are
 * numbered with zeros, the ZIP codes are zeros, and a flat, a suite or a box
 * stands alone, which locates no one. The test holds the lists to that. This
 * file and its test are the only two in the repository where a phone number
 * or a link of the kinds below may appear, and only as one of these examples.
 *
 * Keep this module free of imports. The Playwright suite loads it in Node,
 * outside Vite, and anything it imported would load there too: a module that
 * needs Vite or a browser to load would stop the suite.
 */

export type SurfaceRuleId = "phone-number" | "phone-link" | "street-address" | "placeholder";

export interface SurfaceRule {
  id: SurfaceRuleId;
  /** What the rule forbids, for a failure message. */
  forbids: string;
  /** Every snippet in `text` that breaks the rule. */
  find: (text: string, options?: FindOptions) => string[];
  /**
   * Text the rule has to catch. The first is the one a test plants on a page
   * to see that the check notices it.
   */
  mustCatch: string[];
  /** Text that sits close to the line and is fine. */
  mustPass: string[];
  /**
   * Phone numbers only: digits with nothing between them. The finder reports
   * these when asked to and lets them through when not.
   */
  unbroken?: string[];
}

export interface FindOptions {
  /**
   * Also report a bare run of ten digits, or of eleven starting with 1.
   *
   * Right for text a browser has drawn and for the address inside a link,
   * where a number that long is not a count. Wrong for source code:
   * atlasFacts.ts holds yearly ridership as plain integers, and the largest
   * are ten digits long. The page prints them with commas. A web address can
   * hold a catalogue number that long; see isWebAddress().
   */
  unbroken?: boolean;
}

/**
 * Every match of every pattern, in the order they appear. Matches that
 * overlap are joined, so a number two patterns both see is reported once.
 */
function matchesOf(text: string, patterns: readonly RegExp[]): string[] {
  const spans: Array<[number, number]> = [];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      const start = match.index ?? 0;
      spans.push([start, start + match[0].length]);
    }
  }
  spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);

  const joined: Array<[number, number]> = [];
  for (const [start, end] of spans) {
    const last = joined[joined.length - 1];
    if (last && start < last[1]) last[1] = Math.max(last[1], end);
    else joined.push([start, end]);
  }
  return joined.map(([start, end]) => text.slice(start, end));
}

// ---------------------------------------------------------------------------
// Phone numbers
// ---------------------------------------------------------------------------

/** A space, a no-break space, the fixed-width spaces (the thin space is one) or a narrow no-break space. */
const SPACES = " \\u00A0\\u2000-\\u200A\\u202F";

/** A hyphen, a non-breaking hyphen and a figure dash: the dashes that join groups of digits. */
const GROUP_DASHES = "\\-\\u2010-\\u2012";

/** Those, and an en dash, an em dash, a bar or a minus sign. */
const DASHES = `${GROUP_DASHES}\\u2013-\\u2015\\u2212`;

/**
 * What can sit between two groups of digits. A line break and a tab are not
 * here: in the text of a page they are the edge of a block or of a table
 * cell, and two cells of figures are not one number. The tests read source
 * with its lines joined (see joinLines()), and the text of the professional
 * pages a second time with every run of white space as one space.
 */
const JOIN = `[${SPACES}.${DASHES}/]`;

/**
 * Three digits, three digits, four digits, with something between the groups:
 * the US shape. The area code may be in brackets, with or without spaces
 * inside them, and then it may touch the next group. A "+1" or a "1" may come
 * first. Digits straight after a decimal point are a fraction, not the start
 * of a number to call.
 */
const US_NUMBER = new RegExp(
  "(?<![\\d+.])" +
    `(?:\\+?1${JOIN}{0,2})?` +
    `(?:\\([${SPACES}]?\\d{3}[${SPACES}]?\\)${JOIN}{0,2}|\\d{3}${JOIN}{1,3})` +
    `\\d{3}${JOIN}{1,3}\\d{4}` +
    "(?!\\d)",
  "g",
);

/**
 * What can sit between two groups of an international number: one to three
 * spaces, dots, slashes or joining dashes, or a bracket round a group of one
 * to four digits, as round the "0" in "+44 (0)20". An en dash, an em dash and
 * a minus sign are left out, because after a signed figure they start a range
 * or a second figure: "+12 2019–2025", "+1.048/−1.015".
 */
const INTERNATIONAL_JOIN =
  `(?:[${SPACES}.${GROUP_DASHES}/]{1,3}` +
  `|[${SPACES}]?\\((?=\\d{1,4}\\))` +
  `|(?<=\\(\\d{1,4})\\)[${SPACES}.${GROUP_DASHES}/]{0,2})`;

/**
 * A plus sign, then eight to seventeen digits in groups: a country code of
 * one to three digits and the number after it. The plus sign must not follow
 * a letter or a digit, so "n+10000000" in a script is arithmetic and not a
 * number to call.
 *
 * A signed figure starts the same way, and the atlas page prints them. A dot
 * or a comma straight after the first digits is a decimal point, as in
 * "+1.048 (0.212)", unless more dotted groups follow, as in
 * "+33.0.00.00.00.00". And a bracket only holds a short group of digits that
 * closes, so the "(0.2123)" in "+123 (0.2123)" and the "(2019-2025)" in
 * "+4 (2019-2025)" are not part of a number. Nothing else keeps those two
 * out, and surfaceRules.test.ts holds both.
 */
const INTERNATIONAL_NUMBER = new RegExp(
  "(?<![\\w+])\\+" +
    "(?!\\d+[.,]\\d+(?!\\d|\\.\\d))" +
    `[1-9](?:${INTERNATIONAL_JOIN}?\\d){7,16}(?!\\d)`,
  "g",
);

/**
 * Ten digits in a row, or eleven starting with 1, standing on their own. Not
 * the digits after a decimal point, and not a run inside a longer string of
 * letters and digits: a commit hash in a link can hold ten digits in a row.
 */
const UNBROKEN_NUMBER = /(?<![\w.])(?:1\d{10}|\d{10})(?!\w)/g;

/** Every phone number in `text`, in the shapes above. */
export function findPhoneNumbers(text: string, { unbroken = false }: FindOptions = {}): string[] {
  const patterns = [INTERNATIONAL_NUMBER, US_NUMBER];
  return matchesOf(text, unbroken ? [...patterns, UNBROKEN_NUMBER] : patterns);
}

// ---------------------------------------------------------------------------
// Links that start a call or a message
// ---------------------------------------------------------------------------

/**
 * Link schemes that dial or text, and the addresses that open a chat in a
 * messaging app: WhatsApp above all, and Signal, Telegram, Viber and Skype,
 * whose links can carry a number as well. A scheme has to start a word, so a
 * word that merely ends in the same letters before a colon ("Hotel:") is not
 * one.
 */
const PHONE_LINK = new RegExp(
  "(?:" +
    "(?<![a-z0-9])(?:tel|sms(?:to)?|callto|facetime(?:-audio)?|skype|viber|sgnl):" +
    "|(?<![a-z0-9-])(?:wa\\.me\\/|(?:[a-z0-9-]+\\.)*whatsapp\\.com)" +
    "|(?<![a-z0-9])whatsapp:\\/\\/" +
    "|(?<![a-z0-9.-])(?:signal\\.me|t\\.me)\\/" +
    ")[^\\s\"'`<>)\\]}]*",
  "gi",
);

/** Every link in `text` that starts a call or a message. */
export function findPhoneLinks(text: string): string[] {
  return matchesOf(text, [PHONE_LINK]);
}

// ---------------------------------------------------------------------------
// Street addresses
// ---------------------------------------------------------------------------

/**
 * One space. A street address is written on one line with single spaces; a
 * line break or a tab is the edge of a block, and joining across it would
 * read a table of figures and names as addresses.
 */
const GAP = "[ \\u00A0]";

/** A word as written, and in capitals. */
const bothCases = (words: readonly string[]) =>
  [...new Set(words.flatMap((word) => [word, word.toUpperCase()]))].join("|");

/** The word a US street name ends with. */
const STREET_WORD = bothCases([
  "Street", "St", "Avenue", "Ave", "Boulevard", "Blvd", "Road", "Rd", "Drive", "Dr", "Lane", "Ln",
  "Way", "Court", "Ct", "Place", "Pl", "Terrace", "Highway", "Parkway",
]);

/** One word of a street's name: capitalised, or a number like "16th". */
const NAME_WORD = "(?:[A-Z][A-Za-z'’.-]*|\\d{1,3}(?:st|nd|rd|th|ST|ND|RD|TH))";

/**
 * A number, one to four words of name, and a street word: "12 Example
 * Street". The street word has to be capitalised, because "way", "place",
 * "court" and "drive" are also ordinary words. A year can stand where the
 * house number goes, so a sentence such as "a 2019 Supreme Court ruling"
 * reads as an address and needs rewording.
 */
const NUMBERED_STREET = new RegExp(
  `(?<![\\w.,$#/-])\\d{1,5}(?:-\\d{1,5})?[A-Za-z]?${GAP}(?:${NAME_WORD}${GAP}){1,4}(?:${STREET_WORD})(?![A-Za-z0-9'’])`,
  "g",
);

/** Capitals, and all letters, of the Latin alphabet with the accents Spanish and Valencian use. */
const LATIN_UPPER = "A-ZÀ-ÖØ-Þ";
const LATIN_LETTER = "A-Za-zÀ-ÖØ-öø-ÿ";

/** The kind of street, in Spanish and in Valencian, written out or cut short. */
const SPANISH_KIND = `(?:${bothCases([
  "Calle", "Carrer", "Avenida", "Avinguda", "Avda\\.?", "Av\\.", "Plaza", "Plaça", "Paseo", "Passeig",
])}|C\\/)`;

/** The small words inside a street's name: "de", "del", "de la", "de l'". */
const JOINERS = `(?:(?:${bothCases(["de", "del", "dels", "la", "las", "los", "el", "els", "les"])})${GAP}|[dlDL]['’])`;

const SPANISH_NAME_WORD = `[${LATIN_UPPER}][${LATIN_LETTER}'’.-]*`;

/**
 * The Spanish and Valencian order: the kind of street, its name, then the
 * number. "Calle Ejemplo 12", "Carrer de l'Exemple, 7", "C/ Ejemplo, nº 3".
 */
const SPANISH_STREET = new RegExp(
  `(?<![${LATIN_LETTER}])${SPANISH_KIND}${GAP}` +
    `${JOINERS}{0,3}${SPANISH_NAME_WORD}(?:${GAP}${JOINERS}{0,3}${SPANISH_NAME_WORD}){0,3}` +
    `,?${GAP}?(?:(?:n[ºo°]|núm|num)\\.?${GAP}?)?\\d{1,3}[A-Za-z]?(?![\\w])`,
  "g",
);

/** A flat, a suite or a unit with its number. "Suite of four tools" has none. */
const UNIT_NUMBER = new RegExp(
  `(?<![A-Za-z])(?:(?:Apt|APT|Ste|STE)\\.?|Apartment|APARTMENT|Suite|SUITE|Unit|UNIT)${GAP}{1,2}#?\\d{1,5}[A-Za-z]?(?![\\w])`,
  "g",
);

/** A post-office box with its number. */
const PO_BOX = new RegExp(
  `(?<![A-Za-z])(?:P\\.?${GAP}?O\\.?${GAP}?Box|Post${GAP}Office${GAP}Box)${GAP}#?\\d+`,
  "gi",
);

/**
 * US states by their two letters, and the District of Columbia. Idaho is
 * missing from the list on purpose: "ID" is also a word, and the atlas page
 * gives every agency an "NTD ID" of five digits. It counts only after a
 * comma, the way it is written in an address.
 */
const STATES =
  "AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|" +
  "NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC";

/** A state and a ZIP code, the end of a US address: "CA 00000". */
const STATE_AND_ZIP = new RegExp(
  `(?:(?<![A-Za-z0-9])(?:${STATES})|(?<=,${GAP})ID),?${GAP}{1,2}\\d{5}(?:-\\d{4})?(?![\\d-])`,
  "g",
);

/**
 * Every snippet in `text` shaped like part of a street address. A tripwire,
 * not a parser: it knows the US order (number, name, street word), the
 * Spanish and Valencian order (kind of street, name, number), a flat, suite
 * or unit number, a PO box, and a state with its ZIP code. An address in any
 * other form gets past it.
 */
export function findStreetAddresses(text: string): string[] {
  return matchesOf(text, [NUMBERED_STREET, SPANISH_STREET, UNIT_NUMBER, PO_BOX, STATE_AND_ZIP]);
}

// ---------------------------------------------------------------------------
// Placeholder text
// ---------------------------------------------------------------------------

/**
 * Words that stand in for work not done yet. Run this over prose, never over
 * raw source, where "placeholder" is also the name of an attribute and of a
 * style. Any whitespace may sit inside a phrase, because a line of copy in a
 * source file wraps where the code does.
 */
const PLACEHOLDER =
  /coming\s+soon|under\s+construction|to\s+be\s+(?:confirmed|added|announced|determined|decided)|\bTBD\b|\bTBC\b|\bTODO\b|placeholder|lorem\s+ipsum|in\s+progress|forthcoming|\?\?\?/gi;

/** Every word or phrase in `text` that stands in for work not done yet. */
export function findPlaceholders(text: string): string[] {
  return matchesOf(text, [PLACEHOLDER]);
}

// ---------------------------------------------------------------------------
// The rules, with their examples
// ---------------------------------------------------------------------------

export const SURFACE_RULES: SurfaceRule[] = [
  {
    id: "phone-number",
    forbids: "a phone number",
    find: findPhoneNumbers,
    mustCatch: [
      "555-555-0100",
      "(555) 555-0101",
      "(555)555-0102",
      "555.555.0103",
      "555 555 0104",
      "555/555/0105",
      "555 - 555 - 0106",
      // A no-break space, a thin space and a narrow no-break space.
      "555\u00A0555\u00A00107",
      "555\u2009555\u20090108",
      "555\u202F555\u202F0109",
      // A non-breaking hyphen, a figure dash, an en dash and an em dash.
      "555\u2011555\u20110110",
      "555\u2012555\u20120111",
      "555\u2013555\u20130112",
      "555\u2014555\u20140113",
      "+1 555 555 0114",
      "+1 (555) 555-0115",
      "1-555-555-0116",
      "1 (555) 555-0117",
      "+15555550118",
      "Call me on 555-555-0119.",
      "( 555 ) 555-0124",
      // Other countries' groupings, behind a country code.
      "+44 00 0000 0000",
      "+44 (0)00 0000 0000",
      "+34 000 000 000",
      "+34 000 00 00 00",
      "+34000000000",
      "+33.0.00.00.00.00",
    ],
    mustPass: [
      "2019–2025",
      "2026-11-27",
      "127,592,425",
      "61.84M against 127.59M",
      "1440×900",
      "375x812",
      "p = 0.0001",
      "23,129 stations",
      "Dec 2019–Aug 2022",
      "8bui-9xvu",
      "90003",
      "5.4.19",
      "2026-09-27T06:26Z",
      "4,137,460,704",
      "Jun 2018 – Sep 2019",
      "2016, 2018–2019",
      "+1.048 with Asia in the sample and −1.015 without it",
      // Signed figures with a standard error or their years beside them, as
      // written and as a page reads once its lines are joined.
      "an effect of +1.048 (0.212)",
      "Boardings changed +1.5 (2019–2025).",
      "+12.3 (2019–2024)",
      "+4 (2019–2025)",
      "+1.048/−1.015",
      "+12 2019–2025",
      "24,585,300\t10,568,743\tLR\t80006",
      // A fraction whose digits fall into the same groups.
      "10.555 555.0100",
      // Nine digits, twelve digits, eleven that do not start with 1, and a decimal.
      "555555010",
      "555555010000",
      "25555550100",
      "0.5555550100",
      // A commit hash, which can hold ten digits in a row.
      "https://github.com/example/example/commit/a1234567890bcdef0123456789abcdef01234567",
    ],
    unbroken: ["5555550120", "15555550121", "Call 5555550122 today", "https://example.com/15555550123"],
  },
  {
    id: "phone-link",
    forbids: "a link that starts a call or a message",
    find: findPhoneLinks,
    mustCatch: [
      "tel:+15555550130",
      "TEL:555-555-0131",
      "sms:+15555550132",
      "smsto:+15555550133",
      "callto:+15555550134",
      "facetime:someone@example.com",
      "facetime-audio:+15555550135",
      "https://wa.me/15555550136",
      "https://api.whatsapp.com/send?phone=15555550137",
      "whatsapp://send?phone=15555550138",
      '<a href="tel:+15555550139">Call</a>',
      "https://signal.me/#p/+15555550140",
      "sgnl://signal.me/#p/+15555550141",
      "https://t.me/+15555550142",
      "https://t.me/example",
      "viber://chat?number=15555550143",
      "skype:+15555550144?call",
    ],
    mustPass: [
      "mailto:someone@example.com",
      "https://www.linkedin.com/in/someone/",
      "https://github.com/someone",
      "/#contact",
      "Hotel: none",
      "three mechanisms: counting, mode and year",
      "https://iowa.me/about",
      "https://example.net/meet.me/",
      "What's up?",
      "Not on WhatsApp.",
    ],
  },
  {
    id: "street-address",
    forbids: "a street address",
    find: findStreetAddresses,
    mustCatch: [
      "12 Example Street",
      "1200 N Example Ave",
      "12B Example Rd.",
      "12-14 Example Boulevard",
      // A street named by a number.
      "00 16th Street",
      "12 EXAMPLE STREET",
      "7 Example Way, Example City",
      "Calle Ejemplo 12",
      "Carrer de l'Exemple, 7",
      "Avenida del Ejemplo 30",
      "Avda. Ejemplo, 3",
      "Plaza Ejemplo 1",
      "Paseo de los Ejemplos, 14",
      // A small word inside the name, and the short form for "street".
      "Calle de Juan de Ejemplo, 3",
      "C/ Ejemplo, nº 5",
      "Avinguda de l'Exemple 9",
      "Plaça de l'Exemple 2",
      "Passeig de l'Exemple, 11",
      "Apt 4B",
      "Suite 300",
      "Unit 12",
      "PO Box 123",
      "P.O. Box 123",
      "Example City, CA 00000",
      "CA 00000-0000",
      "Example City, ID 00000",
    ],
    mustPass: [
      "24 US systems",
      "201 metro, light-rail and tram systems",
      "Five rail modes",
      "39 agencies",
      "1,327 lines",
      "Line 1",
      "16th of 24",
      "a suite of tools",
      "Suite of four tools",
      "NTD ID 90003",
      "St. Louis",
      "Minneapolis–St. Paul",
      "Los Angeles, CA",
      "Washington, DC",
      "San Francisco Bay Area",
      "Civic Center/UN Plaza",
      "Berklee College of Music, Valencia",
      "14 field teams across two provinces",
      "64-hospital randomized trial",
      "needs Node 18 or later",
      "In 2019 the systems went their own way",
      "HR, MG, YR\t90003",
    ],
  },
  {
    id: "placeholder",
    forbids: "placeholder text",
    find: findPlaceholders,
    mustCatch: [
      "Coming soon",
      "More coming soon.",
      // Copy that wraps in a source file.
      "Coming\n        soon",
      "Under construction",
      "To be confirmed",
      "to be added",
      "To be announced",
      "To be determined",
      "To be decided",
      "TBD",
      "TBC",
      "TODO",
      "[placeholder]",
      "Lorem ipsum dolor sit amet",
      "Work in progress",
      "Forthcoming",
      "???",
    ],
    mustPass: [
      "Not published: the figures are not mine to publish.",
      "No public artifact.",
      "What to measure next.",
      "Open to new roles",
      "generating progress reports on fieldwork in real time",
      "the cross-city result I dropped before publishing it",
      "Recent months get revised.",
      "What is left is the specification the script marks as the one to defend?",
    ],
  },
];

export interface SurfaceHit {
  rule: SurfaceRuleId;
  forbids: string;
  snippet: string;
}

/**
 * Every hit in `text`, for the rules named in `only` or for all four.
 *
 * `unbroken` is passed on to the phone-number finder; see FindOptions.
 */
export function findOnSurface(
  text: string,
  { only, unbroken = false }: FindOptions & { only?: readonly SurfaceRuleId[] } = {},
): SurfaceHit[] {
  return SURFACE_RULES.filter((rule) => !only || only.includes(rule.id)).flatMap((rule) =>
    rule.find(text, { unbroken }).map((snippet) => ({ rule: rule.id, forbids: rule.forbids, snippet })),
  );
}

/** A hit as one line, for a list of failures. */
export const describeHit = (hit: SurfaceHit): string => `[${hit.forbids}] ${hit.snippet}`;

/**
 * `text` as one line. Each line break, with the white space around it and
 * the "*", "//", "#", "--" or ">" that starts a comment or a quoted line
 * after it, reads as one space, and so does a tab.
 *
 * The phone and address finders do not read across a line break or a tab,
 * because in the text of a page those are the edges of blocks and table
 * cells. The placeholder finder does, since any white space may sit inside
 * one of its phrases. That leaves two ways past the phone and address
 * finders. A line of copy in a source file wraps wherever the code does, so
 * "(555)" can end one line and "555-0100" start the next. And a page can draw
 * a number across two blocks. So the tests also read text joined: every
 * source file they scan and every finished string through this function, and
 * the text the professional pages draw with every run of white space read as
 * one space, which joins more than this does.
 */
export const joinLines = (text: string): string =>
  text.replace(/[^\S\n]*\n\s*(?:(?:\*(?!\/)|\/\/+|#+|--|>)[^\S\n]*)?/g, " ").replace(/\t/g, " ");

/**
 * Whether `text` is a web address and nothing else.
 *
 * The path of one can hold a catalogue number ten digits long: an album's, a
 * video's, an artist's. The professional pages link to none of those, so
 * there a web address is read for unbroken digits like everything else. On
 * the other pages the tests read the web addresses in the head and in the
 * structured data for numbers written in groups, and for links that dial.
 */
export const isWebAddress = (text: string): boolean => /^https?:\/\/\S+$/i.test(text.trim());

/**
 * Every string inside `value`: itself, or what its arrays and objects hold,
 * at any depth. Functions are skipped. This is how a test reads the finished
 * copy a module exports rather than the pieces its source builds it from.
 */
export function stringsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(stringsIn);
  if (value && typeof value === "object") return Object.values(value).flatMap(stringsIn);
  return [];
}

/**
 * Every string and every number inside `value`, at any depth, a number
 * written out in digits. Structured data can give a value as a number,
 * without quotes, and a crawler reads it as surely as a string. Copy is read
 * with stringsIn instead: a module's numbers are figures, not text.
 */
export function valuesIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value === "number") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(valuesIn);
  if (value && typeof value === "object") return Object.values(value).flatMap(valuesIn);
  return [];
}
