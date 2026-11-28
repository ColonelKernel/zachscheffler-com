import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import CaseStudyLayout from "@/components/CaseStudyLayout";
import { cardClasses } from "@/components/ui/card";
import { ROUTE_META } from "@/app/routeMeta";
import { TRANSIT_ATLAS_JSONLD } from "@/app/routeStructuredData";
import {
  ATLAS,
  ATLAS_MODEL,
  ATLAS_ROLE,
  ATLAS_SECTIONS,
  DENVER_LIGHT_RAIL_ONLY,
  DENVER_WITH_COMMUTER_RAIL,
  NTD,
  NTD_MODES,
  RECOVERY_FINDING,
  RECOVERY_MEDIAN,
  RECOVERY_QUESTION,
  RECOVERY_RANKED,
  RECOVERY_ROWS,
  REPRODUCE,
  coefficient,
  grouped,
  longDate,
  percent,
  rankPhrase,
  recoveryRank,
  recoveryRow,
  recoveryShare,
} from "@/content/atlasFacts";

/**
 * The work sample behind the first piece of selected work on the home page.
 *
 * The page is ordered for a reader deciding whether to trust one comparison:
 * the comparison and its table, the earlier result that was withdrawn, what
 * went in, what is covered and when, how to re-run it, and what it cannot
 * support.
 *
 * Every number comes from src/content/atlasFacts.ts, which records where each
 * one was taken from. Nothing here is typed in twice, and atlasFacts.test.ts
 * holds the module to the atlas repository and to the federal dataset.
 *
 * Two things this page does not do. It does not explain the figures: the
 * table says how much each system carried, never why. And it does not show a
 * map: the atlas's own provenance file records no source for most of its
 * network geometry, so the table is the figure.
 */

const SYSTEMS = RECOVERY_ROWS.length;
const BART = recoveryRow("san-francisco-bart");
const BART_RANK = recoveryRank(BART.slug);
/** The systems with a lower share than BART, lowest first. */
const BELOW_BART = RECOVERY_RANKED.slice(0, BART_RANK - 1).map((row) => row.city);

const MODE_KEY = Object.entries(NTD_MODES)
  .map(([code, name]) => `${code} ${name}`)
  .join(" · ");

/** Where the page sends a reader who has finished it. */
const HOME_WORK = "/#evidence";
const HOME_CONTACT = "/#contact";

const AT_A_GLANCE: { label: string; value: string }[] = [
  { label: "Question", value: RECOVERY_QUESTION },
  {
    label: "Measure",
    value:
      "Unlinked passenger trips on rail modes: one count for every boarding. Every agency in the table reports it to the National Transit Database under one federal definition.",
  },
  {
    label: "Systems",
    value: `The ${SYSTEMS} US systems in the atlas that have a federal monthly series. All ${SYSTEMS} have twelve months for every mode in both ${NTD.baseYear} and ${NTD.compareYear}.`,
  },
  {
    label: "Retrieved",
    value: `${longDate(NTD.retrieved)}, from ${NTD.host}, dataset ${NTD.datasetId}. The federal figures are public domain.`,
  },
  { label: "Standing", value: "Independent project on public data. No agency asked for it." },
];

const linkClass =
  "text-foreground underline underline-offset-4 transition-colors hover:text-primary";

const External = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
    {children}
  </a>
);

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
    {children}
  </code>
);

/**
 * The comparison itself. A real table, so a screen reader announces each
 * figure with its system and its column, inside a region that scrolls
 * sideways on a phone instead of widening the page. The region takes keyboard
 * focus because that is the only way to scroll it without a pointer.
 *
 * The share comes straight after the system's name, so on a phone the result
 * is on screen before any sideways scroll; the counts behind it and the codes
 * needed to look it up follow. The caption text sticks to the left edge and
 * wraps to the screen for the same reason.
 */
const RecoveryTable = () => (
  <div
    role="region"
    aria-labelledby="recovery-caption"
    tabIndex={0}
    className={cardClasses(
      { padding: "none" },
      "overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--ring)/0.45)]",
    )}
  >
    <table className="w-full min-w-[38rem] border-collapse text-left text-sm text-muted-foreground">
      <caption id="recovery-caption" className="px-4 pb-3 pt-4 text-left">
        <span className="sticky left-4 block max-w-[calc(100vw-5rem)] text-sm text-muted-foreground">
          Rail boardings by system, {NTD.baseYear} and {NTD.compareYear}, lowest share first.
          Source: {NTD.name}, retrieved {longDate(NTD.retrieved)}.
        </span>
      </caption>
      <thead>
        <tr className="border-y border-border text-xs uppercase tracking-wider">
          <th scope="col" className="px-4 py-2 font-medium">System</th>
          <th scope="col" className="px-3 py-2 text-right font-medium">Share</th>
          <th scope="col" className="px-3 py-2 text-right font-medium">{NTD.baseYear}</th>
          <th scope="col" className="px-3 py-2 text-right font-medium">{NTD.compareYear}</th>
          <th scope="col" className="px-3 py-2 font-medium">Modes</th>
          <th scope="col" className="px-4 py-2 font-medium">NTD ID</th>
        </tr>
      </thead>
      <tbody>
        {RECOVERY_RANKED.map((row) => (
          <tr key={row.slug} className="border-b border-border/60">
            <th scope="row" className="px-4 py-2 font-medium text-foreground">
              {row.operator}
              <span className="block text-xs font-normal text-muted-foreground">{row.city}</span>
            </th>
            <td className="px-3 py-2 text-right font-medium tabular-nums text-foreground">
              {percent(recoveryShare(row))}
            </td>
            <td className="px-3 py-2 text-right tabular-nums">{grouped(row.upt2019)}</td>
            <td className="px-3 py-2 text-right tabular-nums">{grouped(row.upt2025)}</td>
            <td className="whitespace-nowrap px-3 py-2">{row.modes.join(", ")}</td>
            <td className="px-4 py-2 font-mono text-xs">{row.ntdId}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" className="px-4 py-3 font-medium text-foreground">
            Median of the {SYSTEMS} systems
          </th>
          <td className="px-3 py-3 text-right font-medium tabular-nums text-foreground">
            {percent(RECOVERY_MEDIAN)}
          </td>
          <td colSpan={4} />
        </tr>
      </tfoot>
    </table>
  </div>
);

/**
 * The end of the page. The other case studies end by pointing at the next
 * one; this one is reached from the home page, so it leads back there, to the
 * CV and to the contact section.
 */
const WayOnward = () => (
  <div className="fade-up mt-14 border-t border-border/70 pt-8">
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
      <Link
        to={HOME_WORK}
        className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Selected work
      </Link>
      <Link to={ROUTE_META.cv.path} className="transition-colors hover:text-foreground">
        CV
      </Link>
      <Link to={HOME_CONTACT} className="transition-colors hover:text-foreground">
        Contact
      </Link>
    </div>
  </div>
);

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section id={id} aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`} className="type-h2 mb-4">
      {title}
    </h2>
    <div className="space-y-4 leading-relaxed text-muted-foreground">{children}</div>
  </section>
);

const Strong = ({ children }: { children: ReactNode }) => (
  <strong className="font-medium text-foreground">{children}</strong>
);

const TransitAtlasCaseStudy = () => (
  <CaseStudyLayout
    slug="transitAtlas"
    jsonLd={TRANSIT_ATLAS_JSONLD}
    eyebrow="Independent project · public data"
    title="World Transit Atlas"
    backLink={{ to: HOME_WORK, label: "Selected work" }}
    contribution={ATLAS_ROLE}
    lede={
      <>
        I assembled {ATLAS.systems} metro, light-rail and tram systems into one open
        dataset, then checked what their ridership figures can and cannot support. No
        agency asked for it. This page leads with one comparison drawn from federal data,
        then the cross-city result I withdrew.
      </>
    }
    actions={[
      { label: "Atlas source on GitHub", href: ATLAS.repo },
      { label: "Interactive map (plays sound)", href: ATLAS.live },
    ]}
    glance={AT_A_GLANCE}
    finding={
      <>
        <p>{RECOVERY_FINDING}</p>
        <p>
          BART&rsquo;s share is {rankPhrase(BART_RANK)} of the {SYSTEMS}. This describes
          federal counts. It does not explain them, and the limits at the end of this page
          apply before anyone leans on it.
        </p>
      </>
    }
    footer={<WayOnward />}
  >
    <Section
      id={ATLAS_SECTIONS.comparison}
      title={`Rail boardings in ${NTD.compareYear} as a share of ${NTD.baseYear}`}
    >
      <p>
        Each row is one system. The count is unlinked passenger trips: one for every time
        a rider boards a rail vehicle, summed over twelve months and over the rail modes
        listed. The share is the {NTD.compareYear} total divided by the {NTD.baseYear}{" "}
        total. Rows run from the lowest share to the highest.
      </p>

      <RecoveryTable />

      <p className="text-sm">
        Modes, by their federal codes: {MODE_KEY}. The NTD ID is the number the federal
        dataset gives each reporting agency.
      </p>

      <p>
        Half of the systems are below <Strong>{percent(RECOVERY_MEDIAN)}</Strong> and half
        above. {BART.operator}, at <Strong>{percent(recoveryShare(BART))}</Strong>, is{" "}
        {rankPhrase(BART_RANK)} of the {SYSTEMS}.
        {BELOW_BART.length > 0 && (
          <>
            {" "}
            Only {BELOW_BART.join(" and ")} {BELOW_BART.length === 1 ? "is" : "are"} lower.
          </>
        )}
      </p>
    </Section>

    <Section id={ATLAS_SECTIONS.withdrawn} title="The finding that did not survive">
      <p>
        The atlas began as a cross-city dataset, and the first thing I did with it was fit
        a model. It said that denser cities have more rail trips per person, at{" "}
        <Strong>p = {ATLAS_MODEL.withdrawnDensityP}</Strong>. It looked finished.
      </p>
      <p>
        One question stopped it: are these figures the same type, and comparable by unit?
        They were not. Agencies count different things. Some report boardings, where a
        trip with one transfer counts twice. Some report linked journeys, one count door
        to door. Some report entries at the faregates. The file I had fitted did not say
        which applied to each system.
      </p>
      <p>
        So the work became recording what each number counts. The counting convention is
        now on record for <Strong>{ATLAS.conventionRecorded}</Strong> of the{" "}
        {ATLAS.withAnnualFigure} systems that have an annual figure, and the modes each
        figure covers for {ATLAS.modeScopeGraded}. A cross-city ratio can be defended on
        all four checks together (convention, modes, population basis and year) for{" "}
        <Strong>{ATLAS.comparableForRatios}</Strong> of the {ATLAS.withAnnualFigure}.
      </p>
      <p>Refitting on the corrected data took most of the result away.</p>
      <ul className="list-disc space-y-3 pl-5">
        <li>
          Clustering the standard errors by country was enough to move the density result
          to p = {ATLAS_MODEL.densityPAfterClustering}.
        </li>
        <li>
          The counting convention cannot be told apart from geography. The coefficient on
          systems that report boardings is {coefficient(ATLAS_MODEL.boardingsWithAsia)}{" "}
          with Asia in the sample and {coefficient(ATLAS_MODEL.boardingsWithoutAsia)}{" "}
          without it, and {ATLAS_MODEL.countriesOnOneConvention} of{" "}
          {ATLAS_MODEL.countries} countries use exactly one convention.
        </li>
        <li>
          The raw averages run the wrong way round: {ATLAS_MODEL.tripsPerCapita.journeys}{" "}
          trips per person where systems report journeys,{" "}
          {ATLAS_MODEL.tripsPerCapita.entries} for entries and{" "}
          {ATLAS_MODEL.tripsPerCapita.boardings} for boardings, although counting every
          boarding can only give the same number or a higher one.
        </li>
        <li>
          Adding the number of stations as a control took the network-age coefficient from{" "}
          {coefficient(ATLAS_MODEL.ageElasticityBeforeStations)} to{" "}
          {coefficient(ATLAS_MODEL.ageElasticity)}.
        </li>
      </ul>
      <p>
        What is left, at n = {ATLAS_MODEL.n} with an adjusted R&sup2; of{" "}
        {ATLAS_MODEL.adjustedR2}: larger cities report more rail ridership, less than in
        proportion ({coefficient(ATLAS_MODEL.populationElasticity)} on the log of
        population), and older systems report more ({coefficient(ATLAS_MODEL.ageElasticity)}{" "}
        on the log of age). Both are associations across cities at one point in time.
        Nothing in the model identifies a cause, and the script&rsquo;s own notes hold it
        to that wording.
      </p>
      <p>
        The model and the checks are in the atlas repository, as they stood at commit{" "}
        <Code>{ATLAS.commit}</Code>:{" "}
        <External href={`${ATLAS.repo}/blob/${ATLAS.commit}/${ATLAS.modelScript}`}>
          {ATLAS.modelScript}
        </External>{" "}
        and{" "}
        <External href={`${ATLAS.repo}/blob/${ATLAS.commit}/${ATLAS.comparabilityScript}`}>
          {ATLAS.comparabilityScript}
        </External>
        .
      </p>
    </Section>

    <Section id="inputs" title="Inputs">
      <p>
        <Strong>Ridership.</Strong> The <External href={NTD.url}>{NTD.name}</External>{" "}
        dataset, published by the Federal Transit Administration at {NTD.host} (dataset{" "}
        <Code>{NTD.datasetId}</Code>). It has one row per agency, mode, type of service and
        month. The measure is {NTD.measure}.
      </p>
      <p>
        <Strong>Systems.</Strong> The World Transit Atlas, my open dataset of{" "}
        {ATLAS.systems} metro, light-rail and tram systems, {grouped(ATLAS.lines)} lines and{" "}
        {grouped(ATLAS.stations)} stations, assembled from OpenStreetMap, citylines.co and
        agency open-data portals. The atlas decides which systems appear in the table.
        Every number in the table comes from the federal dataset.
      </p>
      <p>
        <Strong>Matching.</Strong> The atlas repository does not record which federal
        agency each system belongs to, so I matched them by total. A system was accepted
        only if the sum of its rail modes for {NTD.baseYear} in the federal dataset equals
        the {NTD.baseYear} total the atlas stores, to the trip. All {SYSTEMS} matched. The
        NTD IDs and modes in the table come from that match.
      </p>
      <p>
        <Strong>Modes.</Strong> Heavy rail, light rail, automated guideway, hybrid rail and
        cable car: the five rail modes the atlas&rsquo;s own loader sums. Commuter rail,
        streetcar and bus are left out.
      </p>
      <p>
        The atlas also has an interactive map, published under the name{" "}
        <External href={ATLAS.live}>{ATLAS.liveName}</External>. It plays sound.
      </p>
    </Section>

    <Section id="coverage" title="Coverage and date">
      <p>
        The table covers {SYSTEMS} US systems. The atlas holds a monthly series for{" "}
        {ATLAS.withMonthlySeries} systems; these {SYSTEMS} are the ones that come from the
        federal dataset. Each has twelve months for every mode in both years, so none had
        to be dropped.
      </p>
      <p>
        The federal figures were retrieved on <Strong>{longDate(NTD.retrieved)}</Strong>.{" "}
        {NTD.baseYear} is final. {NTD.compareYear} is the latest full calendar year, and
        agencies still revise it.
      </p>
      <p>
        The atlas counts are from commit <Code>{ATLAS.commit}</Code> of its repository,
        dated {longDate(ATLAS.commitDate)}. Of its {ATLAS.systems} systems,{" "}
        {ATLAS.withAnnualFigure} have an annual ridership figure and{" "}
        {ATLAS.withMonthlySeries} have a monthly series.
      </p>
      <p>
        The atlas&rsquo;s own provenance file records a source for{" "}
        {ATLAS.geometryRefetched} of the {ATLAS.systems} network geometries. The other{" "}
        {ATLAS.geometrySourceUnknown}, the four Northern California systems in this table
        among them, came from an early import whose source was not written down. That is
        why this page shows a table and not a map.
      </p>
    </Section>

    <Section id="reproduce" title="How to reproduce">
      <ol className="list-decimal space-y-3 pl-5">
        <li>
          Open the <External href={NTD.url}>{NTD.name}</External> dataset.
        </li>
        <li>
          For each NTD ID in the table, sum <Code>upt</Code> over the modes listed, for
          the twelve months of {NTD.baseYear} and the twelve months of {NTD.compareYear}.
        </li>
        <li>
          Divide the {NTD.compareYear} total by the {NTD.baseYear} total.
        </li>
      </ol>
      <p>
        Or run the script that does the same thing. It is in{" "}
        <External href={REPRODUCE.url}>this site&rsquo;s repository</External>, needs Node
        18 or later and nothing else, makes one read-only request and writes nothing to
        disk.
      </p>
      <code className="block whitespace-pre-wrap break-words rounded-card border border-border/70 bg-card/75 px-4 py-3 font-mono text-sm text-foreground">
        {REPRODUCE.command}
      </code>
      <p>
        It prints each system&rsquo;s totals beside the figures on this page. The{" "}
        {NTD.baseYear} totals should match exactly. The {NTD.compareYear} totals can differ
        slightly, because agencies revise recent months; the script lists every difference.
      </p>
    </Section>

    <Section id="limits" title="Limits">
      <ul className="list-disc space-y-3 pl-5">
        <li>
          <Strong>A description, not an explanation.</Strong> The table says how much each
          system carried. It does not say why.
        </li>
        <li>
          <Strong>Rail modes only.</Strong> Commuter rail, streetcar and bus are excluded,
          and that moves some systems a lot. Denver is {DENVER_LIGHT_RAIL_ONLY} on light
          rail alone and {DENVER_WITH_COMMUTER_RAIL} with its commuter rail.
        </li>
        <li>
          <Strong>Shares, not totals.</Strong> The federal count is every boarding, so it
          runs higher than BART&rsquo;s own published ridership.
        </li>
        <li>
          <Strong>Counting methods differ between agencies</Strong>, even under one federal
          definition.
        </li>
        <li>
          <Strong>Line openings are not controlled for.</Strong> Seattle and San Diego are
          above 100%, and both opened light-rail extensions after {NTD.baseYear}.
        </li>
        <li>
          <Strong>Recent months get revised.</Strong> The {NTD.compareYear} column is as
          retrieved on {longDate(NTD.retrieved)}.
        </li>
        <li>
          <Strong>Not a sample.</Strong> The systems are the ones the atlas holds. The
          median is the median of these {SYSTEMS}, not of US transit.
        </li>
      </ul>
    </Section>
  </CaseStudyLayout>
);

export default TransitAtlasCaseStudy;
