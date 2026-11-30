/* ============================================================
   Hazel's House Coffee — interactions
   Lightweight, dependency-free, motion-respecting.
   ============================================================ */
(function () {
  'use strict';

  /* ---- Cozy torn-paper menu (every page) ---- */
  var cozyMenu = document.getElementById('cozySideMenu');
  var cozyBtn = document.querySelector('.cozy-menu-btn');
  var cozyBackdrop = document.querySelector('.cozy-backdrop');

  function setCozyMenu(open) {
    if (!cozyMenu) return;
    cozyMenu.classList.toggle('open', open);
    if (cozyBackdrop) cozyBackdrop.classList.toggle('open', open);
    if (cozyBtn) cozyBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('cozy-menu-open', open);
  }

  // exposed globally for the inline onclick handlers in the markup
  window.toggleCozyMenu = function () {
    if (cozyMenu) setCozyMenu(!cozyMenu.classList.contains('open'));
  };

  if (cozyMenu) {
    cozyMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setCozyMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setCozyMenu(false);
    });
  }

  /* ---- Classic top nav (desktop): sticky state + its own mobile slide panel ---- */
  var nav = document.getElementById('nav');
  if (nav) {
    var onScrollNav = function () {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScrollNav, { passive: true });
    onScrollNav();
  }

  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', open);
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
      });
    });
  }

  /* ---- Directional page transitions (View Transitions API) ----
     We tag each cross-page navigation as "forward" (deeper into the
     site) or "back" so the CSS can slide the pages the right way.
     Only Chromium fires these events / exposes the Navigation API;
     elsewhere the transition gracefully falls back to a cross-fade. */
  var PAGE_DEPTH = { '': 0, 'index.html': 0, 'menu.html': 1 };
  function pageFile(url) {
    try { return new URL(url, location.href).pathname.split('/').pop(); }
    catch (err) { return ''; }
  }
  function slideType(fromUrl, toUrl) {
    var a = PAGE_DEPTH[pageFile(fromUrl)];
    var b = PAGE_DEPTH[pageFile(toUrl)];
    if (a == null || b == null || a === b) return null;
    return b > a ? 'forward' : 'back';
  }
  // Leaving the current page.
  window.addEventListener('pageswap', function (e) {
    if (!e.viewTransition || !e.activation || !e.activation.entry) return;
    var t = slideType(location.href, e.activation.entry.url);
    if (t) e.viewTransition.types.add(t);
  });
  // Arriving on the new page.
  window.addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return;
    var act = window.navigation && window.navigation.activation;
    if (!act || !act.from) return;
    var t = slideType(act.from.url, location.href);
    if (t) e.viewTransition.types.add(t);
  });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


 


  /* ---- Scroll reveal (staggered, cozy fade + rise) ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    // low threshold so the peeking card in the phone carousel (only ~13% visible) still reveals
    }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Gentle parallax on the ambience background ---- */
  var ambBg = document.getElementById('ambienceBg');
  if (ambBg && !reduceMotion) {
    var ticking = false;
    function parallax() {
      var rect = ambBg.parentElement.getBoundingClientRect();
      var vh = window.innerHeight;
      if (rect.bottom > 0 && rect.top < vh) {
        var progress = (rect.top + rect.height / 2 - vh / 2) / vh; // -1..1 across viewport
        ambBg.style.transform = 'translateY(' + (progress * 9) + '%)';
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(parallax); ticking = true; }
    }, { passive: true });
    parallax();
  }

  /* ---- Menu page: highlight the category chip for the section in view ---- */
  var jump = document.querySelector('.menu-jump');
  if (jump && 'IntersectionObserver' in window) {
    var chips = {};
    jump.querySelectorAll('a').forEach(function (a) { chips[a.getAttribute('href').slice(1)] = a; });
    var setActive = function (id) {
      Object.keys(chips).forEach(function (k) { chips[k].classList.toggle('active', k === id); });
      var chip = chips[id];
      if (chip && jump.scrollWidth > jump.clientWidth) {
        jump.scrollTo({ left: chip.offsetLeft - (jump.clientWidth - chip.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    };
    var catIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('.menu-cat[id]').forEach(function (sec) { catIo.observe(sec); });
  }

  /* ---- Smooth-scroll for same-page anchor links ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (id.length > 1) {
        var target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
    });
  });
})();