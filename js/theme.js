/* theme.js — one light/dark switch for every page of the site.
   Load it in <head> without async/defer so the saved theme is applied
   before the first paint (no flash of the wrong colours).

   - The choice is stored under one key, so it follows the visitor from
     page to page (index, cv, story, publications, flights, outreach).
   - With no saved choice the site opens in dark, like publications.html.
     To follow the visitor's OS setting instead, set FOLLOW_OS = true.
   - Any element with [data-theme-toggle] becomes a switch.
   - Pages that need to repaint (canvas figures) can listen for the
     "themechange" event on document. */
(function () {
  "use strict";
  var KEY = "rgjha-theme";
  var FOLLOW_OS = false;
  var root = document.documentElement;

  function stored() {
    try { var t = localStorage.getItem(KEY); return t === "light" || t === "dark" ? t : null; }
    catch (e) { return null; }
  }
  function initial() {
    var t = stored();
    if (t) return t;
    if (FOLLOW_OS && window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches) return "light";
    return "dark";
  }
  function paintMeta(t) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "light" ? "#f2f3f6" : "#070a12");
  }
  function syncButtons(t) {
    var btns = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", t === "light" ? "true" : "false");
      btns[i].setAttribute("aria-label", t === "light" ? "Switch to dark theme" : "Switch to light theme");
      btns[i].title = t === "light" ? "Switch to dark theme" : "Switch to light theme";
    }
  }

  var mine = null;   // the theme this script chose; anything else that sets the attribute is undone
  function apply(t, save) {
    mine = t;
    root.setAttribute("data-theme", t);
    paintMeta(t);
    syncButtons(t);
    if (save) { try { localStorage.setItem(KEY, t); } catch (e) { /* private mode */ } }
    try { document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: t } })); } catch (e) { /* old browsers */ }
  }

  function current() { return root.getAttribute("data-theme") === "light" ? "light" : "dark"; }

  /* Switch, with a circular reveal that grows from the button where the
     browser supports view transitions and the visitor allows motion. */
  function toggle(ev) {
    var next = current() === "light" ? "dark" : "light";
    var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduced) { apply(next, true); return; }
    var x = innerWidth - 40, y = 28;
    if (ev && ev.currentTarget && ev.currentTarget.getBoundingClientRect) {
      var r = ev.currentTarget.getBoundingClientRect();
      x = r.left + r.width / 2; y = r.top + r.height / 2;
    }
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--vt-x", x + "px");
    root.style.setProperty("--vt-y", y + "px");
    root.style.setProperty("--vt-r", end + "px");
    root.classList.add("theme-vt");
    var vt = document.startViewTransition(function () { apply(next, true); });
    vt.finished.then(function () { root.classList.remove("theme-vt"); }, function () { root.classList.remove("theme-vt"); });
  }

  apply(initial(), false);

  /* Some hosts (an embedding viewer, a browser extension) set data-theme on
     <html> themselves. Keep the visitor's choice, or the default, instead. */
  if ("MutationObserver" in window) {
    new MutationObserver(function () {
      var v = root.getAttribute("data-theme");
      if (!mine || v === mine) return;
      // the page's own switch (publications, flights) saves the new choice in the same click: accept it
      if ((v === "light" || v === "dark") && stored() === v) { mine = v; paintMeta(v); syncButtons(v); return; }
      root.setAttribute("data-theme", mine);
    }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }

  /* "js" lets the stylesheet hide things that will animate in. If the page
     script never gets to start the entrance, show everything after 3.5 s. */
  root.classList.add("js");
  setTimeout(function () { if (!root.classList.contains("ready")) root.classList.add("ready", "no-anim"); }, 3500);

  function bind() {
    var btns = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].__themeBound) continue;
      btns[i].__themeBound = true;
      btns[i].addEventListener("click", toggle);
    }
    syncButtons(current());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();

  /* Another tab changed the theme: follow it. */
  window.addEventListener("storage", function (e) {
    if (e.key === KEY && (e.newValue === "light" || e.newValue === "dark") && e.newValue !== current()) apply(e.newValue, false);
  });

  window.SiteTheme = { get: current, set: function (t) { apply(t, true); }, toggle: toggle, key: KEY };
})();
