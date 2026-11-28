import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";

import About from "./About";

/**
 * About is one paragraph, and its last sentence is the only way from the home
 * page to the music, the instruments and the project list. The owner asked
 * for those pages to stay on the site, out of the navigation, behind one
 * clause, so the three links are pinned here.
 */
const renderAbout = () =>
  render(
    <MemoryRouter>
      <About />
    </MemoryRouter>,
  );

describe("About", () => {
  it("is the section the navigation links to, and it is one paragraph", () => {
    const { container } = renderAbout();
    const section = container.querySelector("section#about");
    expect(section).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "About" })).toBeInTheDocument();
    expect(section?.querySelectorAll("p")).toHaveLength(1);
  });

  it("says how the policy work led to the software", () => {
    const { container } = renderAbout();
    expect(container).toHaveTextContent("I came to data work through public policy");
    expect(container).toHaveTextContent("World Bank");
    expect(container).toHaveTextContent("NORC");
    expect(container).toHaveTextContent("deciding what a number means before trusting it");
  });

  it("keeps the music to its last sentence, with the three links out", () => {
    const { container } = renderAbout();
    const text = container.querySelector("p")?.textContent ?? "";
    const sentences = text.split(/(?<=\.)\s+/);
    const withMusic = sentences.filter((sentence) => /music|instruments/i.test(sentence));
    expect(withMusic).toHaveLength(1);
    expect(withMusic[0]).toBe(sentences[sentences.length - 1]);

    expect(screen.getByRole("link", { name: "on its own page" })).toHaveAttribute(
      "href",
      ROUTE_META.work.path,
    );
    expect(screen.getByRole("link", { name: "browser instruments" })).toHaveAttribute(
      "href",
      ROUTE_META.toolsIndex.path,
    );
    // Exactly one: a browser test finds the project list by this name.
    expect(screen.getAllByRole("link", { name: /all projects/i })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "all projects" })).toHaveAttribute(
      "href",
      ROUTE_META.projects.path,
    );
  });

  it("ends with the CV and links nowhere else", () => {
    renderAbout();
    expect(screen.getByRole("link", { name: "Full CV" })).toHaveAttribute("href", ROUTE_META.cv.path);
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs.sort()).toEqual(
      [
        ROUTE_META.work.path,
        ROUTE_META.toolsIndex.path,
        ROUTE_META.projects.path,
        ROUTE_META.cv.path,
      ].sort(),
    );
  });
});
