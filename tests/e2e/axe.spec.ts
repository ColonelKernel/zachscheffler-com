import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { ROUTE_META, type RouteKey } from "../../src/app/routeMeta";
import { preferReducedMotion, settle } from "./contrastProbe";

/**
 * An axe-core audit of every route, against WCAG 2.0 and 2.1 at levels A and
 * AA. Any violation fails the test and is printed with its rule, its impact
 * and the elements it was found on.
 *
 * Contrast has three purpose-built checks of its own (contrast.spec.ts,
 * contrastInteractive.spec.ts and contrast-native-select.spec.ts, which read
 * pixels where CSS cannot say what is behind the text). axe reads colours from
 * CSS and misjudges text over gradients, images and translucent layers. Where
 * it flags something the pixel checks have measured as readable, that one
 * rule on that one element is waived in WAIVERS below, with the measurement.
 */

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/** Every route in src/app/routeMeta.ts. The catch-all is visited at a path nothing serves. */
const ROUTES: { key: RouteKey; path: string }[] = (Object.keys(ROUTE_META) as RouteKey[]).map((key) => ({
  key,
  path: ROUTE_META[key].path === "*" ? "/no-such-page" : ROUTE_META[key].path,
}));

/**
 * One rule, on one element, on one route, that axe flags and a measurement
 * shows is fine. `target` is matched against the selector axe reports.
 */
interface Waiver {
  route: string;
  rule: string;
  target: string;
  evidence: string;
}

const WAIVERS: readonly Waiver[] = [];

const waived = (route: string, rule: string, target: string) =>
  WAIVERS.some((w) => w.route === route && w.rule === rule && w.target === target);

async function audit(page: Page, route: string): Promise<string[]> {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const lines: string[] = [];
  for (const violation of results.violations) {
    const nodes = violation.nodes.filter((node) => !waived(route, violation.id, node.target.join(" ")));
    if (nodes.length === 0) continue;
    lines.push(`${violation.id} (${violation.impact ?? "unknown impact"}): ${violation.help}`);
    for (const node of nodes) {
      lines.push(`    ${node.target.join(" ")}`);
      if (node.failureSummary) lines.push(`      ${node.failureSummary.replace(/\n/g, "\n      ")}`);
    }
  }
  return lines;
}

async function open(page: Page, path: string): Promise<void> {
  await preferReducedMotion(page);
  await page.goto(path);
  await settle(page);
}

for (const { key, path } of ROUTES) {
  test(`${path} (${key}) has no axe violations at WCAG 2.1 AA`, async ({ page }) => {
    await open(page, path);
    const lines = await audit(page, path);
    expect(lines, `axe violations on ${path}:\n${lines.join("\n")}`).toEqual([]);
  });
}

test.describe("on a 375px phone with the menu open", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("/ has no axe violations at WCAG 2.1 AA", async ({ page }) => {
    await open(page, "/");
    const toggle = page.getByRole("button", { name: "Toggle menu" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#site-menu")).toBeVisible();
    const lines = await audit(page, "/ (phone, menu open)");
    expect(lines, `axe violations on / with the phone menu open:\n${lines.join("\n")}`).toEqual([]);
  });
});
