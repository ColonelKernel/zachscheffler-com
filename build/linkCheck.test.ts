import { describe, expect, it } from "vitest";

import {
  KNOWN_BOT_BLOCKERS,
  USER_AGENT,
  classify,
  extractFromHtml,
  extractFromSource,
  formatSummary,
  groupByUrl,
  isCheckable,
  isSiteUrl,
  parseRedirects,
  resolveInternal,
  shouldRetry,
  type Result,
  type SiteIndex,
} from "./linkCheck";

/**
 * The link checker's rules, pinned without the network: every probe below is
 * a hand-written stand-in for what fetch() would have returned.
 */

describe("classify", () => {
  const url = "https://example.org/page";

  it.each([200, 204, 301, 308])("HTTP %i is OK", (status) => {
    expect(classify(url, { status }).cls).toBe("OK");
  });

  it.each([404, 410])("HTTP %i is BROKEN", (status) => {
    expect(classify(url, { status })).toEqual({ cls: "BROKEN", reason: `HTTP ${status}` });
  });

  it.each([401, 403, 429, 999])("HTTP %i is BLOCKED, not broken", (status) => {
    expect(classify(url, { status }).cls).toBe("BLOCKED");
  });

  it.each([500, 502, 503, 504])("HTTP %i is UNKNOWN", (status) => {
    expect(classify(url, { status }).cls).toBe("UNKNOWN");
  });

  it("does not fail on a 4xx it has no rule for", () => {
    expect(classify(url, { status: 400 }).cls).toBe("UNKNOWN");
    expect(classify(url, { status: 405 }).cls).toBe("UNKNOWN");
  });

  it("calls a Cloudflare challenge BLOCKED, by header or by page", () => {
    expect(classify(url, { status: 403, headers: { "cf-mitigated": "challenge" } }).cls).toBe(
      "BLOCKED",
    );
    const challenge = { status: 503, body: "<title>Just a moment...</title>" };
    expect(classify(url, challenge)).toEqual({
      cls: "BLOCKED",
      reason: "HTTP 503, bot challenge page",
    });
    // A 503 that is not a challenge is still just a server error.
    expect(classify(url, { status: 503, body: "<h1>Service Unavailable</h1>" }).cls).toBe(
      "UNKNOWN",
    );
  });

  it("treats a 404 from a known bot-blocker as BLOCKED", () => {
    expect(KNOWN_BOT_BLOCKERS).toEqual(expect.arrayContaining(["linkedin.com", "instagram.com", "medium.com"]));
    expect(classify("https://www.linkedin.com/in/someone/", { status: 404 }).cls).toBe("BLOCKED");
    expect(classify("https://medium.com/@someone/post", { status: 410 }).cls).toBe("BLOCKED");
    expect(classify("https://www.linkedin.com/in/someone/", { status: 999 }).cls).toBe("BLOCKED");
    // A lookalike host gets no such allowance.
    expect(classify("https://notlinkedin.com/x", { status: 404 }).cls).toBe("BROKEN");
  });

  it("calls DNS, refused and TLS failures BROKEN, even on a bot-blocking host", () => {
    expect(classify(url, { errorCode: "ENOTFOUND" })).toEqual({
      cls: "BROKEN",
      reason: "DNS: host does not resolve",
    });
    expect(classify(url, { errorCode: "ECONNREFUSED" }).cls).toBe("BROKEN");
    expect(classify(url, { errorCode: "CERT_HAS_EXPIRED" }).cls).toBe("BROKEN");
    expect(classify(url, { errorCode: "ERR_TLS_CERT_ALTNAME_INVALID" }).cls).toBe("BROKEN");
    expect(classify("https://www.instagram.com/x/", { errorCode: "ENOTFOUND" }).cls).toBe("BROKEN");
  });

  it("calls timeouts, resets, temporary DNS failures and redirect loops UNKNOWN", () => {
    expect(classify(url, { errorName: "TimeoutError" })).toEqual({
      cls: "UNKNOWN",
      reason: "timed out",
    });
    expect(classify(url, { errorCode: "UND_ERR_CONNECT_TIMEOUT" }).cls).toBe("UNKNOWN");
    expect(classify(url, { errorCode: "ECONNRESET" }).cls).toBe("UNKNOWN");
    expect(classify(url, { errorCode: "EAI_AGAIN" }).cls).toBe("UNKNOWN");
    expect(classify(url, { errorMessage: "redirect count exceeded" }).reason).toMatch(
      /redirect loop/,
    );
  });

  it("retries only what might be a fluke", () => {
    expect(shouldRetry({ cls: "BROKEN", reason: "" })).toBe(true);
    expect(shouldRetry({ cls: "UNKNOWN", reason: "" })).toBe(true);
    expect(shouldRetry({ cls: "BLOCKED", reason: "" })).toBe(false);
    expect(shouldRetry({ cls: "OK", reason: "" })).toBe(false);
  });
});

describe("the User-Agent", () => {
  it("names the checker and does not pass itself off as a browser", () => {
    expect(USER_AGENT).toMatch(/link-checker/);
    expect(USER_AGENT).toContain("https://github.com/ColonelKernel/zachscheffler-com");
    expect(USER_AGENT).not.toMatch(/Mozilla|Chrome|Safari|Gecko|AppleWebKit|Firefox|Edg\//);
  });
});

describe("isCheckable", () => {
  it("checks ordinary web links", () => {
    expect(isCheckable("https://github.com/ColonelKernel")).toBe(true);
    expect(isCheckable("http://example.edu/")).toBe(true);
  });

  it("skips identifiers, reserved example domains, loopback and non-web schemes", () => {
    for (const url of [
      "http://www.w3.org/2000/svg",
      "https://schema.org",
      "http://www.sitemaps.org/schemas/sitemap/0.9",
      "https://example.com",
      "https://sub.example.net/x",
      "http://localhost:8080/",
      "mailto:someone@example.com",
      "not a url",
    ]) {
      expect(isCheckable(url), url).toBe(false);
    }
  });

  it("knows the site's own origin", () => {
    expect(isSiteUrl("https://zachscheffler.com/cv")).toBe(true);
    expect(isSiteUrl("https://www.zachscheffler.com/")).toBe(true);
    expect(isSiteUrl("https://research.zachscheffler.com")).toBe(false);
  });
});

describe("extractFromSource", () => {
  const code = [
    "// https://comment.example.edu/not-a-link",
    "/** See https://docs.example.edu/also-not */",
    'export const a = "https://one.example.edu/page";',
    "export const b = `https://two.example.edu/x?y=1`;",
    "export const thumb = (id: string) => `https://img.example.edu/vi/${id}/hq.jpg`;",
    'export const tiles = "https://tiles.example.edu/{z}/{y}/{x}";',
    'export const route = "/projects/autoharm";',
    'export const anchored = "/projects/audio-agents#reaper-demo-title";',
    "export const piece = `/${'cv'}.pdf`;",
    'export const sentence = "Read it at https://three.example.edu/doc.";',
  ].join("\n");
  const found = extractFromSource(code, "src/content/sample.ts");
  const urls = found.links.map((link) => link.url);

  it("finds URLs in strings and templates, with the file and line", () => {
    expect(found.links).toContainEqual({
      url: "https://one.example.edu/page",
      where: "src/content/sample.ts:3",
    });
    expect(urls).toContain("https://two.example.edu/x?y=1");
  });

  it("ignores comments", () => {
    expect(urls.join(" ")).not.toMatch(/comment\.|docs\./);
  });

  it("skips URLs cut short by a placeholder", () => {
    expect(urls.join(" ")).not.toMatch(/img\.example|tiles\.example/);
  });

  it("drops sentence punctuation after a URL", () => {
    expect(urls).toContain("https://three.example.edu/doc");
  });

  it("collects whole-string site paths, not template pieces", () => {
    expect(found.internal.map((link) => link.url)).toEqual([
      "/projects/autoharm",
      "/projects/audio-agents#reaper-demo-title",
    ]);
  });

  it("collects JSX links and static ids", () => {
    const jsx = extractFromSource(
      [
        "export const C = () => (",
        '  <section aria-labelledby="t">',
        '    <h2 id="demo-title">Hi</h2>',
        '    <a href="https://four.example.edu/">four</a>',
        '    <a href="/work">work</a>',
        "  </section>",
        ");",
      ].join("\n"),
      "src/components/C.tsx",
    );
    expect(jsx.ids).toEqual(["demo-title"]);
    expect(jsx.links).toEqual([{ url: "https://four.example.edu/", where: "src/components/C.tsx:4" }]);
    expect(jsx.internal.map((link) => link.url)).toContain("/work");
  });
});

describe("extractFromHtml", () => {
  const html = [
    "<!doctype html><html><head>",
    '<link rel="canonical" href="https://zachscheffler.com/cv">',
    '<link rel="modulepreload" href="/assets/index-abc.js">',
    '<script type="application/ld+json">{"sameAs":["https://github.com/ColonelKernel"]}</script>',
    '</head><body><a href="https://five.example.edu/?a=1&amp;b=2">x</a>',
    '<a href="//cdn.example.edu/x.js">protocol-relative</a><div id="root"></div></body></html>',
  ].join("\n");
  const found = extractFromHtml(html, "dist/cv.html");

  it("finds attribute and JSON-LD URLs and decodes entities", () => {
    expect(found.links.map((link) => link.url)).toEqual([
      "https://zachscheffler.com/cv",
      "https://github.com/ColonelKernel",
      "https://five.example.edu/?a=1&b=2",
    ]);
    expect(found.links[1].where).toBe("dist/cv.html:4");
  });

  it("finds root-relative paths but not protocol-relative ones", () => {
    expect(found.internal.map((link) => link.url)).toEqual(["/assets/index-abc.js"]);
    expect(found.ids).toEqual(["root"]);
  });
});

describe("resolveInternal", () => {
  const site: SiteIndex = {
    paths: new Set(["/cv.html", "/projects", "/projects/autoharm.html", "/audio/a.m4a", "/demos/reaper-canonical"]),
    rewrites: new Set(parseRedirects("# comment\n/cv    /cv.html    200\n/cv/   /cv.html   200\n/tools/map   /tools/rhythm   301\n")),
    ids: new Set(["contact", "reaper-demo-title"]),
  };

  it("reads the source side of _redirects", () => {
    expect([...site.rewrites]).toEqual(["/cv", "/cv/", "/tools/map"]);
  });

  it.each([
    "/",
    "/cv",
    "/cv/",
    "/tools/map",
    "/projects/autoharm",
    "/audio/a.m4a",
    "/demos/reaper-canonical",
    "/#contact",
    "https://zachscheffler.com/cv",
    "https://zachscheffler.com/projects/autoharm#reaper-demo-title",
  ])("%s resolves", (path) => {
    expect(resolveInternal(path, site).cls).toBe("OK");
  });

  it("calls a missing route or file BROKEN", () => {
    expect(resolveInternal("/projects/nope", site)).toEqual({
      cls: "BROKEN",
      reason: "no such route or file in dist/",
    });
    expect(resolveInternal("https://zachscheffler.com/gone", site).cls).toBe("BROKEN");
  });

  it("calls a missing anchor BROKEN", () => {
    expect(resolveInternal("/cv#nowhere", site)).toEqual({
      cls: "BROKEN",
      reason: 'no element with id="nowhere"',
    });
  });
});

describe("report", () => {
  it("groups each URL with every place it appears, once", () => {
    const grouped = groupByUrl([
      { url: "https://a.example.edu/", where: "src/x.ts:1" },
      { url: "https://a.example.edu/", where: "dist/cv.html:4" },
      { url: "https://a.example.edu/", where: "src/x.ts:1" },
    ]);
    expect(grouped.get("https://a.example.edu/")).toEqual(["src/x.ts:1", "dist/cv.html:4"]);
  });

  it("counts every class and lists all but OK, with where each link appears", () => {
    const results: Result[] = [
      { url: "https://ok.example.edu/", where: ["src/a.ts:1"], internal: false, cls: "OK", reason: "HTTP 200" },
      { url: "https://gone.example.edu/", where: ["src/b.ts:2"], internal: false, cls: "BROKEN", reason: "HTTP 404" },
      { url: "https://www.linkedin.com/in/x/", where: ["dist/cv.html:4"], internal: false, cls: "BLOCKED", reason: "HTTP 999" },
      { url: "https://slow.example.edu/a|b", where: ["src/c.ts:3"], internal: false, cls: "UNKNOWN", reason: "timed out" },
    ];
    const summary = formatSummary(results);
    expect(summary).toContain("| BROKEN | 1 |");
    expect(summary).toContain("| OK | 1 |");
    expect(summary).toContain("**1 broken link.**");
    expect(summary).toContain("| https://gone.example.edu/ | HTTP 404 | src/b.ts:2 |");
    expect(summary).toContain("### BLOCKED");
    expect(summary).toContain("https://slow.example.edu/a\\|b");
    expect(summary).not.toContain("https://ok.example.edu/");
  });

  it("says so when nothing is broken", () => {
    expect(formatSummary([])).toContain("No broken links.");
  });
});
