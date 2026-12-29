(() => {
"use strict";
// Shop settings: change these to suit your shop. Rates are fractions (0.05 = 5%).
const CONFIG = { currency: "₹", taxRate: 0, discountRate: 0 };
// Photos: put your own URL or path per item id here to replace the Wikipedia photo.
const IMAGE_URLS = {};

// id, name, category, price, description
const ITEMS = [
 ["espresso","Espresso","Coffee",120,"A short, syrupy double shot with a hazel crema."],
 ["choc-chip","Classic Chocolate Chip","Cookie",90,"Brown butter dough with dark chocolate puddles."],
 ["cortado","Cortado","Coffee",150,"Espresso cut with an equal pour of warm milk."],
 ["double-fudge","Double Fudge","Cookie",110,"Cocoa dough, chocolate chunks and a soft middle."],
 ["flat-white","Flat White","Coffee",180,"Ristretto shots under thin, velvety microfoam."],
 ["oat-raisin","Oatmeal Raisin","Cookie",80,"Chewy oats, plump raisins and cinnamon."],
 ["cappuccino","Cappuccino","Coffee",170,"Equal parts espresso, steamed milk and foam."],
 ["macadamia","White Choc Macadamia","Cookie",130,"Buttery nuts and creamy white chocolate."],
 ["americano","Americano","Coffee",140,"Espresso lengthened with hot water."],
 ["peanut","Peanut Butter","Cookie",95,"Crumbly, salty-sweet, fork-pressed."],
 ["cold-brew","Cold Brew","Coffee",200,"Steeped for 18 hours, smooth over ice."],
 ["snickerdoodle","Snickerdoodle","Cookie",85,"Soft sugar cookie rolled in cinnamon."],
 ["mocha","Mocha","Coffee",210,"Espresso, dark chocolate and steamed milk."],
 ["matcha","Matcha Shortbread","Cookie",120,"Crisp butter shortbread with green tea."],
 ["macchiato","Caramel Macchiato","Coffee",230,"Vanilla milk marked with espresso and caramel."],
 ["red-velvet","Red Velvet","Cookie",125,"Cocoa-kissed crumb with white chocolate."],
 ["vanilla-latte","Vanilla Latte","Coffee",210,"A mellow latte with real vanilla syrup."],
 ["biscotti","Espresso Biscotti","Cookie",100,"Twice-baked and made for dunking."],
 ["breve","Hazelnut Breve","Coffee",240,"Espresso with steamed half-and-half and hazelnut."],
 ["salted-caramel","Salted Caramel Cookie","Cookie",135,"Gooey caramel centre and flaky sea salt."]
].map(([id,name,cat,price,desc], i) => ({id,name,cat,price,desc,i}));

// Wikipedia article whose lead photo illustrates each item
const WIKI = {espresso:"Espresso","choc-chip":"Chocolate chip cookie",cortado:"Cortado","double-fudge":"Chocolate brownie","flat-white":"Flat white","oat-raisin":"Oatmeal raisin cookie",cappuccino:"Cappuccino",macadamia:"Macadamia",americano:"Caffè Americano",peanut:"Peanut butter cookie","cold-brew":"Cold brew coffee",snickerdoodle:"Snickerdoodle",mocha:"Caffè mocha",matcha:"Matcha",macchiato:"Latte macchiato","red-velvet":"Red velvet cake","vanilla-latte":"Latte",biscotti:"Biscotti",breve:"Caffè latte","salted-caramel":"Cookie"};

// Background photos from Pexels, chosen one by one. Replace any url with your own image if you like.
const HERO = [
  ["Iced coffee", 8619614], ["Espresso", 40483968], ["Cappuccino", 19851795],
  ["Iced latte", 7437946], ["Cold coffee", 38028984], ["Coffee and beans", 5844261]
].map(([name, id]) => ({ name, url: `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600` }));

const $ = s => document.querySelector(s);
const byId = Object.fromEntries(ITEMS.map(x => [x.id, x]));
const money = n => CONFIG.currency + n.toFixed(2);
const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
const clamp = v => Math.min(99, Math.max(0, parseInt(v, 10) || 0));

const store = {
  get() { try { return JSON.parse(sessionStorage.getItem("rc-order")) || {}; } catch { return {}; } },
  set(v) { try { sessionStorage.setItem("rc-order", JSON.stringify(v)); } catch {} }
};
const saved = store.get();
const cart = {};
for (const id in saved.cart || {}) if (Object.hasOwn(byId, id) && clamp(saved.cart[id])) cart[id] = clamp(saved.cart[id]);
let invoice = saved.invoice || null;
const save = () => store.set({ cart, invoice });
const say = t => { $("#live").textContent = t; };

function totals() {
  const lines = ITEMS.filter(x => cart[x.id]).map(x => ({ ...x, qty: cart[x.id], total: x.price * cart[x.id] }));
  const sub = lines.reduce((s, l) => s + l.total, 0);
  const discount = round(sub * CONFIG.discountRate);
  const tax = round((sub - discount) * CONFIG.taxRate);
  return { lines, sub, discount, tax, total: round(sub - discount + tax), count: lines.reduce((s, l) => s + l.qty, 0) };
}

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

function table(t) {
  const extra = (label, val) => `<tr><td colspan="3">${label}</td><td>${val}</td></tr>`;
  return `<table><caption class="sr">Order items</caption>
  <thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Unit price</th><th scope="col">Total</th></tr></thead>
  <tbody>${t.lines.map(l => `<tr><td>${l.name}</td><td>${l.qty}</td><td>${money(l.price)}</td><td>${money(l.total)}</td></tr>`).join("")}</tbody>
  <tfoot>${extra("Subtotal", money(t.sub))}
  ${extra(`Discount (${round(CONFIG.discountRate * 100)}%)`, "−" + money(t.discount))}
  ${extra(`Tax (${round(CONFIG.taxRate * 100)}%)`, money(t.tax))}
  ${extra("Total payable", money(t.total))}</tfoot></table>`;
}

function show(focus) {
  let view = location.hash.slice(1);
  if (!["menu", "preview", "bill"].includes(view)) view = "menu";
  const t = totals();
  if (view !== "menu" && !t.count) view = "menu";
  if (view === "bill" && !invoice) view = "preview";
  if (location.hash && location.hash !== "#" + view) history.replaceState(null, "", "#" + view);
  const swap = () => {
    if (view === "preview") $("#previewBody").innerHTML = table(t);
    if (view === "bill") $("#billBody").innerHTML = `<div class="head"><h3>Roast &amp; Crumb</h3><p>Artisan coffee and cookie house<br>Invoice ${invoice.id}<br>${invoice.time}</p></div>${table(t)}<p class="head">Thank you for visiting.</p>`;
    for (const v of ["menu", "preview", "bill"]) $("#" + v).hidden = v !== view;
    if (focus) { if (view === "menu") $("#h-menu").scrollIntoView({ behavior: "instant" }); else scrollTo(0, 0); $("#h-" + view).focus({ preventScroll: true }); }
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (focus && !still && document.startViewTransition) document.startViewTransition(swap); else swap();
}
const go = v => { if (location.hash === "#" + v) show(true); else location.hash = v; };
addEventListener("hashchange", () => show(true));
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));

$("#submit").onclick = () => {
  if (!totals().count) { $("#error").textContent = "Your order is empty. Add at least one item before submitting."; return; }
  go("preview");
};
$("#proceed").onclick = () => {
  if (!invoice) {
    const now = new Date();
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("");
    invoice = { id: `RC-${day}-${Date.now().toString(36).slice(-5).toUpperCase()}`, time: now.toLocaleString() };
    save();
  }
  go("bill");
};
$("#print").onclick = () => window.print();
$("#download").onclick = () => {
  const css = "body{font-family:system-ui,sans-serif;color:#1C1917;max-width:720px;margin:32px auto;padding:0 12px}.head{text-align:center}h3{font:700 2rem Georgia,serif;margin:0}table{width:100%;border-collapse:collapse}th,td{padding:8px;border-bottom:1px solid #ddd;text-align:right}th:first-child,td:first-child{text-align:left}tfoot tr:last-child{font-weight:800;font-size:1.2rem}caption{position:absolute;clip-path:inset(50%)}";
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${invoice.id}</title><style>${css}</style></head><body>${$("#billBody").innerHTML}</body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `roast-and-crumb-${invoice.id}.html` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  say("Bill downloaded.");
};
$("#reset").onclick = () => {
  for (const id in cart) delete cart[id];
  invoice = null; save(); paint(); go("menu");
};

const slides = [];
let current = 0, paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
function showSlide(i) {
  current = i;
  slides.forEach((s, n) => s.el.classList.toggle("show", n === i));
  $("#slideName").textContent = slides[i].name;
}
function addSlide(x) {
  const test = new Image();
  test.onload = () => {
    const el = document.createElement("div");
    el.className = "slide";
    el.style.backgroundImage = `url("${x.url}")`;
    $(".hero").prepend(el);
    slides.push({ el, name: x.name });
    if (slides.length === 1) showSlide(0);
  };
  test.src = x.url;
}
setInterval(() => { if (!paused && slides.length > 1 && !document.hidden) showSlide((current + 1) % slides.length); }, 5000);
const pauseLabel = () => { $("#pause").textContent = paused ? "Play photos" : "Pause photos"; $("#pause").removeAttribute("aria-pressed"); };
$("#pause").onclick = () => { paused = !paused; pauseLabel(); };
pauseLabel();
$("#order").onclick = () => { $("#h-menu").scrollIntoView(); $("#h-menu").focus({ preventScroll: true }); };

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

paint();
show(false);
loadPhotos();
HERO.forEach(addSlide);
})();
