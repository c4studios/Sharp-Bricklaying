/* ═══════════════════════════════════════════════════════
   Sharp Bricklaying — Main JavaScript
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ─── REDUCED MOTION CHECK ─────────────────────────────
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ─── TICKER SETUP ─────────────────────────────────────
  var tickerItems = [
    'Zorzi Builders', 'Beamond Homes', 'Giorgi', 'Summit Homes',
    'As Seen on Channel 9', 'As Seen on Channel 10', 'Perth, WA'
  ];

  var track = document.getElementById('ticker-track');
  if (track) {
    for (var r = 0; r < 2; r++) {
      tickerItems.forEach(function (t) {
        var item = document.createElement('span');
        item.className = 'ticker-item';
        item.textContent = t;
        var sep = document.createElement('span');
        sep.className = 'ticker-sep';
        item.appendChild(sep);
        track.appendChild(item);
      });
    }
    // Pause ticker on hover for readability
    track.addEventListener('mouseenter', function () { track.style.animationPlayState = 'paused'; });
    track.addEventListener('mouseleave', function () { track.style.animationPlayState = 'running'; });
  }

  // ─── NAV DROPDOWNS (Affiliates; reusable for Services) ─────
  (function () {
    var items = document.querySelectorAll('.nav-item--dropdown');
    function setOpen(item, open) {
      item.classList.toggle('open', open);
      var t = item.querySelector('.nav-dropdown__toggle');
      if (t) t.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    items.forEach(function (item) {
      var toggle = item.querySelector('.nav-dropdown__toggle');
      if (!toggle) return;
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        var willOpen = !item.classList.contains('open');
        items.forEach(function (other) { setOpen(other, false); });
        setOpen(item, willOpen);
      });
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && item.classList.contains('open')) { setOpen(item, false); toggle.focus(); }
      });
      item.addEventListener('focusout', function (e) {
        if (!item.contains(e.relatedTarget)) setOpen(item, false);
      });
    });
    document.addEventListener('click', function (e) {
      items.forEach(function (item) { if (!item.contains(e.target)) setOpen(item, false); });
    });

    document.querySelectorAll('.mobile-menu__toggle').forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        panel.hidden = !open;
      });
    });
  })();

  // ─── NAV SCROLL ───────────────────────────────────────
  var nav = document.getElementById('nav');
  var navLinks = nav ? nav.querySelectorAll('.nav-links a:not(.nav-cta)') : [];

  if (nav) {
    window.addEventListener('scroll', function () {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  // ─── ACTIVE NAV HIGHLIGHTING ──────────────────────────
  var sections = document.querySelectorAll('section[id]');
  var navMap = {};
  navLinks.forEach(function (link) {
    var hash = link.getAttribute('href');
    if (hash && hash.startsWith('#')) navMap[hash.substring(1)] = link;
  });

  function updateActiveNav() {
    var scrollPos = window.scrollY + 120;
    var current = '';
    sections.forEach(function (section) {
      if (section.offsetTop <= scrollPos) current = section.id;
    });
    navLinks.forEach(function (link) { link.classList.remove('active'); });
    if (current && navMap[current]) navMap[current].classList.add('active');
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // ─── MOBILE MENU ──────────────────────────────────────
  var hamburger = document.getElementById('nav-hamburger');
  var mobileMenu = document.getElementById('mobile-menu');

  function closeMobileMenu() {
    if (!mobileMenu || !hamburger) return;
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('active');
    document.body.style.overflow = '';
    hamburger.setAttribute('aria-expanded', 'false');
  }

  function openMobileMenu() {
    if (!mobileMenu || !hamburger) return;
    mobileMenu.classList.add('open');
    hamburger.classList.add('active');
    document.body.style.overflow = 'hidden';
    hamburger.setAttribute('aria-expanded', 'true');
    // Focus first link for keyboard nav
    var firstLink = mobileMenu.querySelector('a');
    if (firstLink) firstLink.focus();
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      mobileMenu.classList.contains('open') ? closeMobileMenu() : openMobileMenu();
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        closeMobileMenu();
        hamburger.focus();
      }
    });
  }

  // ─── SERVICE CARD → PRE-FILL CONTACT FORM ─────────────
  document.querySelectorAll('.service-link[data-service]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var service = link.getAttribute('data-service');
      var projectSelect = document.getElementById('form-project');
      var messageField = document.getElementById('form-message');

      if (projectSelect) {
        // Set the dropdown to the matching option
        for (var i = 0; i < projectSelect.options.length; i++) {
          if (projectSelect.options[i].value === service) {
            projectSelect.selectedIndex = i;
            break;
          }
        }
      }

      if (messageField && !messageField.value.trim()) {
        var serviceName = link.closest('.service-card').querySelector('h3').textContent;
        messageField.value = "Hi, I'm interested in your " + serviceName + " service. ";
        messageField.placeholder = '';
      }

      // Focus the name field after scroll completes
      setTimeout(function () {
        var nameField = document.getElementById('form-name');
        if (nameField) nameField.focus();
      }, 600);
    });
  });

  // ─── PRE-FILL FROM ?service= (service card → /contact) ──
  // The service cards live on the home page; the form lives on /contact.
  // They hand the choice over in the query string.
  (function () {
    var projectSelect = document.getElementById('form-project');
    if (!projectSelect) return;

    var match = /[?&]service=([^&]*)/.exec(window.location.search);
    if (!match) return;

    var service;
    try { service = decodeURIComponent(match[1].replace(/\+/g, ' ')); } catch (e) { return; }

    // Only echo a value that matches a real option, so nothing from the URL
    // reaches the page unchecked.
    var matched = null;
    for (var i = 0; i < projectSelect.options.length; i++) {
      if (projectSelect.options[i].value === service) {
        projectSelect.selectedIndex = i;
        matched = projectSelect.options[i].text;
        break;
      }
    }
    if (!matched) return;

    var messageField = document.getElementById('form-message');
    if (messageField && !messageField.value.trim()) {
      messageField.value = "Hi, I'm interested in your " + matched + ' work. ';
      messageField.placeholder = '';
    }
  })();

  // ─── SECTION MOTION ───────────────────────────────────
  // Step 7 of the site upgrades (4 Dec 2026). Until then every section faded
  // up 32px as one block, and on the home page every section was switched on
  // together when the loader lifted, so nothing below the first screen moved.
  // Now each piece moves in its own way as it comes into view: a photo opens
  // upward from its base, the way a wall goes up course by course; headings
  // rise; text follows a beat behind. Sections are no longer hidden by CSS,
  // so with this script off, or with reduced motion, everything simply shows.
  // Only pieces below the first screen are marked, so nothing already on
  // screen blinks out and back in. Gallery tabs, forms and the menu are left
  // alone. The marker is removed once a piece has arrived, so hover effects
  // keep their own timing.
  document.querySelectorAll('section').forEach(function (s) { s.classList.add('visible'); });
  (function () {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;
    var leaveAlone = '.gallery-job-panel, .gallery-job-panels, .gallery-group, .gallery-pick, form, nav, footer, #loader';
    var pieces = [];
    var viewH = window.innerHeight;

    function mark(el, kind) {
      if (el.closest(leaveAlone)) return;
      if (el.parentElement && el.parentElement.closest('[data-rv]')) return;
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;          // hidden (closed menu, closed tab)
      if (r.top < viewH) return;                  // already on the first screen
      el.setAttribute('data-rv', kind);
      pieces.push(el);
    }

    document.querySelectorAll('section:not(#hero)').forEach(function (s) {
      s.querySelectorAll('img').forEach(function (img) {
        var w = parseInt(img.getAttribute('width'), 10) || img.getBoundingClientRect().width;
        if (w >= 300) mark(img, 'photo');
      });
      s.querySelectorAll('h2, h3').forEach(function (h) { mark(h, 'head'); });
      s.querySelectorAll('p, ul, ol, blockquote, .btn-primary, .btn-outline, .about-years, .featured__meta')
        .forEach(function (t) { mark(t, 'text'); });
    });
    if (!pieces.length) return;

    function arrive(el, delay) {
      el.style.transitionDelay = delay + 'ms';
      el.classList.add('rv-in');
      setTimeout(function () {
        el.removeAttribute('data-rv');
        el.classList.remove('rv-in');
        el.style.transitionDelay = '';
      }, delay + 1500);
    }

    // A fully clipped photo never counts as on screen, so a photo is watched
    // through its frame (the parent), which is never clipped.
    var watched = [];
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        watched.forEach(function (pair) {
          if (pair[0] !== e.target || pair[1].classList.contains('rv-in')) return;
          arrive(pair[1], Math.min(n, 5) * 80);
          n++;
        });
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    // The browser's lazy loading also treats a clipped photo as off screen
    // and would not fetch it until it started to open. So each marked photo
    // is fetched once its frame is within about 1,000px, much as lazy
    // loading would do for an unclipped photo.
    var fetchAhead = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        fetchAhead.unobserve(e.target);
        watched.forEach(function (pair) {
          if (pair[0] === e.target && pair[1].tagName === 'IMG') pair[1].loading = 'eager';
        });
      });
    }, { rootMargin: '0px 0px 1000px 0px' });
    pieces.forEach(function (el) {
      var isPhoto = el.getAttribute('data-rv') === 'photo';
      var target = isPhoto ? el.parentElement : el;
      watched.push([target, el]);
      io.observe(target);
      if (isPhoto) fetchAhead.observe(target);
    });
  })();

  // ─── STAT COUNTER ANIMATION ───────────────────────────
  var statsSection = document.getElementById('stats');
  var statsAnimated = false;

  function animateCounters() {
    if (statsAnimated) return;
    statsAnimated = true;

    document.querySelectorAll('.stat-num').forEach(function (el) {
      var text = el.textContent.trim();
      // Extract the numeric part and suffix (e.g. "200+" -> 200, "+")
      var match = text.match(/^(\d+)(.*)$/);
      if (!match) return;

      var target = parseInt(match[1], 10);
      var suffix = match[2];
      var duration = 1600;
      var startTs = null;

      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }

      function step(timestamp) {
        if (!startTs) startTs = timestamp;
        var progress = Math.min((timestamp - startTs) / duration, 1);
        // Ease-out cubic
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  if (statsSection) {
    var statsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) animateCounters();
      });
    }, { threshold: 0.3 });
    statsObserver.observe(statsSection);
  }

  // ─── BACK TO TOP BUTTON ───────────────────────────────
  var backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      backToTop.classList.toggle('visible', window.scrollY > 600);
    }, { passive: true });

    backToTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // ─── CAREERS: "Apply for this role" → preselect the role ──
  (function () {
    var roleSelect = document.getElementById('form-role');
    if (!roleSelect) return;
    document.querySelectorAll('.role__apply[data-role]').forEach(function (link) {
      link.addEventListener('click', function () {
        var want = link.getAttribute('data-role');
        for (var i = 0; i < roleSelect.options.length; i++) {
          if (want && roleSelect.options[i].value === want) { roleSelect.selectedIndex = i; break; }
        }
      });
    });
  })();

  // ─── CONTACT FORM ────────────────────────────────────
  var contactForm = document.getElementById('contact-form');
  var formStatus = document.getElementById('form-status');
  var submitBtn = contactForm ? contactForm.querySelector('button[type="submit"]') : null;
  var submitLabel = submitBtn ? submitBtn.textContent : '';
  // The careers page reuses this form with data-form="application".
  var isApplication = contactForm && contactForm.getAttribute('data-form') === 'application';
  // Sent with each submission so the server can drop instant, scripted posts.
  var formOpenedAt = Date.now();

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = contactForm.querySelector('[name="name"]');
      var email = contactForm.querySelector('[name="email"]');
      var message = contactForm.querySelector('[name="message"]');

      if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
        showFormStatus('Please fill in all required fields.', 'error');
        return;
      }

      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email.value.trim())) {
        showFormStatus('Please enter a valid email address.', 'error');
        return;
      }

      // Check honeypot
      var honeypot = contactForm.querySelector('[name="_gotcha"]');
      if (honeypot && honeypot.value) return;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      // Vercel serverless function → Resend, delivers enquiries to luke@sharpbricklaying.com.au
      var ENDPOINT = '/api/send-email';

      var formData = new FormData(contactForm);
      var payload  = {
        name:    (formData.get('name')    || '').toString().trim(),
        email:   (formData.get('email')   || '').toString().trim(),
        phone:   (formData.get('phone')   || '').toString().trim(),
        service: (formData.get('project_type') || '').toString().trim(),
        message: (formData.get('message') || '').toString().trim(),
        _gotcha: (formData.get('_gotcha') || '').toString(),
        elapsed: Date.now() - formOpenedAt
      };
      if (isApplication) {
        payload.form       = 'application';
        payload.role       = (formData.get('role') || '').toString().trim();
        payload.experience = (formData.get('experience') || '').toString().trim();
      }

      fetch(ENDPOINT, {
        method:  'POST',
        body:    JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' }
      })
      .then(function (response) {
        if (response.ok) {
          showFormStatus(contactForm.getAttribute('data-success') || 'Thanks! Your enquiry has been sent. Luke will be in touch shortly.', 'success');
          contactForm.reset();
        } else {
          return response.json().then(function (data) {
            throw new Error(data.error || 'Something went wrong.');
          });
        }
      })
      .catch(function () {
        showFormStatus('Something went wrong. Please email luke@sharpbricklaying.com.au directly.', 'error');
      })
      .finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel || 'Send Enquiry';
        }
      });
    });
  }

  function showFormStatus(msg, type) {
    if (!formStatus) return;
    formStatus.textContent = msg;
    formStatus.className = 'form-status ' + type;
    // Auto-clear success after 8 seconds
    if (type === 'success') {
      setTimeout(function () {
        formStatus.className = 'form-status';
        formStatus.textContent = '';
      }, 8000);
    }
  }

  // ─── BRICK LOADER ────────────────────────────────────
  var loader = document.getElementById('loader');
  var canvas = document.getElementById('brick-canvas');
  var pctEl = document.getElementById('loader-pct');
  var wallPanel = document.getElementById('wall-panel');

  // Skip loader for returning visitors or reduced motion
  var hasVisited = false;
  try { hasVisited = sessionStorage.getItem('sharp_visited') === '1'; } catch(e) {}

  if (loader && (hasVisited || prefersReducedMotion)) {
    // Instant skip
    loader.classList.add('done');
    loader.style.display = 'none';
    document.body.classList.remove('loading-active');
    document.querySelectorAll('section:not(#hero)').forEach(function (s) {
      s.classList.add('visible');
    });
    try { sessionStorage.setItem('sharp_visited', '1'); } catch(e) {}
  } else if (loader && canvas && pctEl && wallPanel) {
    // Hold the home page's first screen in its starting position behind the
    // wall, so it can arrive in order when the wall lifts (see .hero-prep in
    // styles.css). Other pages have no #hero and skip this.
    var heroIntro = document.getElementById('hero');
    if (heroIntro) heroIntro.classList.add('hero-prep');

    var ctx = canvas.getContext('2d');
    var BRICK_W = 76;
    var BRICK_H = 26;
    var MORTAR = 4;
    var STRIDE_W = BRICK_W + MORTAR;
    var STRIDE_H = BRICK_H + MORTAR;
    var W, H, cols, rows;
    var progress = 0;
    var loaderStart = null;
    var DURATION = 2600;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      cols = Math.ceil(W / STRIDE_W) + 2;
      rows = Math.ceil(H / STRIDE_H) + 2;
    }

    resize();
    window.addEventListener('resize', resize);

    // Brick red and mortar sampled from Luke's Patrick St, Sorrento wall photo
    // (4 Dec 2026, Caleb's pick over the earlier charcoal wall).
    var brickVariants = ['#9B4A2D', '#934226', '#A55231', '#8B3D24', '#974429'];

    function brickColor(row, col, totalRows) {
      var isBlueBrick = col === Math.floor(cols * 0.38);
      if (isBlueBrick && row === totalRows - 1) return '#8db4c8';
      return brickVariants[(row * 7 + col * 3) % brickVariants.length];
    }

    function draw(timestamp) {
      if (!loaderStart) loaderStart = timestamp;
      var elapsed = timestamp - loaderStart;
      progress = Math.min(elapsed / DURATION, 1);

      ctx.clearRect(0, 0, W, H);

      var filledRows = Math.ceil(progress * rows);

      for (var r = 0; r < filledRows; r++) {
        var rowY = H - (r + 1) * STRIDE_H;
        var offset = (r % 2 === 0) ? 0 : STRIDE_W / 2;

        for (var c = -1; c < cols + 1; c++) {
          var brickX = c * STRIDE_W - offset;

          var slideProgress = 1;
          if (r === filledRows - 1) {
            var rowFraction = (progress * rows) - (filledRows - 1);
            slideProgress = Math.min(rowFraction * 2.5, 1);
            slideProgress = 1 - Math.pow(1 - slideProgress, 3);
          }

          var slideX = r % 2 === 0
            ? (1 - slideProgress) * (-W * 0.3)
            : (1 - slideProgress) * (W * 0.3);

          var brickXFinal = brickX + slideX;

          ctx.fillStyle = '#B68864';
          ctx.fillRect(brickXFinal, rowY, BRICK_W + MORTAR, BRICK_H + MORTAR);

          ctx.fillStyle = brickColor(r, c, filledRows);
          ctx.fillRect(brickXFinal, rowY, BRICK_W, BRICK_H);

          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(brickXFinal, rowY, BRICK_W, 3);

          ctx.fillStyle = 'rgba(0,0,0,0.08)';
          ctx.fillRect(brickXFinal + BRICK_W * 0.3, rowY + 2, BRICK_W * 0.4, 5);
        }
      }

      pctEl.textContent = Math.round(progress * 100) + '%';

      if (progress < 1) {
        requestAnimationFrame(draw);
      } else {
        setTimeout(function () {
          var imgData = canvas.toDataURL('image/jpeg', 0.85);
          wallPanel.style.backgroundImage = 'url(' + imgData + ')';
          wallPanel.style.backgroundSize = W + 'px ' + H + 'px';
          wallPanel.style.backgroundPosition = 'center center';

          canvas.style.display = 'none';
          loader.style.background = 'transparent';
          loader.classList.add('reveal');

          if (heroIntro) {
            heroIntro.classList.add('hero-in');
            // Once everything has arrived, drop both classes so the slideshow's
            // own motion is not held back by the intro's rules.
            setTimeout(function () {
              heroIntro.classList.remove('hero-prep', 'hero-in');
            }, 3600);
          }

          setTimeout(function () {
            loader.classList.add('done');
            loader.style.display = 'none';
            document.body.classList.remove('loading-active');
            document.querySelectorAll('section:not(#hero)').forEach(function (s) {
              s.classList.add('visible');
            });
            try { sessionStorage.setItem('sharp_visited', '1'); } catch(e) {}
          }, 1150);
        }, 180);
      }
    }

    setTimeout(function () {
      requestAnimationFrame(draw);
    }, 300);
  }

  // ─── CURRENT YEAR IN FOOTER ───────────────────────────
  // Job gallery tabs
  document.querySelectorAll('[data-job-tabs]').forEach(function (tabSet) {
    var tabs = Array.prototype.slice.call(tabSet.querySelectorAll('[data-job-tab]'));
    var panels = Array.prototype.slice.call(tabSet.querySelectorAll('.gallery-job-panel'));
    if (!tabs.length || !panels.length) return;

    function activateTab(nextTab) {
      var panelId = nextTab.getAttribute('data-job-tab');

      tabs.forEach(function (tab) {
        var isActive = tab === nextTab;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
        tab.setAttribute('tabindex', isActive ? '0' : '-1');
      });

      panels.forEach(function (panel) {
        var isActive = panel.id === panelId;
        panel.classList.toggle('active', isActive);
        panel.hidden = !isActive;
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab);
      });

      tab.addEventListener('keydown', function (e) {
        var nextIndex = index;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIndex = (index + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') nextIndex = 0;
        if (e.key === 'End') nextIndex = tabs.length - 1;
        if (nextIndex === index) return;
        e.preventDefault();
        activateTab(tabs[nextIndex]);
        tabs[nextIndex].focus();
      });
    });
  });

  // A link to a job panel (the four jobs in the gallery's page head, or a
  // shared /gallery/#job-panel-... address) opens that job's tab and brings
  // its photos into view. Focus moves to the panel so keyboard and screen
  // reader users land on the job they picked.
  function openJobPanel(panelId, smooth) {
    var tab = null;
    Array.prototype.slice.call(document.querySelectorAll('[data-job-tab]')).forEach(function (t) {
      if (t.getAttribute('data-job-tab') === panelId) tab = t;
    });
    var panel = document.getElementById(panelId);
    if (!tab || !panel) return false;
    tab.click();
    if (!panel.hasAttribute('tabindex')) panel.setAttribute('tabindex', '-1');
    panel.scrollIntoView({ behavior: smooth && !prefersReducedMotion ? 'smooth' : 'auto', block: 'start' });
    panel.focus({ preventScroll: true });
    return true;
  }

  document.querySelectorAll('[data-open-job]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var panelId = (link.getAttribute('href') || '').replace(/^#/, '');
      if (!openJobPanel(panelId, true)) return;
      e.preventDefault();
      if (window.history && history.replaceState) history.replaceState(null, '', '#' + panelId);
    });
  });

  function openJobFromAddress(smooth) {
    if (/^#job-panel-/.test(window.location.hash)) {
      openJobPanel(decodeURIComponent(window.location.hash.slice(1)), smooth);
    }
  }
  openJobFromAddress(false);
  window.addEventListener('hashchange', function () { openJobFromAddress(true); });

  // Sponsor profile modals (one per sponsor, linked via aria-controls)
  var sponsorProfileTriggers = document.querySelectorAll('[data-sponsor-profile-open]');
  var sponsorProfileLastFocus = null;

  function openSponsorProfile(modal) {
    if (!modal) return;
    sponsorProfileLastFocus = document.activeElement;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sponsor-profile-open');

    var closeBtn = modal.querySelector('.sponsor-profile-modal__close');
    if (closeBtn) closeBtn.focus();
  }

  function closeSponsorProfile(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sponsor-profile-open');

    if (sponsorProfileLastFocus && typeof sponsorProfileLastFocus.focus === 'function') {
      sponsorProfileLastFocus.focus();
    }
  }

  sponsorProfileTriggers.forEach(function (trigger) {
    var modal = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!modal) return;

    trigger.addEventListener('click', function () {
      openSponsorProfile(modal);
    });

    modal.querySelectorAll('[data-sponsor-profile-close]').forEach(function (el) {
      el.addEventListener('click', function () {
        closeSponsorProfile(modal);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') {
        closeSponsorProfile(modal);
        return;
      }
      if (e.key !== 'Tab') return;

      var focusable = modal.querySelectorAll('a[href], button:not([disabled])');
      if (!focusable.length) return;

      var firstFocusable = focusable[0];
      var lastFocusable = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable.focus();
      } else if (!e.shiftKey && document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable.focus();
      }
    });
  });

  var yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ─── HOME HERO SLIDESHOW ──────────────────────────────
  // Luke's 16 photos are a mix of wide and tall (9 and 7 since his 4 Dec 2026
  // shoot; 4 and 12 before). Stretching a tall photo across a
  // desktop showed a band through its middle, and a wide photo on a phone
  // showed a quarter of its width. So the slides are grouped into frames that
  // fit the picture area: tall photos stand side by side when the area is
  // wide, wide photos stack when it is tall, and everything else shows alone.
  // Frames keep Luke's order (a group sits where its first photo was).
  //
  // Only the first slide loads with the page. Each later frame is fetched
  // while the one before it is on screen, in a size that fits its panel.
  (function () {
    var stage = document.getElementById('hero-stage');
    if (!stage) return;
    var slides = Array.prototype.slice.call(stage.querySelectorAll('.hero-slide'));
    if (!slides.length) return;

    var FIRST_DELAY = 8000;  // loader (about 3s) plus 5s on the opening photo
    var INTERVAL    = 6000;
    var SWAP        = 1500;  // longest a change of photos takes, stagger included
    var pauseBtn    = document.getElementById('hero-pause');
    var frames = [], current = 0, layoutKey = '', timer = null;
    var paused = false, inView = true;

    function isTall(img) { return img.getAttribute('data-shape') === 'tall'; }
    function ratio(img) {
      return (parseInt(img.getAttribute('width'), 10) || 4) / (parseInt(img.getAttribute('height'), 10) || 3);
    }

    // How many tall photos fit side by side, and how many wide ones stack.
    function plan() {
      var r = stage.clientWidth / Math.max(stage.clientHeight, 1);
      return {
        cols: Math.max(1, Math.min(3, Math.round(r / 0.72))),
        rows: Math.max(1, Math.min(2, Math.round(1.55 / r)))
      };
    }

    function build() {
      var p = plan();
      var key = p.cols + 'x' + p.rows;
      if (key === layoutKey) return;
      layoutKey = key;

      var keep = frames.length ? frames[current].imgs[0] : slides[0];
      frames.forEach(function (f) { if (f.el.parentNode) f.el.parentNode.removeChild(f.el); });
      frames = [];

      var open = { tall: null, wide: null };
      slides.forEach(function (img) {
        var shape = isTall(img) ? 'tall' : 'wide';
        var cap = shape === 'tall' ? p.cols : p.rows;
        // The opening photo is the one Luke chose to lead with: it shows alone.
        if (img === slides[0]) cap = 1;
        var f = open[shape];
        if (!f) {
          f = { imgs: [], shape: shape, el: document.createElement('div') };
          f.el.className = 'hero-frame';
          f.el.setAttribute('data-shape', shape);
          frames.push(f);
        }
        f.imgs.push(img);
        open[shape] = f.imgs.length < cap ? f : null;
      });

      frames.forEach(function (f) {
        f.imgs.forEach(function (img, i) {
          var panel = document.createElement('div');
          panel.className = 'hero-panel';
          panel.style.setProperty('--i', i);
          panel.appendChild(img);
          f.el.appendChild(panel);
        });
        stage.insertBefore(f.el, pauseBtn || null);
      });

      current = 0;
      frames.forEach(function (f, i) { if (f.imgs.indexOf(keep) !== -1) current = i; });
      load(frames[current]);
      // is-instant: the frame already on screen must not fade in again
      frames[current].el.classList.add('is-active', 'is-instant');
    }

    // Start a frame's photos downloading, each at the width its panel needs.
    function load(f) {
      f.el.classList.add('is-ready');
      f.imgs.forEach(function (img) {
        var set = img.getAttribute('data-srcset');
        if (set) {
          var box = img.parentNode.getBoundingClientRect();
          // Screens sharper than 2x are asked for the 2x file: a 3x phone
          // would otherwise skip the small copies and fetch the full JPEG.
          var dpr = window.devicePixelRatio || 1;
          var need = Math.ceil(Math.max(box.width, box.height * ratio(img)) * Math.min(dpr, 2) / dpr);
          if (!img.getAttribute('srcset')) {
            img.sizes = need + 'px';
            img.srcset = set;
          } else if (need > (parseFloat(img.sizes) || 0)) {
            img.sizes = need + 'px'; // the window grew: ask for the larger copy
          }
        }
        img.loading = 'eager';
      });
    }

    function loaded(f) {
      return f.imgs.every(function (img) { return img.complete && img.naturalWidth > 0; });
    }

    // A photo that finished loading with nothing in it (a 404, a dropped
    // request). Its frame is passed over so one bad file cannot stop the rest.
    function failed(f) {
      return f.imgs.some(function (img) { return img.complete && !img.naturalWidth; });
    }

    // The frame after i that is worth showing, or -1 if there is none.
    function following(i) {
      for (var step = 1; step < frames.length; step++) {
        var n = (i + step) % frames.length;
        load(frames[n]);
        if (!frames[n].skip && !failed(frames[n])) return n;
      }
      return -1;
    }

    function show(i) {
      if (i === current) return;
      var prev = frames[current], next = frames[i];
      load(next);
      thaw(next);
      void next.el.offsetWidth; // so the panels fade in from hidden
      // The outgoing frame keeps is-drifting until it is hidden, so its photo
      // does not snap back to full size while it is still in view.
      prev.el.classList.remove('is-active', 'is-instant');
      prev.el.classList.add('is-leaving');
      next.el.classList.add('is-active', 'is-drifting');
      current = i;
      setTimeout(function () {
        if (frames[current] !== prev) prev.el.classList.remove('is-leaving', 'is-ready', 'is-drifting');
      }, SWAP);
    }

    var waits = 0;
    function tick() {
      timer = setTimeout(tick, INTERVAL);
      if (paused || !inView || document.hidden || frames.length < 2) return;
      var n = following(current);
      if (n === -1) return;
      if (!loaded(frames[n])) {
        // Still downloading: look again shortly. After 15 seconds give up on
        // this frame for the rest of the visit and move to the one after.
        if (++waits > 25) { frames[n].skip = true; waits = 0; }
        clearTimeout(timer);
        timer = setTimeout(tick, 600);
        return;
      }
      waits = 0;
      show(n);
      // fetch the frame after this one while this one is on screen
      setTimeout(function () { following(n); }, SWAP);
    }

    // Pausing holds the photo where it is, mid-drift, and resuming lets it go on.
    function freeze(f) {
      f.imgs.forEach(function (img) {
        var t = window.getComputedStyle(img).transform;
        img.style.transition = 'none';
        img.style.transform = t;
      });
    }
    function thaw(f) {
      f.imgs.forEach(function (img) { img.style.transition = ''; img.style.transform = ''; });
    }

    build();

    // Regroup when the picture area changes shape. Watching the stage itself
    // also catches the headline font arriving late and resizing the base.
    var resizeTimer = null;
    function regroup() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(build, 200);
    }
    if ('ResizeObserver' in window) new ResizeObserver(regroup).observe(stage);
    else window.addEventListener('resize', regroup);

    // With reduced motion the opening photo stays, as it did before.
    if (prefersReducedMotion) return;

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[entries.length - 1].isIntersecting;
      }).observe(stage);
    }

    if (pauseBtn) {
      pauseBtn.hidden = false;
      pauseBtn.addEventListener('click', function () {
        paused = !paused;
        pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        if (paused) freeze(frames[current]); else thaw(frames[current]);
      });
    }

    setTimeout(function () { following(current); }, 2500);
    timer = setTimeout(tick, FIRST_DELAY);
  }());

})();

