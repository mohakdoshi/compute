/* ============================================================
   COMPUTE TERMINAL — SNAPSHOT DATASET
   Every value carries { asOf, source:{ name, url } }.
   Live data (CoinGecko tokens, RSS feeds, optional Vast.ai /
   Stooq) is fetched in app.js and labeled LIVE at runtime.
   To update: edit values here, bump asOf, keep the source URL.
   ============================================================ */

const SRC = {
  runpod:      { name: "RunPod pricing",            url: "https://www.runpod.io/pricing" },
  lambda:      { name: "Lambda pricing",            url: "https://lambda.ai/service/gpu-cloud" },
  vast:        { name: "Vast.ai",                   url: "https://vast.ai/pricing" },
  spheron:     { name: "Spheron blog",              url: "https://www.spheron.network/blog/gpu-cloud-pricing-comparison-2026/" },
  sfcompute:   { name: "SF Compute /prices",        url: "https://sfcompute.com/prices" },
  intuition:   { name: "IntuitionLabs compilation", url: "https://intuitionlabs.ai" },
  computeex:   { name: "Compute Exchange blog",     url: "https://compute.exchange/blogs/reserved-gpus-march-20206" },
  computeexug: { name: "Compute Exchange used-GPU", url: "https://compute.exchange/hardware-market/used-gpus" },
  sd:          { name: "Silicon Data",              url: "https://www.silicondata.com" },
  sdblog:      { name: "Silicon Data blog",         url: "https://www.silicondata.com/blog/building-a-robust-gpu-index" },
  ornn:        { name: "Ornn",                      url: "https://www.ornn.trade" },
  ornnmeth:    { name: "Ornn index methodology",    url: "https://ornn.trade/docs/ornn_index.pdf" },
  kalshi:      { name: "Kalshi H100 market",        url: "https://kalshi.com/markets/kxh100mon/h100-monthly-price" },
  semian:      { name: "SemiAnalysis",              url: "https://newsletter.semianalysis.com/p/the-great-gpu-shortage-rental-capacity" },
  trendforce1: { name: "TrendForce 2026-06-01",     url: "https://www.trendforce.com/presscenter/news/20260601-13070.html" },
  trendforce2: { name: "TrendForce 2026-03-31",     url: "https://www.trendforce.com/presscenter/news/20260331-12995.html" },
  cme:         { name: "CME press 2026-05-12",      url: "https://www.cmegroup.com/media-room/press-releases/2026/5/12/cme_group_and_silicondatapartnertolaunchfirstcomputefutures.html" },
  ice:         { name: "ICE press 2026-05-19",      url: "https://ir.theice.com/press/news-details/2026/ICE-and-Ornn-to-Launch-GPU-Compute-Futures-Contracts/default.aspx" },
  architect:   { name: "Architect AX (PRNewswire 2026-01-21)", url: "https://www.architect.co" },
  polymkt:     { name: "Polymarket PR 2026-06-02",  url: "https://www.prnewswire.com/news-releases/polymarket-closes-first-institutional-block-trade-on-a-gpu-instrument-302787854.html" },
  cnbcblock:   { name: "CNBC 2026-06-02",           url: "https://www.cnbc.com/2026/06/02/polymarket-closes-first-block-trade-in-push-for-institutional-adoption.html" },
  nvda:        { name: "NVIDIA Q4 FY26 press",      url: "https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-fourth-quarter-and-fiscal-2026" },
  yfcapex:     { name: "Yahoo Finance capex roundup", url: "https://finance.yahoo.com/sectors/technology/article/meta-microsoft-amazon-and-alphabet-are-about-to-spend-a-shocking-amount-of-money-to-dominate-the-ai-era-115359575.html" },
  cnbcopenai:  { name: "CNBC 2026-02-20",           url: "https://www.cnbc.com/2026/02/20/openai-resets-spend-expectations-targets-around-600-billion-by-2030.html" },
  goldman:     { name: "Goldman Sachs insights",    url: "https://www.goldmansachs.com/insights/articles/tracking-trillions-the-assumptions-shaping-scale-of-the-ai-build-out" },
  axios:       { name: "Axios 2026-07-06",          url: "https://www.axios.com/2026/07/06/ornn-gpu-compute-commodity" },
  getdeploy:   { name: "getdeploying B200",         url: "https://getdeploying.com/gpus/nvidia-b200" },
  hedgineer:   { name: "The Hedgineer Podcast S3E8", url: "https://www.youtube.com/watch?v=b5T2d3Bbbm0" },
};

/* ---------- SPOT BOARD (USD per GPU-hour, on-demand unless noted) ---------- */
const SPOT_BOARD = {
  asOfDefault: "2026-07-06",
  rows: [
    { provider: "RunPod (Secure)",   cls: "neocloud", asOf: "2026-07-06", src: SRC.runpod,
      prices: { "RTX 4090": 0.69, "RTX 5090": 0.99, "A100 SXM": 1.49, "H100 PCIe": 2.89, "H100 SXM": 3.29, "H200": 4.39, "B200": 5.89, "B300": 7.39 } },
    { provider: "RunPod (Community)", cls: "marketplace", asOf: "2026-07-06", src: SRC.runpod,
      prices: { "H100 PCIe": 1.99 } },
    { provider: "Lambda",            cls: "neocloud", asOf: "2026-07-06", src: SRC.lambda,
      prices: { "A100 SXM": 1.99, "H100 SXM": 3.99, "B200": 6.99 } },
    { provider: "Vast.ai (mkt avg)", cls: "marketplace", asOf: "2026-07-06", src: SRC.vast,
      prices: { "H100 SXM": 1.87 } },
    { provider: "Spheron",           cls: "marketplace", asOf: "2026-05-31", src: SRC.spheron,
      prices: { "A100 SXM": 1.07, "H100 SXM": 2.50 } },
    { provider: "Spheron (spot)",    cls: "spot", asOf: "2026-05-31", src: SRC.spheron,
      prices: { "A100 SXM": 0.60, "H100 SXM": 1.03 } },
    { provider: "SF Compute (mkt)",  cls: "orderbook", asOf: "2026-07-12", src: SRC.sfcompute,
      prices: { "H100 SXM": 1.30 } },
    { provider: "AWS (P5)",          cls: "hyperscaler", asOf: "2026-06-30", src: SRC.intuition,
      prices: { "H100 SXM": 3.90 } },
    { provider: "Azure (NC H100 v5)", cls: "hyperscaler", asOf: "2026-06-30", src: SRC.intuition,
      prices: { "H100 SXM": 6.98 } },
    { provider: "Google Cloud (A3)", cls: "hyperscaler", asOf: "2026-06-30", src: SRC.intuition,
      prices: { "H100 SXM": 3.00 } },
    { provider: "Oracle (bare metal)", cls: "hyperscaler", asOf: "2026-06-30", src: SRC.intuition,
      prices: { "H100 SXM": 10.00 } },
    { provider: "CoreWeave",         cls: "neocloud", asOf: "2026-06-30", src: SRC.intuition,
      prices: { "H100 SXM": 6.16 } },
    { provider: "Paperspace",        cls: "neocloud", asOf: "2026-06-30", src: SRC.intuition,
      prices: { "H100 SXM": 5.95 } },
  ],
  gpus: ["RTX 4090", "RTX 5090", "A100 SXM", "H100 PCIe", "H100 SXM", "H200", "B200", "B300"],
};

/* ---------- RESERVED / AUCTION (Compute Exchange, March 2026) ---------- */
const RESERVED = {
  asOf: "2026-03-31", src: SRC.computeex,
  rows: [
    { gpu: "H100", lo: 1.07, median: 5.52, hi: 10.14 },
    { gpu: "H200", lo: 1.85, median: 5.82, hi: 10.79 },
    { gpu: "B200", lo: 2.65, median: 9.10, hi: 10.92 },
  ],
};

/* ---------- USED HARDWARE (per card, USD) ---------- */
const USED_HW = {
  asOf: "2026-03-31", src: SRC.computeexug,
  rows: [
    { item: "H100 80GB — new",         lo: 25000, hi: 40000 },
    { item: "H100 80GB — refurbished", lo: 21000, hi: 34000 },
    { item: "H100 80GB — used",        lo: 15000, hi: 28000 },
  ],
};

/* ---------- INDICES ---------- */
const INDICES = [
  { code: "SDH100RT", name: "Silicon Data H100 Rental Index", unit: "USD/GPU-hr",
    last: 2.20, asOf: "2026-01-06", src: SRC.sd, bbg: "SDH100RT Index",
    note: "Latest publicly disclosed print. Live values are Bloomberg/Refinitiv-distributed (paywalled).",
    series: [
      { d: "2025-05-27", v: 2.37 }, { d: "2025-08-15", v: 2.24 },
      { d: "2025-09-15", v: 2.13 }, { d: "2025-10-15", v: 2.16 },
      { d: "2025-12-09", v: 2.00 }, { d: "2026-01-06", v: 2.20 },
    ] },
  { code: "SDB200RT", name: "Silicon Data B200 Rental Index", unit: "USD/GPU-hr",
    last: 5.48, asOf: "2026-03-30", src: SRC.sd, bbg: "SDB200RT Index",
    note: "+24.4% Jan 1 → Mar 30, 2026. Peak 6.11 on Mar 25. Later Carmen Li post cites 4.30 → 5.16 YTD.",
    series: [
      { d: "2026-01-01", v: 4.40 }, { d: "2026-01-11", v: 4.29 },
      { d: "2026-03-25", v: 6.11 }, { d: "2026-03-28", v: 6.08 },
      { d: "2026-03-30", v: 5.48 },
    ] },
  { code: "OCPI-H100", name: "Ornn Compute Price Index — H100", unit: "USD/GPU-hr",
    last: 1.70, asOf: "2026-02-15", src: SRC.kalshi, bbg: "Bloomberg Terminal",
    note: "Transaction-only (printed trades). Value cited in Kalshi market launch coverage; live series on dashboard.ornnai.com / Bloomberg.",
    series: [] },
  { code: "SA-H100-1Y", name: "SemiAnalysis H100 1-Year Contract", unit: "USD/GPU-hr",
    last: 2.35, asOf: "2026-03-31", src: SRC.semian, bbg: "—",
    note: "1-yr contract rate climbed ~40% from ~$1.70 (Oct 2025) to ~$2.35 (Mar 2026); some H100 contracts renewed 4 years to 2028.",
    series: [
      { d: "2025-10-15", v: 1.70 }, { d: "2026-01-31", v: 2.00 },
      { d: "2026-02-25", v: 2.30 }, { d: "2026-03-31", v: 2.35 },
    ] },
];

/* ---------- H100 HISTORY (blended, sourced points) ---------- */
const H100_HISTORY = {
  title: "H100 rental — the round trip (2023 → 2026)",
  note: "Blended, sourced observations. Not a continuous index — points from named sources only.",
  points: [
    { d: "2023-06-30", v: 8.00,  label: "Scarcity era $7–10 (majors >$12)", src: SRC.intuition },
    { d: "2024-11-30", v: 2.00,  label: "Supply recovery, marketplaces ~$2", src: SRC.intuition },
    { d: "2025-05-27", v: 2.37,  label: "SDH100RT launch print", src: SRC.sd },
    { d: "2025-12-09", v: 2.00,  label: "SDH100RT low", src: SRC.sd },
    { d: "2026-01-06", v: 2.20,  label: "SDH100RT +10% in 4 weeks", src: SRC.sd },
    { d: "2026-07-06", v: 3.29,  label: "RunPod Secure H100 SXM", src: SRC.runpod },
  ],
};

/* ---------- OBSERVED TERM STRUCTURE (honest: points, not a curve) ---------- */
const TERM_STRUCTURE = {
  asOf: "2026-07-09",
  note: "No exchange-published forward curve exists yet. These are observed market points across tenors — the raw material a curve will be built from.",
  points: [
    { tenor: "Spot (order book)", v: 1.30, src: SRC.sfcompute,  d: "2026-07-12", detail: "SF Compute H100 from $1.30" },
    { tenor: "Spot (marketplace)", v: 1.87, src: SRC.vast,      d: "2026-07-06", detail: "Vast.ai H100 market avg" },
    { tenor: "On-demand (neocloud)", v: 3.29, src: SRC.runpod,  d: "2026-07-06", detail: "RunPod Secure H100 SXM" },
    { tenor: "On-demand (hyperscaler)", v: 6.98, src: SRC.intuition, d: "2026-06-30", detail: "Azure NC H100 v5" },
    { tenor: "1-yr contract", v: 2.35, src: SRC.semian,         d: "2026-03-31", detail: "SemiAnalysis 1-yr index" },
    { tenor: "Reserved median", v: 5.52, src: SRC.computeex,    d: "2026-03-31", detail: "Compute Exchange auctions" },
  ],
};

/* ---------- DRAM / MEMORY ---------- */
const DRAM = {
  src1: SRC.trendforce1, src2: SRC.trendforce2,
  rows: [
    { metric: "1Q26 conventional DRAM contract, QoQ", value: "+93–98%", asOf: "2026-06-01", src: SRC.trendforce1 },
    { metric: "1Q26 DRAM industry revenue", value: "$97B (+81% QoQ)", asOf: "2026-06-01", src: SRC.trendforce1 },
    { metric: "2Q26 DRAM contract, projected QoQ", value: "+58–63%", asOf: "2026-03-31", src: SRC.trendforce2 },
    { metric: "2Q26 NAND contract, projected QoQ", value: "+70–75%", asOf: "2026-03-31", src: SRC.trendforce2 },
  ],
};

/* ---------- DERIVATIVES STATUS BOARD ---------- */
const DERIVATIVES = [
  { product: "CME × Silicon Data compute futures", stage: "PENDING", date: "Announced 2026-05-12",
    detail: "Cash-settled vs Silicon Data GPU rental indices. Filed with CFTC; classified under Energy → Power. No public specs (size / tick / months) yet.", src: SRC.cme },
  { product: "ICE × Ornn GPU futures suite", stage: "PENDING", date: "Announced 2026-05-19",
    detail: "USD, cash-settled vs OCPI (H100/H200/B200/RTX 5090). Transaction-only index. Averaging-style settlement per coverage.", src: SRC.ice },
  { product: "Architect AX — GPU & DRAM perpetuals", stage: "PLANNED", date: "Announced 2026-01-21",
    detail: "Bermuda-regulated perps exchange (founder Brett Harrison). Ornn data; USD or stablecoin collateral. Equities/FX perps live since late 2025.", src: SRC.architect },
  { product: "Kalshi — H100 monthly price markets", stage: "LIVE", date: "Live since early 2026",
    detail: "CFTC-regulated event contracts on NVIDIA H100 price; resolves against Ornn dashboard.", src: SRC.kalshi },
  { product: "Polymarket — institutional GPU block", stage: "EXECUTED", date: "2026-06-02",
    detail: "First institutional on-chain GPU block: FalconX ↔ AneraLabs, six figures, settled vs OCPI, recorded on Polygon.", src: SRC.polymkt },
  { product: "Ornn bilateral swaps (de minimis)", stage: "LIVE", date: "First swap Dec 2025",
    detail: "Operating under de minimis exemption while listed contracts await approval. $33M seed led by a16z crypto (June 2026). Index on Bloomberg.", src: SRC.axios },
  { product: "Compute Exchange auctions", stage: "LIVE", date: "First auction 2025-02-25",
    detail: "DRW-backed physical capacity auctions; $1B+ supply facilitated. Publishes periodic price snapshots.", src: SRC.computeex },
];

/* ---------- TIMELINE ---------- */
const TIMELINE = [
  { d: "2025-05-27", t: "SDH100RT launches on Bloomberg at $2.37", src: SRC.sd },
  { d: "2025-10-11", t: "Ornn publishes H100 index methodology (order-book, liquidity-weighted)", src: SRC.ornnmeth },
  { d: "2025-11-01", t: "Architect AX launches (equities & FX perpetuals)", src: SRC.architect },
  { d: "2025-12-15", t: "Ornn executes first cleared-price compute swap", src: SRC.ornn },
  { d: "2026-01-21", t: "Architect + Ornn announce GPU & DRAM perpetual futures", src: SRC.architect },
  { d: "2026-05-12", t: "CME Group + Silicon Data announce first compute futures", src: SRC.cme },
  { d: "2026-05-19", t: "ICE + Ornn announce GPU compute futures suite", src: SRC.ice },
  { d: "2026-06-02", t: "Polymarket: FalconX ↔ AneraLabs GPU block trade settles vs OCPI", src: SRC.polymkt },
  { d: "2026-06-24", t: "Ornn confirms $33M seed led by a16z crypto", src: SRC.axios },
];

/* ---------- MACRO ---------- */
const MACRO = [
  { metric: "NVIDIA Data Center revenue, Q4 FY26", value: "$62.3B", delta: "+75% YoY", asOf: "2026-02-25", src: SRC.nvda },
  { metric: "NVIDIA full-year FY26 revenue", value: "$215.9B", delta: "+65% YoY", asOf: "2026-02-25", src: SRC.nvda },
  { metric: "Hyperscaler capex, 2026E combined", value: "~$725B", delta: "+77% vs 2025", asOf: "2026-02-15", src: SRC.yfcapex },
  { metric: "Goldman: compute + power + DC, 2026–31", value: "~$7.6T", delta: "cumulative", asOf: "2026-06-30", src: SRC.goldman },
  { metric: "OpenAI compute target by 2030", value: "~$600B", delta: "reset from $1.4T commitments", asOf: "2026-02-20", src: SRC.cnbcopenai },
];

const CAPEX_2026 = {
  asOf: "2026-02-15", src: SRC.yfcapex,
  note: "2026 guidance midpoints where ranges given.",
  rows: [
    { co: "Amazon", v: 200 }, { co: "Microsoft", v: 190 },
    { co: "Google", v: 180 }, { co: "Meta", v: 135 },
  ],
};

/* ---------- EQUITY WATCHLIST (tickers only; quotes fetched live or linked) ---------- */
const EQUITIES = [
  { group: "Semis", tickers: ["NVDA", "AMD", "AVGO", "MRVL", "TSM", "SMCI"] },
  { group: "Neoclouds & DC", tickers: ["CRWV", "NBIS", "IREN", "APLD", "WULF", "CIFR", "HUT", "GLXY"] },
  { group: "Hyperscalers", tickers: ["MSFT", "GOOGL", "META", "AMZN", "ORCL"] },
  { group: "Infra & REITs", tickers: ["VRT", "ANET", "EQIX", "DLR"] },
  { group: "Power", tickers: ["CEG", "VST", "TLN", "NRG"] },
  { group: "HK-listed", tickers: ["0981.HK"] },
];

/* ---------- DePIN TOKENS (CoinGecko ids — fetched LIVE in app.js) ---------- */
const TOKENS = [
  { id: "render-token",  sym: "RENDER", name: "Render" },
  { id: "akash-network", sym: "AKT",    name: "Akash" },
  { id: "aethir",        sym: "ATH",    name: "Aethir" },
  { id: "io-net",        sym: "IO",     name: "io.net" },
  { id: "bittensor",     sym: "TAO",    name: "Bittensor" },
];

/* ---------- NEWS & VIDEO FEEDS (via rss2json in app.js) ---------- */
const FEEDS = [
  { key: "gnews-compute", label: "News: \"compute futures\"", type: "news",
    url: "https://news.google.com/rss/search?q=%22compute%20futures%22&hl=en-US&gl=US&ceid=US:en" },
  { key: "gnews-gpufut",  label: "News: \"GPU futures\"", type: "news",
    url: "https://news.google.com/rss/search?q=%22GPU%20futures%22&hl=en-US&gl=US&ceid=US:en" },
  { key: "gnews-commod",  label: "News: compute commodity", type: "news",
    url: "https://news.google.com/rss/search?q=compute%20commodity%20GPU&hl=en-US&gl=US&ceid=US:en" },
  { key: "semianalysis",  label: "SemiAnalysis", type: "news",
    url: "https://semianalysis.substack.com/feed" },
  { key: "register",      label: "The Register", type: "news",
    url: "https://www.theregister.com/headlines.atom" },
  { key: "tomshw",        label: "Tom's Hardware", type: "news",
    url: "https://www.tomshardware.com/feeds/all" },
  { key: "yt-hedgineer",  label: "YouTube: The Hedgineer Podcast", type: "video",
    url: "https://www.youtube.com/feeds/videos.xml?channel_id=UCbulCxi0-MPPw5mHLLlN0Pg" },
];

/* ---------- EDUCATION LAYER ---------- */
const GLOSSARY = [
  ["Cash settlement", "Settling a contract in money against a published index — no physical GPUs change hands. Both CME and ICE compute futures are cash-settled."],
  ["Basis", "The gap between your hedge's reference price (the index) and your actual exposure (your specific chip, region, contract term). Compute's heterogeneity makes basis the central risk."],
  ["Contango / backwardation", "Forward prices above spot (contango) or below spot (backwardation). GPU carry costs and obsolescence argue for backwardation; scarcity has pushed near-term rates up instead. No published curve settles the question yet."],
  ["Perpetual future", "A futures-like contract with no expiry, tethered to spot by periodic funding payments between longs and shorts. Architect AX is bringing this structure to GPU and DRAM prices."],
  ["Asian-style settlement", "Settling on the average of daily index values over a window rather than one expiry print — fits a commodity consumed continuously. Reported for the ICE/Ornn design."],
  ["De minimis exemption", "A regulatory allowance letting a small-scale operation run swaps without full registration — how Ornn operates while listed contracts await approval."],
  ["Neocloud", "A specialist GPU cloud (CoreWeave, Lambda, Crusoe, Nebius, IREN): the closest thing compute has to a 'producer', and the missing natural seller of forward compute."],
  ["DePIN", "Decentralized Physical Infrastructure Network — token-incentivized networks renting real GPUs (Render, Akash, Aethir, io.net)."],
  ["Combinatorial auction", "An auction where bidders bid on packages ('512 H100s, same site, same window — or nothing') and an optimizer clears everything simultaneously. Proposed as the honest market structure for compute (OneChronos / Hedgineer S3E8)."],
  ["LIBOR vs SOFR problem", "Survey-built benchmarks (LIBOR-like) are manipulable; transaction-built ones (SOFR-like) are robust. Silicon Data aggregates listings (survey-flavored); Ornn uses printed transactions only (SOFR-flavored)."],
  ["Take-or-pay", "A contract obliging the buyer to pay for committed capacity whether used or not — the structure behind the giant AI-lab compute deals, economically a forward."],
  ["Token (inference)", "The unit of useful AI work. The market may ultimately price tokens, not GPU-hours — Silicon Data already runs a token-expenditure index (SDLLMTK)."],
];

const MISSING_PIECES = [
  ["No natural seller", "Everyone wants to buy forward compute; supply-constrained neoclouds prefer selling spot. Without hedging sellers, futures risk becoming one-way speculation — the Enron bandwidth failure mode."],
  ["No standard grade", "There is no WTI-of-compute. 50+ H100 configurations; interconnect, region, SLA and term all change the product. Every hedge leaks basis."],
  ["No delivery mechanism", "Compute can't be stored or shipped; nothing anchors futures to physical reality. No tamper-proof 'compute meter' exists."],
  ["Immature benchmarks", "Young competing indices, partly proprietary methods, one restatement (Silicon Data, Dec 2025), no consolidated tape, no post-LIBOR governance regime."],
  ["No financing layer", "Hundreds of billions in GPU-collateralized debt with no agreed residual-value curve, no used-GPU forward market, no ratings framework, no insurance."],
  ["No secondary market for capacity deals", "The $100B+ take-or-pay agreements are bilateral and illiquid — no clearing, no novation, no resale."],
  ["Possibly the wrong unit", "Buyers want tokens of inference, not GPU-hours. A trusted token benchmark could leapfrog the GPU-hour market entirely."],
  ["Power not integrated", "Power is the binding constraint, yet no instrument links compute prices to electricity cost. The compute-power bridge is the biggest white space."],
  ["No regional structure", "No regional benchmarks, no tradable geography basis, and a China market that will develop as a separate, walled complex."],
];

const PEOPLE = [
  ["Carmen Li", "Founder/CEO, Silicon Data (SDH100RT). Ex-Bloomberg data; DRW & Jump-backed."],
  ["Kush Bavaria", "Co-founder/CEO, Ornn (OCPI). ICE partner; index resolves Kalshi's H100 markets."],
  ["Don Wilson", "Founder, DRW. Backs Silicon Data & Compute Exchange. 'Compute will become the largest commodity in the world.'"],
  ["Terry Duffy", "Chairman/CEO, CME Group. 'Compute is the new oil of the 21st century.'"],
  ["Brett Harrison", "Founder, Architect (AX perps). Ex-president FTX US."],
  ["Evan Conrad", "Co-founder, SF Compute — spot order book; 'build the spot index first, then a future.'"],
  ["Kelly Littlepage", "Co-founder/CEO OneChronos. Combinatorial-auction critique of cash-settled compute futures (Hedgineer S3E8)."],
  ["Tim Kelly", "Founder, BitOoda — OTC brokerage building compute derivatives; convener, Commission on AI Compute."],
];
