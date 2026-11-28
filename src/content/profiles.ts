/**
 * Public profile URLs — the one place any of these strings live.
 *
 * This used to sit in content/work.ts, which also holds WORK_EMBEDS and the
 * full Global Pulse track credits. That was fine while only the JSON-LD read
 * it, and stopped being fine the moment Navbar and Footer did: both render in
 * the app shell, so importing work.ts for six URLs pulled every embed
 * description and credit line into the entry chunk of every route. Measured at
 * +1.2 KB gzip on the initial graph before this split.
 *
 * There are two lists. PROFESSIONAL_PROFILES is the pair a hiring reader
 * checks. It is all the bar at the top and the footer show (through
 * content/siteNav.ts), and the contact section, the CV and the person data
 * stamped on / and /cv read it too. ARTIST_PROFILES adds the music profiles to
 * that pair; only the music page's structured data reads those.
 */
export const PROFESSIONAL_PROFILES = {
  linkedin: "https://www.linkedin.com/in/zscheff/",
  github: "https://github.com/ColonelKernel",
};

export const ARTIST_PROFILES = {
  spotify: "https://open.spotify.com/artist/3np4vEs0UOE5zFEXmFEc9L",
  soundcloud: "https://soundcloud.com/streetcarscandal",
  youtube: "https://www.youtube.com/@ColonelKernel22",
  instagram: "https://www.instagram.com/streetcarscandal/",
  ...PROFESSIONAL_PROFILES,
};
