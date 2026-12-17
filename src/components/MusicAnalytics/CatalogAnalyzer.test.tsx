import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke: (...args: unknown[]) => invoke(...args) } },
}));

import CatalogAnalyzer from "./CatalogAnalyzer";

/** What supabase-js hands back for a non-2xx: an error whose context is the Response. */
const httpError = (status: number, body: unknown) => ({
  data: null,
  error: Object.assign(new Error("Edge Function returned a non-2xx status code"), {
    context: new Response(JSON.stringify(body), { status }),
  }),
});

const run = () => {
  render(<CatalogAnalyzer artists={["Example Artist"]} data={[]} />);
  fireEvent.click(screen.getByRole("button", { name: "Run Analysis" }));
};

describe("CatalogAnalyzer", () => {
  beforeEach(() => invoke.mockReset());

  it("shows the function's own rate-limit message, and no memo", async () => {
    const message = "This demo allows 3 AI analyses per hour from each visitor, and you have used them.";
    invoke.mockResolvedValue(httpError(429, { error: message }));
    run();
    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.queryByText("Investment Summary")).not.toBeInTheDocument();
  });

  it("shows the limiter-unavailable message as given", async () => {
    invoke.mockResolvedValue(httpError(503, { error: "AI analysis is temporarily unavailable." }));
    run();
    expect(await screen.findByRole("alert")).toHaveTextContent("AI analysis is temporarily unavailable.");
  });

  it("falls back to a plain unavailable message, never canned analysis, when the body is unreadable", async () => {
    invoke.mockResolvedValue({ data: null, error: Object.assign(new Error("x"), { context: new Response("<html>", { status: 502 }) }) });
    run();
    expect(await screen.findByRole("alert")).toHaveTextContent("AI analysis unavailable. Please try again later.");
    expect(screen.queryByText("Investment Summary")).not.toBeInTheDocument();
  });

  it("sends a blank catalog size as unspecified", async () => {
    invoke.mockResolvedValue({ data: null, error: new Error("x") });
    render(<CatalogAnalyzer artists={["Example Artist"]} data={[]} />);
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Run Analysis" }));
    await screen.findByRole("alert");
    expect(invoke.mock.calls[0][1].body.catalogSize).toBeUndefined();
  });
});
