/* site.js — behaviour for index.html, cv.html and story.html:
   page entrance, top bar, section highlighting, list numbering and filters,
   "show all talks", photo lightbox, and math typesetting. */
(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- math ------------------------------------------------------------ */
  function typeset() {
    if (!window.renderMathInElement) return;
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\(", right: "\\)", display: false },
        { left: "$", right: "$", display: false }
      ],
      ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "input"],
      throwOnError: false, strict: false
    });
  }

  /* ---- top bar ----------------------------------------------------------- */
  function topbar() {
    var bar = $(".topbar");
    if (!bar) return;
    var hero = $(".hero");
    function onScroll() {
      var y = window.scrollY || 0;
      bar.classList.toggle("scrolled", y > 8);
      if (hero) bar.classList.toggle("past-hero", y > hero.offsetHeight * 0.6);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // highlight the section in view
    var links = $$('.topnav a[href^="#"]');
    var map = {};
    links.forEach(function (a) {
      var s = document.getElementById(a.getAttribute("href").slice(1));
      if (s) map[s.id] = a;
    });
    var ids = Object.keys(map);
    if (!ids.length || !("IntersectionObserver" in window)) return;
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var current = null;
      for (var i = 0; i < ids.length; i++) if (visible[ids[i]]) { current = ids[i]; break; }
      links.forEach(function (a) { a.classList.toggle("on", map[current] === a); });
      // keep the active link visible in the scrolling nav on phones
      if (current && map[current].scrollIntoView && window.innerWidth < 760) {
        var nav = $(".topnav"), a = map[current];
        if (nav && (a.offsetLeft < nav.scrollLeft || a.offsetLeft + a.offsetWidth > nav.scrollLeft + nav.clientWidth)) {
          nav.scrollTo({ left: a.offsetLeft - 24, behavior: reduced ? "auto" : "smooth" });
        }
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    ids.forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---- reveal panels once -------------------------------------------------- */
  function reveals() {
    var els = $$(".rv");
    if (reduced || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---- lists: numbering, counts, filter, show all -------------------------- */
  function lists() {
    $$("ol.items").forEach(function (ol) {
      var items = $$(":scope > li", ol), n = items.length;
      // newest first, numbered downward so the top paper carries the total
      items.forEach(function (li, i) { li.setAttribute("data-n", ol.hasAttribute("reversed") ? n - i : i + 1); });
    });
    $$("[data-count-of]").forEach(function (el) {
      var list = document.getElementById(el.getAttribute("data-count-of"));
      if (list) el.textContent = $$(":scope > li", list).length;
    });

    $$("[data-filter-for]").forEach(function (input) {
      var list = document.getElementById(input.getAttribute("data-filter-for"));
      if (!list) return;
      var items = $$(":scope > li", list);
      var out = input.closest(".listbar") ? $(".count", input.closest(".listbar")) : null;
      var empty = list.nextElementSibling && list.nextElementSibling.classList.contains("empty") ? list.nextElementSibling : null;
      var more = list.parentNode.querySelector('.more-btn[aria-controls="' + list.id + '"]');
      var text = items.map(function (li) { return li.textContent.toLowerCase().replace(/\s+/g, " "); });
      function run() {
        var q = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
        if (q.length && list.classList.contains("collapsed")) { list.classList.remove("collapsed"); list.dataset.autoOpened = "1"; }
        if (!q.length && list.dataset.autoOpened) { list.classList.add("collapsed"); delete list.dataset.autoOpened; }
        items.forEach(function (li, i) {
          var ok = q.every(function (w) { return text[i].indexOf(w) !== -1; });
          li.hidden = !ok; if (ok) shown++;
        });
        if (out) out.textContent = q.length ? shown + " of " + items.length : items.length + " in all";
        if (empty) empty.hidden = shown !== 0;
        if (more) more.hidden = q.length > 0;
      }
      input.addEventListener("input", run);
      input.addEventListener("keydown", function (e) { if (e.key === "Escape") { input.value = ""; run(); } });
      run();
    });

    $$(".more-btn").forEach(function (btn) {
      var list = document.getElementById(btn.getAttribute("aria-controls"));
      if (!list) return;
      var keep = parseInt(list.getAttribute("data-show") || "12", 10);
      var items = $$(":scope > li", list);
      if (items.length <= keep) { btn.hidden = true; return; }
      items.forEach(function (li, i) { if (i >= keep) li.classList.add("more"); });
      list.classList.add("collapsed");
      var label = $(".lbl", btn);
      function sync() {
        var open = !list.classList.contains("collapsed");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        if (label) label.textContent = open ? "Show fewer" : "Show all " + items.length + (btn.getAttribute("data-noun") ? " " + btn.getAttribute("data-noun") : "");
      }
      btn.addEventListener("click", function () {
        var wasOpen = !list.classList.contains("collapsed");
        list.classList.toggle("collapsed");
        delete list.dataset.autoOpened;
        sync();
        if (wasOpen) { var top = list.getBoundingClientRect().top; if (top < 0) list.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); }
      });
      sync();
    });
  }

  /* ---- lightbox ------------------------------------------------------------- */
  function lightbox() {
    var groups = {};
    $$("[data-lightbox]").forEach(function (el) {
      var g = el.getAttribute("data-lightbox");
      (groups[g] = groups[g] || []).push(el);
    });
    if (!Object.keys(groups).length) return;

    var icon = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Image viewer");
    box.innerHTML =
      '<img alt="">' +
      '<p class="cap"></p>' +
      '<button class="lb-btn lb-close" type="button" aria-label="Close">' + icon('<path d="M6 6l12 12M18 6L6 18"/>') + "</button>" +
      '<button class="lb-btn lb-prev" type="button" aria-label="Previous image">' + icon('<path d="M15 5l-7 7 7 7"/>') + "</button>" +
      '<button class="lb-btn lb-next" type="button" aria-label="Next image">' + icon('<path d="M9 5l7 7-7 7"/>') + "</button>";
    document.body.appendChild(box);
    var img = $("img", box), cap = $(".cap", box);
    var group = null, idx = 0, opener = null;

    function show(i) {
      var el = group[(i + group.length) % group.length];
      idx = (i + group.length) % group.length;
      var thumb = $("img", el);
      var full = el.getAttribute("data-full") || (thumb && thumb.getAttribute("src"));
      var orig = el.getAttribute("data-original");
      img.style.opacity = "0";
      img.onload = function () { img.style.opacity = "1"; };
      img.src = full;
      img.alt = thumb ? thumb.alt : "";
      var text = el.getAttribute("data-caption") || (thumb ? thumb.alt : "");
      cap.textContent = text;
      if (orig) { var a = document.createElement("a"); a.href = orig; a.textContent = "Full resolution"; a.target = "_blank"; a.rel = "noopener"; cap.appendChild(a); }
      box.classList.toggle("fig", el.hasAttribute("data-figure"));
    }
    function open(g, el) {
      group = groups[g]; opener = el;
      box.classList.toggle("single", group.length < 2);
      show(group.indexOf(el));
      box.classList.add("open");
      document.body.style.overflow = "hidden";
      $(".lb-close", box).focus();
    }
    function close() {
      box.classList.remove("open");
      document.body.style.overflow = "";
      if (opener) opener.focus();
    }
    Object.keys(groups).forEach(function (g) {
      groups[g].forEach(function (el) {
        el.addEventListener("click", function (e) { e.preventDefault(); open(g, el); });
      });
    });
    $(".lb-close", box).addEventListener("click", close);
    $(".lb-prev", box).addEventListener("click", function () { show(idx - 1); });
    $(".lb-next", box).addEventListener("click", function () { show(idx + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "Tab") { // keep focus inside
        var f = $$("button", box).filter(function (b) { return b.offsetParent !== null; }).concat($$("a", box));
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var sx = null;
    box.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50 && group.length > 1) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---- story page filter ------------------------------------------------------ */
  function storyFilter() {
    var bar = $(".filters");
    if (!bar) return;
    var cards = $$(".paper-card");
    var count = $(".toolbar .count");
    $$(".paper-index").forEach(function (el, i) { el.textContent = ("0" + (cards.length - i)).slice(-2); });
    function run(topic, btn) {
      var shown = 0;
      cards.forEach(function (card) {
        var t = card.getAttribute("data-topics") || "";
        var ok = topic === "all" || t.indexOf(topic) !== -1;
        card.hidden = !ok; if (ok) shown++;
      });
      $$("button", bar).forEach(function (b) { b.classList.toggle("on", b === btn); b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      if (count) count.textContent = topic === "all" ? cards.length + " papers" : shown + " of " + cards.length;
    }
    $$("button", bar).forEach(function (b) {
      b.addEventListener("click", function () { run(b.getAttribute("data-topic"), b); });
    });
    run("all", $("button", bar));
  }

  /* ---- start ---------------------------------------------------------------- */
  function start() {
    typeset();
    topbar();
    lists();
    storyFilter();
    lightbox();
    reveals();
    var go = function () {
      root.classList.add("ready");
      if (window.Field && $(".hero")) setTimeout(function () { window.Field.heroPulse(); }, 260);
    };
    // let the fonts arrive so the name does not reflow mid-animation
    if (document.fonts && document.fonts.ready) {
      var done = false, once = function () { if (!done) { done = true; go(); } };
      document.fonts.ready.then(once);
      setTimeout(once, 700);
    } else go();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
