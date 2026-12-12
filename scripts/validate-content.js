const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

// The site is multi-page: the portfolio lives on /gallery, the enquiry form on
// /contact, and the home page carries a featured-work teaser plus a contact
// band. Each assertion below names the page it belongs to.
const pages = {
  home:    read('index.html'),
  gallery: read('gallery/index.html'),
  contact: read('contact/index.html')
};

const css = read('css/styles.css');

const panelMediaExclusions = {};

function read(relativePath) {
  const full = path.join(root, relativePath);
  if (!fs.existsSync(full)) fail(`Missing file: ${relativePath}`);
  return fs.readFileSync(full, 'utf8');
}

function fail(message) {
  throw new Error(message);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

function normalize(value) {
  return value
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&mdash;/g, '-')
    .replace(/&#8212;/g, '-')
    .replace(/&#x2014;/g, '-')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getPanel(panelId) {
  const pattern = new RegExp(`<article class="gallery-job-panel[^"]*" id="${panelId}"[\\s\\S]*?(?=\\n    <article class="gallery-job-panel"|\\n  </div>\\s*?</section>)`);
  const match = pages.gallery.match(pattern);
  if (!match) fail(`Missing panel ${panelId} on /gallery`);
  return match[0];
}

function imageFiles(relativeDir) {
  return fs
    .readdirSync(path.join(root, relativeDir))
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
    .sort((a, b) => a.localeCompare(b));
}

function videoFiles(relativeDir) {
  return fs
    .readdirSync(path.join(root, relativeDir))
    .filter((name) => /\.(mp4|webm)$/i.test(name))
    .sort((a, b) => a.localeCompare(b));
}

function assertPanelHasFolder(panelId, relativeDir) {
  const panel = getPanel(panelId);
  const exclusions = panelMediaExclusions[panelId]?.images || [];
  const files = imageFiles(relativeDir).filter((file) => !exclusions.includes(file));

  files.forEach((file) => {
    // Pages below the root reference media root-relative.
    const src = `/${relativeDir}/${file}`;
    assert(panel.includes(src), `${panelId} missing ${src}`);
  });

  exclusions.forEach((file) => {
    const src = `/${relativeDir}/${file}`;
    assert(!panel.includes(src), `${panelId} should not include ${src}`);
  });

  const srcMatches = panel.match(/<img src="([^"]+)"/g) || [];
  const folderMatches = srcMatches.filter(
    (match) => match.includes(`${relativeDir}/`) && !match.includes(`${relativeDir}/posters/`)
  );
  assert(
    folderMatches.length === files.length,
    `${panelId} expected ${files.length} images from ${relativeDir}, found ${folderMatches.length}`
  );
}

function assertPanelHasVideoFolder(panelId, relativeDir) {
  const panel = getPanel(panelId);
  const exclusions = panelMediaExclusions[panelId]?.videos || [];
  const files = videoFiles(relativeDir).filter((file) => !exclusions.includes(file));

  files.forEach((file) => {
    const src = `/${relativeDir}/${file}`;
    assert(panel.includes(src), `${panelId} missing ${src}`);
  });

  exclusions.forEach((file) => {
    const src = `/${relativeDir}/${file}`;
    assert(!panel.includes(src), `${panelId} should not include ${src}`);
  });

  // Alice St footage is rendered as poster facades (data-lightbox-video) that
  // open a single on-demand player in the shared lightbox, not inline <source>.
  const sourceMatches = panel.match(/(?:<source src|data-lightbox-video)="([^"]+)"/g) || [];
  const folderMatches = sourceMatches.filter((match) => match.includes(`${relativeDir}/`));
  assert(
    folderMatches.length === files.length,
    `${panelId} expected ${files.length} videos from ${relativeDir}, found ${folderMatches.length}`
  );
}

function assertLocalMediaExists(pageName, html) {
  const mediaRefs = html.matchAll(/\b(?:src|poster)="([^"]+)"/g);

  for (const match of mediaRefs) {
    const ref = match[1];
    if (/^(https?:|data:|mailto:|tel:|#)/i.test(ref) || ref === '') continue;
    const relative = ref.startsWith('/') ? ref.slice(1) : ref;
    assert(fs.existsSync(path.join(root, relative)), `${pageName}: missing local media ${ref}`);
  }
}

function assertTabsTargetPanels() {
  const panelIds = new Set(
    [...pages.gallery.matchAll(/<article class="gallery-job-panel[^"]*" id="([^"]+)"/g)].map((match) => match[1])
  );
  const tabTargets = [...pages.gallery.matchAll(/data-job-tab="([^"]+)"/g)].map((match) => match[1]);

  assert(tabTargets.length > 0, '/gallery has no job tabs');
  tabTargets.forEach((target) => {
    assert(panelIds.has(target), `Gallery tab targets missing panel: ${target}`);
  });
}

const requiredDescriptions = [
  'Set just back from the water this Shelley custom home combines raked ceilings, varying internal heights, and detailed structural elements across a tightly executed architectural footprint',
  'This substantial Willetton custom residence combines a self-contained granny flat, double rendered textured finishes, expansive double-glazed openings, and oversized sliding doors across a carefully executed architectural footprint.',
  'Designed with generous proportions, textured feature finishes, and expansive rear glazing, this Willetton home represents a thoughtful rebuild following the loss of the previous residence to fire.',
  'Taking shape in the heart of Branksome Gardens, City Beach, this custom residence brings together scale, clean detailing, and expansive openings designed for effortless modern living',
  'Alice St, Doubleview captures residential brickwork through progress photography and site footage, documenting the set-out, wall progression, and clean execution across the build.',
  'Small rear renovation and addition to the existing home, improving layout, functionality, and connection to the alfresco.',
  'Three side-by-side three-storey residences in Cottesloe, each with 3 bedrooms, private internal lift access, cellar, and rooftop entertaining, delivered across a complex sloping coastal site.',
  'Subiaco addition - a boundary wall adjoining the laneway, built solid to eye height for privacy before transitioning into a hit-and-miss bond to introduce airflow, filtered natural light, and visual interest. Turning a practical boundary wall into a well thought out feature.',
  'A refined addition completed using signature heritage red clay bricks, introducing a new family room and cellar to this home. Every detail was carefully considered to ensure the extension respects the character of the original residence.',
  'Boundary front wall featuring Carnaval Breeze Blocks. A striking architectural feature that proves sometimes, simplicity makes the biggest impact.',
  'A feature wall 62 courses high, using crystal venetian glass bricks. A project that is certainly one of a kind. $32,000 worth of bricks shipped over, 2.5+ tonnes of weight purely in the bricks and all stack bond with white mortex.'
];

const requiredQuote = '"I\'ve always believed in delivering the extra 1% - not just in our brickwork, but across every part of the process. The goal is simple: a detailed finished product for the client, the unseen extras that set up following trades properly, and an experience that everyone involved - enjoys being part of. Leaving behind work we\'re proud of and impressions of myself and my team that are remembered." - Luke Sharp';

const requiredContactHeading = "LET'S DISCUSS YOUR NEXT PROJECT.";
const requiredContactText = 'Whether your project is in planning or ready to commence, we welcome early enquiries. With our schedule often committed up to three months in advance, this allows us to properly plan, coordinate, and deliver each project to our standard while aligning with your proposed timeframe.';
const mudboardsLogoPath = 'images/Sponsors and Affiliates Logo/mudboards_badge_transparent_cropped.png';
const brickieGripLogoPath = 'images/Sponsors and Affiliates Logo/brickie_grip_logo.jpg';

const normalized = {
  home: normalize(pages.home),
  gallery: normalize(pages.gallery),
  contact: normalize(pages.contact)
};

// ── Structure ────────────────────────────────────────────────
assert(!pages.home.includes('<section id="before-after">'), 'The Process section still exists');
assert(!pages.home.includes('href="#before-after"'), 'Navigation still links to The Process');

Object.entries(pages).forEach(([name, html]) => assertLocalMediaExists(name, html));
assertTabsTargetPanels();

// ── Multi-page wiring ────────────────────────────────────────
// Every page reaches every other page, and the canonical is the live domain.
const canonicals = {
  home: 'https://sharpbricklaying.com.au/',
  gallery: 'https://sharpbricklaying.com.au/gallery',
  contact: 'https://sharpbricklaying.com.au/contact'
};

Object.entries(canonicals).forEach(([name, url]) => {
  assert(
    pages[name].includes(`<link rel="canonical" href="${url}">`),
    `${name} page is missing canonical ${url}`
  );
});

Object.entries(pages).forEach(([name, html]) => {
  assert(html.includes('href="/gallery"'), `${name} page does not link to /gallery`);
  assert(html.includes('href="/contact"'), `${name} page does not link to /contact`);
  assert(html.includes('href="/articles/"'), `${name} page does not link to /articles/`);
  assert(html.includes('id="nav"'), `${name} page is missing the main nav`);
  assert(html.includes('id="footer"'), `${name} page is missing the footer`);
});

// Every internal link must resolve to a file Vercel will actually serve.
// `npx serve` resolves extensionless URLs and Vercel does not, so a link that
// works locally can still 404 in production. Routes here come from directories.
function resolvesOnVercel(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (clean === '' || clean === '/') return fs.existsSync(path.join(root, 'index.html'));
  const rel = clean.replace(/^\//, '').replace(/\/$/, '');
  return (
    fs.existsSync(path.join(root, rel)) ||
    fs.existsSync(path.join(root, `${rel}.html`)) ||
    fs.existsSync(path.join(root, rel, 'index.html'))
  );
}

// Article pages are served too. Register each new one here; a check below
// fails if a directory under articles/ is missing from this list.
const articleFiles = [
  'articles/wa-brick-shortage/index.html',
  'articles/brick-front-wall-approvals/index.html'
];

const linkSources = {
  home: pages.home,
  gallery: pages.gallery,
  contact: pages.contact,
  articles: read('articles/index.html'),
  partners: read('partners/index.html'),
  careers: read('careers/index.html'),
  services: read('services/index.html')
};
articleFiles.forEach((file) => { linkSources[file] = read(file); });

Object.entries(linkSources).forEach(([name, html]) => {
  const hrefs = [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
  new Set(hrefs).forEach((href) => {
    assert(resolvesOnVercel(href), `${name} links to ${href}, which does not resolve to a served file`);
  });
});

// Sitemap URLs must resolve too, or we are advertising 404s to Google.
const sitemap = read('sitemap.xml');
[...sitemap.matchAll(/<loc>https:\/\/sharpbricklaying\.com\.au(\/[^<]*)<\/loc>/g)]
  .map((m) => m[1])
  .forEach((route) => {
    assert(resolvesOnVercel(route), `sitemap lists ${route}, which does not resolve to a served file`);
  });

// Every article is listed on /articles/ and in the sitemap, carries its own
// canonical, and every image it points at exists, srcset and og:image included.
fs.readdirSync(path.join(root, 'articles'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .forEach((entry) => {
    assert(
      articleFiles.includes(`articles/${entry.name}/index.html`),
      `articles/${entry.name}/ is not registered in the validator's articleFiles list`
    );
  });
articleFiles.forEach((file) => {
  const route = `/${file.replace(/index\.html$/, '')}`;
  const html = linkSources[file];
  assert(linkSources.articles.includes(`href="${route}"`), `/articles/ does not list ${route}`);
  assert(sitemap.includes(`<loc>https://sharpbricklaying.com.au${route}</loc>`), `sitemap is missing ${route}`);
  assert(
    html.includes(`<link rel="canonical" href="https://sharpbricklaying.com.au${route}">`),
    `${file} is missing canonical https://sharpbricklaying.com.au${route}`
  );
  assertLocalMediaExists(file, html);
  const srcsetFiles = [...html.matchAll(/srcset="([^"]+)"/g)]
    .flatMap((m) => m[1].split(',').map((candidate) => candidate.trim().split(/\s+/)[0]));
  const ogImage = html.match(/property="og:image" content="https:\/\/sharpbricklaying\.com\.au(\/[^"]+)"/);
  assert(ogImage, `${file} has no og:image on the live domain`);
  srcsetFiles.concat(ogImage[1]).forEach((src) => {
    assert(fs.existsSync(path.join(root, src.replace(/^\//, ''))), `${file}: missing local media ${src}`);
  });
});

// Drafts stay in the repo but must never reach production. Anything under
// _drafts is unapproved client-facing copy.
assert(fs.existsSync(path.join(root, '.vercelignore')), 'Missing .vercelignore');
assert(
  read('.vercelignore').split(/\r?\n/).some((line) => line.trim() === '_drafts'),
  '.vercelignore must exclude _drafts, or unapproved drafts deploy to production'
);
Object.entries(linkSources).forEach(([name, html]) => {
  assert(!html.includes('_drafts'), `${name} links into _drafts, which is not deployed`);
});
assert(!read('sitemap.xml').includes('_drafts'), 'sitemap lists a draft');

// Vercel publishes every file not in .vercelignore. These are repo-only and
// were briefly public (CLAUDE.md carries internal notes).
const vercelIgnore = read('.vercelignore').split(/\r?\n/).map((l) => l.trim());
['CLAUDE.md', 'Sharp Bricklaying.html', '_headers', '_redirects', 'optimize_images.py', 'scripts', 'src', 'uploads', 'PRICE-AND-PLAN-2026-12.md']
  .forEach((entry) => assert(vercelIgnore.includes(entry), `.vercelignore must exclude ${entry}`));

// The dead .net domain must not reappear in anything we serve.
const servedFiles = [
  'index.html',
  'gallery/index.html',
  'contact/index.html',
  'articles/index.html',
  'partners/index.html',
  'careers/index.html',
  'services/index.html',
  'robots.txt',
  'sitemap.xml',
  '404.html',
  'privacy.html'
];
// A visible [PLACEHOLDER] marks copy or media we are still waiting on from
// the client. It is fine in a working tree and never fine in production.
servedFiles.concat(articleFiles).forEach((file) => {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) return;
  assert(
    !fs.readFileSync(full, 'utf8').includes('[PLACEHOLDER'),
    `${file} still contains a [PLACEHOLDER]; fill it before this ships`
  );
});

servedFiles.concat(articleFiles).forEach((file) => {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) return;
  assert(
    !fs.readFileSync(full, 'utf8').includes('sharpbricklaying.net'),
    `${file} still references the dead sharpbricklaying.net domain`
  );
});

// Luke's term is "hit and miss". He asked on 28 Nov 2026 for "in and out" to
// be changed everywhere on the site, so it must not come back in new copy.
servedFiles.concat(articleFiles).forEach((file) => {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) return;
  assert(
    !/in[- ]and[- ]out/i.test(fs.readFileSync(full, 'utf8')),
    `${file} says "in and out"; Luke's term is "hit and miss" (hit-and-miss bond)`
  );
});

assert(pages.contact.includes('id="contact-form"'), '/contact is missing the enquiry form');
assert(!pages.home.includes('id="contact-form"'), 'Home page should link to /contact, not duplicate the form');

// ── Copy ─────────────────────────────────────────────────────
requiredDescriptions.forEach((description) => {
  assert(normalized.gallery.includes(description), `/gallery missing description: ${description}`);
});

assert(normalized.home.includes(requiredQuote), 'Missing updated Luke Sharp quote');

[['home', normalized.home], ['contact', normalized.contact]].forEach(([name, text]) => {
  assert(text.includes(requiredContactHeading), `${name} page missing contact heading`);
  assert(text.includes(requiredContactText), `${name} page missing contact text`);
});

// ── Affiliates (nav dropdown on every page; footer block removed 15 Oct 2026 at Luke's request)
Object.entries(pages).forEach(([name, html]) => {
  ['/partners/#mudboards', '/partners/#brickiegrip', '/partners/#bt-engineering', '/partners/#elev8', '/partners/#titansox', '/partners/#cement-australia'].forEach((href) => {
    assert(html.includes(`href="${href}"`), `${name}: Affiliates dropdown missing ${href}`);
  });
  assert(html.includes('aria-controls="nav-affiliates"') && html.includes('aria-controls="mobile-affiliates"'), `${name}: Affiliates dropdown missing from nav or mobile menu`);
  assert(!html.includes('footer-affiliates'), `${name}: footer Sponsors & Affiliates block should be gone`);
  assert(!/href="\/?#services"/.test(html), `${name}: Services links must go to /services/, not the home section`);
  assert((html.match(/href="\/careers\/"/g) || []).length >= 3, `${name}: Careers must be in the nav, the mobile menu and the footer`);
});

// ── Master Builders WA member badge in every footer (Luke asked 17 Nov 2026)
[
  'index.html', 'gallery/index.html', 'contact/index.html', 'partners/index.html',
  'careers/index.html', 'services/index.html', 'articles/index.html'
].concat(articleFiles).forEach((file) => {
  const html = read(file);
  const footer = html.slice(html.indexOf('<footer'));
  assert(
    footer.includes('images/memberships/mbawa-member-reversed.png') && footer.includes('alt="Master Builders WA member"'),
    `${file}: footer is missing the Master Builders WA member badge`
  );
});
assert(fs.existsSync(path.join(root, 'images/memberships/mbawa-member-reversed.png')), 'Master Builders WA badge image is missing');

// ── Gallery media ────────────────────────────────────────────
[
  ['job-panel-broome', 'images/Broome St'],
  ['job-panel-branksome', 'images/Branksome Gardens, City Beach'],
  ['job-panel-princess', 'images/Princess Rd, Doubleview'],
  ['job-panel-alice', 'images/Alice St, Doubleview'],
  ['job-panel-kershaw', 'images/Kershaw'],
  ['job-panel-cyandi', 'images/Cyandi Extension'],
  ['job-panel-coolbinia', 'images/Coolbinia'],
  ['job-panel-subiaco-glass', 'images/Subiaco Glass'],
  ['job-panel-calypso', 'images/Calypso'],
  ['job-panel-calypso', 'images/Hammond Park'],
  ['job-panel-ccm', 'images/Mt Hawthorn CCM'],
  ['job-panel-wembley', 'images/Wembley Downs - DIY'],
  ['job-panel-delphi', 'images/Delphi, Rossmoyne'],
  ['job-panel-patrick', 'images/Patrick, Sorrento'],
  ['job-panel-gloster', 'images/Gloster, Subiaco'],
  ['job-panel-jersey', 'images/Jersey, Wembley'],
  ['job-panel-chadd', 'images/Chadd, Wembley Downs'],
  // Luke asked on 5 Dec 2026 for Socials, Springs to be combined into Elephant, Springs.
  ['job-panel-elephant', 'images/Socials, Springs'],
  ['job-panel-robinson', 'images/Robinson, Cloverdale'],
  ['job-panel-elephant', 'images/Elephant, Springs']
].forEach(([panelId, relativeDir]) => assertPanelHasFolder(panelId, relativeDir));

assertPanelHasVideoFolder('job-panel-alice', 'images/Alice St, Doubleview');
assertPanelHasVideoFolder('job-panel-cyandi', 'images/Cyandi Extension');
assertPanelHasVideoFolder('job-panel-subiaco-glass', 'images/Subiaco Glass');
assertPanelHasVideoFolder('job-panel-coolbinia', 'images/Coolbinia');
assertPanelHasVideoFolder('job-panel-ccm', 'images/Mt Hawthorn CCM');
assertPanelHasVideoFolder('job-panel-robinson', 'images/Robinson, Cloverdale');
assertPanelHasVideoFolder('job-panel-04', 'images/Additional photos for rhonda');
assertPanelHasVideoFolder('job-panel-06', 'images/additional huon');
assertPanelHasVideoFolder('job-panel-avonmore', 'images/Avonmore');

// ── Gallery first load ───────────────────────────────────────
// On 3 Dec 2026 the gallery pulled 41 MB before any scrolling: browsers fetch
// an eager image even inside a closed (hidden) tab, and six inline players
// started downloading with the page.
const hiddenPanelIds = [...pages.gallery.matchAll(/<article class="gallery-job-panel[^"]*" id="([^"]+)"[^>]*\shidden[\s>]/g)]
  .map((match) => match[1]);
assert(hiddenPanelIds.length > 0, '/gallery has no closed job panels to check');
hiddenPanelIds.forEach((panelId) => {
  (getPanel(panelId).match(/<img\b[^>]*>/g) || []).forEach((tag) => {
    assert(
      tag.includes('loading="lazy"'),
      `${panelId} has a photo without loading="lazy", so it downloads with the page even though its tab is closed: ${tag.slice(0, 140)}`
    );
  });
});
assert(
  // comments on the page mention the tag by name, so they are left out of the search
  !/<video\b/i.test(pages.gallery.replace(/<!--[\s\S]*?-->/g, '')),
  '/gallery has an inline <video> player; footage opens from a poster tile (data-lightbox-video) so no clip downloads with the page'
);

// Every srcset candidate on /gallery (the WebP copies in images/gallery-w/ and
// the original) must be a real file. Candidates are "url 480w", separated by
// ", "; spaces inside a url are written %20. The widths must rise from the
// smallest copy to the original, which catches a copy listed under the wrong
// width (the files are not opened, so a wrong figure that still rises passes).
[...pages.gallery.matchAll(/srcset="([^"]+)"/g)].forEach((match) => {
  let lastWidth = 0;
  match[1].split(/,\s+/).forEach((candidate) => {
    const [url, descriptor, extra] = candidate.trim().split(/\s+/);
    assert(/^\d+w$/.test(descriptor || '') && extra === undefined, `/gallery srcset candidate is malformed: ${candidate}`);
    const file = decodeURIComponent(url).replace(/^\//, '');
    assert(fs.existsSync(path.join(root, file)), `/gallery srcset points at a missing file: ${url}`);
    const width = parseInt(descriptor, 10);
    assert(width > lastWidth, `/gallery srcset widths do not rise from smallest to largest: ${match[1]}`);
    lastWidth = width;
  });
});

assert(!getPanel('job-panel-branksome').includes('images/number 6/'), 'Branksome panel still uses old number 6 photos');

// ── Featured work on the home page ───────────────────────────
const featuredCount = (pages.home.match(/class="featured__item/g) || []).length;
assert(featuredCount === 3, `Home page should feature 3 projects, found ${featuredCount}`);
assert(pages.home.includes('class="featured__all"'), 'Home page missing the link through to the full portfolio');

console.log('Content validation passed.');
