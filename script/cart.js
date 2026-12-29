// Shared helpers, saved order and totals
"use strict";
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
