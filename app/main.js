// Wiring the board together: hash routes for the board and each deal, and the
// filter bar's state. The board route reads its choices from the URL hash query
// (for example #/?category=Audio&discount=50), so a filtered view can be linked,
// bookmarked and photographed exactly as a shopper left it.

import { deals } from "./data.js";
import { applyFilters } from "./filters.js";
import { boardView, compareView, dealDetailView, filterBarView, heroView } from "./views.js";

const app = document.getElementById("app");

const defaultChoices = { query: "", category: "all", store: "all", discount: "all", sort: "score" };

function choicesFromHash() {
  const query = location.hash.split("?")[1] ?? "";
  const params = new URLSearchParams(query);
  return {
    query: params.get("q") ?? "",
    category: params.get("category") ?? "all",
    store: params.get("store") ?? "all",
    discount: params.get("discount") ?? "all",
    sort: params.get("sort") ?? "score",
  };
}

function hashFor(choices) {
  const params = new URLSearchParams();
  if (choices.query) params.set("q", choices.query);
  if (choices.category !== "all") params.set("category", choices.category);
  if (choices.store !== "all") params.set("store", choices.store);
  if (choices.discount !== "all") params.set("discount", choices.discount);
  if (choices.sort !== "score") params.set("sort", choices.sort);
  const text = params.toString();
  return text ? "#/?" + text : "#/";
}

function renderBoard() {
  const choices = choicesFromHash();
  const shown = applyFilters(deals, choices);
  app.innerHTML = heroView(deals) + filterBarView(deals, choices, shown.length) + boardView(deals, choices, shown) + compareView(deals);
  const form = document.getElementById("filters");
  form.addEventListener("input", () => {
    const data = new FormData(form);
    const next = {
      query: String(data.get("query") ?? ""),
      category: String(data.get("category") ?? "all"),
      store: String(data.get("store") ?? "all"),
      discount: String(data.get("discount") ?? "all"),
      sort: String(data.get("sort") ?? "score"),
    };
    history.replaceState(null, "", hashFor(next));
    const reshown = applyFilters(deals, next);
    document.querySelector(".grid, .empty").outerHTML = boardView(deals, next, reshown);
    form.querySelector(".shown").textContent = reshown.length + " of " + deals.length + " deals shown";
  });
  form.addEventListener("submit", (event) => event.preventDefault());
}

function render() {
  const match = location.hash.match(/^#\/deal\/([\w-]+)/);
  if (match) {
    const deal = deals.find((item) => item.id === match[1]);
    app.innerHTML = deal ? dealDetailView(deal, deals) : `<section class="empty"><h2>Deal not found</h2><p><a href="#/">Back to all deals</a></p></section>`;
    window.scrollTo(0, 0);
    return;
  }
  renderBoard();
}

window.addEventListener("hashchange", render);
render();
