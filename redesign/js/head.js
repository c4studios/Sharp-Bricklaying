/* Runs in the head of the home page and the project pages, before anything paints.
   It is a file of its own because the site's security header (Content-Security-Policy: script-src 'self')
   does not run scripts written inline in a page. Local `npx serve` sends no such header, so an inline script
   works locally and silently does nothing on Vercel. */
(function () {
  var d = document.documentElement;
  d.classList.add("js");
  /* Which first screen the home page shows: ?hero=film (the default since Luke picked it on 11 Dec 2026),
     ?hero=plan or ?hero=wall. Anything else is the footage. */
  var m = /[?&]hero=([a-z]+)/.exec(location.search), hero = m ? m[1] : "film";
  d.setAttribute("data-hero", hero === "wall" || hero === "plan" ? hero : "film");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) d.classList.add("hero-fallback");
  /* A project page's first photo shows whole after 3 seconds whatever happened. */
  setTimeout(function () { d.classList.add("courses-done"); }, 3000);
  /* Safety net. After 8 seconds the first screen shows finished whatever happened. If the page script also
     hasn't finished setting up by then (it adds js-ok), every heading and photo is shown as it stands. */
  setTimeout(function () {
    d.classList.add("hero-fallback");
    if (!d.classList.contains("js-ok")) d.classList.add("no-run");
  }, 8000);
})();
