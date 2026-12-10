// Sharp Bricklaying redesign demo, December 2026, round 4. No dependencies.
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var later = function (fn, ms) { return setTimeout(fn, ms); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // Everything that follows the scroll shares one frame loop.
  var onScroll = [], onResize = [], queued = false;
  var queue = function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; onScroll.forEach(function (fn) { fn(); }); });
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", function () { onResize.forEach(function (fn) { fn(); }); queue(); });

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

  // Covers in the ground colour, taken away one course at a time, bottom first, alternating ends (css .courses).
  function makeCourses(n, gap) {
    var wrap = document.createElement("div");
    wrap.className = "courses";
    wrap.setAttribute("aria-hidden", "true");
    for (var i = 0; i < n; i++) {
      var c = document.createElement("i");
      c.style.transitionDelay = ((n - 1 - i) * gap) + "ms";
      wrap.appendChild(c);
    }
    return wrap;
  }
  function layCourses(wrap) {
    requestAnimationFrame(function () { requestAnimationFrame(function () { wrap.classList.add("is-laid"); }); });
  }

  // ---------- First screen: Built | the picture | Sharp. ----------
  // The scroll-expansion idea is from the 21st.dev "scroll-expansion-hero" component (ScrollExpandMedia). Here it
  // reads the page's own scroll position instead of capturing the wheel, so nothing about scrolling changes.
  (function () {
    var section = document.querySelector(".xh");
    if (!section) return;
    var hero = root.getAttribute("data-hero") || "plan"; // set by the head script from ?hero=
    var stage = section.querySelector(".xh__stage");
    var media = section.querySelector(".xh__media");
    var sheet = media.querySelector('.xh__sheet[data-hero-opt="' + hero + '"]');
    var slot = section.querySelector(".xh__slot");
    var edge = slot.querySelector(".xh__edge rect");
    var wordL = section.querySelector(".xh__w--l"), wordR = section.querySelector(".xh__w--r");
    var notes = section.querySelectorAll(".xh__note");
    // Stays as laid out, finished. The footage is never loaded, so its poster shows.
    if (reduce) { root.classList.add("hero-fallback"); return; }

    // 1. The opening. The page opens to the two words set together (that is the CSS). Each step after it adds a
    // class to the section, and a step that needs a picture waits for it as well as for its time.
    var done = false, timers = [], courses = null;
    var video = sheet.querySelector("video");
    var step = function (name) { section.classList.add(name); };
    function wait(ms, img, fn) {
      var t = Date.now();
      whenLoaded(img, function () {
        if (done) return;
        timers.push(later(function () { if (!done) fn(); }, Math.max(0, ms - (Date.now() - t))));
      });
    }
    // Scrolling before the opening has finished jumps it to its end.
    function finish() {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      section.classList.add("is-skip", "is-parted", "is-framed", "is-drawing", "is-built", "is-sited", "is-done");
      if (courses) { courses.remove(); courses = null; }
      play();
    }
    var end = function () { step("is-done"); done = true; };

    // The words part after half a second (a 1.1s move); the hairline starts as they settle (0.9s).
    wait(500, null, function () { step("is-parted"); });
    wait(1000, null, function () { step("is-framed"); });
    if (hero === "plan") {
      // The plan draws in Sharp green, the lines become the brick walls, then the site comes up round them.
      var walls = sheet.querySelector(".xh__walls"), site = sheet.querySelector(".xh__site");
      var paths = Array.prototype.slice.call(sheet.querySelectorAll(".xh__drawn path"));
      var stagger = 55, drawn = 1650 + (paths.length - 1) * stagger + 700; // when the last line is drawn
      paths.forEach(function (p, i) {
        // Hide each line without animating the hiding, then let the drawing animate.
        var len = Math.ceil(p.getTotalLength()) + 10;
        p.style.transition = "none";
        p.style.strokeDasharray = len + " " + len;
        p.style.strokeDashoffset = String(len);
        void getComputedStyle(p).strokeDashoffset;
        p.style.transition = "";
        p.style.transitionDelay = (i * stagger) + "ms";
      });
      wait(1600, null, function () {
        step("is-drawing");
        requestAnimationFrame(function () { paths.forEach(function (p) { p.style.strokeDashoffset = "0"; }); });
      });
      wait(drawn + 150, walls, function () {
        step("is-built");
        wait(700, site, function () { step("is-sited"); wait(650, null, end); });
      });
    } else if (hero === "wall") {
      // The photo is laid in the frame a course at a time, from the bottom.
      var n = 12, gap = 85;
      courses = makeCourses(n, gap);
      courses.classList.add("xh__courses");
      media.appendChild(courses);
      wait(1900, sheet.querySelector("img"), function () {
        layCourses(courses);
        wait(n * gap + 600, null, function () {
          courses.remove(); courses = null;
          step("is-sited");
          wait(500, null, end);
        });
      });
    } else {
      // The footage fades in over its poster and plays only while it is on screen.
      video.muted = true;
      video.src = video.getAttribute("data-src");
      wait(1900, sheet.querySelector("img"), function () { step("is-sited"); play(); wait(1000, null, end); });
    }

    var visible = true;
    function play() {
      if (!video || !section.classList.contains("is-sited")) return;
      if (!visible || document.hidden) { video.pause(); return; }
      var started = video.play();
      if (started && started.catch) started.catch(function () {});
    }
    if (video) {
      video.addEventListener("playing", function () { video.classList.add("is-playing"); });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; play(); }).observe(section);
      }
      document.addEventListener("visibilitychange", play);
    }

    // 2. As the page scrolls, the picture grows from the gap between the words to the whole screen.
    // Each sheet carries its picture's size in pixels and two focal points: the one kept in the middle of the
    // small frame, and the one in the middle once the picture fills the screen.
    var pair = function (name) { var v = sheet.getAttribute(name).split(" "); return { x: +v[0], y: +v[1] }; };
    var size = pair("data-size"), F0 = pair("data-f0"), F1 = pair("data-f1");
    section.classList.add("is-live");
    sheet.style.width = size.x + "px";
    sheet.style.height = size.y + "px";
    var R, vw, vh, phone, mqPhone = window.matchMedia("(max-width: 759px)"); // the same breakpoint as the CSS
    function measure() {
      vw = stage.clientWidth; vh = stage.clientHeight;
      var s = stage.getBoundingClientRect(), r = slot.getBoundingClientRect();
      R = { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
      phone = mqPhone.matches;
      // The hairline runs just inside the frame's edge.
      edge.setAttribute("x", "0.625");
      edge.setAttribute("y", "0.625");
      edge.setAttribute("width", Math.max(0, R.w - 1.25).toFixed(2));
      edge.setAttribute("height", Math.max(0, R.h - 1.25).toFixed(2));
      edge.style.setProperty("--len", (2 * (R.w + R.h)).toFixed(1));
      if (courses) {
        // A little over the frame's edge on every side, so no sliver of the photo shows round the covers.
        courses.style.left = (R.x - 2) + "px"; courses.style.top = (R.y - 2) + "px";
        courses.style.width = (R.w + 4) + "px"; courses.style.height = (R.h + 4) + "px";
      }
    }
    function paint() {
      var run = section.offsetHeight - vh;
      var p = clamp(-section.getBoundingClientRect().top / (run * 0.78), 0, 1); // the rest of the run holds it open
      var e = smooth(0, 1, p);
      var w = lerp(R.w, vw, e), h = lerp(R.h, vh, e);
      var cx = lerp(R.x + R.w / 2, vw / 2, e), cy = lerp(R.y + R.h / 2, vh / 2, e);
      var L = cx - w / 2, T = cy - h / 2;
      media.style.clipPath = "inset(" + T.toFixed(1) + "px " + (vw - L - w).toFixed(1) + "px " + (vh - T - h).toFixed(1) + "px " + L.toFixed(1) + "px)";
      // The picture always covers the frame, zooming out a little and drifting from F0 to F1.
      var s = lerp(Math.max(R.w / size.x, R.h / size.y), Math.max(vw / size.x, vh / size.y), e);
      var tx = clamp(cx - lerp(F0.x, F1.x, e) * s, L + w - size.x * s, L);
      var ty = clamp(cy - lerp(F0.y, F1.y, e) * s, T + h - size.y * s, T);
      sheet.style.transform = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) scale(" + s.toFixed(4) + ")";
      // The words are pushed out by the edges of the picture and carry on off the screen.
      if (phone) {
        var dx = e * vw;
        wordL.style.transform = "translate(" + (-dx).toFixed(1) + "px," + (T - R.y).toFixed(1) + "px)";
        wordR.style.transform = "translate(" + dx.toFixed(1) + "px," + (T + h - R.y - R.h).toFixed(1) + "px)";
      } else {
        var push = (w - R.w) / 2 + e * 0.1 * vw, dy = cy - (R.y + R.h / 2);
        wordL.style.transform = "translate(" + (-push).toFixed(1) + "px," + dy.toFixed(1) + "px)";
        wordR.style.transform = "translate(" + push.toFixed(1) + "px," + dy.toFixed(1) + "px)";
      }
      var n = 1 - smooth(0, 0.15, e);
      notes.forEach(function (el, i) {
        el.style.opacity = n.toFixed(3);
        el.style.transform = "translateX(" + ((i ? 1 : -1) * e * 20) + "vw)";
      });
      // Any scroll at all ends the opening: the frame is starting to open, and the hairline and the wall's
      // courses only fit the frame at rest.
      if (p > 0.004) finish();
    }
    measure();
    paint();
    onResize.push(measure);
    onScroll.push(paint);
  })();

  // ---------- Layered depth: the sky and the word move slower than the walls, so the walls rise over the word ----------
  (function () {
    var scene = document.querySelector(".depth");
    if (!scene || reduce) return;
    var sky = scene.querySelector(".depth__sky"), word = scene.querySelector(".depth__word");
    function paint() {
      var r = scene.getBoundingClientRect();
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
      var y = -r.top; // 0 when the top of the scene meets the top of the screen
      sky.style.transform = "translate3d(0," + (y * 0.55).toFixed(1) + "px,0)";
      word.style.transform = "translate3d(0," + (y * 0.38).toFixed(1) + "px,0)";
    }
    paint();
    onScroll.push(paint);
  })();

  // ---------- The crew photo opens out to the full width as it comes up the screen ----------
  document.querySelectorAll("[data-open]").forEach(function (band) {
    var img = band.querySelector("img");
    if (!img || reduce) return;
    function paint() {
      var r = band.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < -100 || r.top > vh + 100) return;
      var e = smooth(0, 1, (vh - r.top) / (vh * 0.85));
      img.style.setProperty("--in", (14 * (1 - e)).toFixed(2) + "%");
      img.style.setProperty("--sc", (1.1 - 0.1 * e).toFixed(4));
    }
    paint();
    onScroll.push(paint);
  });

  // ---------- A photo laid a course at a time (the project page) ----------
  document.querySelectorAll("[data-courses]").forEach(function (box) {
    var img = box.querySelector("img");
    if (img) img.loading = "eager";
    if (reduce || !img) { box.classList.add("is-ready"); return; }
    var n = parseInt(box.getAttribute("data-courses"), 10) || 12;
    var wrap = makeCourses(n, 70);
    box.appendChild(wrap);
    box.classList.add("is-ready");
    whenLoaded(img, function () {
      later(function () {
        layCourses(wrap);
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
  // The head script checks for this after 8 seconds. Without it, it shows every heading and photo as they stand.
  root.classList.add("js-ok");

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
  // Only a change of width moves the wheel; a phone's toolbar showing or hiding changes the height alone.
  var wheelW = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth === wheelW) return;
    wheelW = window.innerWidth;
    centre(active < 0 ? 0 : active, false); paint();
  });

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
