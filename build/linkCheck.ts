/**
 * The pure half of the weekly link check: find every link the site carries,
 * decide which ones need a network request, and turn a response (or a failed
 * connection) into one of four verdicts. scripts/check-links.ts does the I/O.
 *
 * Nothing here touches the network, so build/linkCheck.test.ts can pin every
 * rule without a request.
 *
 * Why four verdicts and not two: a link checker that fails on every 403 cries
 * wolf every week, because LinkedIn, Instagram, Medium and anything behind a
 * Cloudflare challenge refuse a script no matter how polite it is. The checker
 * does not pretend to be a browser to get past them (it sends an honest
 * User-Agent naming itself). It reports them as BLOCKED instead, and only a
 * BROKEN link fails the job: a page that says it is gone, a host that does not
 * resolve, a certificate that does not verify, a port that refuses. A server
 * error or a timeout is UNKNOWN, since both are usually someone else's bad
 * afternoon and not a dead link.
 *
 * Kept free of path aliases and non-erasable TypeScript so that Node runs it
 * directly (node scripts/check-links.ts strips the types).
 */
import ts from "typescript";

export type LinkClass = "OK" | "BROKEN" | "BLOCKED" | "UNKNOWN";

/** One place a link appears: `src/content/work.ts:42` or `dist/cv.html`. */
export interface Occurrence {
  url: string;
  where: string;
}

export interface Verdict {
  cls: LinkClass;
  reason: string;
}

/** The site's own origins: links to these are checked against dist/, not fetched. */
export const SITE_HOSTS = ["zachscheffler.com", "www.zachscheffler.com"];

/**
 * The checker's User-Agent. It names the checker and where its code lives, and
 * deliberately does not imitate a browser: a site that turns this away is
 * reported as BLOCKED, never fooled.
 */
export const USER_AGENT =
  "zachscheffler.com-link-checker/1.0 (+https://github.com/ColonelKernel/zachscheffler-com)";

/**
 * Hosts known to refuse scripted requests whatever they are asked. A 404 from
 * one of these is as likely to be a login wall as a missing page, so it is
 * BLOCKED rather than BROKEN. A DNS or TLS failure from them is still BROKEN.
 */
export const KNOWN_BOT_BLOCKERS = [
  "linkedin.com",
  "instagram.com",
  "medium.com",
  "facebook.com",
  "x.com",
  "twitter.com",
];

const hostMatches = (host: string, domains: readonly string[]) =>
  domains.some((domain) => host === domain || host.endsWith(`.${domain}`));

/**
 * Whether a URL is a link at all, as opposed to an identifier that happens to
 * look like one: XML namespaces, the schema.org vocabulary in JSON-LD, the
 * reserved example domains, and loopback addresses.
 */
export function isCheckable(raw: string): boolean {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return false;
  if (hostMatches(host, ["example.com", "example.net", "example.org"])) return false;
  if (host === "www.w3.org" || host === "schema.org") return false;
  if (host === "www.sitemaps.org" && url.pathname.startsWith("/schemas/")) return false;
  return true;
}

export const isSiteUrl = (raw: string) => {
  try {
    return SITE_HOSTS.includes(new URL(raw).hostname.toLowerCase());
  } catch {
    return false;
  }
};

const lineAt = (text: string, index: number) => text.slice(0, index).split("\n").length;

/** Trailing characters that end a sentence rather than a URL. */
const trimUrl = (url: string) => url.replace(/[.,;:!?)\]]+$/, "");

const URL_PATTERN = /https?:\/\/[^\s"'`<>\\]+/g;

/**
 * Absolute URLs in a stretch of text. A URL that runs into a template
 * placeholder (`{z}`, `${id}`) is a pattern, not a link, and is skipped.
 */
function urlsIn(text: string): { url: string; index: number }[] {
  const found: { url: string; index: number }[] = [];
  for (const match of text.matchAll(URL_PATTERN)) {
    const url = trimUrl(match[0]);
    if (/[{}$]/.test(url)) continue;
    found.push({ url, index: match.index ?? 0 });
  }
  return found;
}

/** A string that is, in its entirety, a path on this site. */
const INTERNAL_PATH = /^\/(?:[A-Za-z0-9._~-]+\/?)*(?:#[A-Za-z0-9_-]+)?$/;

export interface SourceLinks {
  links: Occurrence[];
  internal: Occurrence[];
  /** Every static `id="..."` attribute, the targets that #anchors can point at. */
  ids: string[];
}

/**
 * Links in a TypeScript or TSX source file, read through the TypeScript parser
 * so that only string literals, template text and JSX text count. A URL in a
 * comment is a note to a maintainer, not a link a reader can click.
 */
export function extractFromSource(code: string, file: string): SourceLinks {
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, kind);
  const result: SourceLinks = { links: [], internal: [], ids: [] };

  const visit = (node: ts.Node) => {
    let text: string | undefined;
    // Head and middle parts of a template end at a `${`; a URL touching that
    // end is cut short by a placeholder and cannot be checked.
    let openEnded = false;
    // Only a whole string can be a whole path: a template's pieces are halves.
    let whole = false;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      text = node.text;
      whole = true;
    } else if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node)) {
      text = node.text;
      openEnded = true;
    } else if (ts.isTemplateTail(node) || ts.isJsxText(node)) {
      text = node.text;
    }

    if (text !== undefined) {
      const start = node.getStart(source);
      const where = `${file}:${source.getLineAndCharacterOfPosition(start).line + 1}`;
      for (const { url, index } of urlsIn(text)) {
        if (openEnded && index + url.length >= text.length) continue;
        result.links.push({ url, where });
      }
      if (whole && INTERNAL_PATH.test(text)) {
        result.internal.push({ url: text, where });
      }
    }

    if (
      ts.isJsxAttribute(node) &&
      node.name.getText(source) === "id" &&
      node.initializer &&
      ts.isStringLiteral(node.initializer)
    ) {
      result.ids.push(node.initializer.text);
    }

    ts.forEachChild(node, visit);
  };
  visit(source);
  return result;
}

const decodeEntities = (text: string) =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/**
 * Links in a built HTML, XML or text file: absolute URLs anywhere (attributes,
 * JSON-LD, sitemap <loc>s) and root-relative href/src attributes.
 */
export function extractFromHtml(html: string, file: string): SourceLinks {
  const text = decodeEntities(html);
  const result: SourceLinks = { links: [], internal: [], ids: [] };
  for (const { url, index } of urlsIn(text)) {
    result.links.push({ url, where: `${file}:${lineAt(text, index)}` });
  }
  for (const match of text.matchAll(/\s(?:href|src|poster|action)="(\/[^"]*)"/g)) {
    const path = match[1];
    if (path.startsWith("//")) continue;
    result.internal.push({ url: path, where: `${file}:${lineAt(text, match.index ?? 0)}` });
  }
  for (const match of text.matchAll(/\sid="([^"]+)"/g)) result.ids.push(match[1]);
  return result;
}

/** What dist/ can serve: its files and directories, and the paths _redirects rewrites. */
export interface SiteIndex {
  /** Every file and directory under dist/, as root-relative paths ("/cv.html", "/demos"). */
  paths: Set<string>;
  /** The left-hand side of every _redirects rule. */
  rewrites: Set<string>;
  ids: Set<string>;
}

/** The source paths of a Netlify _redirects file. */
export function parseRedirects(body: string): string[] {
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split(/\s+/)[0]);
}

/**
 * Whether a path on this site resolves in the build: a rewritten route, a
 * file, a directory, or a stamped `<path>.html`; and, if it carries a
 * #fragment, whether some element on the site has that id.
 */
export function resolveInternal(link: string, site: SiteIndex): Verdict {
  let pathAndHash = link;
  if (/^https?:\/\//.test(link)) {
    const url = new URL(link);
    pathAndHash = url.pathname + url.hash;
  }
  const [rawPath, fragment] = pathAndHash.split("#", 2);
  const path = decodeURI(rawPath.split("?")[0] || "/");
  const bare = path.length > 1 ? path.replace(/\/+$/, "") : path;
  const found =
    path === "/" ||
    site.rewrites.has(path) ||
    site.rewrites.has(bare) ||
    site.paths.has(bare) ||
    site.paths.has(`${bare}.html`) ||
    site.paths.has(`${bare}/index.html`);
  if (!found) return { cls: "BROKEN", reason: "no such route or file in dist/" };
  if (fragment && !site.ids.has(fragment)) {
    return { cls: "BROKEN", reason: `no element with id="${fragment}"` };
  }
  return { cls: "OK", reason: "exists in dist/" };
}

/** What one request learned, reduced to what classify() reads. */
export interface Probe {
  status?: number;
  /** Lower-cased header names. */
  headers?: Record<string, string>;
  /** The first few KB of a GET body, for spotting challenge pages. */
  body?: string;
  /** Error code from the failed request's cause chain, e.g. ENOTFOUND. */
  errorCode?: string;
  /** Error name, e.g. TimeoutError. */
  errorName?: string;
  errorMessage?: string;
}

const TLS_ERRORS = new Set([
  "CERT_HAS_EXPIRED",
  "CERT_NOT_YET_VALID",
  "CERT_REVOKED",
  "DEPTH_ZERO_SELF_SIGNED_CERT",
  "SELF_SIGNED_CERT_IN_CHAIN",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "UNABLE_TO_GET_ISSUER_CERT",
  "UNABLE_TO_GET_ISSUER_CERT_LOCALLY",
  "ERR_TLS_CERT_ALTNAME_INVALID",
  "ERR_SSL_WRONG_VERSION_NUMBER",
]);

const TIMEOUTS = new Set([
  "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_BODY_TIMEOUT",
]);

/** A Cloudflare (or similar) interstitial that only a browser running JS gets past. */
export function isChallenge(probe: Probe): boolean {
  const headers = probe.headers ?? {};
  if (headers["cf-mitigated"] === "challenge") return true;
  const body = probe.body ?? "";
  if (probe.status !== 403 && probe.status !== 503) return false;
  return /Just a moment\.\.\.|challenge-platform|cf-chl-|Attention Required! \| Cloudflare/i.test(
    body,
  );
}

export function classify(rawUrl: string, probe: Probe): Verdict {
  const host = new URL(rawUrl).hostname.toLowerCase();
  const code = probe.errorCode;

  if (probe.status === undefined) {
    if (code === "ENOTFOUND") return { cls: "BROKEN", reason: "DNS: host does not resolve" };
    if (code === "ECONNREFUSED") return { cls: "BROKEN", reason: "connection refused" };
    if (code && (TLS_ERRORS.has(code) || code.startsWith("ERR_SSL_") || code.startsWith("ERR_TLS_"))) {
      return { cls: "BROKEN", reason: `TLS: ${code}` };
    }
    if (probe.errorName === "TimeoutError" || probe.errorName === "AbortError" || (code && TIMEOUTS.has(code))) {
      return { cls: "UNKNOWN", reason: "timed out" };
    }
    if (/redirect count exceeded/i.test(probe.errorMessage ?? "")) {
      return { cls: "UNKNOWN", reason: "redirect loop (often a cookie or sign-in wall)" };
    }
    const detail = code ?? probe.errorName ?? probe.errorMessage ?? "no response";
    return { cls: "UNKNOWN", reason: `request failed (${detail})` };
  }

  const status = probe.status;
  if (isChallenge(probe)) return { cls: "BLOCKED", reason: `HTTP ${status}, bot challenge page` };
  if (status >= 200 && status < 400) return { cls: "OK", reason: `HTTP ${status}` };
  if (status === 404 || status === 410) {
    return hostMatches(host, KNOWN_BOT_BLOCKERS)
      ? { cls: "BLOCKED", reason: `HTTP ${status} from a host that refuses scripts` }
      : { cls: "BROKEN", reason: `HTTP ${status}` };
  }
  if (status === 401 || status === 403 || status === 429 || status === 999) {
    return { cls: "BLOCKED", reason: `HTTP ${status}` };
  }
  return { cls: "UNKNOWN", reason: `HTTP ${status}` };
}

/** Whether a first attempt is worth repeating before believing it. */
export const shouldRetry = (verdict: Verdict) => verdict.cls === "BROKEN" || verdict.cls === "UNKNOWN";

export interface Result extends Verdict {
  url: string;
  where: string[];
  internal: boolean;
}

/** Group occurrences by URL, keeping every place each one appears. */
export function groupByUrl(occurrences: Occurrence[]): Map<string, string[]> {
  const grouped = new Map<string, string[]>();
  for (const { url, where } of occurrences) {
    const places = grouped.get(url) ?? [];
    if (!places.includes(where)) places.push(where);
    grouped.set(url, places);
  }
  return grouped;
}

const ORDER: LinkClass[] = ["BROKEN", "BLOCKED", "UNKNOWN", "OK"];

export function countByClass(results: Result[]): Record<LinkClass, number> {
  const counts: Record<LinkClass, number> = { OK: 0, BROKEN: 0, BLOCKED: 0, UNKNOWN: 0 };
  for (const result of results) counts[result.cls] += 1;
  return counts;
}

const cell = (text: string) => text.replace(/\|/g, "\\|");

/** The Markdown report written to the job summary (and to stdout). */
export function formatSummary(results: Result[]): string {
  const counts = countByClass(results);
  const lines = [
    "## Link check",
    "",
    "| Class | Links |",
    "| --- | ---: |",
    ...ORDER.map((cls) => `| ${cls} | ${counts[cls]} |`),
    "",
    counts.BROKEN > 0
      ? `**${counts.BROKEN} broken link${counts.BROKEN === 1 ? "" : "s"}.** Only BROKEN fails this job; BLOCKED and UNKNOWN are listed for a human to look at.`
      : "No broken links. BLOCKED and UNKNOWN, if any, are listed for a human to look at; they do not fail the job.",
  ];
  for (const cls of ["BROKEN", "BLOCKED", "UNKNOWN"] as const) {
    const rows = results.filter((result) => result.cls === cls);
    if (rows.length === 0) continue;
    lines.push("", `### ${cls}`, "", "| Link | Why | Where |", "| --- | --- | --- |");
    for (const row of rows) {
      const where = row.where.slice(0, 3).join("<br>") + (row.where.length > 3 ? `<br>+${row.where.length - 3} more` : "");
      lines.push(`| ${cell(row.url)} | ${cell(row.reason)} | ${cell(where)} |`);
    }
  }
  return `${lines.join("\n")}\n`;
}
