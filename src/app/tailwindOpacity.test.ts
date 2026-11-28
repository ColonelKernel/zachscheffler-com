import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * A colour class with an opacity Tailwind does not know is dropped in silence.
 *
 * Tailwind 3 writes "bg-background/70" because 70 is a step on its opacity
 * scale. It writes nothing for "bg-background/96": the class stays in the
 * markup and no rule reaches the stylesheet. Nothing warns, and the element
 * simply has no background.
 *
 * That is how the bar at the top of every page and the phone menu shipped
 * with no background of their own. The bar read "bg-background/88" and the
 * menu "bg-background/96", so the page showed through both as a blur. An
 * opacity that is off the scale has to be written in brackets:
 * "bg-background/[0.96]".
 *
 * The music tools have eleven more of these. They are listed below and left
 * alone: this change does not touch the tool pages, and each one is a faint
 * tint whose absence nobody has noticed. The list is exact, and a test fails
 * when an entry is fixed, so it cannot outlive the problem.
 */

const ROOT = process.cwd();

/** The steps Tailwind 3 ships: every multiple of five from 0 to 100. */
const onScale = (value: number) => value >= 0 && value <= 100 && value % 5 === 0;

const COLOUR_UTILITY =
  /(?<![\w/.-])((?:[a-z-]+:)*(?:bg|text|border|ring|ring-offset|from|to|via|fill|stroke|shadow|outline|divide|placeholder|decoration|accent|caret)-[a-zA-Z][\w-]*)\/(\d{1,3})(?![\w\]])/g;

const KNOWN: Record<string, string[]> = {
  "src/components/Blipblox/GlobalRhythmEngine.tsx": ["bg-primary/12", "bg-primary/8", "border-white/6"],
  "src/components/Blipblox/StepSequencer.tsx": [
    "bg-amber-400/6",
    "bg-cyan-300/6",
    "bg-white/6",
    "border-amber-400/12",
    "border-cyan-300/12",
    "border-white/8",
    "ring-white/6",
  ],
  "src/components/ModeVisualizer/CircleOfFifths.tsx": ["bg-slate-950/92"],
};

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    if (!/\.(tsx?|css)$/.test(name) || /\.test\.tsx?$/.test(name)) return [];
    return [path];
  });
}

/** Every off-scale colour opacity in the source, by file. */
function offScale(): Record<string, string[]> {
  const found: Record<string, string[]> = {};
  for (const path of sourceFiles(join(ROOT, "src"))) {
    const classes = new Set<string>();
    for (const match of readFileSync(path, "utf8").matchAll(COLOUR_UTILITY)) {
      // The variant ("hover:", "lg:") does not change whether a rule is written.
      if (!onScale(Number(match[2]))) classes.add(`${match[1].split(":").pop()}/${match[2]}`);
    }
    if (classes.size > 0) found[relative(ROOT, path)] = [...classes].sort();
  }
  return found;
}

describe("colour classes with an opacity", () => {
  it("knows which steps are on the scale", () => {
    expect([0, 5, 45, 70, 95, 100].every(onScale)).toBe(true);
    expect([6, 8, 12, 88, 92, 96].some(onScale)).toBe(false);
  });

  it("recognises the class that left the phone menu with no background", () => {
    const hits = [...'className="lg:hidden bg-background/96 hover:bg-card/45"'.matchAll(COLOUR_UTILITY)];
    expect(hits.map((hit) => `${hit[1]}/${hit[2]}`)).toEqual(["bg-background/96", "hover:bg-card/45"]);
    // In brackets the opacity is spelled out, so Tailwind writes the rule.
    expect([...'bg-background/[0.96] w-1/2 aspect-[16/9]'.matchAll(COLOUR_UTILITY)]).toEqual([]);
  });

  it("are all written in a form Tailwind turns into a rule", () => {
    const found = offScale();
    for (const [file, classes] of Object.entries(found)) {
      const allowed = KNOWN[file] ?? [];
      const fresh = classes.filter((name) => !allowed.includes(name));
      expect(fresh, `${file}: write the opacity in brackets, e.g. bg-background/[0.96]`).toEqual([]);
    }
  });

  it("keeps the list of known ones exact", () => {
    const found = offScale();
    for (const [file, classes] of Object.entries(KNOWN)) {
      expect(found[file] ?? [], `${file} no longer has these; remove them from KNOWN`).toEqual(
        [...classes].sort(),
      );
    }
  });
});
