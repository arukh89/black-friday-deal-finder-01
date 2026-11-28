// Rendering the board: the hero with the day's numbers, the filter bar, the deal
// cards, the cross-store comparison strip and one deal's detail page. Every card
// shows the product, store, sale price, usual price, discount, store link and when
// the price was checked, plus the verdict on whether it is really a deal.

import { checkedLabel, dealScore, discountPct, money, savings, verdict } from "./dealScore.js";
import { categoriesOf, compareGroups, discountBands, sortOrders, storesOf } from "./filters.js";

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function options(values, current, allLabel) {
  const all = `<option value="all"${current === "all" ? " selected" : ""}>${allLabel}</option>`;
  return all + values.map((value) => `<option value="${escapeHtml(value)}"${value === current ? " selected" : ""}>${escapeHtml(value)}</option>`).join("");
}

export function heroView(deals) {
  const avg = Math.round(deals.reduce((sum, deal) => sum + discountPct(deal), 0) / deals.length);
  const genuine = deals.filter((deal) => verdict(deal).label === "Genuine low").length;
  return `
  <section class="hero">
    <p class="kicker">Black Friday · 27 November 2026 · checked by an agent, not copied from a banner</p>
    <h1>Midnight Ledger</h1>
    <p class="lede">Real Black Friday and Cyber Monday deals, each one read at its store or in a deals source that names the store, with the time it was checked and an honest verdict on whether the cut is real.</p>
    <div class="stats">
      <div class="stat"><strong>${deals.length}</strong><span>checked deals</span></div>
      <div class="stat"><strong>${avg}%</strong><span>average discount</span></div>
      <div class="stat"><strong>${genuine}</strong><span>genuine lows</span></div>
      <div class="stat"><strong>${storesOf(deals).length}</strong><span>stores compared</span></div>
    </div>
  </section>`;
}

export function filterBarView(deals, choices, shown) {
  const bands = discountBands.map((band) => `<option value="${band.id}"${band.id === choices.discount ? " selected" : ""}>${band.label}</option>`).join("");
  const sorts = sortOrders.map((order) => `<option value="${order.id}"${order.id === choices.sort ? " selected" : ""}>${order.label}</option>`).join("");
  return `
  <form class="filters" id="filters" aria-label="Search and filter deals">
    <label class="search">Search
      <input type="search" name="query" value="${escapeHtml(choices.query)}" placeholder="AirPods, LEGO, vacuum…" autocomplete="off">
    </label>
    <label>Category
      <select name="category">${options(categoriesOf(deals), choices.category, "All categories")}</select>
    </label>
    <label>Store
      <select name="store">${options(storesOf(deals), choices.store, "All stores")}</select>
    </label>
    <label>Discount
      <select name="discount">${bands}</select>
    </label>
    <label>Sort
      <select name="sort">${sorts}</select>
    </label>
    <p class="shown" role="status">${shown} of ${deals.length} deals shown</p>
  </form>`;
}

export function dealCardView(deal, rank) {
  const mark = verdict(deal);
  return `
  <article class="card">
    <div class="card-top">
      <span class="rank">#${rank}</span>
      <span class="badge tone-${mark.tone}">${mark.label}</span>
      <span class="score" title="Deal score: discount depth plus dollars saved">${dealScore(deal)}</span>
    </div>
    <h3><a href="#/deal/${deal.id}">${escapeHtml(deal.title)}</a></h3>
    <p class="meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
    <p class="prices"><strong>${money(deal.price)}</strong> <s>${money(deal.was)}</s> <span class="off">${discountPct(deal)}% off</span></p>
    <p class="saves">You save ${money(savings(deal))}</p>
    <p class="evidence">${escapeHtml(deal.evidence)}</p>
    <p class="checked">${checkedLabel(deal.checked)}</p>
    <a class="store-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">See it at ${escapeHtml(deal.store)} →</a>
  </article>`;
}

export function boardView(deals, choices, shown) {
  if (shown.length === 0) {
    return `<section class="empty"><h2>No deals match</h2><p>Try a wider discount band or clear the search. Every deal on this board was checked on 27 November 2026; nothing here is a placeholder.</p></section>`;
  }
  return `<section class="grid" aria-label="Deals">${shown.map((deal, index) => dealCardView(deal, index + 1)).join("")}</section>`;
}

export function compareView(deals) {
  const groups = compareGroups(deals);
  if (groups.length === 0) return "";
  const rows = groups.map((group) => {
    const [best, ...rest] = group;
    const others = rest.map((deal) => `${escapeHtml(deal.store)} ${money(deal.price)}`).join(" · ");
    return `<li><strong>${escapeHtml(best.title)}</strong>: cheapest at ${escapeHtml(best.store)} for ${money(best.price)}${others ? ` <span class="others">(also ${others})</span>` : ""}</li>`;
  }).join("");
  return `
  <section class="compare">
    <h2>Same product, several stores</h2>
    <ul>${rows}</ul>
  </section>`;
}

export function dealDetailView(deal, deals) {
  const mark = verdict(deal);
  const rivals = deals.filter((other) => other.title === deal.title && other.id !== deal.id);
  const rivalHtml = rivals.length
    ? `<h2>The same product elsewhere</h2><ul>${rivals.map((rival) => `<li><a href="#/deal/${rival.id}">${escapeHtml(rival.store)}: ${money(rival.price)}</a> (${discountPct(rival)}% off)</li>`).join("")}</ul>`
    : `<p class="checked">No other store on this board lists this product today.</p>`;
  return `
  <article class="detail">
    <p><a href="#/">← All deals</a></p>
    <div class="card-top"><span class="badge tone-${mark.tone}">${mark.label}</span><span class="score">${dealScore(deal)}</span></div>
    <h1>${escapeHtml(deal.title)}</h1>
    <p class="meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
    <p class="prices big"><strong>${money(deal.price)}</strong> <s>${money(deal.was)}</s> <span class="off">${discountPct(deal)}% off</span></p>
    <p class="saves">You save ${money(savings(deal))} against the usual price.</p>
    <h2>Is it really a deal?</h2>
    <p>${escapeHtml(deal.evidence)}</p>
    <h2>Where the price was read</h2>
    <p>${escapeHtml(deal.source)}. ${checkedLabel(deal.checked)}. Black Friday prices move during the day, so the store's checkout price is the final word.</p>
    ${rivalHtml}
    <p><a class="store-link big" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">See it at ${escapeHtml(deal.store)} →</a></p>
  </article>`;
}
