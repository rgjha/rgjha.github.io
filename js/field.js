/* field.js — the background lattice.
   A square lattice of sites, anchored to the page so it scrolls with the
   content. Excitations travel across it as circular wave packets: one rises
   from the name when the page opens, a slow one repeats while the hero is in
   view, a click anywhere sends one out, and the pointer warms the sites near
   it. Where neighbouring sites are both excited, the link between them lights
   up, the way a plaquette would.

   It only animates while something is moving, pauses in background tabs and
   draws a single still frame when the visitor prefers reduced motion. */
(function () {
  "use strict";

  var canvas = document.getElementById("field");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var root = document.documentElement;
  var quiet = canvas.getAttribute("data-mode") === "quiet";
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var W = 0, H = 0, dpr = 1, cell = 28, ox = 0;
  var dot = [152, 163, 187], hot = [255, 184, 51];
  var ripples = [];                 // {x, y (document coords), t0, amp, speed, width, life}
  var ptr = { x: -9999, y: -9999, a: 0, target: 0, last: 0, inside: false };
  var heroVisible = false, heroEl = null, nextIdle = performance.now() + 4000;
  var raf = 0, running = false;
  var LEVELS = 10;
  var layers = [];                  // extra drawings on the lattice (see glyphs.js)

  function readColors() {
    var cs = getComputedStyle(root);
    var p = function (k, fb) {
      var v = cs.getPropertyValue(k).trim().split(",").map(function (s) { return parseFloat(s); });
      return v.length === 3 && v.every(function (n) { return !isNaN(n); }) ? v : fb;
    };
    dot = p("--dot", dot);
    hot = p("--dot-hot", hot);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cell = W < 560 ? 24 : W < 1000 ? 26 : 28;
    ox = Math.round((W % cell) / 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }

  function mix(b) {
    return Math.round(dot[0] + (hot[0] - dot[0]) * b) + "," +
           Math.round(dot[1] + (hot[1] - dot[1]) * b) + "," +
           Math.round(dot[2] + (hot[2] - dot[2]) * b);
  }

  function excitation(x, y, sy, now) {
    var e = 0, i, r, dx, dy, d2, front, s, k;
    var pa = ptr.a * (1 - (ptr.damp || 0));   // muted while a drawing (glyphs.js) is lit
    if (pa > 0.004) {
      dx = x - ptr.x; dy = y - ptr.y; d2 = dx * dx + dy * dy;
      if (d2 < 48000) e += pa * 0.85 * Math.exp(-d2 / 7200);
    }
    for (i = 0; i < ripples.length; i++) {
      r = ripples[i];
      s = (now - r.t0) / 1000;
      if (s < 0) continue;
      front = r.speed * s;
      dx = x - r.x; dy = y - (r.y - sy);
      d2 = Math.sqrt(dx * dx + dy * dy) - front;
      if (d2 > 3 * r.width || d2 < -3 * r.width) continue;
      k = r.amp * Math.exp(-s / r.life) * Math.exp(-(d2 * d2) / (2 * r.width * r.width));
      e += k;
    }
    return e > 1 ? 1 : e;
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    var sy = window.scrollY || window.pageYOffset || 0;
    var y0 = -(((sy % cell) + cell) % cell);
    var cols = Math.ceil((W - ox) / cell) + 1, rows = Math.ceil((H - y0) / cell) + 1;
    var big = 3, jOff = Math.floor(sy / cell);
    var base = 0.15, baseBig = 0.27, r0 = cell >= 28 ? 1.15 : 1.0;
    var light = root.getAttribute("data-theme") === "light";
    if (light) { base = 0.2; baseBig = 0.34; }

    var anim = ptr.a > 0.004 || ripples.length > 0;
    var grid = anim ? new Float32Array(cols * rows) : null;
    var buckets = [];
    for (var l = 0; l <= LEVELS; l++) buckets.push([]);
    var fine = new Path2D(), coarse = new Path2D();

    for (var i = 0; i < cols; i++) {
      var x = ox + i * cell;
      for (var j = 0; j < rows; j++) {
        var y = y0 + j * cell;
        var isBig = (i % big === 0) && ((j + jOff) % big === 0);
        var b = anim ? excitation(x, y, sy, now) : 0;
        if (grid) grid[i * rows + j] = b;
        if (b < 0.035) {
          var rr = isBig ? r0 + 0.5 : r0;
          (isBig ? coarse : fine).rect(x - rr, y - rr, 2 * rr, 2 * rr);
        } else {
          buckets[Math.min(LEVELS, Math.round(b * LEVELS))].push(x, y, isBig ? 1 : 0);
        }
      }
    }
    ctx.fillStyle = "rgba(" + mix(0) + "," + base + ")"; ctx.fill(fine);
    ctx.fillStyle = "rgba(" + mix(0) + "," + baseBig + ")"; ctx.fill(coarse);

    if (anim) drawExcited(grid, buckets, cols, rows, y0, r0, base);
    for (var q = 0; q < layers.length; q++) layers[q].draw(ctx, now, sy, W, H);
  }

  function drawExcited(grid, buckets, cols, rows, y0, r0, base) {
    var i, j, l;

    // links between neighbouring excited sites, grouped by strength
    var links = [], used = [];
    for (var lv = 0; lv <= LEVELS; lv++) { links.push(new Path2D()); used.push(false); }
    for (i = 0; i < cols - 1; i++) {
      for (j = 0; j < rows - 1; j++) {
        var v = grid[i * rows + j];
        if (v < 0.18) continue;
        var X = ox + i * cell, Y = y0 + j * cell;
        var m1 = Math.min(v, grid[(i + 1) * rows + j]), m2 = Math.min(v, grid[i * rows + j + 1]);
        if (m1 >= 0.18) { lv = Math.min(LEVELS, Math.round(m1 * LEVELS)); links[lv].moveTo(X, Y); links[lv].lineTo(X + cell, Y); used[lv] = true; }
        if (m2 >= 0.18) { lv = Math.min(LEVELS, Math.round(m2 * LEVELS)); links[lv].moveTo(X, Y); links[lv].lineTo(X, Y + cell); used[lv] = true; }
      }
    }
    ctx.lineWidth = 1;
    for (lv = 1; lv <= LEVELS; lv++) {
      if (!used[lv]) continue;
      var bb = lv / LEVELS;
      ctx.strokeStyle = "rgba(" + mix(bb) + "," + (0.06 + 0.4 * bb * bb) + ")";
      ctx.stroke(links[lv]);
    }

    // excited sites, brightest last
    for (l = 1; l <= LEVELS; l++) {
      var arr = buckets[l];
      if (!arr.length) continue;
      var bl = l / LEVELS, path = new Path2D();
      var rad = r0 * (1 + 1.6 * bl);
      for (var k = 0; k < arr.length; k += 3) {
        var R = arr[k + 2] ? rad + 0.5 : rad;
        path.moveTo(arr[k] + R, arr[k + 1]);
        path.arc(arr[k], arr[k + 1], R, 0, 6.2832);
      }
      ctx.fillStyle = "rgba(" + mix(Math.min(1, bl * 1.15)) + "," + Math.min(1, base + 0.85 * bl) + ")";
      ctx.fill(path);
    }
  }

  function pulse(x, y, opts) {
    if (reduced) return;
    opts = opts || {};
    var sy = window.scrollY || 0;
    ripples.push({
      x: x, y: y + sy, t0: performance.now() + (opts.delay || 0),
      amp: opts.amp || 0.9, speed: opts.speed || 260, width: opts.width || 26, life: opts.life || 2.6
    });
    if (ripples.length > 8) ripples.shift();
    start();
  }

  function heroPulse(opts) {
    if (!heroEl) return;
    var h1 = heroEl.querySelector("h1") || heroEl;
    var r = h1.getBoundingClientRect();
    pulse(r.left + r.width * 0.3, r.top + r.height * 0.5, opts);
  }

  function tick(now) {
    raf = 0;
    // pointer glow eases toward its target, and fades after the pointer rests
    if (now - ptr.last > 1400) ptr.target = 0;
    ptr.a += (ptr.target - ptr.a) * 0.08;
    // drop spent ripples
    for (var i = ripples.length - 1; i >= 0; i--) {
      var s = (now - ripples[i].t0) / 1000;
      if (s > ripples[i].life * 3.2 || ripples[i].speed * s > Math.hypot(W, H) + 200) ripples.splice(i, 1);
    }
    if (!quiet && heroVisible && !document.hidden && now > nextIdle) {
      heroPulse({ amp: 0.5, speed: 170, width: 22, life: 3.2 });
      nextIdle = now + 6200;
    }
    draw(now);
    var alive = ripples.length > 0 || ptr.a > 0.004 || (!quiet && heroVisible);
    for (var q = 0; q < layers.length && !alive; q++) if (layers[q].active(now)) alive = true;
    if (alive && !document.hidden) raf = requestAnimationFrame(tick); else running = false;
  }

  function start() {
    if (reduced || running) return;
    running = true;
    raf = requestAnimationFrame(tick);
  }

  function still() { if (!running) { if (raf) cancelAnimationFrame(raf); raf = requestAnimationFrame(function (t) { raf = 0; draw(t); }); } }

  readColors();
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", still, { passive: true });
  document.addEventListener("themechange", function () { readColors(); draw(performance.now()); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) start(); });

  if (!reduced) {
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      ptr.x = e.clientX; ptr.y = e.clientY; ptr.target = 1; ptr.last = performance.now(); ptr.inside = true;
      start();
    }, { passive: true });
    document.addEventListener("pointerleave", function () { ptr.target = 0; ptr.inside = false; });
    document.documentElement.addEventListener("mouseleave", function () { ptr.target = 0; ptr.inside = false; start(); });
    window.addEventListener("pointerdown", function (e) {
      if (e.target.closest && e.target.closest("input, textarea, select, .lightbox")) return;
      pulse(e.clientX, e.clientY, { amp: 0.95, speed: 300, width: 22, life: 2.2 });
    }, { passive: true });

    heroEl = document.querySelector(".hero");
    if (heroEl && !quiet && "IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        heroVisible = en[0].isIntersecting && en[0].intersectionRatio > 0.25;
        if (heroVisible) start();
      }, { threshold: [0, 0.25, 0.5] }).observe(heroEl);
    }
  }

  window.Field = {
    pointer: ptr,
    reduced: reduced,
    addLayer: function (l) { layers.push(l); draw(performance.now()); },
    redraw: function () { if (!running) draw(performance.now()); },
    wake: start,
    rippleAt: function (x, y) {   // ripple strength at a viewport point, pointer glow excluded
      var a = ptr.a; ptr.a = 0;
      var v = excitation(x, y, window.scrollY || 0, performance.now());
      ptr.a = a; return v;
    },
    pulse: pulse,
    heroPulse: function () { nextIdle = performance.now() + 5600; heroPulse({ amp: 1, speed: 240, width: 22, life: 2.6 }); }
  };
})();
