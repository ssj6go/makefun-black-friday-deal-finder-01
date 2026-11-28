// Rendering for the deal board and the per-deal detail view. Builds the page's
// HTML from the deal data, so what the screenshots show is exactly what the
// data holds: price, usual price, discount, store, source and check time.

import { discountOf, savedOf } from "./filters.js";

export const verdictLabels = {
  "new-low": "New low",
  strong: "Strong price",
  routine: "Routine sale",
  watch: "Watch the list price",
};

export function money(amount) {
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function checkedLabel(iso) {
  const date = new Date(iso);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }) + " WIB";
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function cardHtml(deal) {
  const off = discountOf(deal);
  const saved = savedOf(deal);
  return `
<article class="card verdict-${deal.verdict}">
  <div class="card-top">
    <span class="verdict-badge">${verdictLabels[deal.verdict]}</span>
    <span class="off-badge">-${off}%</span>
  </div>
  <h3><a href="#/deal/${deal.id}">${escapeHtml(deal.title)}</a></h3>
  <p class="meta">${escapeHtml(deal.store)} &middot; ${escapeHtml(deal.category)}</p>
  <p class="prices"><span class="sale">${money(deal.price)}</span> <s class="was">${money(deal.was)}</s></p>
  <p class="save-line">You save ${money(saved)} (${off}% off)</p>
  <p class="evidence">${escapeHtml(deal.evidence)}</p>
  ${deal.note ? `<p class="compare">${escapeHtml(deal.note)}</p>` : ""}
  <p class="checked">Price checked ${checkedLabel(deal.checked)} &middot; ${escapeHtml(deal.source)}</p>
  <a class="store-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &nearr;</a>
</article>`;
}

export function boardHtml(shown) {
  if (!shown.length) {
    return `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
  return shown.map(cardHtml).join("\n");
}

export function detailHtml(deal, all) {
  const off = discountOf(deal);
  const saved = savedOf(deal);
  const siblings = (all || [])
    .filter((item) => item.category === deal.category && item.id !== deal.id)
    .slice(0, 3);
  const more = siblings.length
    ? `<h3>More in ${escapeHtml(deal.category)}</h3>
  <ul class="more-list">${siblings
    .map(
      (item) =>
        `<li><a href="#/deal/${item.id}">${escapeHtml(item.title)}</a> — ${money(item.price)} <s>${money(item.was)}</s> at ${escapeHtml(item.store)}</li>`,
    )
    .join("\n    ")}</ul>`
    : "";
  return `
<article class="detail verdict-${deal.verdict}">
  <p class="back"><a href="#/">&larr; All deals</a></p>
  <span class="verdict-badge">${verdictLabels[deal.verdict]}</span>
  <h2>${escapeHtml(deal.title)}</h2>
  <p class="meta">${escapeHtml(deal.store)} &middot; ${escapeHtml(deal.category)}</p>
  <p class="prices big"><span class="sale">${money(deal.price)}</span> <s class="was">${money(deal.was)}</s> <span class="off-badge">-${off}%</span></p>
  <p class="save-line">You save ${money(saved)} — ${off}% off the usual price of ${money(deal.was)}.</p>
  <h3>Is it really a deal?</h3>
  <p class="evidence">${escapeHtml(deal.evidence)}</p>
  ${deal.note ? `<p class="compare">${escapeHtml(deal.note)}</p>` : ""}
  <h3>How this price was checked</h3>
  <p class="checked">Checked ${checkedLabel(deal.checked)}. Source: ${escapeHtml(deal.source)}.</p>
  <a class="store-link big" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View this product at ${escapeHtml(deal.store)} &nearr;</a>
  ${more}
</article>`;
}
