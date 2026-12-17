// Sharp Bricklaying redesign demo, December 2026, round 4. No dependencies.
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var later = function (fn, ms) { return setTimeout(fn, ms); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // A pause button for each looping video, so anyone can stop the movement (WCAG 2.2.2). It shows once its
  // footage starts playing, so with reduced motion or no script it never appears. A pause holds: scrolling
  // away and back doesn't restart the video. resume() is the video's own play-if-on-screen check.
  function filmControl(v, btn, resume) {
    if (!v || !btn) return;
    var word = btn.querySelector("span"), what = btn.getAttribute("data-film-ctl");
    function show() {
      var held = v.hasAttribute("data-held");
      btn.classList.toggle("is-held", held);
      word.textContent = held ? "Play" : "Pause";
      btn.setAttribute("aria-label", (held ? "Play the " : "Pause the ") + what);
    }
    v.addEventListener("playing", function () { btn.hidden = false; });
    btn.addEventListener("click", function () {
      if (v.hasAttribute("data-held")) { v.removeAttribute("data-held"); resume(); }
      else { v.setAttribute("data-held", ""); v.pause(); }
      show();
    });
    show();
  }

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
    /* The button says what it will do: Menu while closed, Close while open. */
    var word = menu.lastChild && menu.lastChild.nodeType === 3 ? menu.lastChild : null;
    var setOpen = function (open) {
      top.setAttribute("data-open", open ? "true" : "false");
      menu.setAttribute("aria-expanded", open ? "true" : "false");
      if (word) word.nodeValue = open ? "Close" : "Menu";
      root.classList.toggle("menu-open", open);
    };
    menu.addEventListener("click", function () { setOpen(top.getAttribute("data-open") !== "true"); });
    /* A tap on a menu link (such as About, which stays on the page) closes the menu. */
    [].forEach.call(top.querySelectorAll("nav a"), function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && top.getAttribute("data-open") === "true") {
        setOpen(false);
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
    var hero = root.getAttribute("data-hero") || "film"; // set by the head script from ?hero=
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
      if (!visible || document.hidden || video.hasAttribute("data-held")) { video.pause(); return; }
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
    var ctl = section.querySelector(".xh__ctl");
    filmControl(video, ctl, play);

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
      // The pause button keeps to the footage's top right corner as it grows (100% is the button's own width).
      if (ctl) ctl.style.transform = "translate(calc(" + (L + w - 12).toFixed(1) + "px - 100%)," + (T + 12).toFixed(1) + "px)";
      // The words are pushed out by the edges of the picture and carry on off the screen.
      if (phone) {
        var dx = e * vw;
        wordL.style.transform = "translate(" + (-dx).toFixed(1) + "px," + (T - R.y).toFixed(1) + "px)";
        wordR.style.transform = "translate(" + dx.toFixed(1) + "px," + (T + h - R.y - R.h).toFixed(1) + "px)";
      } else {
        // The words give way more slowly than the frame grows, so the footage slides further under them before
        // they leave (Luke, 11 Dec: "let the type partly overlap it as you scroll").
        var push = (w - R.w) / 2 * 0.6 + smooth(0.45, 1, e) * 0.55 * vw, dy = cy - (R.y + R.h / 2);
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
    // While the scene comes up the screen the word is lifted, and on wide screens that took it past the scene's
    // top edge, where the paper cut it flat. So the lift stops short of the edge (room = how far it may rise),
    // easing in to that stop instead of halting on it.
    var room = 0;
    function measure() { room = Math.max(0, word.offsetTop - Math.max(16, window.innerHeight * 0.04)); }
    function paint() {
      var r = scene.getBoundingClientRect();
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
      var y = -r.top; // 0 when the top of the scene meets the top of the screen
      var lift = y * 0.38, soft = Math.min(room * 0.5, 90);
      if (soft < 1) lift = Math.max(lift, -room);
      else if (lift < soft - room) lift = -room + soft * Math.exp((lift + room - soft) / soft);
      sky.style.transform = "translate3d(0," + (y * 0.55).toFixed(1) + "px,0)";
      word.style.transform = "translate3d(0," + lift.toFixed(1) + "px,0)";
    }
    measure();
    paint();
    onResize.push(measure);
    onScroll.push(paint);
  })();

  // ---------- Wide photos open out to their full width as they come up the screen ----------
  // (data-widen, kept apart from the header's data-open, which says whether the phone menu is open.)
  document.querySelectorAll("[data-widen]").forEach(function (band) {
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

  // ---------- Footage further down the page: loads when it nears the screen, plays only while on it ----------
  // With reduced motion it never loads, and its poster shows.
  document.querySelectorAll("video[data-film]").forEach(function (v) {
    if (reduce || !("IntersectionObserver" in window)) return;
    v.muted = true;
    v.addEventListener("playing", function () { v.classList.add("is-playing"); });
    var on = false;
    var go = function () {
      if (on && !document.hidden && !v.hasAttribute("data-held")) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
    };
    filmControl(v, v.parentNode.querySelector("[data-film-ctl]"), go);
    new IntersectionObserver(function (en) {
      on = en[0].isIntersecting;
      if (on && !v.src) v.src = v.getAttribute("data-src");
      go();
    }, { rootMargin: "200px 0px" }).observe(v);
    document.addEventListener("visibilitychange", go);
  });

  // ---------- The brick close-ups drift a little against their photos as the page scrolls ----------
  // data-drift is the share of the distance from the middle of the screen that the close-up moves: small, slow.
  document.querySelectorAll("[data-drift]").forEach(function (el) {
    if (reduce) return;
    var k = parseFloat(el.getAttribute("data-drift")) || 0;
    function paint() {
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < -200 || r.top > vh + 200) return;
      var off = (r.top + r.height / 2) - vh / 2;
      el.style.transform = "translate3d(0," + (off * k).toFixed(1) + "px,0)";
    }
    paint();
    onScroll.push(paint);
  });

  // ---------- The page ends on SHARP, rising from the bottom edge as the footer comes up ----------
  document.querySelectorAll("[data-emerge]").forEach(function (word) {
    if (reduce) return;
    var foot = word.closest("footer") || word.parentNode;
    function paint() {
      var r = foot.getBoundingClientRect(), vh = window.innerHeight;
      if (r.top > vh) { word.style.setProperty("--rise", "34%"); return; }
      var p = clamp((vh - r.top) / r.height, 0, 1);
      word.style.setProperty("--rise", ((1 - smooth(0.25, 1, p)) * 34).toFixed(2) + "%");
    }
    paint();
    onScroll.push(paint);
    onResize.push(paint);
  });

  /* ── Enquiry form: sends the same request as the live site's form (js/main.js) to /api/send-email ── */
  var ask = document.querySelector("form[data-enquiry]");
  if (ask) {
    var opened = Date.now();
    var status = ask.querySelector(".ask__status");
    var send = ask.querySelector(".ask__send");
    var say = function (msg, isError) {
      status.textContent = msg;
      status.classList.toggle("is-error", !!isError);
    };
    ask.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(ask);
      var get = function (k) { return (f.get(k) || "").toString().trim(); };
      var missing = null;
      ["name", "email", "message"].forEach(function (k) {
        var el = ask.elements[k];
        var bad = !get(k) || (k === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get(k)));
        el.setAttribute("aria-invalid", bad ? "true" : "false");
        if (bad && !missing) missing = el;
      });
      if (missing) {
        say(missing.name === "email" && get("email") ? "Please enter a valid email address." : "Please fill in the fields marked required.", true);
        missing.focus();
        return;
      }
      if (get("_gotcha")) return;
      send.disabled = true;
      say("Sending.");
      var body = {
        name: get("name"), email: get("email"), phone: get("phone"),
        service: get("project_type"), message: get("message"),
        _gotcha: get("_gotcha"), elapsed: Date.now() - opened
      };
      /* The careers page sends an application, as the live careers form does. */
      if (ask.getAttribute("data-form") === "application") {
        body.form = "application";
        body.role = get("role");
        body.experience = get("experience");
      }
      fetch(ask.getAttribute("action"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }).then(function (r) {
        if (!r.ok) throw new Error("send failed");
        say(ask.getAttribute("data-success") || "Thanks. Your enquiry has been sent, and Luke will be in touch shortly.");
        ask.reset();
      }).catch(function () {
        say("That didn't send. Please email luke@sharpbricklaying.com.au or call 0431 052 354.", true);
      }).then(function () { send.disabled = false; });
    });
    /* "Apply for this role" fills in the role before the page moves to the form. */
    [].forEach.call(document.querySelectorAll("a[data-role]"), function (link) {
      link.addEventListener("click", function () {
        var pick = ask.elements.role;
        if (pick) pick.value = link.getAttribute("data-role");
      });
    });
  }

})();
