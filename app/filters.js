// Filtering and sorting for the deal board. Pure functions: they take the deal
// list and a set of choices and return a new list, so the board can re-render
// from any combination of search text, category, store, minimum discount and
// sort order without touching the page.

export function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedOf(deal) {
  return +(deal.was - deal.price).toFixed(2);
}

const verdictRank = { "new-low": 0, strong: 1, routine: 2, watch: 3 };

export function filterDeals(all, choice) {
  const query = (choice.query || "").trim().toLowerCase();
  return all.filter((deal) => {
    if (query) {
      const haystack = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (choice.category && choice.category !== "All" && deal.category !== choice.category) return false;
    if (choice.store && choice.store !== "All" && deal.store !== choice.store) return false;
    if (choice.minOff && discountOf(deal) < choice.minOff) return false;
    return true;
  });
}

export function sortDeals(list, key) {
  const copy = [...list];
  switch (key) {
    case "discount":
      return copy.sort((a, b) => discountOf(b) - discountOf(a) || savedOf(b) - savedOf(a));
    case "saved":
      return copy.sort((a, b) => savedOf(b) - savedOf(a));
    case "price-low":
      return copy.sort((a, b) => a.price - b.price);
    case "price-high":
      return copy.sort((a, b) => b.price - a.price);
    case "verdict":
      return copy.sort((a, b) => verdictRank[a.verdict] - verdictRank[b.verdict] || discountOf(b) - discountOf(a));
    default:
      return copy;
  }
}

export function boardStats(all, shown) {
  const totalSaved = all.reduce((sum, deal) => sum + savedOf(deal), 0);
  const averageOff = all.length
    ? Math.round(all.reduce((sum, deal) => sum + discountOf(deal), 0) / all.length)
    : 0;
  const newLows = all.filter((deal) => deal.verdict === "new-low").length;
  return {
    total: all.length,
    shown: shown.length,
    stores: new Set(all.map((deal) => deal.store)).size,
    totalSaved: Math.round(totalSaved),
    averageOff,
    newLows,
  };
}
