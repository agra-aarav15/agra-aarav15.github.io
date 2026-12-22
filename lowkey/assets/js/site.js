/* LowKey — interface behaviour (v2) */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var head = document.querySelector(".site-head");
  var bar = document.getElementById("progressBar");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (head) head.classList.toggle("is-stuck", y > 12);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      bar.style.width = (p * 100).toFixed(2) + "%";
    }
  }
  onScroll();

  /* ---------- mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
      menuBtn.querySelector(".menu-label").textContent = open ? "Menu" : "Close";
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menuBtn.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        menuBtn.querySelector(".menu-label").textContent = "Menu";
      }
    });
  }

  /* ---------- reveal: blocks and masked headlines ---------- */
  var targets = [].slice.call(document.querySelectorAll(".reveal, .mask"));
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    try {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var siblings = el.parentElement
            ? [].slice.call(el.parentElement.children).filter(function (c) { return c.classList.contains("reveal"); })
            : [];
          var idx = Math.max(0, siblings.indexOf(el));
          el.style.transitionDelay = Math.min(idx * 80, 400) + "ms";
          if (el.classList.contains("mask")) el.querySelector("span").style.transitionDelay = "80ms";
          el.classList.add("in");
          io.unobserve(el);
        });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
      targets.forEach(function (el) { io.observe(el); });
    } catch (err) {
      targets.forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* ---------- hero headline on load ---------- */
  var heroTitle = document.querySelector(".hero-title");
  if (heroTitle) {
    requestAnimationFrame(function () {
      setTimeout(function () { heroTitle.classList.add("in"); }, 120);
    });
  }

  /* ---------- parallax ---------- */
  var paras = [].slice.call(document.querySelectorAll("[data-parallax]"));
  if (paras.length && !reduce) {
    var ticking = false;
    function paint() {
      ticking = false;
      var vh = window.innerHeight;
      paras.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var mid = r.top + r.height / 2 - vh / 2;
        var speed = parseFloat(el.getAttribute("data-parallax")) || 0.05;
        el.style.transform = "translate3d(0," + (-mid * speed).toFixed(2) + "px,0)";
      });
    }
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(paint);
    }, { passive: true });
    paint();
  }

  /* ---------- work filters ---------- */
  var chips = [].slice.call(document.querySelectorAll(".chip"));
  var tiles = [].slice.call(document.querySelectorAll(".tile"));
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle("is-on", on);
        c.setAttribute("aria-pressed", String(on));
      });
      tiles.forEach(function (t) {
        var show = f === "all" || t.getAttribute("data-cat") === f;
        t.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ---------- lightbox ---------- */
  var lb = document.getElementById("lightbox");
  if (lb) {
    var lbImg = lb.querySelector(".lb-img");
    var lbCat = lb.querySelector(".lb-cat");
    var lbTitle = lb.querySelector(".lb-title");
    var visible = [], index = 0, lastFocus = null;

    function collect() { visible = tiles.filter(function (t) { return !t.classList.contains("is-hidden"); }); }
    function show(i) {
      collect();
      if (!visible.length) return;
      index = (i + visible.length) % visible.length;
      var tile = visible[index];
      var img = tile.querySelector("img");
      var src = img.getAttribute("srcset") ? img.getAttribute("srcset").split(",").pop().trim().split(" ")[0] : img.getAttribute("src");
      lbImg.setAttribute("src", src);
      lbImg.setAttribute("alt", img.getAttribute("alt") || "");
      lbCat.textContent = tile.querySelector(".cat").textContent;
      lbTitle.textContent = tile.querySelector(".ttl").textContent;
    }
    function open(tile) {
      collect();
      lastFocus = document.activeElement;
      lb.hidden = false;
      requestAnimationFrame(function () { lb.classList.add("is-open"); });
      document.body.style.overflow = "hidden";
      show(visible.indexOf(tile));
      lb.querySelector(".lb-close").focus();
    }
    function close() {
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
      setTimeout(function () { lb.hidden = true; }, 300);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    tiles.forEach(function (tile) {
      tile.querySelector(".tile-open").addEventListener("click", function () { open(tile); });
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(index - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(index + 1); });
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lb-figure")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
    var sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
})();
