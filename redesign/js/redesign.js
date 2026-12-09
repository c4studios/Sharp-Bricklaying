// Sharp Bricklaying redesign demo, December 2026, round 2. No dependencies.
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = root.getAttribute("data-hero"); // only the home page has one
  var later = function (fn, ms) { return setTimeout(fn, ms); };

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

  function whenLoaded(img, fn) {
    if (!img || (img.complete && img.naturalWidth)) { fn(); return; }
    var done = false;
    var go = function () { if (!done) { done = true; fn(); } };
    img.addEventListener("load", go);
    img.addEventListener("error", go);
    later(go, 4000);
  }

  // ---------- First screen, the plan: lines drawn, then the brick walls, then the site around them ----------
  if (hero === "plan") (function () {
    var fig = document.querySelector(".plan__fig");
    if (!fig || reduce) { root.classList.add("hero-fallback"); return; }
    var paths = Array.prototype.slice.call(fig.querySelectorAll(".plan__walls-drawn path"));
    paths.forEach(function (p, i) {
      // Hide each line without animating the hiding, then let the drawing animate.
      var len = Math.ceil(p.getTotalLength()) + 10;
      p.style.transition = "none";
      p.style.strokeDasharray = len + " " + len;
      p.style.strokeDashoffset = String(len);
      void getComputedStyle(p).strokeDashoffset;
      p.style.transition = "";
      p.style.transitionDelay = (i * 75) + "ms";
    });
    var walls = fig.querySelector(".plan__walls");
    whenLoaded(walls, function () {
      requestAnimationFrame(function () {
        fig.classList.add("is-drawing");
        requestAnimationFrame(function () {
          paths.forEach(function (p) { p.style.strokeDashoffset = "0"; });
        });
      });
      var drawn = 800 + paths.length * 75;
      later(function () { fig.classList.add("is-built"); }, drawn + 250);
      later(function () { fig.classList.add("is-sited"); }, drawn + 1050);
    });
  })();

  // ---------- First screen, hit and miss: a pale wall opens into a hit and miss bond, then clears ----------
  if (hero === "screen") (function () {
    var stage = document.querySelector(".screen__stage");
    if (!stage) return;
    var img = stage.querySelector(".screen__img");
    if (img) img.loading = "eager";
    var section = stage.closest(".screen");
    if (reduce) { stage.classList.add("is-ready"); section.classList.add("is-open"); return; }
    var bond = stage.querySelector(".screen__bond");
    var W = stage.clientWidth, H = stage.clientHeight;
    // Proportions of a WA standard brick laid hit and miss: a 230 mm brick, a gap about half a brick, 86 mm courses.
    var per = W >= 1100 ? 9 : W >= 700 ? 6 : 4;          // bricks across
    var unit = W / (per * 1.5);                           // one brick is 1 unit, its gap half a unit
    var brick = unit, gap = unit * 0.5, course = unit * 86 / 230;
    var rows = Math.ceil(H / course) + 1;
    var frag = document.createDocumentFragment();
    for (var r = 0; r < rows; r++) {
      var y = H - (r + 1) * course;                       // laid from the bottom course up
      var x = r % 2 ? -(brick + gap) / 2 : 0;
      var k = 0;
      while (x < W) {
        var isBrick = k % 2 === 0;
        var w = isBrick ? brick : gap;
        var c = document.createElement("i");
        c.className = isBrick ? "h" : "m";
        // Whole pixels with a pixel of overlap, so no hairline of the photo shows between pieces.
        c.style.left = Math.floor(x) + "px"; c.style.top = Math.floor(y) + "px";
        c.style.width = (Math.ceil(w) + 1) + "px"; c.style.height = (Math.ceil(course) + 1) + "px";
        c.style.transitionDelay = isBrick ? (r * 45 + (k % 4) * 20) + "ms" : (r * 28 + Math.random() * 120) + "ms";
        frag.appendChild(c);
        x += w; k++;
      }
    }
    bond.appendChild(frag);
    stage.classList.add("is-ready");
    whenLoaded(img, function () {
      later(function () { bond.classList.add("is-miss"); }, 350);
      later(function () { bond.classList.add("is-hit"); }, 350 + 600 + rows * 28 + 650);
      later(function () { section.classList.add("is-open"); }, 350 + 600 + rows * 28 + 650 + 350);
      later(function () { bond.remove(); }, 350 + 600 + rows * 28 + 650 + rows * 45 + 1400);
    });
  })();

  // ---------- A photo laid a course at a time (the first home screen, and the project page) ----------
  document.querySelectorAll("[data-courses]").forEach(function (box) {
    var opt = box.closest(".hero-opt");
    if (opt && !opt.classList.contains("hero-opt--" + hero)) return; // a first screen that isn't showing
    var img = box.querySelector("img");
    if (img) img.loading = "eager";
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
    whenLoaded(img, function () {
      later(function () {
        requestAnimationFrame(function () { requestAnimationFrame(function () { wrap.classList.add("is-laid"); }); });
        later(function () { wrap.remove(); }, n * 70 + 900);
      }, 150);
    });
  });

  // ---------- Headings rise and photos open as they come into view ----------
  var seen = document.querySelectorAll("[data-rise], [data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    seen.forEach(function (n) { io.observe(n); });
  } else {
    seen.forEach(function (n) { n.classList.add("is-in"); });
  }

  // ---------- Recent projects: a picker wheel. The centred project shows in the entry beside it ----------
  var wheel = document.querySelector(".wheel");
  if (!wheel) return;
  var list = wheel.querySelector(".wheel__list");
  var items = Array.prototype.slice.call(list.querySelectorAll(".wheel__item"));
  var entry = document.querySelector(".entry");
  var count = document.querySelector("[data-count]");
  var el = function (sel) { return entry.querySelector(sel); };
  var active = -1;
  var horizontal = function () { return getComputedStyle(list).display === "flex"; };

  function fill(i) {
    if (i === active) return;
    var first = active === -1;
    active = i;
    items.forEach(function (li, k) {
      var b = li.querySelector("button");
      b.setAttribute("aria-current", k === i ? "true" : "false");
      b.tabIndex = k === i ? 0 : -1;
    });
    if (count) count.textContent = (i + 1 < 10 ? "0" : "") + (i + 1);
    var d = items[i].dataset;
    var swap = function () {
      var photo = el(".entry__photo img");
      photo.src = d.photo + "-1400.webp";
      photo.srcset = d.photo + "-720.webp 720w, " + d.photo + "-1400.webp 1400w";
      photo.alt = d.alt;
      photo.style.objectPosition = d.pos || "";
      var sw = el(".entry__swatch");
      sw.src = d.swatch;
      sw.alt = d.swatchAlt;
      el(".entry__name").textContent = d.name;
      var facts = el(".entry__facts");
      facts.innerHTML = "";
      [["Brick", d.brick], ["Made by", d.maker], ["Supplied by", d.supplier], ["Bond", d.bond], ["Detail", d.detail], ["Where", d.where]].forEach(function (row) {
        if (!row[1]) return;
        var div = document.createElement("div");
        var dt = document.createElement("dt"); dt.textContent = row[0];
        var dd = document.createElement("dd"); dd.textContent = row[1];
        div.appendChild(dt); div.appendChild(dd);
        facts.appendChild(div);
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
    fill.t = later(swap, 220);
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
      if (reduce) { btn.style.opacity = Math.abs(d) < 0.15 ? 1 : 0.6; return; }
      var a = Math.max(-1, Math.min(1, d));
      btn.style.transform = h ? "rotateY(" + (a * -38) + "deg)" : "rotateX(" + (a * -52) + "deg) translateZ(0)";
      btn.style.opacity = String(Math.max(0.42, 1 - Math.abs(a) * 0.62));
    });
    fill(best);
  }

  var ticking = false;
  list.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; paint(); });
  }, { passive: true });
  window.addEventListener("resize", function () { centre(active < 0 ? 0 : active, false); paint(); });

  function centre(i, smooth) {
    var li = items[i];
    var how = smooth && !reduce ? "smooth" : "auto";
    if (horizontal()) list.scrollTo({ left: li.offsetLeft - (list.clientWidth - li.offsetWidth) / 2, behavior: how });
    else list.scrollTo({ top: li.offsetTop - (list.clientHeight - li.offsetHeight) / 2, behavior: how });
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
