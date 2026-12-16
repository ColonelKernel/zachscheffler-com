/**
 * Single source of truth for every route's path, document title, and meta
 * description. App.tsx builds the router from this table, and each page
 * feeds its <RouteHead> from its entry here — paths and titles cannot
 * drift between the router and the page heads.
 *
 * Keep this module to one import, by relative path: positioning.ts, which has
 * no imports of its own. Three things load it: the Vite build plugins, through
 * the Vite config, where the "@/" alias does not resolve; the Playwright
 * suite, in Node, outside Vite; and the app, whose entry bundle takes in
 * everything this module imports.
 */

import { HOME_DESCRIPTION, HOME_TITLE } from "../content/positioning";

export interface AppRouteMeta {
  /** react-router path pattern; also the canonical path for real pages */
  path: string;
  title: string;
  description: string;
}

export const ROUTE_META = {
  home: {
    path: "/",
    // Both come from positioning.ts. index.html repeats them by hand, and
    // routeMeta.test.ts fails if the two differ, so the title a crawler reads
    // and the title the app sets are the same string.
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  toolsIndex: {
    path: "/tools",
    title: "Music Tools | Zach Scheffler",
    description:
      "Interactive music tools for rhythm, harmony, and theory: a world rhythm engine, harmony lab, rhythm map, circle of fifths, and Tonnetz — all playing in sync.",
  },
  rhythm: {
    path: "/tools/rhythm",
    title: "Rhythm Engine | Zach Scheffler",
    description:
      "Play and sequence rhythms from around the world — a rhythm atlas, browser, and step sequencer that stay in sync.",
  },
  harmony: {
    path: "/tools/harmony",
    title: "Harmony Lab | Zach Scheffler",
    description:
      "Visualize modes, build chord progressions, and practice with a metronome and theory references in one connected workspace.",
  },
  circle: {
    path: "/tools/circle",
    title: "Circle of Fifths | Zach Scheffler",
    description:
      "An interactive circle of fifths for exploring key relationships, connected to the full music tool system.",
  },
  tonnetz: {
    path: "/tools/tonnetz",
    title: "Tonnetz | Zach Scheffler",
    description:
      "An interactive Tonnetz for exploring harmonic space, playing in the same key and tempo as the rest of the music tools.",
  },
  musicAnalytics: {
    path: "/music-analytics",
    title: "Music Catalog Intelligence | Zach Scheffler",
    description:
      "Catalog analytics dashboard for music investment analysis: forecasting, risk scoring, and side-by-side comparison over a demonstration dataset derived from public Spotify popularity data.",
  },
  projects: {
    path: "/projects",
    title: "Projects | Zach Scheffler",
    description:
      "Transit data work first, then the music software I build: the World Transit Atlas, cross-DAW analysis, musical instruments, and agent-assisted audio. Public source and curated private demonstrations.",
  },
  // Key order here is load-bearing: build/stampRouteHeadsPlugin.ts zips it
  // against the lazy-import order in src/App.tsx, so this entry and the PAGES
  // entry must sit at the same ordinal position.
  autoharm: {
    path: "/projects/autoharm",
    title: "AutoHarm Case Study | Zach Scheffler",
    description:
      "How AutoHarm works: a four-corpus Markov blend and two JazzNet ONNX models running in the browser, playing live MIDI into a DAW — ported from a Max for Live device.",
  },
  catalogIntelligence: {
    path: "/projects/catalog-intelligence",
    title: "Music Catalog Intelligence: Case Study | Zach Scheffler",
    description:
      "How the catalog analytics platform works: a modeled Spotify dataset, a trailing-median rule for sparse buckets, a hand-weighted acquisition score, and the prediction interval's known limitation.",
  },
  transitAtlas: {
    path: "/projects/transit-atlas",
    title: "World Transit Atlas: Case Study | Zach Scheffler",
    description:
      "Rail ridership in 2025 against 2019 for 24 US systems, from the federal National Transit Database: the table, the method and the limits, and the cross-city result I dropped before publishing it. Part of the World Transit Atlas, a dataset of 201 metro, light-rail and tram systems.",
  },
  sessionState: {
    path: "/projects/session-state",
    title: "Session-State Analyzer: Case Study | Zach Scheffler",
    description:
      "How the session-state analyzer works: one canonical schema across four DAWs, partial observability as a first-class evidence tag, a reached-set compatibility profile, and a role classifier benchmarked against MedleyDB.",
  },
  audioAgents: {path: "/projects/audio-agents", title: "Agent-Assisted Audio Production | Zach Scheffler", description: "Useful agent control of audio software: inspect the system, validate a change, apply it deliberately, and keep a route back." },
  tonnetzMetro: {path: "/projects/tonnetzmetro", title: "TonnetzMetro | Zach Scheffler", description: "A sample library and old DAW projects become a navigable metro map over harmonic space, with uncertainty in the analysis kept visible." },
  groovePrediction: {path: "/projects/groove-prediction", title: "GroovePrediction | Zach Scheffler", description: "A shared TypeScript engine generates drum grooves for the browser and Max for Live, preserving velocity, microtiming, and repeatable performance controls." },
  abletonTools: {path: "/projects/ableton-tools", title: "Ableton Workflow Tools | Zach Scheffler", description: "Track cleanup, arrangement planning, delivery checks, and performance preparation, collected as one family of reviewable Live extensions." },
  jsfxForge: {path: "/projects/jsfx-forge", title: "JSFX Forge | Zach Scheffler", description: "Engineering JSFX effects into individual AU, VST3, and CLAP plugins. A technical case study; packaged effects are not offered for redistribution." },
  portfolioEngineering: {path: "/projects/portfolio-engineering", title: "Portfolio Engineering | Zach Scheffler", description: "A lightweight React portfolio with shared audio state, route metadata, a bundle budget, and accessibility checks across all twenty routes." },
  work: {
    path: "/work",
    title: "Work | Zach Scheffler",
    // Leads with the capability, not the postcode. This read "session
    // recordings for Valencia artists", which is what Google indexed and what
    // a recruiter searching the name saw — a local session résumé rather than
    // audio engineering depth. The Berklee Valencia credit stays on the page
    // itself, where it is a credential rather than an address.
    description:
      "Selected music and video work by Zach Scheffler: the Global Pulse EP, studio and live-session recording, mixing and video production, and releases as Streetcar Scandal.",
  },
  cv: {
    path: "/cv",
    title: "CV | Zach Scheffler",
    description:
      "Curriculum vitae for Zach Scheffler: more than five years of applied data work for the World Bank, USAID through NORC, and the Centers for Medicare & Medicaid Services through Rios Partners \u2014 selected engagements by client, the methods behind them, and the software.",
  },
  notFound: {
    path: "*",
    title: "Page Not Found | Zach Scheffler",
    description: "The page you are looking for does not exist or has moved.",
  },
} as const satisfies Record<string, AppRouteMeta>;

export type RouteKey = keyof typeof ROUTE_META;
