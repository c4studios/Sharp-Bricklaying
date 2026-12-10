// The ideas page for Luke (/redesign/options/), December 2026, round 4. No dependencies.
// Self-contained on purpose: it does not load /redesign/js/redesign.js, so the home page's script can change freely.
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var smooth = function (a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------- Mobile menu (the same behaviour as the rest of the demo) ----------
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

  // ---------- Drawn and built: a real range input laid over the picture ----------
  // The input does the work for keyboards and screen readers. Pointer handling is added so a tap or drag anywhere
  // on the picture moves the handle in every browser (Safari on iPhone only drags a range from its thumb).
  (function () {
    var frame = document.querySelector(".o-cmp__frame");
    if (!frame) return;
    var input = frame.querySelector(".o-cmp__input");
    var THUMB = 44; // the thumb's width in options.css
    function set(v) {
      v = clamp(v, 0, 100);
      input.value = String(v);
      frame.style.setProperty("--v", (v / 100).toFixed(4));
      var r = Math.round(v);
      input.setAttribute("aria-valuetext",
        r === 0 ? "The photo fills the picture" :
        r === 100 ? "The plan fills the picture" :
        "The plan covers " + r + "% of the picture");
    }
    function fromX(x) {
      var r = frame.getBoundingClientRect();
      set(((x - r.left - THUMB / 2) / Math.max(1, r.width - THUMB)) * 100);
    }
    input.addEventListener("input", function () { set(parseFloat(input.value) || 0); });

    // Keys: arrows move 2%, Page Up and Down 10%, Home and End go to either side.
    input.addEventListener("keydown", function (e) {
      var v = parseFloat(input.value) || 0;
      var step = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2, PageUp: 10, PageDown: -10 }[e.key];
      if (step) v += step;
      else if (e.key === "Home") v = 0;
      else if (e.key === "End") v = 100;
      else return;
      e.preventDefault();
      set(v);
    });

    // Mouse and pen follow at once. A finger only takes the handle once it has clearly moved sideways, or on a
    // tap, so a vertical swipe that starts on the picture still scrolls the page (touch-action: pan-y hands
    // those to the browser) without moving the handle.
    var active = null, touch = false, dragging = false, x0 = 0, y0 = 0, v0 = 50;
    input.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      active = e.pointerId; touch = e.pointerType === "touch"; dragging = !touch;
      x0 = e.clientX; y0 = e.clientY; v0 = parseFloat(input.value) || 0;
      try { input.setPointerCapture(e.pointerId); } catch (err) { /* not supported */ }
      if (!touch) fromX(e.clientX);
    });
    input.addEventListener("pointermove", function (e) {
      if (e.pointerId !== active) return;
      if (!dragging) {
        var dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
        if (dy > 8 && dy >= dx) { active = null; set(v0); return; } // a scroll: leave the handle where it was
        if (dx < 8) { set(v0); return; }
        dragging = true;
      }
      fromX(e.clientX);
    });
    var end = function (e) {
      if (e.pointerId !== active) return;
      var dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
      if (dragging || (dx < 8 && dy < 8)) fromX(e.clientX);
      active = null;
    };
    input.addEventListener("pointerup", end);
    // The browser took the touch for scrolling: put back anything it moved on the way.
    input.addEventListener("pointercancel", function (e) {
      if (e.pointerId !== active) return;
      if (!dragging) set(v0);
      active = null;
    });
    input.addEventListener("lostpointercapture", function (e) { if (e.pointerId === active) active = null; });

    set(parseFloat(input.value) || 50);
  })();

  // ---------- The footage band ----------
  (function () {
    var band = document.querySelector("[data-band]");
    if (!band) return;
    var media = band.querySelector(".o-band__media");
    var video = band.querySelector("video");
    var toggle = band.querySelector(".o-band__toggle");
    var phone = window.matchMedia("(max-width: 759px)");

    // It opens from inset to full width as it comes up the screen. With reduced motion it stays full width.
    if (!reduce) {
      var queued = false;
      var paint = function () {
        queued = false;
        var r = band.getBoundingClientRect(), vh = window.innerHeight;
        if (r.bottom < -100 || r.top > vh + 100) return;
        var e = smooth(0, 1, (vh - r.top) / (vh * 0.85));
        var most = phone.matches ? 6 : 14;
        media.style.setProperty("--in", (most * (1 - e)).toFixed(2) + "%");
        media.style.setProperty("--sc", (1.1 - 0.1 * e).toFixed(4));
      };
      var queue = function () { if (!queued) { queued = true; requestAnimationFrame(paint); } };
      window.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("resize", queue);
      paint();
    }

    // It plays only while it's on screen. With reduced motion it waits on its poster until Play is pressed.
    if (!video) return;
    var wanted = !reduce, onScreen = false;
    function label() {
      toggle.textContent = wanted ? "Pause the footage" : "Play the footage";
    }
    function sync() {
      if (wanted && onScreen) {
        if (video.preload !== "auto") video.preload = "auto";
        var p = video.play();
        if (p && p.catch) p.catch(function () { wanted = false; label(); });
      } else if (!video.paused) {
        video.pause();
      }
    }
    if (toggle) {
      toggle.hidden = false;
      label();
      toggle.addEventListener("click", function () { wanted = !wanted; label(); sync(); });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { onScreen = en.isIntersecting; });
        sync();
      }, { threshold: 0.2 }).observe(media);
    } else {
      onScreen = true;
      sync();
    }
  })();
})();
