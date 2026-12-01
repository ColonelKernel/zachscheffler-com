import type { Page } from "@playwright/test";

/**
 * Everything a reader or a crawler gets from a page, as text.
 *
 * The words on the page are only part of it. A link can dial a number its
 * text never shows. A screen reader reads labels a sighted reader never sees,
 * and an empty form field shows an example of what to type. A crawler and a
 * link preview read the title and the tags in the head, and a search engine
 * reads the structured data in its script. A check that reads only the
 * body's text misses all of those.
 */

export interface SurfacePiece {
  /**
   * "text" is what the page shows, "head" what a crawler or a link preview
   * reads, "label" what a screen reader, a tooltip or an empty field gives,
   * and "link" the address inside a link.
   */
  kind: "text" | "head" | "label" | "link";
  /** Where on the page it was found, for a failure message. */
  where: string;
  text: string;
}

/** The attributes whose value a screen reader reads out, a tooltip shows or an empty field shows. */
const LABELS = ["aria-label", "alt", "title", "placeholder"];

/**
 * The page as it is now: its text as the browser draws it, its title, every
 * tag in the head that has content, each value in its structured data, every
 * aria-label, alt, title and placeholder attribute, and every href, from the
 * head as well as the body.
 */
export function surfaceOf(page: Page): Promise<SurfacePiece[]> {
  return page.evaluate(
    ({ labels }) => {
      const pieces: SurfacePiece[] = [
        { kind: "text", where: "page text", text: document.body.innerText },
        { kind: "head", where: "title", text: document.title },
      ];
      // Every one, not only those made of words: a crawler reads them all.
      for (const meta of document.querySelectorAll("meta[content]")) {
        const name = meta.getAttribute("name") ?? meta.getAttribute("property") ?? meta.getAttribute("http-equiv") ?? "";
        pieces.push({ kind: "head", where: `meta ${name}`, text: meta.getAttribute("content") ?? "" });
      }
      // Each value on its own, so a test can tell a web address from words.
      // A script that is not JSON is read whole.
      const valuesIn = (value: unknown): string[] => {
        if (typeof value === "string" || typeof value === "number") return [String(value)];
        if (Array.isArray(value)) return value.flatMap(valuesIn);
        if (value && typeof value === "object") return Object.values(value).flatMap(valuesIn);
        return [];
      };
      for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
        const json = script.textContent ?? "";
        let values: string[];
        try {
          values = valuesIn(JSON.parse(json));
        } catch {
          values = [json];
        }
        for (const text of values) pieces.push({ kind: "head", where: "structured data", text });
      }
      for (const element of document.querySelectorAll("*")) {
        for (const attribute of element.attributes) {
          if (labels.includes(attribute.name)) {
            pieces.push({ kind: "label", where: `${element.localName}[${attribute.name}]`, text: attribute.value });
          } else if (attribute.localName === "href") {
            // localName, so an SVG's xlink:href counts as well.
            pieces.push({ kind: "link", where: `${element.localName}[href]`, text: attribute.value });
          }
        }
      }
      return pieces;
    },
    { labels: LABELS },
  );
}

/** The text the page shows, out of everything surfaceOf() returns. */
export const pageText = (pieces: readonly SurfacePiece[]): string =>
  pieces.find((piece) => piece.kind === "text")?.text ?? "";

/**
 * `text` as one line, every run of white space in it read as one space: a
 * line break, a tab, several spaces, and white space of every other kind, the
 * no-break space, the ideographic space and the line separator among them. A
 * number a page draws across two blocks, or spreads out with any of these,
 * reads whole here. A character that takes no room, such as a zero-width
 * space, is not white space, so a number split by one is not read whole here
 * either.
 */
export const asOneLine = (text: string): string => text.replace(/\s+/g, " ");
