// Page switching and start-up (load this last)
"use strict";
function show(focus) {
  let view = location.hash.slice(1);
  if (!["menu", "preview", "bill"].includes(view)) view = "menu";
  const t = totals();
  if (view !== "menu" && !t.count) view = "menu";
  if (view === "bill" && !invoice) view = "preview";
  if (location.hash && location.hash !== "#" + view) history.replaceState(null, "", "#" + view);
  const swap = () => {
    if (view === "preview") renderPreview(t);
    if (view === "bill") renderBill(t);
    for (const v of ["menu", "preview", "bill"]) $("#" + v).hidden = v !== view;
    if (focus) { if (view === "menu") $("#h-menu").scrollIntoView({ behavior: "instant" }); else scrollTo(0, 0); $("#h-" + view).focus({ preventScroll: true }); }
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (focus && !still && document.startViewTransition) document.startViewTransition(swap); else swap();
}
const go = v => { if (location.hash === "#" + v) show(true); else location.hash = v; };
addEventListener("hashchange", () => show(true));
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));

paint();
show(false);
loadPhotos();
HERO.forEach(addSlide);
