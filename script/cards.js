// Item cards, quantities, search, sort and card photos
"use strict";
// Fallback drawing shown when a photo is missing or offline
function placeholder(x) {
  const art = x.cat === "Coffee"
    ? '<path d="M140 110h110v60a55 55 0 0 1-110 0z" fill="#7C2D12"/><path d="M250 125h15a22 22 0 0 1 0 44h-20" fill="none" stroke="#7C2D12" stroke-width="12"/><path d="M170 92q-14-18 0-36M210 92q-14-18 0-36" fill="none" stroke="#D97706" stroke-width="7" stroke-linecap="round"/>'
    : '<circle cx="200" cy="150" r="85" fill="#D97706"/><g fill="#431407"><circle cx="170" cy="120" r="13"/><circle cx="232" cy="135" r="11"/><circle cx="185" cy="185" r="12"/><circle cx="228" cy="188" r="8"/></g>';
  return "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#FFEDD5"/>' + art + "</svg>");
}
document.addEventListener("error", e => {
  const img = e.target;
  if (img.tagName === "IMG" && !img.dataset.failed) { img.dataset.failed = 1; img.src = placeholder(byId[img.dataset.id]); }
}, true);

const cards = {};
for (const x of ITEMS) {
  const el = document.createElement("article");
  el.className = "card";
  el.dataset.id = x.id;
  el.innerHTML = `<img src="${IMAGE_URLS[x.id] || placeholder(x)}" data-id="${x.id}" alt="${x.name}">
  <div class="body"><span class="tag">${x.cat}</span><h3>${x.name}</h3><p>${x.desc}</p>
  <div class="price">${money(x.price)}</div>
  <div class="row step">
    <button class="ghost" data-act="dec" aria-label="Decrease ${x.name}">−</button>
    <input type="number" min="0" max="99" inputmode="numeric" aria-label="Quantity of ${x.name}">
    <button class="ghost" data-act="inc" aria-label="Increase ${x.name}">+</button>
  </div>
  <div class="row">
    <button class="primary" data-act="add" aria-label="Add ${x.name}">Add</button>
    <button class="ghost rm" data-act="remove" aria-label="Remove ${x.name}">Remove</button>
  </div></div>`;
  cards[x.id] = el;
  $("#grid").append(el);
}

function paint() {
  for (const x of ITEMS) {
    const q = cart[x.id] || 0, el = cards[x.id];
    el.classList.toggle("on", q > 0);
    el.querySelector("input").value = q;
    el.querySelector('[data-act="dec"]').disabled = !q;
    el.querySelector('[data-act="remove"]').disabled = !q;
  }
  const t = totals();
  $("#summary").textContent = `${t.count} ${t.count === 1 ? "item" : "items"} · Subtotal ${money(t.sub)}`;
}

function setQty(id, v) {
  const q = clamp(v);
  if (q === (cart[id] || 0)) return paint();
  if (q) cart[id] = q; else delete cart[id];
  invoice = null;
  $("#error").textContent = "";
  save(); paint();
  say(`${byId[id].name}: ${q ? q + " in your order" : "removed"}. Subtotal ${money(totals().sub)}.`);
}

$("#grid").addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const id = b.closest(".card").dataset.id, q = cart[id] || 0, act = b.dataset.act;
  setQty(id, act === "remove" ? 0 : act === "dec" ? q - 1 : q + 1);
  if (b.disabled) cards[id].querySelector('[data-act="add"]').focus();
});
$("#grid").addEventListener("change", e => setQty(e.target.closest(".card").dataset.id, e.target.value));

function filter() {
  const q = $("#search").value.trim().toLowerCase(), mode = $("#sort").value;
  const list = [...ITEMS].sort((a, b) => mode === "low" ? a.price - b.price : mode === "high" ? b.price - a.price : a.i - b.i);
  let n = 0;
  list.forEach(x => {
    const show = `${x.name} ${x.desc} ${x.cat}`.toLowerCase().includes(q);
    cards[x.id].hidden = !show;
    if (show) n++;
    $("#grid").append(cards[x.id]);
  });
  $("#none").hidden = n > 0;
  say(`${n} ${n === 1 ? "item" : "items"} shown`);
}
$("#search").addEventListener("input", filter);
$("#sort").addEventListener("change", filter);
async function loadPhotos() {
  const titles = [...new Set(Object.values(WIKI))].join("|");
  const api = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail|name&pithumbsize=1600&pilimit=50&titles=" + encodeURIComponent(titles);
  let q = {};
  try { q = (await (await fetch(api)).json()).query || {}; } catch {}
  const moved = Object.fromEntries([...(q.normalized || []), ...(q.redirects || [])].map(r => [r.from, r.to]));
  const pages = Object.fromEntries(Object.values(q.pages || {}).map(p => [p.title, p]));
  const credits = new Set();
  for (const x of ITEMS) {
    let title = WIKI[x.id];
    for (let n = 0; n < 3 && moved[title]; n++) title = moved[title];
    const page = pages[title];
    const url = IMAGE_URLS[x.id] || page?.thumbnail?.source;
    if (!url) continue;
    const img = cards[x.id].querySelector("img");
    delete img.dataset.failed;
    img.src = url;
    if (!IMAGE_URLS[x.id]) credits.add(`<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(page.pageimage)}" target="_blank" rel="noopener">${x.name}</a>`);
  }
  if (credits.size) $("#credits").innerHTML = "Photo credits and licences (Wikimedia Commons): " + [...credits].join(" ");
}
