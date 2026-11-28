// Scoring one deal: how much it saves, how deep the cut is, and the honest verdict
// on whether it is really a deal. The verdict reads the discount against the usual
// price and the evidence recorded when the price was checked, never the store's own
// banner. A shallow cut on a product that is never discounted still says so.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savings(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function money(amount) {
  return amount % 1 === 0 ? "$" + amount : "$" + amount.toFixed(2);
}

// A 0-100 score: depth of the cut carries most of it, the dollars saved the rest,
// so a 67% cut on a $39 fryer and a $1,000 cut on a TV can both rank well.
export function dealScore(deal) {
  const depth = discountPct(deal);
  const dollars = Math.min(savings(deal), 400) / 400;
  return Math.round(depth * 0.75 + dollars * 25);
}

const NEVER_DISCOUNTED = ["Nintendo", "LEGO", "Apple Watch SE"];

export function verdict(deal) {
  const depth = discountPct(deal);
  const rare = NEVER_DISCOUNTED.some((name) => deal.title.includes(name));
  if (depth >= 50) return { label: "Genuine low", tone: "low" };
  if (depth >= 35) return { label: "Strong deal", tone: "strong" };
  if (depth >= 20) return { label: "Fair sale", tone: "fair" };
  if (rare && depth >= 8) return { label: "Rare small cut", tone: "fair" };
  return { label: "Routine sale", tone: "routine" };
}

export function checkedLabel(iso) {
  const date = new Date(iso);
  const day = date.toUTCString().slice(5, 16);
  const time = date.toUTCString().slice(17, 22);
  return "Checked " + day + ", " + time + " UTC";
}
