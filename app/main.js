// Wiring for the deal board: reads the controls, filters and sorts the deals,
// renders the board, and opens a per-deal detail view on #/deal/<id>.
// The controls live in index.html; the state lives in this module only.

import { deals, categories, stores } from "./deals.js";
import { filterDeals, sortDeals, boardStats } from "./filters.js";
import { boardHtml, detailHtml, money } from "./render.js";

const grid = document.getElementById("grid");
const searchBox = document.getElementById("search");
const categoryRow = document.getElementById("categories");
const storeSelect = document.getElementById("store");
const discountSelect = document.getElementById("discount");
const sortSelect = document.getElementById("sort");
const resultLine = document.getElementById("result-line");
const statsLine = document.getElementById("stats");
const detailPane = document.getElementById("detail");
const boardPane = document.getElementById("board");

const choice = { query: "", category: "All", store: "All", minOff: 0, sort: "verdict" };

function buildControls() {
  for (const category of ["All", ...categories]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip" + (category === "All" ? " active" : "");
    button.textContent = category;
    button.dataset.category = category;
    button.addEventListener("click", () => {
      choice.category = category;
      categoryRow.querySelectorAll(".chip").forEach((chip) => {
        chip.classList.toggle("active", chip.dataset.category === category);
      });
      renderBoard();
    });
    categoryRow.appendChild(button);
  }
  for (const store of ["All", ...stores]) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store === "All" ? "All stores" : store;
    storeSelect.appendChild(option);
  }
}

function renderBoard() {
  const filtered = filterDeals(deals, choice);
  const ordered = sortDeals(filtered, choice.sort);
  grid.innerHTML = boardHtml(ordered);
  const stats = boardStats(deals, ordered);
  resultLine.textContent = `Showing ${stats.shown} of ${stats.total} deals`;
  statsLine.innerHTML =
    `<strong>${stats.total} deals</strong> across <strong>${stats.stores} stores</strong> &middot; ` +
    `average discount <strong>${stats.averageOff}%</strong> &middot; ` +
    `<strong>${stats.newLows} new lows</strong> &middot; ` +
    `total savings if you bought one of each: <strong>${money(stats.totalSaved)}</strong>`;
}

function renderRoute() {
  const hash = window.location.hash || "#/";
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    const deal = deals.find((item) => item.id === match[1]);
    if (deal) {
      detailPane.innerHTML = detailHtml(deal, deals);
      detailPane.hidden = false;
      boardPane.hidden = true;
      window.scrollTo(0, 0);
      window.__shotReady = true;
      return;
    }
  }
  detailPane.hidden = true;
  boardPane.hidden = false;
  renderBoard();
  window.__shotReady = true;
}

searchBox.addEventListener("input", () => {
  choice.query = searchBox.value;
  renderBoard();
});
storeSelect.addEventListener("change", () => {
  choice.store = storeSelect.value;
  renderBoard();
});
discountSelect.addEventListener("change", () => {
  choice.minOff = Number(discountSelect.value);
  renderBoard();
});
sortSelect.addEventListener("change", () => {
  choice.sort = sortSelect.value;
  renderBoard();
});
window.addEventListener("hashchange", renderRoute);

buildControls();
renderRoute();
