/* The redesign's gallery: the job index switches which job's photos show, and a link to a job (the four in
   the opening, or a shared /redesign/gallery/#job-panel-... address) opens that job. Taken from the live
   site's js/main.js so the behaviour is the same; the photo viewer is the live site's own js/lightbox.js. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-job-tabs]").forEach(function (set) {
    var tabs = Array.prototype.slice.call(set.querySelectorAll("[data-job-tab]"));
    var panels = Array.prototype.slice.call(set.querySelectorAll(".gallery-job-panel"));
    if (!tabs.length || !panels.length) return;

    function activate(next) {
      var id = next.getAttribute("data-job-tab");
      tabs.forEach(function (t) {
        var on = t === next;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.setAttribute("tabindex", on ? "0" : "-1");
      });
      panels.forEach(function (p) {
        var on = p.id === id;
        p.classList.toggle("active", on);
        p.hidden = !on;
      });
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { activate(tab); });
      tab.addEventListener("keydown", function (e) {
        var n = i;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % tabs.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === "Home") n = 0;
        if (e.key === "End") n = tabs.length - 1;
        if (n === i) return;
        e.preventDefault();
        activate(tabs[n]);
        tabs[n].focus();
      });
    });
  });

  function openJob(id, smooth) {
    var tab = document.querySelector('[data-job-tab="' + id + '"]');
    var panel = document.getElementById(id);
    if (!tab || !panel) return false;
    tab.click();
    if (!panel.hasAttribute("tabindex")) panel.setAttribute("tabindex", "-1");
    panel.scrollIntoView({ behavior: smooth && !reduce ? "smooth" : "auto", block: "start" });
    panel.focus({ preventScroll: true });
    return true;
  }

  document.querySelectorAll("[data-open-job]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = (link.getAttribute("href") || "").replace(/^#/, "");
      if (!openJob(id, true)) return;
      e.preventDefault();
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    });
  });

  function fromAddress(smooth) {
    if (/^#job-panel-/.test(location.hash)) openJob(decodeURIComponent(location.hash.slice(1)), smooth);
  }
  fromAddress(false);
  window.addEventListener("hashchange", function () { fromAddress(true); });
})();
