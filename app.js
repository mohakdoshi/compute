/* ============================================================
   COMPUTE TERMINAL — application logic
   Live fetchers: CoinGecko (tokens), rss2json (news/video),
   optional Vast.ai + Stooq (best-effort, honest fallbacks).
   Everything else renders from the sourced snapshots in data.js.
   ============================================================ */

"use strict";

/* ---------- helpers ---------- */
const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html !== undefined) n.innerHTML = html;
  return n;
};
const fmt = (n, d = 2) =>
  Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const srcChip = (src, asOf) =>
  `<a class="src" href="${src.url}" target="_blank" rel="noopener">${src.name}${asOf ? " · " + asOf : ""}</a>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- clock ---------- */
setInterval(() => {
  $("#clock").textContent = new Date().toISOString().slice(11, 19) + " UTC";
}, 1000);

/* ---------- tabs ---------- */
const tabs = ["mkt", "spot", "idx", "crv", "drv", "eqt", "nws", "edu"];
function activate(tab) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  document.querySelectorAll(".fkey").forEach((f) => f.classList.remove("active"));
  $("#tab-" + tab).classList.add("active");
  document.querySelector(`.fkey[data-tab="${tab}"]`).classList.add("active");
  if (tab === "nws" && !feedLoadedOnce) loadFeed(FEEDS[0].key);
}
document.querySelectorAll(".fkey").forEach((b) =>
  b.addEventListener("click", () => activate(b.dataset.tab))
);
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  const i = parseInt(e.key, 10);
  if (i >= 1 && i <= tabs.length) activate(tabs[i - 1]);
});

/* ---------- chart defaults (guarded: site must work if CDN fails) ---------- */
const HAS_CHART = typeof Chart !== "undefined";
if (HAS_CHART) {
  Chart.defaults.color = "#6b7686";
  Chart.defaults.borderColor = "#1c2532";
  Chart.defaults.font.family = "'IBM Plex Mono', monospace";
  Chart.defaults.font.size = 10.5;
}
const AMBER = "#ff9f1a", LIVEC = "#37c8ff", UP = "#2ee06f";
function chartOrFallback(canvas, config) {
  if (HAS_CHART) return new Chart(canvas, config);
  const box = canvas.parentElement;
  box.innerHTML = `<div class="feed-err">Chart library (cdnjs) unreachable from this network — the underlying sourced data is in the tables and in <b>assets/data.js</b>.</div>`;
  return null;
}

/* ============================================================
   F1 — OVERVIEW
   ============================================================ */
(function overview() {
  // stat cards
  const cards = [
    { lbl: "SDH100RT · H100 index", val: "$2.20", unit: "/GPU-hr", meta: srcChip(SRC.sd, "2026-01-06"), badge: "snap" },
    { lbl: "SDB200RT · B200 index", val: "$5.48", unit: "/GPU-hr", meta: `<span class="delta up">+24.4% Q1</span> ${srcChip(SRC.sd, "2026-03-30")}`, badge: "snap" },
    { lbl: "OCPI · H100 (Ornn)", val: "$1.70", unit: "/GPU-hr", meta: srcChip(SRC.kalshi, "2026-02"), badge: "snap" },
    { lbl: "H100 1-yr contract", val: "$2.35", unit: "/GPU-hr", meta: `<span class="delta up">+40% since Oct</span> ${srcChip(SRC.semian, "2026-03")}`, badge: "snap" },
    { lbl: "DRAM contract · 1Q26", val: "+93–98%", unit: " QoQ", meta: srcChip(SRC.trendforce1, "2026-06-01"), badge: "snap" },
    { lbl: "Cleared compute futures", val: "0", unit: " trading", meta: "CME + ICE both pending review", badge: "pending" },
  ];
  const wrap = $("#ov-stats");
  cards.forEach((c) => {
    wrap.appendChild(el("div", "stat",
      `<div class="lbl">${c.lbl}</div>
       <div class="val">${c.val}<span class="unit">${c.unit}</span></div>
       <div class="meta"><span class="badge ${c.badge}">${c.badge === "snap" ? "snapshot" : "status"}</span>${c.meta}</div>`));
  });

  // H100 history chart
  const pts = H100_HISTORY.points;
  chartOrFallback($("#ch-h100"), {
    type: "line",
    data: {
      labels: pts.map((p) => p.d),
      datasets: [{
        data: pts.map((p) => p.v),
        borderColor: AMBER, backgroundColor: AMBER,
        pointRadius: 5, pointHoverRadius: 7, tension: 0.25, borderWidth: 1.5, fill: false,
      }],
    },
    options: {
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: {
          title: (items) => pts[items[0].dataIndex].d,
          label: (item) => ` $${fmt(pts[item.dataIndex].v)} — ${pts[item.dataIndex].label}`,
          afterLabel: (item) => "src: " + pts[item.dataIndex].src.name,
        } },
      },
      scales: {
        y: { title: { display: true, text: "USD / GPU-hr" }, beginAtZero: true },
        x: { grid: { display: false } },
      },
    },
  });
  $("#ch-h100-note").innerHTML = H100_HISTORY.note + " Sources: " +
    [...new Set(pts.map((p) => p.src.name))].join(" · ");

  // mini derivatives board
  const mini = $("#ov-derivs");
  DERIVATIVES.slice(0, 5).forEach((d) => mini.appendChild(dvRow(d)));

  // macro table
  const mt = $("#macro-table");
  mt.innerHTML = `<tr><th>Metric</th><th class="num">Value</th><th>Δ / context</th><th>Source</th></tr>` +
    MACRO.map((m) =>
      `<tr><td>${m.metric}</td><td class="px">${m.value}</td><td class="dim">${m.delta}</td><td>${srcChip(m.src, m.asOf)}</td></tr>`
    ).join("");
})();

/* ============================================================
   F2 — SPOT
   ============================================================ */
(function spot() {
  const t = $("#spot-table");
  const head = `<tr><th>Provider</th><th>Type</th>` +
    SPOT_BOARD.gpus.map((g) => `<th class="num">${g}</th>`).join("") + `<th>Source</th></tr>`;
  const rows = SPOT_BOARD.rows.map((r) => {
    const cells = SPOT_BOARD.gpus.map((g) =>
      r.prices[g] !== undefined ? `<td class="px">${fmt(r.prices[g])}</td>` : `<td class="dim">—</td>`).join("");
    return `<tr><td>${r.provider}</td><td class="cls">${r.cls}</td>${cells}<td>${srcChip(r.src, r.asOf)}</td></tr>`;
  }).join("");
  t.innerHTML = head + rows;

  const rt = $("#reserved-table");
  rt.innerHTML = `<tr><th>GPU</th><th class="num">Low</th><th class="num">Median</th><th class="num">High</th><th>Source</th></tr>` +
    RESERVED.rows.map((r) =>
      `<tr><td>${r.gpu}</td><td class="num">${fmt(r.lo)}</td><td class="px">${fmt(r.median)}</td><td class="num">${fmt(r.hi)}</td><td>${srcChip(RESERVED.src, RESERVED.asOf)}</td></tr>`).join("");

  const ut = $("#used-table");
  ut.innerHTML = `<tr><th>Condition</th><th class="num">Low</th><th class="num">High</th><th>Source</th></tr>` +
    USED_HW.rows.map((r) =>
      `<tr><td>${r.item}</td><td class="num">$${r.lo.toLocaleString()}</td><td class="px">$${r.hi.toLocaleString()}</td><td>${srcChip(USED_HW.src, USED_HW.asOf)}</td></tr>`).join("");

  // best-effort live Vast.ai fetch (public offers endpoint; may be CORS-blocked)
  $("#vast-live-btn").addEventListener("click", async () => {
    const note = $("#vast-live-note");
    const btn = $("#vast-live-btn");
    btn.disabled = true; note.textContent = "Fetching Vast.ai public offers…";
    try {
      const q = encodeURIComponent(JSON.stringify({
        gpu_name: { eq: "H100 SXM" }, rentable: { eq: true }, order: [["dph_total", "asc"]], type: "on-demand", limit: 20,
      }));
      const res = await fetch(`https://console.vast.ai/api/v0/bundles/?q=${q}`, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      const offers = (data.offers || []).map((o) => o.dph_total).filter((x) => typeof x === "number");
      if (!offers.length) throw new Error("no offers parsed");
      const lo = Math.min(...offers), med = offers.sort((a, b) => a - b)[Math.floor(offers.length / 2)];
      note.innerHTML = `<span class="badge live">LIVE</span> Vast.ai H100 SXM on-demand — low <b style="color:var(--amber)">$${fmt(lo)}</b>, median <b style="color:var(--amber)">$${fmt(med)}</b> across ${offers.length} offers · fetched ${new Date().toISOString().slice(0, 16)}Z directly from console.vast.ai`;
    } catch (e) {
      note.innerHTML = `Live fetch unavailable from this browser (${esc(e.message)}) — typically CORS. The snapshot board above remains authoritative; verify live offers at <a href="https://vast.ai" target="_blank" rel="noopener">vast.ai</a>.`;
    } finally { btn.disabled = false; }
  });
})();

/* ============================================================
   F3 — INDICES
   ============================================================ */
(function indices() {
  const t = $("#idx-table");
  t.innerHTML = `<tr><th>Code</th><th>Index</th><th class="num">Last public print</th><th>As of</th><th>Distribution</th><th>Note</th><th>Source</th></tr>` +
    INDICES.map((ix) =>
      `<tr><td style="color:var(--amber)">${ix.code}</td><td>${ix.name}</td>
       <td class="px">${fmt(ix.last)}</td><td class="dim">${ix.asOf}</td>
       <td class="dim">${ix.bbg}</td><td class="dim" style="font-family:var(--prose);font-size:11.5px">${ix.note}</td>
       <td>${srcChip(ix.src)}</td></tr>`).join("");

  const b200 = INDICES.find((i) => i.code === "SDB200RT").series;
  chartOrFallback($("#ch-b200"), {
    type: "line",
    data: { labels: b200.map((p) => p.d), datasets: [{ data: b200.map((p) => p.v), borderColor: AMBER, pointRadius: 4, tension: 0.2, borderWidth: 1.5 }] },
    options: { maintainAspectRatio: false, plugins: { legend: { display: false } },
      scales: { y: { title: { display: true, text: "USD / GPU-hr" } }, x: { grid: { display: false } } } },
  });

  const sd = INDICES.find((i) => i.code === "SDH100RT").series;
  const sa = INDICES.find((i) => i.code === "SA-H100-1Y").series;
  chartOrFallback($("#ch-decouple"), {
    type: "line",
    data: {
      datasets: [
        { label: "SDH100RT (on-demand)", data: sd.map((p) => ({ x: p.d, y: p.v })), borderColor: AMBER, pointRadius: 4, tension: 0.2, borderWidth: 1.5 },
        { label: "1-yr contract (SemiAnalysis)", data: sa.map((p) => ({ x: p.d, y: p.v })), borderColor: LIVEC, pointRadius: 4, tension: 0.2, borderWidth: 1.5 },
      ],
    },
    options: { maintainAspectRatio: false,
      plugins: { legend: { position: "bottom", labels: { boxWidth: 10 } } },
      scales: { y: { title: { display: true, text: "USD / GPU-hr" } },
        x: { type: "category", labels: [...new Set([...sd, ...sa].map((p) => p.d))].sort(), grid: { display: false } } } },
  });

  const dt = $("#dram-table");
  dt.innerHTML = `<tr><th>Metric</th><th class="num">Value</th><th>Source</th></tr>` +
    DRAM.rows.map((r) => `<tr><td>${r.metric}</td><td class="px">${r.value}</td><td>${srcChip(r.src, r.asOf)}</td></tr>`).join("");
})();

/* ============================================================
   F4 — CURVE
   ============================================================ */
(function curve() {
  const p = TERM_STRUCTURE.points;
  chartOrFallback($("#ch-term"), {
    type: "bar",
    data: {
      labels: p.map((x) => x.tenor),
      datasets: [{ data: p.map((x) => x.v), backgroundColor: p.map((_, i) => i % 2 ? "#b06f14" : AMBER), borderWidth: 0 }],
    },
    options: {
      maintainAspectRatio: false, indexAxis: "y",
      plugins: { legend: { display: false },
        tooltip: { callbacks: {
          label: (it) => ` $${fmt(p[it.dataIndex].v)} — ${p[it.dataIndex].detail}`,
          afterLabel: (it) => `src: ${p[it.dataIndex].src.name} · ${p[it.dataIndex].d}`,
        } } },
      scales: { x: { title: { display: true, text: "USD / GPU-hr (H100)" }, beginAtZero: true }, y: { grid: { display: false } } },
    },
  });
})();

/* ============================================================
   F5 — DERIVATIVES
   ============================================================ */
function dvRow(d) {
  const stageCls = { LIVE: "live", PENDING: "pending", PLANNED: "planned", EXECUTED: "exec" }[d.stage] || "planned";
  return el("div", "dv-row",
    `<span class="badge ${stageCls} dv-stage">${d.stage}</span>
     <div><div class="dv-name">${d.product}</div>
     <div class="dv-detail">${d.detail}</div>
     <div class="dv-meta">${d.date} · ${srcChip(d.src)}</div></div>`);
}
(function derivatives() {
  const board = $("#drv-board");
  DERIVATIVES.forEach((d) => board.appendChild(dvRow(d)));
  const tl = $("#drv-timeline");
  TIMELINE.forEach((e) =>
    tl.appendChild(el("li", null, `<span class="d">${e.d}</span><span class="t">${e.t} · ${srcChip(e.src)}</span>`)));
})();

/* ============================================================
   F6 — EQUITIES + TOKENS
   ============================================================ */
async function loadTokens() {
  const t = $("#tok-table");
  t.innerHTML = `<tr><th>Token</th><th class="num">Price</th><th class="num">24h</th><th class="num">Mkt cap</th></tr>
    <tr><td colspan="4" class="loading">Fetching CoinGecko…</td></tr>`;
  try {
    const ids = TOKENS.map((x) => x.id).join(",");
    const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_market_cap=true&include_24hr_change=true`);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const d = await res.json();
    const rows = TOKENS.map((tk) => {
      const r = d[tk.id];
      if (!r) return `<tr><td>${tk.sym} <span class="dim">${tk.name}</span></td><td colspan="3" class="dim">unavailable</td></tr>`;
      const chg = r.usd_24h_change ?? 0;
      const cap = r.usd_market_cap ? "$" + (r.usd_market_cap / 1e6).toFixed(0) + "M" : "—";
      return `<tr><td style="color:var(--amber)">${tk.sym} <span class="dim" style="color:var(--muted)">${tk.name}</span></td>
        <td class="num">$${fmt(r.usd, r.usd < 1 ? 4 : 2)}</td>
        <td class="num" style="color:${chg >= 0 ? UP : "#ff4d4d"}">${chg >= 0 ? "+" : ""}${fmt(chg)}%</td>
        <td class="num dim">${cap}</td></tr>`;
    }).join("");
    t.innerHTML = `<tr><th>Token</th><th class="num">Price</th><th class="num">24h</th><th class="num">Mkt cap</th></tr>` + rows;
    $("#tok-badge").textContent = "LIVE · " + new Date().toISOString().slice(11, 16) + "Z";
    tickerTokens = TOKENS.map((tk) => {
      const r = d[tk.id];
      return r ? { sym: tk.sym, v: r.usd, chg: r.usd_24h_change ?? 0 } : null;
    }).filter(Boolean);
    buildTicker();
  } catch (e) {
    t.innerHTML = `<tr><th>Token</th><th class="num">Price</th><th class="num">24h</th><th class="num">Mkt cap</th></tr>
      <tr><td colspan="4" class="feed-err">CoinGecko unreachable (${esc(e.message)}). No cached values shown — retry, or check <a href="https://www.coingecko.com" target="_blank" rel="noopener">coingecko.com</a>.</td></tr>`;
  }
}
$("#tok-refresh").addEventListener("click", loadTokens);

function renderEquities(quotes) {
  const t = $("#eq-table");
  t.innerHTML = `<tr><th>Group</th><th>Tickers</th></tr>` +
    EQUITIES.map((g) =>
      `<tr><td class="cls" style="white-space:nowrap">${g.group}</td><td>` +
      g.tickers.map((tk) => {
        const q = quotes && quotes[tk];
        const stq = tk.includes(".HK") ? tk.toLowerCase() : tk.toLowerCase() + ".us";
        const link = `https://stooq.com/q/?s=${stq}`;
        return q
          ? `<span style="margin-right:14px"><span style="color:var(--amber)">${tk}</span> <span>${fmt(q)}</span></span>`
          : `<a class="src" style="margin-right:14px" href="${link}" target="_blank" rel="noopener">${tk}</a>`;
      }).join("") + `</td></tr>`).join("");
}
renderEquities(null);

$("#eq-refresh").addEventListener("click", async () => {
  const note = $("#eq-note"); const btn = $("#eq-refresh");
  btn.disabled = true; note.textContent = "Fetching Stooq via allorigins proxy…";
  try {
    const syms = EQUITIES.flatMap((g) => g.tickers)
      .filter((t) => !t.includes(".HK")).map((t) => t.toLowerCase() + ".us").join("+");
    const url = `https://stooq.com/q/l/?s=${syms}&f=sd2t2ohlcv&h&e=csv`;
    const res = await fetch("https://api.allorigins.win/raw?url=" + encodeURIComponent(url));
    if (!res.ok) throw new Error("HTTP " + res.status);
    const csv = await res.text();
    const lines = csv.trim().split("\n").slice(1);
    const quotes = {};
    lines.forEach((ln) => {
      const c = ln.split(",");
      const sym = (c[0] || "").replace(".US", "").toUpperCase();
      const close = parseFloat(c[6]);
      if (sym && !isNaN(close)) quotes[sym] = close;
    });
    if (!Object.keys(quotes).length) throw new Error("no quotes parsed");
    renderEquities(quotes);
    note.innerHTML = `<span class="badge live">LIVE</span> Stooq close prices fetched ${new Date().toISOString().slice(0, 16)}Z via allorigins. Unofficial free path — treat as indicative; HK tickers link out.`;
  } catch (e) {
    note.innerHTML = `Live quotes unavailable (${esc(e.message)}) — proxy or Stooq blocked. Tickers link to Stooq directly; nothing is faked.`;
  } finally { btn.disabled = false; }
});

// capex chart
(function capex() {
  chartOrFallback($("#ch-capex"), {
    type: "bar",
    data: { labels: CAPEX_2026.rows.map((r) => r.co),
      datasets: [{ data: CAPEX_2026.rows.map((r) => r.v), backgroundColor: AMBER, borderWidth: 0, maxBarThickness: 70 }] },
    options: { maintainAspectRatio: false, plugins: { legend: { display: false } },
      scales: { y: { title: { display: true, text: "USD billions (2026E)" }, beginAtZero: true }, x: { grid: { display: false } } } },
  });
  $("#ch-capex-note").innerHTML = CAPEX_2026.note + " · ~$725B combined, +77% vs 2025 · " + srcChip(CAPEX_2026.src, CAPEX_2026.asOf);
})();

/* ============================================================
   F7 — NEWS + VIDEO (rss2json)
   ============================================================ */
let feedLoadedOnce = false;
const feedCache = {};
(function feedControls() {
  const wrap = $("#feed-controls");
  FEEDS.forEach((f, i) => {
    const b = el("button", "feed-btn" + (i === 0 ? " active" : ""), f.label);
    b.dataset.key = f.key;
    b.addEventListener("click", () => {
      document.querySelectorAll(".feed-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      loadFeed(f.key);
    });
    wrap.appendChild(b);
  });
})();

async function loadFeed(key) {
  feedLoadedOnce = true;
  const feed = FEEDS.find((f) => f.key === key);
  const out = $("#feed-out");
  if (feedCache[key]) { renderFeed(feed, feedCache[key]); return; }
  out.innerHTML = `<div class="loading">Loading ${esc(feed.label)}…</div>`;
  try {
    const res = await fetch("https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(feed.url));
    if (!res.ok) throw new Error("HTTP " + res.status);
    const d = await res.json();
    if (d.status !== "ok" || !d.items) throw new Error(d.message || "feed error");
    feedCache[key] = d.items.slice(0, 24);
    renderFeed(feed, feedCache[key]);
  } catch (e) {
    out.innerHTML = `<div class="feed-err">Feed unavailable (${esc(e.message)}). rss2json free tier can rate-limit — open the source directly: <a href="${feed.url}" target="_blank" rel="noopener">${esc(feed.url)}</a></div>`;
  }
}

function renderFeed(feed, items) {
  const out = $("#feed-out");
  out.innerHTML = "";
  if (feed.type === "video") {
    const g = el("div", "vid-grid");
    items.forEach((it) => {
      const thumb = it.thumbnail || (it.enclosure && it.enclosure.link) || "";
      const v = el("a", "vid",
        `${thumb ? `<img src="${thumb}" alt="" loading="lazy">` : ""}
         <div class="t">${esc(it.title)}</div>
         <div class="m">${(it.pubDate || "").slice(0, 10)}</div>`);
      v.href = it.link; v.target = "_blank"; v.rel = "noopener";
      g.appendChild(v);
    });
    out.appendChild(g);
  } else {
    items.forEach((it) => {
      const n = el("a", "news-item",
        `<span class="t">${esc(it.title)}</span>
         <span class="m">${(it.pubDate || "").slice(0, 16)} · ${esc(it.author || feed.label)}</span>`);
      n.href = it.link; n.target = "_blank"; n.rel = "noopener";
      out.appendChild(n);
    });
  }
}

/* ============================================================
   F8 — LEARN
   ============================================================ */
(function learn() {
  const g = $("#glossary");
  GLOSSARY.forEach(([t, d]) => g.appendChild(el("div", "glos-row", `<dt>${t}</dt><dd>${d}</dd>`)));
  const m = $("#missing");
  MISSING_PIECES.forEach(([t, d]) => m.appendChild(el("div", "glos-row", `<dt>${t}</dt><dd>${d}</dd>`)));
  const p = $("#people");
  PEOPLE.forEach(([t, d]) => p.appendChild(el("div", "glos-row", `<dt>${t}</dt><dd>${d}</dd>`)));
})();

/* ============================================================
   TICKER — snapshot quotes + live tokens once loaded
   ============================================================ */
let tickerTokens = [];
function buildTicker() {
  const snap = [
    { s: "SDH100RT", v: "2.20", tag: "snap 01/06" },
    { s: "SDB200RT", v: "5.48", tag: "snap 03/30" },
    { s: "OCPI-H100", v: "1.70", tag: "snap 02/26" },
    { s: "H100-1Y", v: "2.35", tag: "snap 03/26" },
    { s: "RUNPOD H100", v: "3.29", tag: "snap 07/06" },
    { s: "SFC H100", v: "1.30", tag: "snap 07/12" },
    { s: "AZURE H100", v: "6.98", tag: "snap 06/26" },
    { s: "DRAM 1Q26", v: "+95%", tag: "QoQ" },
    { s: "CME FUT", v: "PENDING", tag: "05/12" },
    { s: "ICE FUT", v: "PENDING", tag: "05/19" },
  ];
  const live = tickerTokens.map((t) =>
    `<span class="tk"><span class="sym">${t.sym}</span> <span class="val">$${fmt(t.v, t.v < 1 ? 4 : 2)}</span> <span class="${t.chg >= 0 ? "up" : "down"}">${t.chg >= 0 ? "▲" : "▼"}${fmt(Math.abs(t.chg), 1)}%</span> <span class="tag">LIVE</span></span>`).join("");
  const snapHtml = snap.map((t) =>
    `<span class="tk"><span class="sym">${t.s}</span> <span class="val">${t.v}</span> <span class="tag">${t.tag}</span></span>`).join("");
  const half = live + snapHtml;
  $("#ticker").innerHTML = half + half; // duplicate for seamless loop
}
buildTicker();
loadTokens();
