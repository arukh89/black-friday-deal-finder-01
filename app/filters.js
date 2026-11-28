// Searching, filtering and sorting the board. Pure functions over the deal list:
// the view layer hands them the shopper's choices and renders what comes back.

import { dealScore, discountPct } from "./dealScore.js";

export const discountBands = [
  { id: "all", label: "Any discount", min: 0 },
  { id: "25", label: "25% or more", min: 25 },
  { id: "40", label: "40% or more", min: 40 },
  { id: "50", label: "50% or more", min: 50 },
];

export const sortOrders = [
  { id: "score", label: "Best deal score" },
  { id: "discount", label: "Biggest discount" },
  { id: "savings", label: "Most dollars saved" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
];

export function categoriesOf(deals) {
  return [...new Set(deals.map((deal) => deal.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((deal) => deal.store))].sort();
}

function matchesSearch(deal, query) {
  if (!query) return true;
  const haystack = (deal.title + " " + deal.store + " " + deal.category).toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => haystack.includes(word));
}

export function applyFilters(deals, choices) {
  const band = discountBands.find((b) => b.id === choices.discount) ?? discountBands[0];
  const kept = deals.filter((deal) => {
    if (choices.category !== "all" && deal.category !== choices.category) return false;
    if (choices.store !== "all" && deal.store !== choices.store) return false;
    if (discountPct(deal) < band.min) return false;
    return matchesSearch(deal, choices.query.trim());
  });
  return sortDeals(kept, choices.sort);
}

export function sortDeals(deals, sortId) {
  const sorted = [...deals];
  if (sortId === "discount") sorted.sort((a, b) => discountPct(b) - discountPct(a));
  else if (sortId === "savings") sorted.sort((a, b) => b.was - b.price - (a.was - a.price));
  else if (sortId === "price-asc") sorted.sort((a, b) => a.price - b.price);
  else if (sortId === "price-desc") sorted.sort((a, b) => b.price - a.price);
  else sorted.sort((a, b) => dealScore(b) - dealScore(a));
  return sorted;
}

// The same product at more than one store, cheapest first: what a shopper needs
// before trusting any single store's banner.
export function compareGroups(deals) {
  const byTitle = new Map();
  for (const deal of deals) {
    if (!byTitle.has(deal.title)) byTitle.set(deal.title, []);
    byTitle.get(deal.title).push(deal);
  }
  return [...byTitle.values()]
    .filter((group) => group.length > 1)
    .map((group) => [...group].sort((a, b) => a.price - b.price));
}
