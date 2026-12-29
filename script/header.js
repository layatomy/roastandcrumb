// Background photo slideshow
"use strict";
// Background photos from Pexels, chosen one by one. Replace any url with your own image if you like.
const HERO = [
  ["Iced coffee", 8619614], ["Espresso", 40483968], ["Cappuccino", 19851795],
  ["Iced latte", 7437946], ["Cold coffee", 38028984], ["Coffee and beans", 5844261]
].map(([name, id]) => ({ name, url: `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600` }));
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
