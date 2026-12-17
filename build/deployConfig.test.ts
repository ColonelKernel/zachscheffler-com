import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Deploy configuration, pinned across the three files that state it.
 *
 * The Supabase URL and publishable key are written down in three places that
 * nothing connected: DEPLOY.md (what a human sets in the Netlify UI),
 * ci.yml (what the build job compiles with) and supabase-keepalive.yml (what
 * the cron job pings). They disagreed for an unknown stretch — DEPLOY.md
 * carried a key that returns `401 Unregistered API key`, so the document that
 * exists to tell you how to configure the site would have configured it wrong,
 * and the contact form would have compiled down to its fallback panel with no
 * error anywhere.
 *
 * That went unnoticed because no test read these files. Now one does.
 *
 * These are publishable values, not secrets — they ship verbatim in the client
 * bundle and both workflows say so in their own comments. Pinning them here
 * leaks nothing that `curl https://zachscheffler.com` does not already hand
 * over. What it buys is that changing one file and not the others fails the
 * suite.
 *
 * This asserts agreement, not liveness. A key can be internally consistent and
 * still revoked, which is exactly the state this repo was in; run
 * `node scripts/check-supabase-key.mjs` for the network check.
 */

const root = join(__dirname, "..");
const read = (...parts: string[]) => readFileSync(join(root, ...parts), "utf8");

const SOURCES = {
  "DEPLOY.md": read("DEPLOY.md"),
  ".github/workflows/ci.yml": read(".github", "workflows", "ci.yml"),
  ".github/workflows/supabase-keepalive.yml": read(
    ".github",
    "workflows",
    "supabase-keepalive.yml",
  ),
};

/**
 * The live values, as of 2026-09-21.
 *
 * Established by measurement rather than by picking one of the two candidates:
 * crawled out of the deployed asset graph, then confirmed with a read-only
 * REST ping (200 for this key, 401 for the one DEPLOY.md used to carry).
 */
const PROJECT_URL = "https://uqcjivqzilisngdwtdzl.supabase.co";
const PUBLISHABLE_KEY = "sb_publishable_hzOztH5IFInSeS1yIJnCNA_8LpEsKTD";

/** The revoked key, kept so it can never quietly reappear. */
const REVOKED_KEY = "sb_publishable_k8udo0mt3Rem4VtHagQpsg_rHG6s1qV";

describe("deploy configuration", () => {
  it("reads all three files", () => {
    for (const [name, body] of Object.entries(SOURCES)) {
      expect(body.length, `${name} is empty`).toBeGreaterThan(200);
    }
  });

  it("names one Supabase project everywhere", () => {
    for (const [name, body] of Object.entries(SOURCES)) {
      const refs = new Set(body.match(/https:\/\/[a-z0-9]+\.supabase\.co/g) ?? []);
      expect([...refs], `${name} names an unexpected project`).toEqual([PROJECT_URL]);
    }
  });

  it("uses one publishable key everywhere", () => {
    for (const [name, body] of Object.entries(SOURCES)) {
      const keys = new Set(body.match(/sb_publishable_[A-Za-z0-9_-]+/g) ?? []);
      // DEPLOY.md also quotes the revoked key in the note explaining the fix,
      // which is the one place it is allowed to appear.
      keys.delete(REVOKED_KEY);
      expect([...keys], `${name} carries the wrong key`).toEqual([PUBLISHABLE_KEY]);
    }
  });

  it("never reinstates the revoked key as live configuration", () => {
    // ci.yml and the keepalive job must not mention it at all; DEPLOY.md may,
    // but only inside the blockquote that documents the correction.
    for (const name of [
      ".github/workflows/ci.yml",
      ".github/workflows/supabase-keepalive.yml",
    ] as const) {
      expect(SOURCES[name]).not.toContain(REVOKED_KEY);
    }
    const deploy = SOURCES["DEPLOY.md"];
    const mentions = deploy.split(REVOKED_KEY).length - 1;
    expect(mentions).toBeLessThanOrEqual(1);
    if (mentions === 1) {
      const line = deploy
        .split("\n")
        .find((candidate) => candidate.includes(REVOKED_KEY));
      expect(line?.trimStart().startsWith(">"), "the revoked key must stay inside the note").toBe(
        true,
      );
    }
  });

  describe("keep-alive", () => {
    // The project was paused on 2026-10-07 three days after a ping returned
    // HTTP 200, and every run after that failed for two months with nobody
    // told. These pin the three changes made in response.
    const keepalive = SOURCES[".github/workflows/supabase-keepalive.yml"];
    const crons = [...keepalive.matchAll(/cron:\s*"([^"]+)"/g)].map((match) => match[1]);

    it("pings at least twice every day, with no day-of-month step", () => {
      // Supabase asks for "a few user requests to the database each day".
      // Every-3-days left about two requests a week.
      expect(crons.length).toBeGreaterThan(0);
      for (const cron of crons) {
        const [, hour, dayOfMonth, month, dayOfWeek] = cron.split(/\s+/);
        expect([dayOfMonth, month, dayOfWeek], cron).toEqual(["*", "*", "*"]);
        expect(hour.split(",").length, `${cron} runs once a day`).toBeGreaterThanOrEqual(2);
      }
    });

    it("fails on anything but HTTP 200, not only on 5xx", () => {
      expect(keepalive).not.toMatch(/-ge 500/);
      expect(keepalive).toContain('[ "$code" != "200" ]');
    });

    it("reports a failed scheduled run as a GitHub issue", () => {
      expect(keepalive).toMatch(/needs: ping/);
      expect(keepalive).toMatch(/issues: write/);
      expect(keepalive).toContain("gh issue create");
      expect(keepalive).toContain("gh issue close");
    });

    it("uses no secret beyond the built-in GITHUB_TOKEN", () => {
      const secrets = [...keepalive.matchAll(/secrets\.([A-Za-z_]+)/g)].map((match) => match[1]);
      expect(new Set(secrets)).toEqual(new Set(["GITHUB_TOKEN"]));
      expect(keepalive).not.toMatch(/service_role|sb_secret_/i);
    });
  });

  describe("Node version", () => {
    // Vitest 4 and the current jsdom need Node 22, so CI, Netlify and the
    // deploy notes must all build on 22. Exact equality, not a minimum: a
    // stray 20 in any one of them is the failure this guards against.
    const REQUIRED = "22";
    const netlify = read("netlify.toml");
    const ci = SOURCES[".github/workflows/ci.yml"];

    it("builds on Node 22 in every CI job", () => {
      const setupNodeSteps = ci.split("actions/setup-node@").length - 1;
      const versions = [...ci.matchAll(/node-version:\s*"?([^"\s]+)"?/g)].map((match) => match[1]);
      expect(setupNodeSteps).toBeGreaterThan(0);
      expect(versions.length, "every setup-node step names a version").toBe(setupNodeSteps);
      for (const version of versions) expect(version).toBe(REQUIRED);
    });

    it("builds on Node 22 on Netlify", () => {
      const versions = [...netlify.matchAll(/NODE_VERSION\s*=\s*"([^"]+)"/g)].map(
        (match) => match[1],
      );
      expect(versions).toEqual([REQUIRED]);
    });

    it("documents Node 22 in DEPLOY.md", () => {
      const row = SOURCES["DEPLOY.md"]
        .split("\n")
        .find((line) => line.includes("`NODE_VERSION`"));
      expect(row).toBeDefined();
      expect(row).toContain(`\`${REQUIRED}\``);
      expect(row).not.toMatch(/`(?:1\d|20|21)`/);
    });
  });

  it("still points Netlify at the portfolio branch, not the dossier", () => {
    // Shipping the dossier to zachscheffler.com is the other way this file
    // can be wrong, and it is a worse failure than a bad key.
    expect(SOURCES["DEPLOY.md"]).toContain("portfolio/rebuild");
  });
});

describe("link check workflow", () => {
  // The weekly link check (scripts/check-links.ts) must report through the
  // same issue mechanism as the keep-alive, and must not grow a way to fail
  // on sites that merely refuse scripts.
  const workflow = read(".github", "workflows", "link-check.yml");
  const ci = SOURCES[".github/workflows/ci.yml"];

  it("runs weekly and on demand", () => {
    const crons = [...workflow.matchAll(/cron:\s*"([^"]+)"/g)].map((match) => match[1]);
    expect(crons).toHaveLength(1);
    const [minute, hour, dayOfMonth, month, dayOfWeek] = crons[0].split(/\s+/);
    expect(minute).toMatch(/^\d+$/);
    expect(hour).toMatch(/^\d+$/);
    expect([dayOfMonth, month]).toEqual(["*", "*"]);
    expect(dayOfWeek, "one day of the week").toMatch(/^[0-6]$/);
    expect(workflow).toMatch(/^\s+workflow_dispatch:/m);
  });

  it("checks the build of the commit it runs on", () => {
    expect(workflow).toContain("npm run build");
    expect(workflow).toContain("node scripts/check-links.ts");
    // Node strips the script's types from 22.18 on; 20 cannot run it.
    expect(workflow).toMatch(/node-version: 24/);
  });

  it("files, updates and closes one issue for a failed scheduled run", () => {
    expect(workflow).toMatch(/needs: check/);
    expect(workflow).toContain("if: always() && github.event_name == 'schedule'");
    expect(workflow).toMatch(/issues: write/);
    expect(workflow).toContain('TITLE: "Broken links on zachscheffler.com"');
    expect(workflow).toContain("gh issue create");
    expect(workflow).toContain("gh issue comment");
    expect(workflow).toContain("gh issue close");
  });

  it("uses no secret beyond the built-in GITHUB_TOKEN and reads only by default", () => {
    const secrets = [...workflow.matchAll(/secrets\.([A-Za-z_]+)/g)].map((match) => match[1]);
    expect(new Set(secrets)).toEqual(new Set(["GITHUB_TOKEN"]));
    expect(workflow).toMatch(/^permissions:\n {2}contents: read$/m);
  });

  it("pins its actions to the versions CI uses", () => {
    const uses = (body: string) => new Set([...body.matchAll(/uses: (\S+)/g)].map((match) => match[1]));
    for (const action of uses(workflow)) {
      expect(uses(ci), `${action} is not pinned the way ci.yml pins it`).toContain(action);
    }
  });

  it("never overrides the checker's own User-Agent with a browser's", () => {
    // build/linkCheck.test.ts pins the User-Agent itself; this keeps the
    // workflow from swapping in a browser string through the environment.
    expect(workflow).not.toMatch(/Mozilla|AppleWebKit|Chrome\/|USER_AGENT/);
  });
});
