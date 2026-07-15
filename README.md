# COMPUTE TERMINAL

A Bloomberg-style terminal for the **compute commodity derivatives market** — GPU spot prices, benchmark indices, observed term structure, derivatives status, the compute equity/token complex, live news + video feeds, and a full education layer.

**Static site. No backend. No keys. No tracking.** Upload to GitHub, enable Pages, done.

## The honesty rule

Every number on screen is one of two things:

- **LIVE** — fetched client-side at view time from a named free API (CoinGecko for DePIN tokens, rss2json for news/YouTube feeds, optional best-effort Vast.ai and Stooq quotes), stamped with fetch time.
- **SNAPSHOT** — a verified value carrying its **as-of date** and a **clickable link to the primary source** (CME/ICE press releases, Silicon Data, Ornn/Kalshi, TrendForce, NVIDIA earnings, Compute Exchange, RunPod/Lambda pricing pages, SemiAnalysis, CNBC, Goldman).

Nothing is simulated. Failed live fetches degrade to an explicit "unavailable" message with a link to the source — they never fall back to fake numbers. Bloomberg-paywalled index series (SDH100RT, SDB200RT, OCPI) show only publicly disclosed prints. CME and ICE compute futures are shown as **PENDING** because, as of the build date, they are not trading.

## Deploy to GitHub Pages (2 minutes)

1. Create a new repository and upload these files (keep the `assets/` folder structure).
2. Repo **Settings → Pages → Source: Deploy from a branch → main / root → Save**.
3. Your terminal is live at `https://<username>.github.io/<repo>/`.

Works locally too — just open `index.html` in a browser (live fetches need internet; the snapshot layer works fully offline).

## Layout

| Key | Tab | Contents |
|---|---|---|
| 1 | OVERVIEW | Stat cards, H100 2023→2026 chart, derivatives mini-board, macro board |
| 2 | SPOT | Provider × GPU price matrix, reserved/auction clears, used-H100 hardware |
| 3 | INDICES | SDH100RT / SDB200RT / OCPI / SemiAnalysis 1-yr, B200 chart, on-demand vs contract decoupling, DRAM squeeze |
| 4 | CURVE | Observed H100 term-structure points + the contango/backwardation question, honestly framed |
| 5 | DERIVATIVES | Full instrument status board (CME, ICE, AX, Kalshi, Polymarket, Ornn, Compute Exchange), verified timeline, LIBOR-vs-SOFR benchmark explainer |
| 6 | EQUITIES+TOKENS | Live DePIN token quotes (CoinGecko), compute-complex watchlist with optional live Stooq quotes, 2026 capex chart |
| 7 | NEWS+VIDEO | Live RSS: Google News queries, SemiAnalysis, The Register, Tom's Hardware + The Hedgineer Podcast YouTube feed |
| 8 | LEARN | Market-in-one-paragraph, glossary, the nine missing pieces, people to track |

Keyboard `1`–`8` switches tabs. Hover the ticker to pause it. Every source chip opens the original document.

## Updating snapshot data

All snapshots live in **`assets/data.js`**, each as `{ value, asOf, src }`. To update:

1. Check the linked source (each entry's `src.url`).
2. Edit the value, bump `asOf` to the date you verified it.
3. Commit. That's it — no build step.

The highest-value things to watch for: **CME/ICE contract specs and launch dates** (turns the PENDING rows into a live futures board), any **public tier** from Silicon Data or Ornn (turns index snapshots semi-live), and new **TrendForce/SemiAnalysis prints**.

## Live API notes & limits

| Source | Endpoint | Limits / caveats |
|---|---|---|
| CoinGecko | `api.coingecko.com/api/v3/simple/price` | Free, keyless, CORS-open. ~10–30 calls/min — cached per session. |
| rss2json | `api.rss2json.com/v1/api.json?rss_url=` | Free tier ~10k req/day. Feeds cached per session. |
| Vast.ai (optional) | `console.vast.ai/api/v0/bundles/` | Public offers endpoint; may be CORS-blocked in browsers — button degrades honestly. |
| Stooq (optional) | `stooq.com/q/l/` CSV via allorigins proxy | Unofficial free path; proxy has no SLA. Failure = tickers link out, nothing faked. |

## Disclaimer

Educational reference, not investment advice. Data can be revised by its sources — verify against the linked originals before relying on any figure. Built July 2026; the market this tracks is moving fast.
