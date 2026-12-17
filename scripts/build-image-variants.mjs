#!/usr/bin/env node
/**
 * Builds the AVIF and WebP variants of the case-study screenshots and writes
 * src/content/imageVariants.json, which ProjectCaseStudy reads to emit
 * <picture> + srcset. The PNG originals stay in place as the fallback and as
 * the full-size image behind the "Open image for full size" link.
 *
 * WHY THESE WIDTHS
 *
 * The figure sits in a max-w-3xl column: 766 CSS px wide on desktop, about
 * 325 on a 375 px phone. So 480 covers phones at 1x, 768 covers desktop at 1x
 * and phones at 2x, and 1536 covers desktop at 2x. A width larger than the
 * original is skipped and the original width is used instead, so nothing is
 * ever upscaled.
 *
 * The REAPER walkthrough poster (a <video poster>, which takes one URL and no
 * srcset) gets a single WebP at its original width.
 *
 * WHY NPX AND NOT A DEPENDENCY
 *
 * The images change only when a screenshot is recaptured, so every install
 * should not pay for libvips. sharp-cli is fetched once by npx, pinned below.
 * The outputs are committed, like public/og-image.png.
 *
 *     node scripts/build-image-variants.mjs
 */
import { execFileSync } from "node:child_process";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SHARP_CLI = "sharp-cli@5.3.0";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");

const PICTURES = [
  "/projects/media/rack-demo.png",
  "/projects/media/tonnetzmetro-demo.png",
  "/projects/media/groove-demo.png",
];
const POSTERS = ["/demos/reaper-canonical/analyzer.png"];
const WIDTHS = [480, 768, 1536];
// Screenshots of text. sharp encodes AVIF with 4:4:4 chroma by default, so
// coloured text stays crisp at a moderate quality; WebP needs a higher one.
const FORMATS = {
  avif: ["-q", "60", "--effort", "6"],
  webp: ["-q", "82", "--effort", "6"],
};

/**
 * Pixel dimensions read from the file header. Three of the four ".png" files
 * are JPEG data under a .png name, so both formats are handled.
 */
function imageSize(file) {
  const buf = readFileSync(file);
  if (buf.toString("ascii", 12, 16) === "IHDR") {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    for (let i = 2; i + 9 < buf.length; ) {
      if (buf[i] !== 0xff) throw new Error(`${file}: bad JPEG marker at ${i}`);
      const marker = buf[i + 1];
      // SOF0–SOF15, excluding DHT (C4), JPG (C8) and DAC (CC).
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  throw new Error(`${file}: unrecognised image format`);
}

function sharp(input, output, format, width) {
  execFileSync(
    "npx",
    ["--yes", SHARP_CLI, "-i", input, "-o", output, "-f", format, ...FORMATS[format], "resize", String(width)],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  return statSync(output).size;
}

const variant = (src, width, ext) => src.replace(/\.png$/, `-${width}.${ext}`);
const manifest = {};

for (const src of PICTURES) {
  const file = path.join(PUBLIC, src);
  const { width, height } = imageSize(file);
  const widths = [...new Set(WIDTHS.map((w) => Math.min(w, width)))];
  for (const w of widths) {
    for (const ext of Object.keys(FORMATS)) {
      const bytes = sharp(file, path.join(PUBLIC, variant(src, w, ext)), ext, w);
      console.log(`${variant(src, w, ext)}  ${bytes} B`);
    }
  }
  manifest[src] = { width, height, widths };
}

for (const src of POSTERS) {
  const file = path.join(PUBLIC, src);
  const { width } = imageSize(file);
  const out = src.replace(/\.png$/, ".webp");
  console.log(`${out}  ${sharp(file, path.join(PUBLIC, out), "webp", width)} B`);
}

writeFileSync(path.join(ROOT, "src/content/imageVariants.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("wrote src/content/imageVariants.json");
