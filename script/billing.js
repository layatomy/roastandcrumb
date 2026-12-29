// Bill, print, download and new order
"use strict";
function renderBill(t) {
  $("#billBody").innerHTML = `<div class="head"><h3>Roast &amp; Crumb</h3><p>Artisan coffee and cookie house<br>Invoice ${invoice.id}<br>${invoice.time}</p></div>${table(t)}<p class="head">Thank you for visiting.</p>`;
}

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
