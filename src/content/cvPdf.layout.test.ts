import { jsPDF } from "jspdf";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type {
  CV_PROFILE,
  EducationEntry,
  ExperienceEntry,
  Method,
  SkillGroup,
  TimelineEntry,
} from "./cv";
import type { CvPdfLink, drawCvPdf } from "./cvPdf";

/**
 * The CV PDF drawn with the real jsPDF, the library the build draws it with,
 * and every line measured where it lands. cvPdf.test.ts pins what the document
 * says; this pins where it goes: no line ends past the right margin, inside the
 * column beside it or less than 2 mm short of it, no baseline falls below the
 * bottom margin, nothing is drawn over anything else, no section heading is
 * left at the foot of a page without its first entry, and every character can
 * be written in WinAnsi, the encoding jsPDF uses for its standard fonts.
 *
 * It draws today's CV and a made-up one that is too long for every column,
 * each at 61 heights, so that the foot of a page falls somewhere else in them
 * each time. Made-up CVs with short, longer and over-long labels pin how wide
 * the label columns grow, and are held to WinAnsi as well.
 *
 * Every width here is jsPDF's measure, the one the layout wraps by. See
 * drawWithJsPdf for how far printed widths run from it.
 *
 * It runs in the suite's default jsdom environment. The shared setup file
 * writes to window, so the node environment fails before any test starts.
 * Under jsdom, jsPDF still loads its Node build, the one the build plugin
 * loads.
 */

/** The page drawCvPdf lays out: A4, 14 mm side margins, no baseline below 280 mm. */
const LEFT = 14;
const RIGHT = 210 - 14;
const BOTTOM = 280;

/** Helvetica's ascender and descender, in ems, from its published metrics. */
const ASCENT = 0.718;
const DESCENT = 0.207;

/** Left edges closer than this are one column: details and bullets indent 1 mm. */
const INDENT = 5;

/**
 * The least gap, by jsPDF's measure, between a label and the column beside it.
 * The layout leaves 3 mm. Printed, a label runs up to about 1% wider than
 * jsPDF measures it, about 0.5 mm on the widest label a column takes, so 2 mm
 * still keeps the two apart on paper.
 */
const LABEL_GAP = 2;

/** Room for floating-point error, in millimetres. */
const EPSILON = 1e-6;

/**
 * The most placeholder lines put in front of the summary. Each moves
 * everything below the summary 5 mm further down the page, and 60 of them move
 * it 300 mm, more than a page holds.
 */
const PADDING = 60;
const PLACEHOLDER_LINE = "Placeholder line, here to move everything under it further down the page.";

/**
 * WinAnsi, the encoding jsPDF writes its standard fonts in, holds printable
 * ASCII, 0xA0 to 0xFF as Latin-1 has them, and these characters at 0x80 to
 * 0x9F, where Latin-1 has control codes. jsPDF writes a line that holds any
 * other character two bytes to a character, and a viewer prints each byte as
 * a character of its own.
 */
const WIN_ANSI_EXTRAS = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";

interface DrawnText {
  text: string;
  page: number;
  /** Counts the section rules drawn so far, so a section keeps its number across pages. */
  section: number;
  /** A section heading, which spans the page rather than sitting in a column. */
  heading: boolean;
  font: string;
  x: number;
  /** Where the line ends, by jsPDF's measure without kerning. */
  right: number;
  baseline: number;
  top: number;
  bottom: number;
}

interface DrawnRule {
  page: number;
  x: number;
  right: number;
  y: number;
}

interface Drawing {
  texts: DrawnText[];
  rules: DrawnRule[];
}

/** Draws the CV onto a real jsPDF and records every line and rule it puts down. */
function drawWithJsPdf(draw: typeof drawCvPdf): Drawing {
  const pdf = new jsPDF();
  const texts: DrawnText[] = [];
  const rules: DrawnRule[] = [];
  const page = () => pdf.getCurrentPageInfo().pageNumber;

  const drawText = pdf.text.bind(pdf);
  pdf.text = (text, x, y, ...rest) => {
    if (typeof text !== "string") throw new Error("drawCvPdf draws one line per call");
    // jsPDF counts kerning when it measures, but writes its standard fonts
    // without any, so each line is measured here with kerning left out. The
    // widths are still jsPDF's own, which run up to about 1% short of the
    // ones a viewer prints Helvetica with, so a full line can print up to
    // about 1 mm into the right margin.
    const em = pdf.getFontSize() / pdf.internal.scaleFactor;
    texts.push({
      text,
      page: page(),
      section: rules.length,
      heading: false,
      font: pdf.getFont().fontName,
      x,
      right: x + pdf.getStringUnitWidth(text, { doKerning: false }) * em,
      baseline: y,
      top: y - ASCENT * em,
      bottom: y + DESCENT * em,
    });
    return drawText(text, x, y, ...rest);
  };

  const drawLine = pdf.line.bind(pdf);
  pdf.line = (x1, y1, x2, y2, ...rest) => {
    rules.push({ page: page(), x: Math.min(x1, x2), right: Math.max(x1, x2), y: y1 });
    // A rule goes under a section heading, so the line drawn just before it
    // is that heading, the first line of the section the rule opens.
    const heading = texts[texts.length - 1];
    if (heading) {
      heading.heading = true;
      heading.section = rules.length;
    }
    return drawLine(x1, y1, x2, y2, ...rest);
  };

  draw(pdf);
  return { texts, rules };
}

const where = (line: DrawnText) =>
  `page ${line.page}, baseline ${line.baseline.toFixed(1)}, "${line.text.slice(0, 60)}"`;

function pastTheMargins({ texts }: Drawing) {
  const found: string[] = [];
  for (const line of texts) {
    if (line.x < LEFT - EPSILON) found.push(`starts at ${line.x.toFixed(2)} mm: ${where(line)}`);
    if (line.right > RIGHT + EPSILON) found.push(`ends at ${line.right.toFixed(2)} mm: ${where(line)}`);
  }
  return found;
}

function belowTheBottomMargin({ texts }: Drawing) {
  return texts.filter((line) => line.baseline > BOTTOM + EPSILON).map(where);
}

/**
 * Where each section's columns start: the left edges of its lines, in order,
 * with edges closer than INDENT counted as one column.
 */
function columnsBySection(texts: DrawnText[]) {
  const edges = new Map<number, Set<number>>();
  for (const line of texts) {
    if (!line.heading) edges.set(line.section, (edges.get(line.section) ?? new Set()).add(line.x));
  }
  const columns = new Map<number, number[]>();
  for (const [section, xs] of edges) {
    const starts: number[] = [];
    for (const x of [...xs].sort((a, b) => a - b)) {
      if (starts.length === 0 || x - starts[starts.length - 1] > INDENT) starts.push(x);
    }
    columns.set(section, starts);
  }
  return columns;
}

/** Lines that end inside the column to their right, or less than LABEL_GAP short of it. */
function intoTheNextColumn({ texts }: Drawing) {
  const columns = columnsBySection(texts);
  const found: string[] = [];
  for (const line of texts) {
    if (line.heading) continue;
    const next = columns.get(line.section)?.find((start) => start > line.x + INDENT);
    if (next !== undefined && line.right > next - LABEL_GAP + EPSILON) {
      found.push(
        `ends at ${line.right.toFixed(2)} mm, ${(next - line.right).toFixed(2)} mm short of the column at ${next.toFixed(2)} mm: ${where(line)}`,
      );
    }
  }
  return found;
}

function drawnOverEachOther({ texts, rules }: Drawing) {
  const boxes = [
    ...texts.map((line) => ({ ...line, what: where(line) })),
    ...rules.map((rule) => ({
      ...rule,
      top: rule.y,
      bottom: rule.y,
      what: `the rule on page ${rule.page} at ${rule.y.toFixed(1)}`,
    })),
  ];
  const found: string[] = [];
  boxes.forEach((a, index) => {
    for (const b of boxes.slice(index + 1)) {
      const across = a.x < b.right - EPSILON && b.x < a.right - EPSILON;
      const down = a.top < b.bottom - EPSILON && b.top < a.bottom - EPSILON;
      if (a.page === b.page && across && down) found.push(`${a.what} and ${b.what}`);
    }
  });
  return found;
}

/** Everything drawn in each column of each section, in order, with the spaces taken out. */
function columnTexts({ texts }: Drawing) {
  const columns = columnsBySection(texts);
  const drawn = new Map<string, string>();
  for (const line of texts) {
    if (line.heading) continue;
    const start = columns.get(line.section)?.filter((x) => x <= line.x + EPSILON).pop();
    const key = `${line.section}:${start}`;
    drawn.set(key, (drawn.get(key) ?? "") + line.text.replace(/\s+/g, ""));
  }
  return [...drawn.values()];
}

/** The fields that do not come out whole in any one column. */
function missingFields(drawing: Drawing, fields: string[]) {
  const columns = columnTexts(drawing);
  return fields.filter((field) => !columns.some((column) => column.includes(field.replace(/\s+/g, ""))));
}

/** Section headings printed on a different page from the first line under them. */
function headingsLeftAlone({ texts }: Drawing) {
  const found: string[] = [];
  texts.forEach((line, index) => {
    const next = texts[index + 1];
    if (line.heading && next && next.page !== line.page) {
      found.push(`${where(line)}, with its first entry on page ${next.page}`);
    }
  });
  return found;
}

const inWinAnsi = (character: string) => {
  const code = character.codePointAt(0) ?? 0;
  return (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WIN_ANSI_EXTRAS.includes(character);
};

function outsideWinAnsi({ texts }: Drawing) {
  const found: string[] = [];
  for (const line of texts) {
    const outside = [...line.text].filter((character) => !inWinAnsi(character));
    if (outside.length > 0) {
      const codes = outside.map((character) => `U+${(character.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`);
      found.push(`${codes.join(" ")} in ${where(line)}`);
    }
  }
  return found;
}

/** The headings of the sections that start on one page and end on another. */
function sectionsAcrossPages({ texts }: Drawing) {
  const pages = new Map<string, Set<number>>();
  let heading = "";
  for (const line of texts) {
    if (line.heading) heading = line.text;
    else if (heading) pages.set(heading, (pages.get(heading) ?? new Set()).add(line.page));
  }
  return [...pages].filter(([, on]) => on.size > 1).map(([name]) => name);
}

/** The shape of src/content/cv.ts that cvPdf.ts reads. */
interface Cv {
  CV_PDF_FILENAME: string;
  CV_PROFILE: { [K in keyof typeof CV_PROFILE]: K extends "profiles" ? { linkedin: string; github: string } : string };
  EXPERIENCE: ExperienceEntry[];
  METHODS: Method[];
  CAREER_TIMELINE: TimelineEntry[];
  EDUCATION: EducationEntry[];
  SKILLS: SkillGroup[];
}

/** Every string the CV gives the PDF, each of which has to come out whole. */
function fieldsOf(cv: Cv, links: CvPdfLink[]) {
  const profile = cv.CV_PROFILE;
  return [
    profile.name,
    profile.headline,
    profile.location,
    profile.email,
    profile.site,
    profile.summary,
    profile.target,
    ...cv.EXPERIENCE.flatMap((entry) => [
      `${entry.role} — ${entry.org}`,
      entry.location ?? "",
      entry.period,
      entry.summary,
      ...entry.highlights,
    ]),
    ...cv.METHODS.flatMap((method) => [method.label, method.detail]),
    ...cv.CAREER_TIMELINE.flatMap((entry) => [entry.years, entry.role, entry.note]),
    ...cv.EDUCATION.flatMap((entry) => [
      entry.institution,
      entry.credential,
      entry.location,
      entry.years,
      entry.detail,
    ]),
    ...cv.SKILLS.flatMap((group) => [`${group.label}:`, group.items.join(", ")]),
    ...links.map((link) => `${link.label}: ${link.url.replace(/^mailto:/, "")}`),
  ].filter((field) => field !== "");
}

/** The sentence the made-up CV repeats wherever it needs a block of a given length. */
const PLACEHOLDER_SENTENCE = "This placeholder sentence says nothing about anyone.";

/**
 * A CV that belongs to nobody, written to be too long for the layout as it
 * stood: a name and a location too long for one line, a contact line that
 * runs past the margin, a summary whose lines, as jsPDF wraps them, come out
 * wider than the page once kerning is left out, a 110-character experience
 * heading over a long place and period, a highlight whose first line takes
 * all the room beside its bullet, a timeline period with months and one wider
 * than any label column may grow, a timeline role too long for its column,
 * years that wrap to seven lines beside a one-line role and note, a note
 * that runs on for eleven lines, skill labels wider than their column, a
 * skill group sixteen lines long, a long method label, a long institution, a
 * long credential line and a link that wraps onto four lines. The second
 * experience entry is short and has no location, the other way a place line
 * is drawn.
 *
 * The long blocks put the foot of a page inside every section, and inside
 * each kind of row, at one height or another. They are also long enough
 * that, at some of those heights, a line moved to the next page would
 * otherwise have been drawn below the bottom margin: without that, a page
 * break left out of the block would never show. A line moves when it would
 * come within 5 or 6 mm of the margin, so the first line moved would still
 * have fitted, the second may have, and only the third surely would not.
 * That is why the target runs to four lines, the first experience summary to
 * eight, the first highlight to six, the first method's detail to seven, the
 * university's note to eleven, the certificate's detail to twelve and the
 * LinkedIn link to four. Each block also moves the foot of the page in the
 * blocks after it, and so does the order of the two methods, so the lengths
 * are set together: change one, and a page break left out of a block further
 * down may no longer show.
 *
 * The blocks made of the placeholder sentence each open with a sentence of
 * their own, except the certificate's detail, the longest of them. A block
 * that is only the placeholder sentence, cut short, could still be found
 * whole inside a longer one, and the line it lost would not show.
 */
const MADE_UP_CV: Cv = {
  CV_PDF_FILENAME: "Example-CV.pdf",
  CV_PROFILE: {
    name: "Alexandra Placeholder-Example of the Made-Up Family",
    headline:
      "Made-up transportation policy and data analyst | Example fares, example access, example performance, and a headline long enough to wrap",
    location:
      "Example Town, Example County, in the Example Valley region of Exampleland, and open to remote work across several made-up time zones",
    // Capitals such as T, V and Y earn kerning that jsPDF counts when it wraps
    // and leaves out when it draws: wrapped by jsPDF alone, the second line of
    // this comes out 6.6 mm wider than the page leaves it.
    summary:
      "Placeholder work on Tower to Yonder trips, Tram and Trolley totals by Tuesday, Tyre wear on every Tram, Vote totals by Tuesday, Yard To Yard Transfers, Trolley Yard To-Do lists, Tally Totals by Year, Travel times to the Town Yard, Valley Ventures, and other made-up Transit Yard data. Every sentence here is placeholder text and describes no real person, place, employer or result.",
    target: [
      "I am looking for example roles on example fares, example access and example performance, with example agencies and the example groups that work with them, in Example Valley or remote.",
      ...Array(4).fill(PLACEHOLDER_SENTENCE),
    ].join(" "),
    contactPath: "/#contact",
    email: "first.middle.last.with.a.long.made.up.mailbox@department.example.org",
    site: "https://www.example.org/people/first-middle-last/portfolio/selected-work",
    research: "https://research.example.org",
    profiles: {
      linkedin:
        "https://www.example.org/profiles/a-made-up-person-whose-profile-address-runs-past-the-right-margin-three-times-over-and-so-wraps-onto-a-fourth-line-of-the-page-at-the-size-the-links-are-drawn-at-which-takes-far-more-characters-than-any-real-address-would-ever-need-and-then-a-good-many-more-again-to-be-sure-of-reaching-that-fourth-line-of-the-page-whatever-the-width-of-the-letters-that-make-it-up",
      github: "https://code.example.org/a-made-up-person",
    },
  },
  EXPERIENCE: [
    {
      // "role — org" is 110 characters.
      role: "Principal Transportation Policy and Data Analyst",
      org: "Example Regional Transit, Research, and Planning Consortium",
      location:
        "Example City, Example County, in the Example Valley region of Exampleland, and later remote from several made-up places",
      period: "September 2019 – August 2022",
      summary: [
        "Placeholder summary of made-up work on example fares and example access: it describes example projects for example agencies, with example methods and example results, none of which happened.",
        ...Array(12).fill(PLACEHOLDER_SENTENCE),
      ].join(" "),
      highlights: [
        [
          "Built a made-up example dataset of example stations and example routes, and an example audit of it, with placeholder results described at length.",
          ...Array(10).fill(PLACEHOLDER_SENTENCE),
        ].join(" "),
        // Its first line, up to "is", measures 177.99 mm at 9.5pt, 0.04 mm
        // more than the room the bullet leaves. Wrapped to the full 178 mm,
        // the line would end 0.04 mm past the right margin.
        "A made-up highlight, written so that its first line takes all of the room beside the bullet and ends where the page margin is set, with placeholder words on a second line.",
        "Wrote example reports for example agencies.",
      ],
    },
    {
      role: "Analyst",
      org: "Example Agency",
      period: "Jun – Dec 2016",
      summary: "Placeholder summary.",
      highlights: ["Placeholder highlight."],
    },
  ],
  METHODS: [
    {
      label: "Example method",
      detail: [
        "Placeholder detail for a made-up method used on made-up data for made-up agencies, with example steps, example checks and example results, none of which happened.",
        ...Array(11).fill(PLACEHOLDER_SENTENCE),
      ].join(" "),
    },
    {
      label:
        "A made-up method whose label is long enough to run past the right margin of the page if it were drawn on one line, as one long line with no wrapping at all",
      detail: "Placeholder detail for the made-up method with the long label.",
    },
  ],
  CAREER_TIMELINE: [
    { years: "Aug 2022 – Aug 2023", role: "Example Consultancy", note: "Consultant — placeholder note" },
    {
      years: "From September 2019 to the end of August 2022",
      role: "Example Research Institute, whose made-up name is long enough to run past the right margin from its column",
      note: "Research associate — a placeholder note long enough to wrap onto a second line in the column beside the years",
    },
    {
      years:
        "From the first week of one made-up spring to the last week of the next made-up autumn, and again for a third, a fourth and a fifth made-up year, each one with a made-up break in the middle of it",
      role: "Example Lab",
      note: "Placeholder note",
    },
    {
      years: "2016–2018",
      role: "Example University",
      note: [
        "Placeholder note on made-up teaching and made-up research at a made-up university, with example courses, example papers and example results, none of which happened.",
        ...Array(14).fill(PLACEHOLDER_SENTENCE),
      ].join(" "),
    },
  ],
  EDUCATION: [
    {
      institution:
        "The Made-Up Graduate School of Example Studies, Example Planning and Public Affairs at the University of Nowhere in Particular, Example Campus",
      credential: "Master of Made-Up Studies (Transportation, Land Use, Urban Development and Example Methods)",
      location: "Example City, Example County",
      years: "Sep 2016 – Jun 2018",
      detail: "Placeholder detail about a made-up degree.",
    },
    {
      institution: "Example College",
      credential: "Example Certificate",
      location: "Example Town",
      years: "2015",
      detail: Array(26).fill(PLACEHOLDER_SENTENCE).join(" "),
    },
  ],
  SKILLS: [
    {
      label: "Transport & policy analysis",
      items: ["Example fares", "Example access", "Example performance", "Example ridership", "Example service planning"],
    },
    {
      label: "Geospatial analysis, network modelling and accessibility measurement",
      items: ["Example mapping", "Example routing"],
    },
    { label: "Example tools", items: Array.from({ length: 80 }, (_, index) => `Example tool ${index + 1}`) },
    { label: "Languages", items: ["English (example)", "Exampleish (example)"] },
  ],
};

/** The made-up CV with these timeline years and skill labels, each on a short row. */
const withLabels = (years: string[], skills: string[]): Cv => ({
  ...MADE_UP_CV,
  CAREER_TIMELINE: years.map((entry) => ({ years: entry, role: "Example Organisation", note: "Placeholder note" })),
  SKILLS: skills.map((label) => ({ label, items: ["Example tool", "Example method"] })),
});

/** drawCvPdf, loaded afresh to read `cv` in place of src/content/cv.ts. */
async function loadWith(cv: Cv) {
  vi.resetModules();
  vi.doMock("./cv", () => cv);
  return import("./cvPdf");
}

interface Sweep {
  /** How many placeholder lines went in front of the summary. */
  padding: number;
  drawing: Drawing;
  fields: string[];
}

/**
 * Draws `cv` once for every number of placeholder lines from none to PADDING
 * in front of its summary. The summary is read when the CV is drawn, so one
 * copy of the profile serves every drawing.
 */
async function drawAtEveryHeight(cv: Cv): Promise<Sweep[]> {
  const profile = { ...cv.CV_PROFILE };
  const padded = { ...cv, CV_PROFILE: profile };
  const { CV_PDF_LINKS, drawCvPdf } = await loadWith(padded);
  const sweeps: Sweep[] = [];
  for (let padding = 0; padding <= PADDING; padding += 1) {
    profile.summary = [...Array(padding).fill(PLACEHOLDER_LINE), cv.CV_PROFILE.summary].join("\n");
    sweeps.push({ padding, drawing: drawWithJsPdf(drawCvPdf), fields: fieldsOf(padded, CV_PDF_LINKS) });
  }
  return sweeps;
}

/**
 * Runs every check on every drawing `drawAll` makes. Returns the list the
 * drawings go into before the tests run, for any check of a CV's own.
 */
function itKeepsEveryLineInItsPlace(drawAll: () => Promise<Sweep[]>) {
  const sweeps: Sweep[] = [];

  // Sixty-one drawings take a second or two, and far longer on a busy machine.
  beforeAll(async () => {
    sweeps.push(...(await drawAll()));
  }, 120_000);

  /** What `check` finds in every drawing, each with the number of placeholder lines it was drawn under. */
  const problems = (check: (drawing: Drawing) => string[]) =>
    sweeps.flatMap(({ padding, drawing }) => check(drawing).map((problem) => `${padding} lines down: ${problem}`));

  it("is set in Helvetica, the font the measurements below assume", () => {
    const fonts = new Set(sweeps.flatMap(({ drawing }) => drawing.texts.map((line) => line.font)));
    expect(fonts).toEqual(new Set(["helvetica"]));
  });

  it("ends no line past the left or right margin", () => {
    expect(problems(pastTheMargins)).toEqual([]);
  });

  it("ends every label at least 2 mm short of the column beside it", () => {
    expect(problems(intoTheNextColumn)).toEqual([]);
  });

  it("puts no baseline below the bottom margin", () => {
    expect(problems(belowTheBottomMargin)).toEqual([]);
  });

  it("draws nothing over anything else", () => {
    expect(problems(drawnOverEachOther)).toEqual([]);
  });

  it("draws every field whole, in one column", () => {
    const missing = sweeps.flatMap(({ padding, drawing, fields }) =>
      missingFields(drawing, fields).map((field) => `${padding} lines down: "${field.slice(0, 60)}"`),
    );
    expect(missing).toEqual([]);
  });

  it("keeps every section heading on the page where its first entry starts", () => {
    expect(problems(headingsLeftAlone)).toEqual([]);
  });

  it("draws only characters that WinAnsi can hold", () => {
    expect(problems(outsideWinAnsi)).toEqual([]);
  });

  return sweeps;
}

afterAll(() => {
  vi.doUnmock("./cv");
  vi.resetModules();
});

describe("the CV PDF drawn from today's CV, at 61 heights", () => {
  itKeepsEveryLineInItsPlace(async () => drawAtEveryHeight(await vi.importActual<Cv>("./cv")));
});

describe("the CV PDF drawn from a made-up CV too long for every column, at 61 heights", () => {
  const sweeps = itKeepsEveryLineInItsPlace(() => drawAtEveryHeight(MADE_UP_CV));

  it("has the foot of a page fall inside every section at one height or another", () => {
    const headings = sweeps[0].drawing.texts.filter((line) => line.heading).map((line) => line.text);
    const crossed = new Set(sweeps.flatMap(({ drawing }) => sectionsAcrossPages(drawing)));
    expect(headings.filter((heading) => !crossed.has(heading))).toEqual([]);
  });
});

describe("the CV PDF drawn from made-up CVs with short, longer and over-long labels", () => {
  const TIMELINE = "EXPERIENCE & EDUCATION TIMELINE";
  const SKILL_LABELS = "SKILLS";

  /** Every label narrower than today's columns. */
  const SHORT = withLabels(["2019", "2016–2018"], ["Example", "Languages"]);

  // The widest of each, "June 2017 – May 2019" and "Example fare modelling &
  // survey:", are labels jsPDF breaks when asked to fit their own width. The
  // second measures 46.99 mm, about as wide as a label can be and still sit
  // on one line.
  const LONGER = withLabels(
    ["Aug 2022 – Aug 2023", "June 2017 – May 2019", "2016–2018"],
    ["Example field operations", "Example fare modelling & survey", "Languages"],
  );

  // One label of each kind too long for the widest column.
  const LONG_YEARS = "From September 2019 to the end of August 2022";
  const LONG_SKILL = "Geospatial analysis, network modelling and accessibility measurement";
  const OVER_LONG = withLabels([LONG_YEARS, "2016–2018"], [LONG_SKILL, "Languages"]);

  /** The label lines of the section under `heading`, and where the column beside them starts. */
  async function labelColumns(cv: Cv, heading: string) {
    const { drawCvPdf } = await loadWith(cv);
    const { texts } = drawWithJsPdf(drawCvPdf);
    const section = texts.find((line) => line.heading && line.text === heading)?.section;
    const lines = texts.filter((line) => !line.heading && line.section === section);
    return {
      labels: lines.filter((line) => line.x < LEFT + INDENT),
      beside: Math.min(...lines.filter((line) => line.x >= LEFT + INDENT).map((line) => line.x)),
    };
  }

  it("keeps today's label columns, 30 mm for the years and 34 mm for the skills, while every label is narrower", async () => {
    expect((await labelColumns(SHORT, TIMELINE)).beside).toBeCloseTo(LEFT + 30, 6);
    expect((await labelColumns(SHORT, SKILL_LABELS)).beside).toBeCloseTo(LEFT + 34, 6);
  });

  it("grows each label column to its widest label and 3 mm, with every label on one line", async () => {
    const cases: [string, string[]][] = [
      [TIMELINE, LONGER.CAREER_TIMELINE.map((entry) => entry.years)],
      [SKILL_LABELS, LONGER.SKILLS.map((group) => `${group.label}:`)],
    ];
    for (const [heading, labels] of cases) {
      const columns = await labelColumns(LONGER, heading);
      expect(columns.labels.map((line) => line.text)).toEqual(labels);
      const widest = Math.max(...columns.labels.map((line) => line.right - line.x));
      expect(columns.beside).toBeCloseTo(LEFT + widest + 3, 6);
    }
  });

  it("stops each label column growing at 50 mm, where a longer label wraps", async () => {
    const cases: [string, string][] = [
      [TIMELINE, LONG_YEARS],
      [SKILL_LABELS, `${LONG_SKILL}:`],
    ];
    for (const [heading, label] of cases) {
      const columns = await labelColumns(OVER_LONG, heading);
      expect(columns.beside).toBeCloseTo(LEFT + 50, 6);
      // Two labels, drawn on more than two lines: the long one wrapped.
      expect(columns.labels.map((line) => line.text)).not.toContain(label);
      expect(columns.labels.length).toBeGreaterThan(2);
    }
  });

  it("draws only characters that WinAnsi can hold", async () => {
    const found: string[] = [];
    for (const [labels, cv] of Object.entries({ short: SHORT, longer: LONGER, "over-long": OVER_LONG })) {
      const { drawCvPdf } = await loadWith(cv);
      found.push(...outsideWinAnsi(drawWithJsPdf(drawCvPdf)).map((problem) => `${labels} labels: ${problem}`));
    }
    expect(found).toEqual([]);
  });
});
