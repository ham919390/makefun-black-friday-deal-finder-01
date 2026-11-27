// Bargain Lantern — router, search and filters.
// The grid keeps its state in the URL hash so a filtered view can be shared:
// #/ for all deals, #/real for real deals only, #/deal/<id> for one deal,
// #/about for the method page. Controls re-render the grid in place.

import { deals, categories, stores, discountOf, verdictOf } from "./data.js";
import { gridView, detailView, aboutView, notFoundView } from "./views.js";

const app = document.getElementById("app");

function counts() {
  const offs = deals.map(discountOf);
  const saves = deals.map((d) => d.was - d.price);
  return {
    total: deals.length,
    real: deals.filter((d) => verdictOf(d) === "Real deal").length,
    stores: stores.length,
    bestOff: Math.max(...offs),
    bestSave: Math.max(...saves),
  };
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.onlyReal && verdictOf(d) !== "Real deal") return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountOf(d) < state.minOff) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    off: (a, b) => discountOf(b) - discountOf(a),
    save: (a, b) => b.was - b.price - (a.was - a.price),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };
  return list.sort(by[state.sort] || by.off);
}

function renderGrid(state) {
  const list = applyFilters(state);
  app.innerHTML = gridView(list, { ...state, categories, stores }, counts());
  const q = document.getElementById("q");
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  const minoff = document.getElementById("minoff");
  const sort = document.getElementById("sort");
  q.addEventListener("input", () => {
    state.q = q.value;
    renderGrid(state);
    const again = document.getElementById("q");
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  cat.addEventListener("change", () => { state.cat = cat.value; renderGrid(state); });
  store.addEventListener("change", () => { state.store = store.value; renderGrid(state); });
  minoff.addEventListener("change", () => { state.minOff = Number(minoff.value); renderGrid(state); });
  sort.addEventListener("change", () => { state.sort = sort.value; renderGrid(state); });
}

function route() {
  const hash = location.hash || "#/";
  if (hash === "#/about") {
    app.innerHTML = aboutView();
    return;
  }
  if (hash.startsWith("#/deal/")) {
    const id = decodeURIComponent(hash.slice(7));
    const deal = deals.find((d) => d.id === id);
    if (!deal) { app.innerHTML = notFoundView(); return; }
    const sameProduct = deals.filter(
      (d) => d.title === deal.title && d.id !== deal.id,
    );
    app.innerHTML = detailView(deal, sameProduct);
    return;
  }
  const onlyReal = hash === "#/real";
  renderGrid({ q: "", cat: "", store: "", minOff: 0, sort: "off", onlyReal });
}

window.addEventListener("hashchange", route);
route();
