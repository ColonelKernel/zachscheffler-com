import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { POSITIONING } from "@/content/positioning";
import { PROFESSIONAL_PROFILES } from "@/content/profiles";

import Footer from "./Footer";

const renderFooter = () =>
  render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );

describe("Footer", () => {
  it("offers contact, the CV, GitHub and LinkedIn, in that order", () => {
    renderFooter();
    const links = within(screen.getByRole("contentinfo")).getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Contact", "/#contact"],
      ["CV", ROUTE_META.cv.path],
      ["GitHub", PROFESSIONAL_PROFILES.github],
      ["LinkedIn", PROFESSIONAL_PROFILES.linkedin],
    ]);
  });

  it("opens the two profiles in a new tab and keeps the site's own links in this one", () => {
    renderFooter();
    for (const link of screen.getAllByRole("link")) {
      const outside = (link.getAttribute("href") ?? "").startsWith("http");
      if (outside) {
        expect(link).toHaveAttribute("target", "_blank");
        expect(link).toHaveAttribute("rel", "noopener noreferrer");
      } else {
        expect(link).not.toHaveAttribute("target");
      }
    }
  });

  it("names no music profile and not the research site", () => {
    const { container } = renderFooter();
    expect(container.innerHTML).not.toMatch(
      /spotify|soundcloud|youtube|instagram|research\.zachscheffler|Music Research/i,
    );
  });

  it("stays a footer with no navigation landmark inside it", () => {
    // The tool pages' tests find the CV link by looking inside <nav>. A second
    // CV link inside a second <nav> would make that lookup match two links.
    const { container } = renderFooter();
    expect(container.querySelector("footer")).not.toBeNull();
    expect(container.querySelector("footer nav")).toBeNull();
  });

  it("says where he is, in the words the rest of the site uses", () => {
    renderFooter();
    expect(screen.getByRole("contentinfo")).toHaveTextContent(POSITIONING.location);
  });
});
