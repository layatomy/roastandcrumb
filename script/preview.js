// Order preview
"use strict";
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

function renderPreview(t) { $("#previewBody").innerHTML = table(t); }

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
