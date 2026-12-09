// Sharp Bricklaying redesign demo, December 2026. No dependencies.
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile menu
  var top = document.querySelector(".top");
  var menu = document.querySelector(".top__menu");
  if (top && menu) {
    menu.addEventListener("click", function () {
      var open = top.getAttribute("data-open") === "true";
      top.setAttribute("data-open", open ? "false" : "true");
      menu.setAttribute("aria-expanded", open ? "false" : "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && top.getAttribute("data-open") === "true") {
        top.setAttribute("data-open", "false");
        menu.setAttribute("aria-expanded", "false");
        menu.focus();
      }
    });
  }

  // Courses: a photo is laid a course at a time, bottom course first, alternating ends.
  document.querySelectorAll("[data-courses]").forEach(function (box) {
    var img = box.querySelector("img");
    if (reduce || !img) { box.classList.add("is-ready"); return; }
    var n = parseInt(box.getAttribute("data-courses"), 10) || 12;
    var wrap = document.createElement("div");
    wrap.className = "courses";
    wrap.setAttribute("aria-hidden", "true");
    for (var i = 0; i < n; i++) {
      var c = document.createElement("i");
      c.style.transitionDelay = ((n - 1 - i) * 70) + "ms";
      wrap.appendChild(c);
    }
    box.appendChild(wrap);
    box.classList.add("is-ready");
    var lay = function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { wrap.classList.add("is-laid"); });
      });
      setTimeout(function () { wrap.remove(); }, n * 70 + 900);
    };
    if (img.complete && img.naturalWidth) setTimeout(lay, 150);
    else { img.addEventListener("load", function () { setTimeout(lay, 80); }); img.addEventListener("error", lay); }
  });

  // The range: a picker wheel of projects. The centred one shows in the entry beside it.
  var wheel = document.querySelector(".wheel");
  if (!wheel) return;
  var list = wheel.querySelector(".wheel__list");
  var items = Array.prototype.slice.call(list.querySelectorAll(".wheel__item"));
  var entry = document.querySelector(".entry");
  var el = function (sel) { return entry.querySelector(sel); };
  var active = -1;
  var horizontal = function () { return list.scrollWidth > list.clientWidth + 4 && getComputedStyle(list).display === "flex"; };

  function fill(i) {
    if (i === active) return;
    var first = active === -1;
    active = i;
    items.forEach(function (li, k) {
      var b = li.querySelector("button");
      b.setAttribute("aria-current", k === i ? "true" : "false");
      b.tabIndex = k === i ? 0 : -1;
    });
    var d = items[i].dataset;
    var swap = function () {
      var photo = el(".entry__photo img");
      photo.src = d.photo + "-1400.webp";
      photo.srcset = d.photo + "-720.webp 720w, " + d.photo + "-1400.webp 1400w";
      photo.alt = d.alt;
      var sw = el(".entry__swatch");
      sw.src = d.swatch;
      sw.alt = d.swatchAlt;
      el(".entry__name").textContent = d.name;
      var facts = el(".entry__facts");
      facts.innerHTML = "";
      [["Brick", d.brick], ["Made by", d.maker], ["Supplied by", d.supplier], ["Bond", d.bond], ["Detail", d.detail], ["Where", d.where]].forEach(function (row) {
        if (!row[1]) return;
        var dt = document.createElement("dt"); dt.textContent = row[0];
        var dd = document.createElement("dd"); dd.textContent = row[1];
        facts.appendChild(dt); facts.appendChild(dd);
      });
      el(".entry__note").textContent = d.note;
      var go = el(".entry__go");
      go.href = d.href;
      go.querySelector("span").textContent = d.go;
      entry.classList.remove("is-swapping");
    };
    if (first || reduce) { swap(); return; }
    entry.classList.add("is-swapping");
    clearTimeout(fill.t);
    fill.t = setTimeout(swap, 220);
  }

  function paint() {
    var h = horizontal();
    var r = list.getBoundingClientRect();
    var mid = h ? r.left + r.width / 2 : r.top + r.height / 2;
    var span = h ? r.width / 2 : r.height / 2;
    var best = 0, bestD = Infinity;
    items.forEach(function (li, k) {
      var b = li.getBoundingClientRect();
      var c = h ? b.left + b.width / 2 : b.top + b.height / 2;
      var d = (c - mid) / span; // -1 .. 1 across the visible wheel
      if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = k; }
      var btn = li.firstElementChild;
      if (reduce) { btn.style.opacity = Math.abs(d) < 0.15 ? 1 : 0.38; return; }
      var a = Math.max(-1, Math.min(1, d));
      btn.style.transform = h ? "rotateY(" + (a * -38) + "deg)" : "rotateX(" + (a * -52) + "deg) translateZ(0)";
      btn.style.opacity = String(Math.max(0.16, 1 - Math.abs(a) * 0.95));
    });
    fill(best);
  }

  var ticking = false;
  list.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; paint(); });
  }, { passive: true });
  window.addEventListener("resize", paint);

  function centre(i, smooth) {
    var li = items[i];
    if (horizontal()) list.scrollTo({ left: li.offsetLeft - (list.clientWidth - li.offsetWidth) / 2, behavior: smooth && !reduce ? "smooth" : "auto" });
    else list.scrollTo({ top: li.offsetTop - (list.clientHeight - li.offsetHeight) / 2, behavior: smooth && !reduce ? "smooth" : "auto" });
  }

  items.forEach(function (li, k) {
    li.querySelector("button").addEventListener("click", function () { centre(k, true); fill(k); });
  });
  list.addEventListener("keydown", function (e) {
    var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    var k = Math.max(0, Math.min(items.length - 1, active + step));
    centre(k, true); fill(k);
    items[k].querySelector("button").focus({ preventScroll: true });
  });

  centre(0, false);
  paint();
})();
