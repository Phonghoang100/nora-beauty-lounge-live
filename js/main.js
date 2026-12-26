/* Nora Beauty Lounge: shared behaviors (no dependencies) */
(function () {
  "use strict";

  /* Mobile nav toggle */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var drawer = document.getElementById("nav-drawer");
  function setHeaderHeight() {
    if (header) document.documentElement.style.setProperty("--header-h", header.clientHeight + "px");
  }
  function setMenu(open) {
    drawer.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open);
    if (open) setHeaderHeight();
    /* Keep keyboard and screen reader focus in the open menu */
    document.querySelectorAll("main, .site-footer, .ribbon").forEach(function (el) { el.inert = open; });
  }
  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      setMenu(!drawer.classList.contains("open"));
    });
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1024 && drawer.classList.contains("open")) setMenu(false);
    });
  }

  /* Sliding pill indicator for desktop links */
  var navList = document.querySelector(".nav-list");
  if (navList) {
    var pill = document.createElement("span");
    pill.className = "nav-pill";
    pill.setAttribute("aria-hidden", "true");
    navList.insertBefore(pill, navList.firstChild);
    var links = navList.querySelectorAll("a:not(.btn)");
    var moveTo = function (a) {
      if (!a) { pill.classList.remove("is-on"); return; }
      pill.style.left = a.offsetLeft + a.parentElement.offsetLeft + "px";
      pill.style.width = a.offsetWidth + "px";
      pill.classList.add("is-on");
    };
    var current = function () { return navList.querySelector('a[aria-current="page"]:not(.btn)'); };
    links.forEach(function (a) {
      a.addEventListener("mouseenter", function () { moveTo(a); });
      a.addEventListener("focus", function () { moveTo(a); });
    });
    navList.addEventListener("mouseleave", function () { moveTo(current()); });
    window.addEventListener("load", function () { moveTo(current()); });
    window.addEventListener("resize", function () { moveTo(current()); });
  }

  /* Keep the item you tab to clear of the fixed header and bottom bars */
  document.addEventListener("focusin", function (e) {
    var el = e.target;
    if (!el.matches(":focus-visible") || el.closest(".site-header, .cc, .book-bar, .hol-bar, .motion-toggle, .skip-link, dialog")) return;
    requestAnimationFrame(function () {
      var low = window.innerHeight, high = header ? header.getBoundingClientRect().bottom : 0, box = el.getBoundingClientRect();
      var jump = document.querySelector(".jump");
      if (jump && !jump.contains(el)) high = Math.max(high, Math.min(jump.getBoundingClientRect().bottom, high + jump.offsetHeight));
      document.querySelectorAll(".cc, .book-bar, .hol-bar").forEach(function (bar) {
        if (bar.offsetHeight) low = Math.min(low, window.innerHeight - bar.offsetHeight);
      });
      var spot = document.querySelector(".motion-toggle"), t = spot && spot.getBoundingClientRect();
      if (t && t.height && box.left < t.right && box.right < t.right + 60) low = Math.min(low, t.top);
      var move = box.bottom > low - 12 ? Math.min(box.bottom - low + 24, box.top - high - 12) : box.top < high + 6 ? box.top - high - 24 : 0;
      if (move) window.scrollBy({ top: move, behavior: "instant" });
    });
  });

  /* Header shadow on scroll */
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Scroll reveal (respects prefers-reduced-motion via CSS) */
  var revealed = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealed.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.add("in-view");
          io.unobserve(el);
          /* Hand the element back to its own hover transitions once it has arrived */
          setTimeout(function () { el.classList.remove("reveal", "in-view"); }, 1800);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealed.forEach(function (el) { io.observe(el); });
  } else {
    revealed.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* Support subfolder hosting (e.g. GitHub Pages staging environments) */
  var subfolder = "/Nora-Beauty-Lounge-Staging";
  if (location.pathname.startsWith(subfolder)) {
    document.querySelectorAll("a[href^='/']").forEach(function (a) {
      var href = a.getAttribute("href");
      if (!href.startsWith(subfolder) && !href.startsWith("//")) {
        a.setAttribute("href", subfolder + (href === "/" ? "/" : href));
      }
    });
  }

  /* Mark current nav item */
  var here = location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
  document.querySelectorAll(".nav-list a, .nav-drawer a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href) return;
    var clean = href.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    if (clean !== "" && here.endsWith(clean)) a.setAttribute("aria-current", "page");
  });

  /* Parallax effect for hero */
  var heroMedia = document.querySelector(".hero__media img");
  if (heroMedia && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    var heroBox = heroMedia.closest(".hero"), ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        if (window.scrollY <= heroBox.offsetHeight) {
          heroMedia.style.transform = "translateY(" + window.scrollY * 0.25 + "px) scale(1.1)";
        }
      });
    }, { passive: true });
  }
})();
