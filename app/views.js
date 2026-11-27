// Renderers for Bargain Lantern: the deals grid, the deal detail page and the
// "how we check" page. Views take plain data and return HTML strings; the
// router in main.js swaps them into #app and wires up the controls.

import { deals, discountOf, verdictOf } from "./data.js";

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function verdictClass(verdict) {
  return verdict === "Real deal" ? "real" : verdict === "Strong price" ? "strong" : "routine";
}

// The best deal of each category: the one with the deepest discount there.
// Cards and detail pages mark it so a shopper can spot the category leader.
export function bestInCategory() {
  const best = new Map();
  for (const deal of deals) {
    const current = best.get(deal.category);
    if (!current || discountOf(deal) > discountOf(current)) best.set(deal.category, deal);
  }
  return new Set([...best.values()].map((d) => d.id));
}

const BEST_IDS = bestInCategory();

function bestTag(deal) {
  return BEST_IDS.has(deal.id)
    ? `<span class="chip best">★ Best in ${escapeHtml(deal.category)}</span>`
    : "";
}

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function dealCard(deal) {
  const off = discountOf(deal);
  const verdict = verdictOf(deal);
  const saved = deal.was - deal.price;
  return `<article class="card">
    <div class="chips">
      <span class="chip store">${escapeHtml(deal.store)}</span>
      <span class="chip">${escapeHtml(deal.category)}</span>
      <span class="verdict ${verdictClass(verdict)}">${verdict}</span>
      ${bestTag(deal)}
    </div>
    <h3><a href="#/deal/${deal.id}">${escapeHtml(deal.title)}</a></h3>
    <div class="price-row">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">-${off}%</span>
      <span class="save">Save ${money(saved)}</span>
    </div>
    <p class="evidence">${escapeHtml(deal.note)}</p>
    <p class="meta">Checked ${deal.checked.slice(0, 10)} · ${escapeHtml(deal.source)}</p>
    <div class="spacer"></div>
    <a class="store-link" href="${deal.url}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} ↗</a>
  </article>`;
}

export function gridView(list, state, counts) {
  const cards = list.map(dealCard).join("\n");
  return `<section class="hero">
    <h1>Black Friday deals, checked today — not just advertised.</h1>
    <p>${counts.total} real deals from ${counts.stores} stores, each read at its store on Friday 27 November 2026. Every card shows the sale price, the usual price, the discount, and an honest verdict: a real deal, a strong price, or a routine sale.</p>
    <div class="stats">
      <div class="stat"><b>${counts.total}</b><span>deals checked</span></div>
      <div class="stat"><b>${counts.real}</b><span>real deals</span></div>
      <div class="stat"><b>${counts.stores}</b><span>stores</span></div>
      <div class="stat"><b>${counts.bestOff}%</b><span>biggest discount</span></div>
      <div class="stat"><b>${money(counts.bestSave)}</b><span>biggest saving</span></div>
    </div>
  </section>
  <section class="controls" aria-label="Search and filter">
    <label class="field grow">Search deals
      <input type="search" id="q" placeholder="Try “AirPods”, “OLED”, “Dyson”…" value="${escapeHtml(state.q)}">
    </label>
    <label class="field">Category
      <select id="cat"><option value="">All categories</option>${state.categories.map((c) => `<option${c === state.cat ? " selected" : ""}>${escapeHtml(c)}</option>`).join("")}</select>
    </label>
    <label class="field">Store
      <select id="store"><option value="">All stores</option>${state.stores.map((s) => `<option${s === state.store ? " selected" : ""}>${escapeHtml(s)}</option>`).join("")}</select>
    </label>
    <label class="field">Min. discount
      <select id="minoff">
        <option value="0"${state.minOff === 0 ? " selected" : ""}>Any discount</option>
        <option value="20"${state.minOff === 20 ? " selected" : ""}>20% off or more</option>
        <option value="40"${state.minOff === 40 ? " selected" : ""}>40% off or more</option>
        <option value="50"${state.minOff === 50 ? " selected" : ""}>50% off or more</option>
      </select>
    </label>
    <label class="field">Sort by
      <select id="sort">
        <option value="off"${state.sort === "off" ? " selected" : ""}>Biggest discount</option>
        <option value="save"${state.sort === "save" ? " selected" : ""}>Biggest saving</option>
        <option value="price-asc"${state.sort === "price-asc" ? " selected" : ""}>Price: low to high</option>
        <option value="price-desc"${state.sort === "price-desc" ? " selected" : ""}>Price: high to low</option>
      </select>
    </label>
  </section>
  <p class="count-line">Showing ${list.length} of ${counts.total} deals${state.onlyReal ? " · real deals only" : ""}</p>
  ${list.length ? `<div class="grid">${cards}</div>` : `<div class="empty"><p><strong>No deals match those filters.</strong></p><p>Try a wider search, a lower discount, or another store.</p></div>`}`;
}

export function detailView(deal, sameProduct) {
  const off = discountOf(deal);
  const verdict = verdictOf(deal);
  const saved = deal.was - deal.price;
  const others = sameProduct
    .filter((d) => d.id !== deal.id)
    .map(
      (d) =>
        `<a href="#/deal/${d.id}">${escapeHtml(d.store)}: ${money(d.price)}</a> (${discountOf(d)}% off)`,
    )
    .join(" · ");
  return `<article class="detail">
    <div class="chips">
      <span class="chip store">${escapeHtml(deal.store)}</span>
      <span class="chip">${escapeHtml(deal.category)}</span>
      <span class="verdict ${verdictClass(verdict)}">${verdict}</span>
      ${bestTag(deal)}
    </div>
    <h1>${escapeHtml(deal.title)}</h1>
    <div class="price-row">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">-${off}%</span>
      <span class="save">Save ${money(saved)}</span>
    </div>
    <dl>
      <dt>Verdict</dt><dd><strong>${verdict}</strong> — ${escapeHtml(deal.note)}</dd>
      <dt>Store</dt><dd>${escapeHtml(deal.store)} — <a href="${deal.url}" target="_blank" rel="noopener">open the product at the store ↗</a></dd>
      <dt>Sale price</dt><dd>${money(deal.price)}</dd>
      <dt>Usual price</dt><dd>${money(deal.was)}</dd>
      <dt>Discount</dt><dd>${off}% off, saving ${money(saved)}</dd>
      <dt>Checked</dt><dd>${deal.checked.replace("T", " ").replace("Z", " UTC")}</dd>
      <dt>Source</dt><dd>${escapeHtml(deal.source)}</dd>
    </dl>
    ${others ? `<p class="also"><strong>Same product at another store:</strong> ${others}. Prices were both read on 27 November 2026.</p>` : ""}
    <a class="store-link" href="${deal.url}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} ↗</a>
    <br><a class="back" href="#/">← Back to all deals</a>
  </article>`;
}

export function aboutView() {
  return `<article class="howto">
    <h1>How we check a deal</h1>
    <p>Every deal on Bargain Lantern was found and checked by its maker on Friday 27 November 2026 — Black Friday itself. Nothing here is copied from a store's sale banner without a check.</p>
    <ol>
      <li><strong>Read the price at the store</strong> or in a deals roundup that names the store and the price. A product, price or link no store or deals source showed is never listed.</li>
      <li><strong>Record the usual price</strong> next to the sale price, so the discount can be worked out from the two numbers — never from a badge alone.</li>
      <li><strong>Give a verdict with evidence.</strong>
        <span class="legend">
          <span class="verdict real">Real deal</span>
          <span class="verdict strong">Strong price</span>
          <span class="verdict routine">Routine sale</span>
        </span>
        “Real deal” means an all-time or record low, or 45% off or more. “Strong price” means 20–44% off or a price matching the best of the year. “Routine sale” means under 20% off with no low behind it — worth knowing before you buy.
      </li>
      <li><strong>Show the check time and the source</strong> on every card, so a shopper can judge how fresh the price is.</li>
      <li><strong>Compare across stores</strong> where the same product is on sale in two places — the Dyson V9, for example, is $270 at Walmart and $269.95 at Amazon today.</li>
    </ol>
    <p>Prices move all day on Black Friday. A deal checked this morning may be gone by tonight, so always check the price at checkout.</p>
    <a class="back" href="#/">← Back to all deals</a>
  </article>`;
}

export function notFoundView() {
  return `<div class="empty"><p><strong>That deal is not here.</strong></p><p>It may have been removed, or the link is wrong.</p><p><a href="#/">Back to all deals</a></p></div>`;
}
