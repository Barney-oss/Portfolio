/* Portfolio V-02 homepage: projects, carousel, progress line, theme, menu, clock. */
(function () {
  "use strict";

  /* The project list. Order here is the order on the page. */
  var PROJECTS = [
    { name: "Agristelle", note: "Co-designed in 3 months", desc: "A booking platform for Italian farm stays. The public site, the admin panel and the host panel.", img: "assets/web-agristelle-overview.webp", alt: "Agristelle: the public site, the admin panel and the host panel", href: "agristelle", shape: "58% 42% 46% 54% / 46% 54% 46% 54%" },
    { name: "Amharic Academy", note: "Designed solo in 3 weeks", desc: "A learning app for the Amharic script and language, built for the diaspora.", img: "assets/web-amharic-overview.webp?v=2", alt: "Amharic Academy: three screens from the app", href: "amharic-academy", shape: "38% 62% 63% 37% / 41% 44% 56% 59%" },
    { name: "Genier", note: "Designed solo in 3 weeks", desc: "A machinery inspection app, redesigned. A new look and two screens it never had.", img: "assets/web-genier-overview.webp", alt: "Genier: two screens from the app", href: "genier", shape: "67% 33% 47% 53% / 37% 64% 36% 63%" },
    { name: "LIQ Academy", note: "Designed solo in 1 month", desc: "A study platform for Ethiopian students preparing for the university entrance exam.", img: "assets/web-liq-overview.webp?v=2", alt: "LIQ Academy: three screens from the app", href: "liq-academy", shape: "35% 65% 42% 58% / 62% 38% 62% 38%" },
    { name: "Ribka’s portfolio", note: "Designed solo, built by Ribka", desc: "A portfolio site for a computer science student, drawn like a technical sheet.", img: "assets/web-ribka-desktop.webp", alt: "Ribka’s portfolio home screen", href: "ribkas-portfolio", shape: "52% 48% 33% 67% / 46% 58% 42% 54%" }
  ];
  var N = PROJECTS.length;
  var pad = function (k) { return (k < 9 ? "0" : "") + (k + 1); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var desktop = window.matchMedia("(min-width: 1024px)");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Theme ---------- */
  var root = document.documentElement;
  function syncThemeButtons() {
    var dark = root.getAttribute("data-theme") === "dark";
    $$("[data-theme-toggle]").forEach(function (b) { b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode"); });
  }
  $$("[data-theme-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      syncThemeButtons();
    });
  });
  try {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
      var saved = null;
      try { saved = localStorage.getItem("theme"); } catch (err) {}
      if (!saved) { root.setAttribute("data-theme", e.matches ? "dark" : "light"); syncThemeButtons(); }
    });
  } catch (e) {}
  syncThemeButtons();

  /* ---------- Addis Ababa clock ---------- */
  function tickClock() {
    var t = "";
    try { t = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Addis_Ababa" }).format(new Date()); } catch (e) {}
    $$("[data-clock]").forEach(function (el) { el.textContent = t; });
  }
  tickClock();
  setInterval(tickClock, 30000);

  /* ---------- Carousel ---------- */
  var snap = $("[data-snap]");
  var blob = $(".stage__blob");
  var dotsBox = $("[data-dots]");
  var stackBox = $("[data-stack]");
  var current = -1;

  snap.innerHTML = PROJECTS.map(function (p) {
    return '<a class="stage__slide" href="' + p.href + '" aria-label="Open the ' + p.name + ' case study">' +
      '<img src="' + p.img + '" alt="' + p.alt + '" loading="lazy" decoding="async"></a>';
  }).join("");
  var firstImg = $("img", snap); if (firstImg) firstImg.loading = "eager";
  dotsBox.innerHTML = PROJECTS.map(function () { return '<span class="dot"></span>'; }).join("");
  var dots = $$(".dot", dotsBox);

  function horizontal() { return !desktop.matches; }
  function goTo(k) {
    var smooth = reduced.matches ? "auto" : "smooth";
    if (horizontal()) snap.scrollTo({ left: k * snap.clientWidth, behavior: smooth });
    else snap.scrollTo({ top: k * snap.clientHeight, behavior: smooth });
    show(k);
  }

  function show(i) {
    if (i === current) return;
    current = i;
    var p = PROJECTS[i];
    $$("[data-num]").forEach(function (el) { el.textContent = pad(i); });
    $("[data-name]").textContent = p.name;
    $("[data-note]").textContent = p.note;
    $("[data-desc]").textContent = p.desc;
    $("[data-link]").setAttribute("href", p.href);
    blob.style.borderRadius = p.shape;
    dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });

    var last = i === N - 1;
    var back = horizontal() ? "←" : "↑";
    $("[data-stack-label]").textContent = last ? "Back to the start" : "Up next";
    var items = last ? [{ k: 0, op: horizontal() ? .6 : .5, arrow: back }]
      : [1, 2].filter(function (d) { return i + d < N; }).map(function (d) {
          return { k: i + d, op: horizontal() ? [0, .6, .35][d] : [0, .5, .25][d], arrow: "" };
        });
    stackBox.innerHTML = items.map(function (s) {
      return '<button type="button" class="stack-btn" data-go="' + s.k + '" style="opacity:' + s.op + '" aria-label="Show ' + PROJECTS[s.k].name + '">' +
        '<span class="stack-btn__num">' + pad(s.k) + '</span><span class="stack-btn__name">' + PROJECTS[s.k].name + '</span>' +
        (s.arrow ? '<span class="stack-btn__arrow" aria-hidden="true">' + s.arrow + '</span>' : "") + '</button>';
    }).join("");
    updateProgress();
  }
  stackBox.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go]");
    if (b) goTo(+b.getAttribute("data-go"));
  });

  function carState() {
    if (horizontal()) return { pos: snap.scrollLeft, max: Math.max(1, snap.scrollWidth - snap.clientWidth), size: snap.clientWidth || 1 };
    return { pos: snap.scrollTop, max: Math.max(1, snap.scrollHeight - snap.clientHeight), size: snap.clientHeight || 1 };
  }
  var raf = 0;
  snap.addEventListener("scroll", function () {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var c = carState();
      var n = Math.max(0, Math.min(N - 1, Math.round(c.pos / c.size)));
      if (n !== current) show(n); else updateProgress();
    });
  }, { passive: true });

  /* ---------- Whole-page progress line ---------- */
  var bars = $$(".progress");
  var marks = PROJECTS.map(function (p, k) { return pad(k) + " " + p.name; }).concat(["About", "Say hi"]);
  bars.forEach(function (bar) {
    marks.forEach(function (label) {
      var t = document.createElement("span");
      t.className = "tick"; t.title = label;
      bar.appendChild(t);
    });
  });
  var about = $("#about"), contact = $("#contact");

  function updateProgress() {
    if (current < 0) return;
    var h = window.innerHeight, y = window.scrollY || 0;
    var pageMax = Math.max(0, document.documentElement.scrollHeight - h);
    var topOf = function (el) { return el.getBoundingClientRect().top + y; };
    var car = carState();
    var total = Math.max(1, pageMax + car.max);
    var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
    var prog = clamp((y + car.pos) / total);
    var aboutAt = clamp((car.max + Math.max(0, topOf(about) - h * .6)) / total);
    var contactAt = clamp((car.max + Math.max(0, topOf(contact) - h * .6)) / total);
    var at = PROJECTS.map(function (p, k) { return clamp((k * car.max / (N - 1)) / total); });
    var aAt = Math.min(aboutAt, .94);
    at.push(aAt, Math.max(Math.min(contactAt, 1), aAt + .05));

    var inContact = pageMax > 0 && y + h * .6 >= topOf(contact);
    var inAbout = pageMax > 0 && y + h * .6 >= topOf(about);
    var here = inContact ? N + 1 : (inAbout ? N : current);
    if (inContact || y >= pageMax - 2) prog = Math.max(prog, at[N + 1]);
    document.body.classList.toggle("in-contact", inContact);

    var label = here < N ? pad(here) + " / " + pad(N - 1) : (here === N ? "About" : "Say hi");
    $("[data-step]").textContent = label;
    bars.forEach(function (bar) {
      var v = bar.classList.contains("progress--v");
      bar.setAttribute("aria-valuenow", Math.round(prog * 100));
      bar.setAttribute("aria-valuetext", label);
      $(".progress__fill", bar).style[v ? "height" : "width"] = (prog * 100).toFixed(1) + "%";
      $$(".tick", bar).forEach(function (t, k) {
        t.style[v ? "top" : "left"] = (at[k] * 100).toFixed(1) + "%";
        t.classList.toggle("is-on", at[k] <= prog + .001);
        t.classList.toggle("is-here", k === here);
      });
    });
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", function () {
    var k = current; current = -1; show(Math.max(0, k));
    if (horizontal()) snap.scrollLeft = k * snap.clientWidth; else snap.scrollTop = k * snap.clientHeight;
  });
  if (desktop.addEventListener) desktop.addEventListener("change", function () { var k = current; current = -1; show(0); goTo(0); });

  show(0);
  window.addEventListener("load", updateProgress);

  /* ---------- Mobile menu ---------- */
  var menu = $("#mmenu"), menuBtn = $("[data-menu-btn]");
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) { var a = $(".mmenu__links a", menu); if (a) a.focus(); }
    else menuBtn.focus({ preventScroll: true });
  }
  menuBtn.addEventListener("click", function () { setMenu(menu.hidden); });
  $$("[data-menu-close]", menu).forEach(function (el) { el.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !menu.hidden) setMenu(false);
    if (e.key === "Tab" && !menu.hidden) {
      var f = $$(".mmenu__blob a", menu), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); menuBtn.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); menuBtn.focus(); }
      else if (!e.shiftKey && document.activeElement === menuBtn) { e.preventDefault(); first.focus(); }
    }
  });
})();
