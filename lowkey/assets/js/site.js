/* LowKey — page behaviour: nav, reveals, depth parallax, hero handoff. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.remove('no-js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  var heroInner = document.querySelector('.hero__inner');
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-card]'));
  var tiles = Array.prototype.slice.call(document.querySelectorAll('[data-tile]'));
  var heroEl = document.querySelector('.hero');
  var sceneEl = document.getElementById('scene');

  /* ---- mobile menu ---- */
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('menu-open', open);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.nav__links a'), function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('menu-open');
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('menu-open')) {
        nav.classList.remove('menu-open');
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* ---- progress hairline ---- */
  var bar = document.createElement('div');
  bar.setAttribute('aria-hidden', 'true');
  bar.style.cssText = 'position:fixed;top:0;left:0;right:0;height:1.5px;z-index:30;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,rgba(23,179,171,0),#17b3ab 35%,#9ffff8);pointer-events:none;opacity:.9';
  document.body.appendChild(bar);

  /* ---- reveals (driven by our own rAF, not by CSS transitions, so a
     throttled compositor can never leave content invisible) ---- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  var pendingReveal = [];
  var revealRaf = 0;

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function runReveal(now) {
    revealRaf = 0;
    var alive = [];
    for (var i = 0; i < pendingReveal.length; i++) {
      var item = pendingReveal[i];
      var p = (now - item.start - item.delay) / 900;
      if (p < 0) p = 0;
      if (p > 1) p = 1;
      var e = easeOut(p);
      item.el.style.opacity = e.toFixed(3);
      item.el.style.transform = 'translate3d(0,' + (26 * (1 - e)).toFixed(1) + 'px,0)';
      if (p < 1) alive.push(item);
      else item.el.style.transform = 'none';
    }
    pendingReveal = alive;
    if (pendingReveal.length) revealRaf = requestAnimationFrame(runReveal);
  }

  function queueReveal(el, index) {
    pendingReveal.push({ el: el, start: performance.now(), delay: Math.min(index * 70, 300) });
    if (!revealRaf) revealRaf = requestAnimationFrame(runReveal);
  }

  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.style.opacity = '1'; el.style.transform = 'none'; });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var sibs = el.parentElement ? Array.prototype.slice.call(el.parentElement.children) : [];
        queueReveal(el, Math.max(0, sibs.indexOf(el)));
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---- depth setup ---- */
  var wide = window.matchMedia('(min-width: 1081px)');
  function setupDepth() {
    if (reduce) return;
    if (wide.matches) {
      cards.forEach(function (c, i) {
        c.style.setProperty('--tz', (-i * 62) + 'px');
        c.style.setProperty('--ry', (i === 1 ? 0 : (i === 0 ? 3.2 : -3.2)) + 'deg');
      });
    } else {
      cards.forEach(function (c) {
        c.style.removeProperty('--tz');
        c.style.removeProperty('--ry');
      });
    }
  }
  setupDepth();
  if (wide.addEventListener) wide.addEventListener('change', setupDepth);

  /* ---- scroll-linked motion ---- */
  var ticking = false, vh = window.innerHeight;
  var scrollY = window.pageYOffset;

  function onFrame() {
    ticking = false;
    var y = scrollY;

    /* progress */
    var docH = Math.max(1, document.documentElement.scrollHeight - vh);
    bar.style.transform = 'scaleX(' + Math.min(1, y / docH).toFixed(4) + ')';

    /* stage: hold full strength in the hero, then step back behind content */
    if (sceneEl && !reduce) {
      var dim = Math.min(1, Math.max(0, (y - vh * 0.5) / (vh * 0.85)));
      sceneEl.style.opacity = (1 - dim * 0.45).toFixed(3);
    }

    /* nav state */
    if (nav) nav.classList.toggle('is-stuck', y > 40);

    /* hero handoff */
    if (heroInner && heroEl && !reduce) {
      var hp = Math.min(1, y / (vh * 0.9));
      heroInner.style.opacity = (1 - hp * 1.05).toFixed(3);
      heroInner.style.transform = 'translate3d(0,' + (-hp * 60).toFixed(1) + 'px,0)';
      heroEl.style.setProperty('--hp', hp.toFixed(3));
    }

    if (!reduce) {
      /* service cards: subtle counter-tilt around the viewport centre */
      if (wide.matches) {
        cards.forEach(function (c) {
          var r = c.getBoundingClientRect();
          var d = (r.top + r.height / 2 - vh / 2) / vh;
          c.style.setProperty('--tilt', (d * -1.9).toFixed(2) + 'deg');
        });
      }
      /* work tiles: vertical parallax by depth */
      var wall = document.getElementById('wall');
      if (wall && window.innerWidth > 900) {
        var wr = wall.getBoundingClientRect();
        var wp = (vh - wr.top) / (vh + wr.height); // 0 -> 1 across the wall
        tiles.forEach(function (t, i) {
          var depth = (i % 3) * 18 - 18;
          t.style.setProperty('--py', ((0.5 - wp) * depth * 2.2).toFixed(1) + 'px');
        });
      }
    }
  }

  function requestFrame() {
    if (!ticking) { ticking = true; requestAnimationFrame(onFrame); }
  }

  window.addEventListener('scroll', function () {
    scrollY = window.pageYOffset;
    requestFrame();
  }, { passive: true });

  window.addEventListener('resize', function () {
    vh = window.innerHeight;
    scrollY = window.pageYOffset;
    if (window.innerWidth <= 900) {
      tiles.forEach(function (t) { t.style.removeProperty('--py'); });
      cards.forEach(function (c) { c.style.removeProperty('--tilt'); });
    }
    requestFrame();
  });

  /* first paint */
  onFrame();

  /* ---- year ---- */
  var y = new Date().getFullYear();
  if (y !== 2026) {
    Array.prototype.forEach.call(document.querySelectorAll('.foot__meta'), function (el) {
      el.textContent = el.textContent.replace('2026', String(y));
    });
  }
})();
