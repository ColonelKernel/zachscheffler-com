# Deploying the portfolio (zachscheffler.com)

The record of how the portfolio moved off Lovable onto Netlify, and the
checklist to repeat if it ever moves again. The move is done:
zachscheffler.com is served by Netlify from the `portfolio/rebuild` branch, and
the research dossier is served from `main` at research.zachscheffler.com.

## Why we moved

`ColonelKernel/zachscheffler-com` was originally created by Lovable — its
bot (`gpt-engineer-app[bot]`) authored much of the early history, and the
Lovable project two-way-syncs the **`main`** branch.

`main` was later slimmed into the **research dossier**
(`package.json` name: `zach-scheffler-research-dossier`). Lovable's project then
held the dossier, and the live site stayed the old portfolio only because
nobody had pressed Publish since that change. Pressing Publish in Lovable would
have put the dossier on zachscheffler.com.

The root problem: `main` could be the dossier or the Lovable-fed portfolio
source, not both. Giving the portfolio its own branch and its own host resolved
it.

- Portfolio source of truth: branch **`portfolio/rebuild`**
- Dossier: stays on `main`, deploys separately (→ research.zachscheffler.com)

## Host setup (Netlify)

Netlify is recommended over Cloudflare Pages **because DNS is at Google
Domains**: Netlify publishes an apex `A` record, so the domain stays put.
Cloudflare Pages only offers a CNAME target, which needs nameservers moved to
Cloudflare to work at an apex.

Add new site → Import an existing project → GitHub → `ColonelKernel/zachscheffler-com`
(the repository was private when this was written and is public now).

| Setting | Value |
| --- | --- |
| **Production branch** | **`portfolio/rebuild`** ⚠️ **not `main`** (`main` is the dossier) |
| Build command | `npm run build` |
| Publish directory | `dist` |
| `NODE_VERSION` | `22` (netlify.toml sets this; the UI value only matters if that file is removed) |

**Environment variables ARE required.** `.env` is untracked (gitignored), so
the build only sees what the host provides. Set both in Netlify → Site
configuration → Environment variables (scope: All; they are public values,
shipped verbatim in the JS bundle):

- `VITE_SUPABASE_URL` = `https://uqcjivqzilisngdwtdzl.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_hzOztH5IFInSeS1yIJnCNA_8LpEsKTD`

> This file previously listed `sb_publishable_k8udo0mt3Rem4VtHagQpsg_rHG6s1qV`,
> which disagreed with `.github/workflows/ci.yml` and
> `.github/workflows/supabase-keepalive.yml`. Resolved on 2026-09-21 by
> measuring rather than choosing: the key above is the one crawled out of the
> live production bundle (`/assets/client-*.js`), and a read-only REST ping
> returns `200` for it and `401 Unregistered API key` for the old one. The old
> value was not a stale-but-valid key — it is not registered to this project at
> all. `scripts/check-supabase-key.mjs` and `deployConfig.test.ts` now hold this
> file and both workflows to one string so they cannot diverge again.

Set 2026-08-03 and verified inlined in the live bundle.

The contact form these values were first set for is gone. It was removed on
2026-11-27 and the home page no longer talks to Supabase: contact is an email
link, LinkedIn and the CV PDF (`src/components/Contact.tsx`). The values are
still required, because `/music-analytics` builds its Supabase client from them
(`src/integrations/supabase/client.ts`) and that client throws when the URL is
missing. Without them the page's Acquisition and AI Insights tabs fail to mount
and show an error in their place.

**Free-tier pause:** Supabase pauses a free project that "does not receive
sufficient user database activity over the past week", and suggests "a few
user requests to the database each day" without publishing an exact threshold
([Supabase: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing)).
A paused project takes the edge functions behind those two tabs down until
someone restores it in the dashboard. Supabase emails the project owner about a
week before pausing and again when it pauses.

`.github/workflows/supabase-keepalive.yml` guards against this. GitHub runs the
copy on the repository's default branch, which is now `portfolio/rebuild`.

What went wrong in 2026: the job pinged once every 3 days with one request, and
passed on any non-5xx answer. The 4 October run got HTTP 200, and by 7 October
the hostname no longer resolved. Every scheduled run from then to 16 December
failed, and the failures only showed in the Actions tab, so the project stayed
paused for over two months. It was restored on 2026-12-16. No scheduled runs
appear between 28 November and 16 December either; the workflow's record was
updated on 15 December, which suggests it had been disabled, but that is not
confirmed.

The cause is inferred, not confirmed: about two requests a week is well under
"a few each day". It is also possible that a select which row-level security
filters down to `[]` counts for less than a read that returns rows. Supabase
does not document either point.

What the job does now (pinned by `build/deployConfig.test.ts`):

- Runs twice a day, every day (`17 6,18 * * *`), three requests per run. There
  is no day-of-month step, so month ends add no irregularity.
- Each request is `GET /rest/v1/contact_messages?select=id&limit=1` with the
  public publishable key: a SELECT that runs in Postgres as `anon`. Anything
  but HTTP 200 with a JSON array fails the run.
- A failed scheduled run opens an issue titled "Supabase keep-alive is
  failing", or comments on the open one. The next passing scheduled run closes
  it. This uses only the built-in `GITHUB_TOKEN` with `issues: write`. No
  service-role key or repository secret is involved.

If an issue opens and the log says the host does not resolve, restore the
project in the dashboard (free projects can be restored for up to a year), then
run the workflow by hand to confirm. If pauses recur even with the twice-daily
ping, the next step is a read against a table that `anon` can actually read.
That would need a migration in the live project, and the tables in
`supabase/migrations/` other than `contact_messages` are not deployed there.

Static-host config already lives in the repo:

- `public/_redirects` — three legacy 301s: `/groove-atlas`,
  `/groove-intelligence` and `/tools/map`, all to `/tools/rhythm`. Per-route
  rewrites are generated into `dist/_redirects` at build time by
  `build/stampRouteHeadsPlugin.ts`; there is deliberately no `/*` SPA
  catch-all — unknown paths get the generated `dist/404.html` with a real
  404 status.
- `public/_headers` — HSTS, `nosniff`, referrer-policy (parity with the old
  Lovable responses), immutable caching for fingerprinted `/assets`, and
  no-cache on `index.html`.

## Checks before a DNS change

These were run against the `*.netlify.app` address before the domain moved.
Repeat them against the new host's own address before moving the domain again,
and do not proceed until all pass:

- [ ] `/` renders: hero, selected work, About, contact
- [ ] Deep links load directly (not via in-app nav): `/cv`,
      `/projects/transit-atlas`, `/tools/rhythm`, `/tools/harmony`,
      `/tools/circle`, `/tools/tonnetz`, `/music-analytics`
- [ ] `/groove-atlas`, `/groove-intelligence` and `/tools/map` each answer 301
      to `/tools/rhythm` — proves `_redirects` works
- [ ] An unknown path (`/nope`) returns HTTP 404 and renders the in-app
      404 page (served from the generated `404.html` shell)
- [ ] Zero console errors on every route
- [ ] `/tools/rhythm` loads and a groove can be selected without the tab
      freezing (regression guard for the old `generatePattern` infinite loop)
- [ ] Audio: transport plays; switching tools doesn't leave audio running
- [ ] Contact: the email link, the LinkedIn link and the CV PDF all open.
      There is no form to submit
- [ ] `curl -sI` shows the `_headers` values

## DNS cutover (Google Domains)

The steps the move followed, kept in case the domain moves again. Only after
the checklist above is green.

1. Record the current values first (rollback): apex `A` → `185.158.133.1`.
2. Replace the apex `A` record with the value Netlify shows under
   Domains → Add custom domain (use Netlify's displayed record, not a
   remembered IP).
3. Point `www` at the Netlify target per their instructions.
4. Wait for propagation, then confirm:
   `curl -sI https://zachscheffler.com/` no longer reports Lovable's
   `x-deployment-id`, and `dig +short zachscheffler.com` no longer returns
   `185.158.133.1`.
5. Confirm HTTPS: Netlify must issue a cert for the apex + `www`.

**Rollback, at the time:** restore the apex `A` record to `185.158.133.1`. The
Lovable deployment was left untouched throughout, so it kept serving until DNS
moved. Today the rollback for a bad release is the previous deploy in Netlify.

## Edge functions

Three functions live in `supabase/functions/`, deployed to
`uqcjivqzilisngdwtdzl` (pinned in `supabase/config.toml`):

| Function | Used by | Secret |
| --- | --- | --- |
| `catalog-analyzer` | `/music-analytics` → AI Insights tab | `ANTHROPIC_API_KEY` |
| `groove-narrative` | nothing on the site now; the Groove Atlas page that called it is retired | `ANTHROPIC_API_KEY` |
| `lastfm-artist` | `/music-analytics` → Acquisition tab (artist enrichment) | `LASTFM_API_KEY` (optional) |

`catalog-analyzer` and `groove-narrative` call the Anthropic Messages API
directly (`npm:@anthropic-ai/sdk`, model `claude-opus-5`). They previously used
the Lovable AI gateway, which went away with the Lovable project and left both
endpoints returning 500.

Set the secret once, in the Supabase dashboard under **Edge Functions →
Secrets** (or `supabase secrets set ANTHROPIC_API_KEY=…`), then deploy:

```
supabase functions deploy catalog-analyzer groove-narrative
```

Without the secret both functions return **503** with an honest message rather
than failing opaquely, and the analytics memo shows the error. No other route
depends on either.

**State after the 2026-12-16 restore.** The project was paused from about
2026-10-07 to 2026-12-16 (DNS stopped resolving; the keep-alive had passed every
run through 2026-10-04 and failed every run after). Restoring it brought back
all three functions but none of their secrets, and the deployed
`catalog-analyzer` was still the pre-August build that asks for
`LOVABLE_API_KEY`. So after adding the secrets, `catalog-analyzer` has to be
redeployed from this repo; `lastfm-artist` does not. A function that answers
"… is not configured" with HTTP 500, rather than the 503 above, is the old build.

Keep a monthly spend limit on the Anthropic key as a backstop to the guard
below. `groove-narrative` uses the same key and has no guard; nothing on the
site calls it, so leave it undeployed (or delete it from the project) before
the key goes in.

### `catalog-analyzer` spend guard

Every `catalog-analyzer` call is a paid model call, and the site's publishable
key satisfies `verify_jwt`, so anyone can call it. Before it calls the model it
checks, in order (`supabase/functions/catalog-analyzer/guard.ts`):

| Check | Limit | Refusal |
| --- | --- | --- |
| Method | `POST` only | 405 |
| Body size | 2,048 bytes (declared and actual) | 413 |
| Fields | `artistName` 1–120 chars, no control characters; `genre` one of the page's nine; `catalogSize` whole number 1–100,000 or absent; `streamingData` an object (not an array) with streams 0–10¹³, growth −1,000 to 100,000, two labels of 1–40 chars | 400 |
| Per visitor | `PER_CLIENT_HOURLY_LIMIT` = **3 per UTC clock hour** per hashed IP | 429 + `Retry-After` |
| Site-wide | `GLOBAL_DAILY_LIMIT` = **50 per UTC day** | 429 + `Retry-After` |

The counts live in Postgres (`public.ai_quota_usage`, migration
`20261216120000_catalog_analyzer_rate_limit.sql`), so they hold across
edge-function isolates. The function calls `public.consume_ai_quota` with the
service-role key Supabase injects (`SUPABASE_SERVICE_ROLE_KEY`); it checks both
limits and counts the call under one advisory lock. The visitor key is a
SHA-256 of `RATE_LIMIT_SALT` + the IP (`cf-connecting-ip`, else the first
`x-forwarded-for` entry); no raw IP is stored. RLS is on with no policies, and
table and function privileges are revoked from `anon` and `authenticated`.

The guard **fails closed**: if the salt is missing or the quota call errors or
answers anything unexpected, the function returns **503** and makes no model
call. The page shows the function's message as given, never canned text.

The site-wide cap is the real spend bound. The per-visitor limit keys on the
IP the platform reports, so a caller rotating addresses can get past it, but
not past the daily cap. Worst case is about 50 calls a day at up to 4,096
output tokens each.

**Deploy steps** (from the repo root, with the CLI linked to
`uqcjivqzilisngdwtdzl`):

1. Apply the migration: `supabase db push` (or paste the migration file into
   the dashboard SQL editor). Check that `public.ai_quota_usage` exists and
   that the anon key cannot call `rpc/consume_ai_quota` (expect 401/404).
2. Set the salt once, a long random string kept only as a secret:
   `supabase secrets set RATE_LIMIT_SALT="$(openssl rand -hex 32)"`.
   Changing it later just resets every visitor's hourly count.
3. Set `ANTHROPIC_API_KEY` as above if it is not set.
4. Deploy: `supabase functions deploy catalog-analyzer`.
5. Smoke test from `/music-analytics` → AI Insights: one run returns a memo;
   the fourth run in the same hour shows the per-visitor limit message.

To change a limit, edit the constant in `guard.ts` and redeploy the function;
the SQL takes the limits as arguments. To see today's usage, run
`select * from public.ai_quota_usage order by window_start desc;` in the SQL
editor.

## Post-cutover cleanup

- [x] **Contact form / Supabase.** DONE 2026-08-03: repointed to the user's own
      project `uqcjivqzilisngdwtdzl` (option b) via the two Netlify env vars
      above. The `contact_messages` table + anon-insert RLS live there, and the
      `groove-narrative` / `lastfm-artist` edge functions were redeployed to it.
      Caveat: local `.env` may still point at the retired Lovable project
      `xvdskahnddnlvsfypcci` — update it by hand so /music-analytics reaches the
      live project locally. The form itself was removed on 2026-11-27, so the
      site no longer writes to `contact_messages`.
- [x] **Untrack `.env`** — done (`5eb23d4`); `.gitignore` covers it and Netlify
      carries the two `VITE_…` vars.
- [x] **Rotate the Supabase anon key.** Closed 2026-12-16 as not needed. The
      key that sat in the committed `.env` (history before `5eb23d4`) belongs
      to the retired Lovable project `xvdskahnddnlvsfypcci`, not to
      `uqcjivqzilisngdwtdzl`, and an anon key is public by design. The live
      site uses `uqcjivqzilisngdwtdzl`'s publishable key, which ships in the JS
      bundle on purpose; protection comes from RLS and the edge functions'
      own checks, not from hiding that key.
- [ ] **Retire Lovable.** DNS has moved, so the Lovable project no longer
      serves anything. Leave it alone or disconnect its GitHub sync so its bot
      can't write to `main`.
- [x] Point the dossier at `research.zachscheffler.com` (separate host + DNS).
      Checked 2026-11-27: both sites answer from Netlify.
