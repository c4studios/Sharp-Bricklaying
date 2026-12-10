/* Runs in the head, before anything paints. A file of its own because the site's security header
   (Content-Security-Policy: script-src 'self') does not run scripts written inline in a page. */
document.documentElement.classList.add("js");
