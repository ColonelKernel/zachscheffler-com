import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CV_PDF_FILENAME, CV_PROFILE } from "@/content/cv";
import { PROFESSIONAL_PROFILES } from "@/content/profiles";

import Contact from "./Contact";

/**
 * The contact section is three links and no form.
 *
 * These tests hold it to the two things that matter: each channel points
 * somewhere real, and nothing on the page can fail to send.
 */
describe("Contact", () => {
  it("keeps the anchor every other page links to", () => {
    const { container } = render(<Contact />);
    expect(container.querySelector("section#contact")).not.toBeNull();
  });

  it("offers email as a link and as text that can be copied", () => {
    render(<Contact />);
    expect(screen.getByRole("link", { name: /email me/i })).toHaveAttribute(
      "href",
      `mailto:${CV_PROFILE.email}`,
    );
    // A mailto link does nothing without a mail client, so the address itself
    // has to be on the page.
    expect(screen.getByText(CV_PROFILE.email)).toBeInTheDocument();
  });

  it("links LinkedIn and the CV file the build emits", () => {
    render(<Contact />);
    expect(screen.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
      "href",
      PROFESSIONAL_PROFILES.linkedin,
    );
    const cv = screen.getByRole("link", { name: /download cv \(pdf\)/i });
    expect(cv).toHaveAttribute("href", `/${CV_PDF_FILENAME}`);
    // It says "Download", so it downloads: it does not replace the site with
    // the file in the same tab.
    expect(cv).toHaveAttribute("download");
    expect(cv).not.toHaveAttribute("target");
  });

  it("has nothing to submit", () => {
    const { container } = render(<Contact />);
    expect(container.querySelector("form, input, textarea, select, button")).toBeNull();
  });

  it("does not load the database client", () => {
    // The homepage used to pull supabase-js in on submit. Nothing here needs it.
    const source = readFileSync(join(__dirname, "Contact.tsx"), "utf8");
    expect(source).not.toMatch(/supabase/i);
    expect(source).not.toMatch(/import\(/);
  });
});
