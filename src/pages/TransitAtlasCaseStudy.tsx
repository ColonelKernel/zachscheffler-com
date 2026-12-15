import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import CaseStudyLayout from "@/components/CaseStudyLayout";
import { cardClasses } from "@/components/ui/card";
import { ROUTE_META } from "@/app/routeMeta";
import { TRANSIT_ATLAS_JSONLD } from "@/app/routeStructuredData";
import {
  ALL_REPORTERS,
  ALL_REPORTERS_MEDIAN,
  ATLAS,
  ATLAS_MODEL,
  ATLAS_ROLE,
  ATLAS_SECTIONS,
  DENVER_LIGHT_RAIL_ONLY,
  DENVER_WITH_COMMUTER_RAIL,
  LARGEST_ROW,
  LARGEST_ROW_PART,
  NTD,
  NTD_MODES,
  OTHER_REPORTERS,
  RECOVERY_FINDING,
  RECOVERY_MEDIAN,
  RECOVERY_POOLED,
  RECOVERY_QUESTION,
  RECOVERY_RANKED,
  RECOVERY_ROWS,
  REPRODUCE,
  WIDER_MEDIAN,
  allReportersRank,
  coefficient,
  grouped,
  listed,
  longDate,
  percent,
  rankPhrase,
  recoveryRank,
  recoveryRow,
  recoveryShare,
  widerRank,
  widerShare,
} from "@/content/atlasFacts";
import { POSITIONING } from "@/content/positioning";
import { HOME_SECTIONS } from "@/content/siteNav";

/**
 * The work sample behind the first piece of selected work on the home page.
 *
 * The page is ordered for a reader deciding whether to trust one comparison:
 * the comparison and its table, the earlier result that was dropped, what
 * went in, what is covered and when, how to re-run it, and what it cannot
 * support.
 *
 * Every number comes from src/content/atlasFacts.ts, which records where each
 * one was taken from. Nothing here is typed in twice. atlasFacts.test.ts
 * checks the figures derived there, holds the federal rows to the pull saved
 * in scripts/data, and holds the model figures and the comparability counts
 * to what the atlas's two scripts print, saved there too. Given a local copy
 * of the atlas, it also recounts the atlas's own files and runs those scripts
 * again. No test touches the network: scripts/reproduce-rail-recovery.mjs
 * asks the federal site when it is run by hand.
 *
 * Two things this page does not do. It does not explain the figures: the
 * table says how much each system carried, never why. And it draws no map of
 * its own: the comparison uses federal counts only, so the table is the
 * figure.
 *
 * A few sentences are written about particular rows (Denver's light rail,
 * New York's size, the two systems above 100%). The tests pin the facts each
 * one rests on, so a new pull that changes one fails until a person re-reads
 * the sentence. The Limits also name outside events by hand: the light-rail
 * extensions Seattle and San Diego opened, BART's June 2020 stations and the
 * VTA strike in March 2025. They are not in the federal data, and no test
 * checks them.
 */

const SYSTEMS = RECOVERY_ROWS.length;
/** Every agency in the federal dataset that meets the table's own rule. */
const REPORTERS = ALL_REPORTERS.length;
const BART = recoveryRow("san-francisco-bart");
const DENVER = recoveryRow("denver");
/** BART's place from the bottom: in the table, under the wider mode rule, and among all reporters. */
const BART_RANK = recoveryRank(BART.slug);
const BART_RANK_WIDER = widerRank(BART.slug);
const BART_RANK_ALL = allReportersRank(BART.ntdId);
/** The reporters, in the table or not, with a lower share than BART, lowest first. */
const BELOW_BART_ALL = ALL_REPORTERS.slice(0, BART_RANK_ALL - 1);

const MODE_KEY = Object.entries(NTD_MODES)
  .map(([code, name]) => `${code} ${name}`)
  .join(" · ");
/** "heavy rail, light rail, ... and cable car". */
const MODE_LIST = listed(Object.values(NTD_MODES));

const AT_A_GLANCE: { label: string; value: string }[] = [
  { label: "Question", value: RECOVERY_QUESTION },
  {
    label: "Measure",
    value:
      "Unlinked passenger trips on five rail modes: one count for every boarding. Every agency in the table reports it to the National Transit Database under one federal definition.",
  },
  {
    label: "Systems",
    value: `The ${SYSTEMS} US systems in the atlas that have a federal monthly series. All ${SYSTEMS} have boardings in every month of ${NTD.baseYear} and ${NTD.compareYear} on every mode counted. The federal dataset has ${REPORTERS} such agencies; the other ${OTHER_REPORTERS.length} are not in the atlas.`,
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
          Source: {NTD.publisher}, {NTD.name}, retrieved {longDate(NTD.retrieved)}.
        </span>
      </caption>
      <thead>
        <tr className="border-y border-border text-xs uppercase tracking-wider">
          <th scope="col" className="px-4 py-2 font-medium">System</th>
          <th scope="col" className="whitespace-nowrap px-3 py-2 text-right font-medium">
            Share of {NTD.baseYear}
          </th>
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
        to={HOME_SECTIONS.evidence}
        className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Selected work
      </Link>
      <Link to={ROUTE_META.cv.path} className="transition-colors hover:text-foreground">
        CV
      </Link>
      <Link to={HOME_SECTIONS.contact} className="transition-colors hover:text-foreground">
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
    eyebrow={`${POSITIONING.name} · Independent project · public data`}
    title="World Transit Atlas"
    backLink={{ to: HOME_SECTIONS.evidence, label: "Selected work" }}
    contribution={ATLAS_ROLE}
    lede={
      <>
        I assembled {ATLAS.systems} metro, light-rail and tram systems into one dataset,
        then checked what their ridership figures can and cannot support. This page leads
        with one comparison drawn from federal data, then the cross-city result I dropped
        before publishing it.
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
          BART&rsquo;s share is {rankPhrase(BART_RANK)} of the {SYSTEMS} on the five modes
          compared, and {rankPhrase(BART_RANK_WIDER)} when each agency&rsquo;s commuter
          rail and streetcar are counted as well. These are counts that agencies report to
          the federal database. They say how much was carried, not why, and the limits at
          the end of this page apply before anyone leans on them.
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
        Each row is one agency&rsquo;s rail service: the modes in the Modes column, added
        together. The count is unlinked passenger trips, one for every time a rider boards
        a rail vehicle, summed over the twelve months of the year. The share is the{" "}
        {NTD.compareYear} total divided by the {NTD.baseYear} total. Rows run from the
        lowest share to the highest.
      </p>

      {/* The table is wider than a phone. Its first two columns are the result;
          this says the rest is there. */}
      <p className="text-sm md:hidden">
        On a narrow screen the table scrolls sideways: the counts, modes and NTD IDs are to
        the right.
      </p>

      <RecoveryTable />

      <p className="text-sm">
        Modes, by their federal codes: {MODE_KEY}. The NTD ID is the number the federal
        dataset gives each reporting agency.
      </p>

      <p>
        Half of the systems are below <Strong>{percent(RECOVERY_MEDIAN)}</Strong> and half
        above. {BART.operator}, at <Strong>{percent(recoveryShare(BART))}</Strong>, is{" "}
        {rankPhrase(BART_RANK)} of the {SYSTEMS}. Only {DENVER.city} is lower, and its row
        is light rail alone. The order at the bottom depends on which modes are counted:
        with each agency&rsquo;s commuter rail and streetcar added, {DENVER.city} is at{" "}
        {percent(widerShare(DENVER.slug))} and {BART.operator} is{" "}
        {rankPhrase(BART_RANK_WIDER)} of the {SYSTEMS}.
      </p>
    </Section>

    <Section id={ATLAS_SECTIONS.didNotSurvive} title="The finding that did not survive">
      <p>
        The atlas began as a cross-city dataset, and the first thing I did with it was fit
        a model. It said that denser cities have more rail trips per person, at{" "}
        <Strong>p = {ATLAS_MODEL.firstDensityP}</Strong>. It looked finished. I did not
        publish it.
      </p>
      <p>
        One question stopped it: are these figures the same type, and comparable by unit?
        Checking turned up two separate problems.
      </p>
      <p>
        <Strong>The standard errors.</Strong> This one had nothing to do with units.
        Systems in the same country are not independent observations, and one of the
        model&rsquo;s inputs, the price of gasoline, is a single figure for each country.
        Clustering the standard errors by country was enough to move the density result
        to p = {ATLAS_MODEL.densityPAfterClustering}.
      </p>
      <p>
        <Strong>The units.</Strong> Agencies count different things. Some report boardings,
        where a trip with one transfer counts twice. Some report linked journeys, one count
        door to door. Some report entries at the faregates. The file I had fitted did not
        say which applied to each system.
      </p>
      <p>
        So the work became recording what each number counts. The counting convention is
        now on record for <Strong>{ATLAS.conventionRecorded}</Strong> of the{" "}
        {ATLAS.withAnnualFigure} systems that have an annual figure, and the modes each
        figure covers for {ATLAS.modeScopeGraded}. A cross-city ratio can be defended on
        all four checks together (convention, modes, population basis and year) for{" "}
        <Strong>{ATLAS.comparableForRatios}</Strong> of the {ATLAS.withAnnualFigure}.
      </p>
      <p>With the conventions on record, the model could not tell counting from geography.</p>
      <ul className="list-disc space-y-3 pl-5">
        <li>
          The coefficient on systems that report boardings is{" "}
          {coefficient(ATLAS_MODEL.boardingsWithAsia)} with Asia in the sample and{" "}
          {coefficient(ATLAS_MODEL.boardingsWithoutAsia)} without it, and{" "}
          {ATLAS_MODEL.countriesOnOneConvention} of {ATLAS_MODEL.countries} countries use
          exactly one convention.
        </li>
        <li>
          The unadjusted figures point the other way from that first coefficient. The
          geometric mean is {ATLAS_MODEL.tripsPerCapita.journeys} trips per person where
          systems report journeys, {ATLAS_MODEL.tripsPerCapita.entries} for entries and{" "}
          {ATLAS_MODEL.tripsPerCapita.boardings} for boardings. For the same riders,
          counting every boarding can only give the same number or a higher one, so the
          three groups differ by more than how they count. They are different cities.
        </li>
        <li>
          Adding station count and mode as controls took the network-age coefficient from{" "}
          {coefficient(ATLAS_MODEL.ageElasticityBeforeStations)} to{" "}
          {coefficient(ATLAS_MODEL.ageElasticity)}.
        </li>
      </ul>
      <p>
        What is left is the specification the script marks as the one to defend. It is
        fitted on annual ridership with population as one of its terms, which is the same
        regression as trips per person with the population term left free. Across{" "}
        {ATLAS_MODEL.n} systems, holding stations, mode, region, counting convention and
        gasoline price fixed, the adjusted R&sup2; is {ATLAS_MODEL.adjustedR2}. Systems in
        larger cities report more ridership, less than in proportion (
        {coefficient(ATLAS_MODEL.populationElasticity)} on the log of population), and
        older systems report more ({coefficient(ATLAS_MODEL.ageElasticity)} on the log of
        age).
      </p>
      <p>
        On the {ATLAS_MODEL.comparable.n} systems that pass all four checks, the same
        specification gives {coefficient(ATLAS_MODEL.comparable.populationElasticity)} on
        population (p = {ATLAS_MODEL.comparable.populationP}) and{" "}
        {coefficient(ATLAS_MODEL.comparable.ageElasticity)} on age (p ={" "}
        {ATLAS_MODEL.comparable.ageP}). The age association holds there; the population one
        is weaker. Both are associations across cities, not changes over time. Nothing in
        the model identifies a cause, and the script&rsquo;s own notes hold it to that
        wording.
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
        . Density is no longer one of the model&rsquo;s terms, so the two density p-values
        above come from the script&rsquo;s notes and cannot be re-run. Every other figure
        in this section is printed when the scripts run.
      </p>
    </Section>

    <Section id="inputs" title="Inputs">
      <p>
        <Strong>Ridership.</Strong> The <External href={NTD.url}>{NTD.name}</External>{" "}
        dataset, which the {NTD.publisher} publishes at {NTD.host} under the title
        &ldquo;{NTD.title}&rdquo; (dataset <Code>{NTD.datasetId}</Code>). It has one row per
        agency, mode, type of service and month. The measure is {NTD.measure}. Directly
        operated and purchased service are added together.
      </p>
      <p>
        <Strong>Systems.</Strong> The World Transit Atlas, my dataset of {ATLAS.systems}{" "}
        metro, light-rail and tram systems, {grouped(ATLAS.lines)} lines and{" "}
        {grouped(ATLAS.stations)} stations. The atlas decides which systems appear in the
        table. Every number in the table comes from the federal dataset. Where the
        atlas&rsquo;s own network data came from is under Coverage and date.
      </p>
      <p>
        <Strong>Matching.</Strong> The atlas repository does not record which federal
        agency each system belongs to, so I matched them by total. A system was accepted
        only if the sum of its rail modes for {NTD.baseYear} in the federal dataset equals
        the {NTD.baseYear} total the atlas stores, to the trip. All {SYSTEMS} matched. The
        NTD IDs and modes in the table come from that match.
      </p>
      <p>
        <Strong>Modes.</Strong> The five rail modes the atlas&rsquo;s own loader sums:{" "}
        {MODE_LIST}. Each row sums every one of the five that its agency reports. Commuter
        rail, streetcar and bus are left out, and the Limits say what that does.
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
        federal dataset. Each has boardings in every month of both years on every mode
        counted, so none had to be dropped.
      </p>
      <p>
        The federal figures were retrieved on <Strong>{longDate(NTD.retrieved)}</Strong>.
        The {NTD.baseYear} totals equal, to the trip, the ones the atlas stored at its own
        earlier pull. {NTD.compareYear} is the latest full calendar year, and agencies
        still revise it.
      </p>
      <p>
        The atlas counts are from commit <Code>{ATLAS.commit}</Code> of its repository,
        dated {longDate(ATLAS.commitDate)}. Of its {ATLAS.systems} systems,{" "}
        {ATLAS.withAnnualFigure} have an annual ridership figure and{" "}
        {ATLAS.withMonthlySeries} have a monthly series.
      </p>
      <p>
        The atlas&rsquo;s own provenance file records a source for{" "}
        {ATLAS.geometryRefetched} of the {ATLAS.systems} network geometries: those were
        refetched from OpenStreetMap. The other {ATLAS.geometrySourceUnknown}, the four
        Northern California systems in this table among them, came from an early import
        whose source I did not record. The comparison does not depend on them: every
        number in the table comes from the federal dataset. The interactive map does draw
        them.
      </p>
    </Section>

    <Section id="reproduce" title="How to reproduce">
      <ol className="list-decimal space-y-3 pl-5">
        <li>
          Open the <External href={NTD.url}>{NTD.name}</External> dataset.
        </li>
        <li>
          For each NTD ID in the table, sum <Code>upt</Code> over the modes listed and
          over every type of service, for the twelve months of {NTD.baseYear} and the
          twelve months of {NTD.compareYear}.
        </li>
        <li>
          Divide the {NTD.compareYear} total by the {NTD.baseYear} total.
        </li>
      </ol>
      <p>
        Or run the script that does the same thing. It is in{" "}
        <External href={REPRODUCE.url}>this site&rsquo;s repository</External>. It needs a
        copy of that repository and Node 18 or later. By default it makes one read-only
        request and writes nothing.
      </p>
      <code className="block whitespace-pre-wrap break-words rounded-card border border-border/70 bg-card/75 px-4 py-3 font-mono text-sm text-foreground">
        {REPRODUCE.command}
      </code>
      <p>
        It prints each system&rsquo;s totals beside the figures on this page. It then
        checks the two side tables behind the Limits: the other{" "}
        {OTHER_REPORTERS.length} agencies, and the commuter rail and streetcar that the
        five-mode rule leaves out. On {longDate(NTD.retrieved)} every total matched. That
        pull is <External href={REPRODUCE.savedPullUrl}>saved beside the script</External>.
        Run the script with <Code>{REPRODUCE.savedOption}</Code> to check this page against
        it, which still works after the federal series is revised. Later
        the {NTD.compareYear} totals can differ slightly, because agencies revise recent
        months; the script lists every difference.
      </p>
    </Section>

    <Section id="limits" title="Limits">
      <ul className="list-disc space-y-3 pl-5">
        <li>
          <Strong>A description, not an explanation.</Strong> The table says how much each
          system carried. It does not say why.
        </li>
        <li>
          <Strong>Five rail modes only.</Strong> Commuter rail and streetcar are left out,
          and so is bus. The five are the ones the atlas&rsquo;s loader already summed: a
          convention, not a judgement about which modes belong together. It moves some
          systems a lot. Denver is {DENVER_LIGHT_RAIL_ONLY} on light rail alone and{" "}
          {DENVER_WITH_COMMUTER_RAIL} with its commuter rail. With each agency&rsquo;s
          commuter rail and streetcar added, the median is {percent(WIDER_MEDIAN)} and
          BART is {rankPhrase(BART_RANK_WIDER)} of the {SYSTEMS}.
        </li>
        <li>
          <Strong>
            {SYSTEMS} of {REPORTERS} agencies.
          </Strong>{" "}
          The systems are the ones the atlas holds. They were not drawn as a sample, and
          they are not every US rail system. The federal dataset has {REPORTERS} agencies
          with boardings on one of the five modes in every month of both years. Across all{" "}
          {REPORTERS} the median is {percent(ALL_REPORTERS_MEDIAN)} and BART is{" "}
          {rankPhrase(BART_RANK_ALL)}:{" "}
          {listed(BELOW_BART_ALL.map((reporter) => `${reporter.name} (${percent(reporter.share)})`))}{" "}
          are lower.
        </li>
        <li>
          <Strong>Every agency counts once.</Strong> The median gives a single light-rail
          line the same weight as the New York subway. Taken as one, the {SYSTEMS} carried{" "}
          {percent(RECOVERY_POOLED)} of their {NTD.baseYear} boardings, but{" "}
          {LARGEST_ROW.city} is {percent(LARGEST_ROW_PART)} of that {NTD.baseYear} total, so
          the pooled figure is mostly {LARGEST_ROW.city} (
          {percent(recoveryShare(LARGEST_ROW))}).
        </li>
        <li>
          <Strong>Shares, not totals.</Strong> The federal count is one for every boarding,
          so it runs higher than BART&rsquo;s own published ridership.
        </li>
        <li>
          <Strong>These are agencies&rsquo; own counts.</Strong> Each agency reports under
          one federal definition, but counting methods differ between agencies. An agency
          can also change its method between the two years, which would move its share
          with no change in riders. I have not checked for that.
        </li>
        <li>
          <Strong>Openings, closures and strikes are not controlled for.</Strong> They move
          a share in either direction, and I have not catalogued them. Three things I
          checked: Seattle and San Diego are above 100%, and both opened light-rail
          extensions after {NTD.baseYear}. BART&rsquo;s {NTD.baseYear} total predates its
          Milpitas and Berryessa stations, which opened in June 2020, so its{" "}
          {NTD.compareYear} share is on a larger network than its base. A strike stopped VTA
          light rail for more than two weeks in March 2025.
        </li>
        <li>
          <Strong>Recent months get revised, and some may be estimates.</Strong> The{" "}
          {NTD.compareYear} column is as retrieved on {longDate(NTD.retrieved)}. This is
          the federal adjusted release: where an agency has not reported a month, the
          Federal Transit Administration fills it with its own estimate, and no column
          marks which values those are.
        </li>
      </ul>
    </Section>
  </CaseStudyLayout>
);

export default TransitAtlasCaseStudy;
