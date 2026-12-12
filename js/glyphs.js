/* glyphs.js — physics drawings that live on the background lattice.
   Each is drawn faintly in the lattice colour, scrolls with the page, and
   lights up when the pointer comes near it (or a click ripple passes over it):
     tensor     rank-6 tensor, one site of a 3d network: legs glow, neighbours appear
     ket        |ψ⟩ = Σ ψ(s)|s⟩ as amplitudes: bars turn gold and breathe
     ghz        circuit for a 3-qubit GHZ state: a pulse runs through the gates
     proton     uud: quarks take their colours and swap them through gluons
     nqs        restricted Boltzmann machine: signals rise to ψ_θ, spins flip
     plaquette  lattice links: Wilson loops U_□ light up in turn
     formulas   von Neumann entropy and stabilizer Rényi entropy, with GHZ values
   Place one with <i class="glyph" data-glyph="NAME" aria-hidden="true"></i>;
   the element's box (set in CSS) is where it is drawn. Needs field.js. */
(function () {
  "use strict";
  if (!window.Field) return;
  var F = window.Field, root = document.documentElement;
  var dot = [152, 163, 187], hot = [255, 184, 51], qc = {}, inkDark = [11, 15, 24];
  var light = false;
  var SERIF = '"Source Serif 4", Georgia, serif', SANS = '"IBM Plex Sans", system-ui, sans-serif';

  function rgb(hex) {
    hex = hex.trim().replace("#", "");
    if (hex.length === 3) hex = hex.replace(/./g, "$&$&");
    var n = parseInt(hex, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function readColors() {
    var cs = getComputedStyle(root);
    var trip = function (k, fb) {
      var v = cs.getPropertyValue(k).split(",").map(parseFloat);
      return v.length === 3 && !v.some(isNaN) ? v : fb;
    };
    dot = trip("--dot", dot); hot = trip("--dot-hot", hot);
    light = root.getAttribute("data-theme") === "light";
    qc = light ? { r: rgb("#d7263d"), g: rgb("#138a4a"), b: rgb("#2463d6") }
               : { r: rgb("#ff5f6d"), g: rgb("#3ad37e"), b: rgb("#5aa7ff") };
  }
  function mixc(a, b, t) { return Math.round(a[0] + (b[0] - a[0]) * t) + "," + Math.round(a[1] + (b[1] - a[1]) * t) + "," + Math.round(a[2] + (b[2] - a[2]) * t); }
  // faint lattice colour at e = 0, gold at e = 1
  var IDLE = 2.2;   // how strongly the drawings show before they are lit
  function col(e, a0, a1) {
    var b = Math.min(0.86, a0 * IDLE * (light ? 1.12 : 1)), top = Math.max(a1, b);
    return "rgba(" + mixc(dot, hot, e) + "," + Math.min(1, b + (top - b) * e).toFixed(3) + ")";
  }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a.toFixed(3) + ")"; }

  // a line of math: parts are [text, mode], mode: r roman, i italic, sub, isub, sup
  function rich(c, x, y, parts, size, align) {
    var fonts = parts.map(function (p) {
      var small = p[1] === "sub" || p[1] === "isub" || p[1] === "sup";
      var it = p[1] === "i" || p[1] === "isub";
      return (it ? "italic " : "") + (small ? size * 0.7 : size).toFixed(1) + "px " + SERIF;
    });
    var widths = parts.map(function (p, i) { c.font = fonts[i]; return c.measureText(p[0]).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0);
    var cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
    parts.forEach(function (p, i) {
      c.font = fonts[i];
      var dy = p[1] === "sub" || p[1] === "isub" ? size * 0.28 : p[1] === "sup" ? -size * 0.4 : 0;
      c.fillText(p[0], cx, y + dy);
      cx += widths[i];
    });
  }
  function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); }
  function seg(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }

  var G = {};

  /* rank-6 tensor ---------------------------------------------------------- */
  G.tensor = { w: 200, h: 184, draw: function (c, e, t) {
    var cx = 100, cy = 92, L = 42, br = 1 + 0.05 * e * Math.sin(t * 3);
    var dirs = [[1, 0, "x", 0, -9], [-1, 0, "x′", 0, -9], [0, -1, "y", -10, 0], [0, 1, "y′", 11, 0], [-0.66, 0.5, "z", 6, 8], [0.66, -0.5, "z′", -6, -8]];
    c.lineCap = "round";
    if (e > 0.02) {
      dirs.forEach(function (d) {
        var len = (d[0] && d[1] ? L * 1.05 : L) * br;
        var ex = cx + d[0] * len, ey = cy + d[1] * len, gx = cx + d[0] * len * 1.8, gy = cy + d[1] * len * 1.8;
        c.setLineDash([2, 3]); c.lineWidth = 1.2; c.strokeStyle = col(e, 0, 0.55);
        seg(c, ex, ey, gx, gy); c.setLineDash([]);
        circle(c, gx, gy, 6.5); c.stroke();
      });
    }
    dirs.forEach(function (d, i) {
      var len = (d[0] && d[1] ? L * 1.05 : L) * br;
      var ex = cx + d[0] * len, ey = cy + d[1] * len;
      c.lineWidth = 1.8; c.strokeStyle = col(e, 0.34, 0.95);
      if (i === 5) c.setLineDash([3, 3]);
      seg(c, cx, cy, ex, ey); c.setLineDash([]);
      c.fillStyle = col(e, 0.4, 1); circle(c, ex, ey, 2.4); c.fill();
      c.fillStyle = col(e * 0.6, 0.38, 0.85);
      c.font = "italic 13px " + SERIF; c.textAlign = "center";
      c.fillText(d[2], cx + d[0] * len * 0.72 + d[3], cy + d[1] * len * 0.72 + d[4] + 4);
    });
    circle(c, cx, cy, 13);
    c.fillStyle = rgba(hot, 0.92 * e); c.fill();
    c.lineWidth = 1.8; c.strokeStyle = col(e, 0.4, 1); c.stroke();
    c.fillStyle = "rgba(" + mixc(dot, inkDark, e) + "," + (0.5 + 0.5 * e).toFixed(2) + ")";
    c.font = "600 14px " + SERIF; c.fillText("T", cx, cy + 5);
    c.textAlign = "start";
  } };

  /* |ψ⟩ ---------------------------------------------------------------------- */
  var KP = (function () {
    var a = [0.55, 0.22, 0.36, 0.14, 0.3, 0.47, 0.24, 0.4], n = a.reduce(function (s, v) { return s + v * v; }, 0);
    var p = a.map(function (v) { return v * v / n; }), m = Math.max.apply(null, p);
    return p.map(function (v) { return v / m; });
  })();
  G.ket = { w: 200, h: 160, draw: function (c, e, t) {
    c.fillStyle = col(e * 0.8, 0.42, 0.95);
    rich(c, 100, 22, [["|ψ⟩ = ", "i"], ["Σ", "r"], ["s", "isub"], [" ψ(s) |s⟩", "i"]], 17, "center");
    var base = 128, x0 = 15, pitch = 22.4, bw = 13;
    c.strokeStyle = col(0, 0.3, 0.3); c.lineWidth = 1; seg(c, 8, base + 0.5, 192, base + 0.5);
    for (var i = 0; i < 8; i++) {
      var h = 82 * KP[i] * (1 + 0.24 * e * Math.sin(t * 2.6 + i * 1.3));
      c.fillStyle = col(e, 0.3, 0.88);
      c.fillRect(x0 + i * pitch, base - h, bw, h);
      c.fillStyle = col(0, 0.36, 0.36); c.font = "500 8.5px " + SANS; c.textAlign = "center";
      c.fillText(i.toString(2).padStart(3, "0"), x0 + i * pitch + bw / 2, base + 13);
    }
    c.textAlign = "start";
  } };

  /* GHZ circuit -------------------------------------------------------------- */
  G.ghz = { w: 224, h: 158, draw: function (c, e, t, st) {
    var ys = [28, 64, 100], x0 = 36, x1 = 216, gx = [64, 112, 156];
    var p = st.p || 0, px = x0 + (x1 - x0) * Math.min(1, p);
    var on = function (k) { return e > 0.02 && px > gx[k] ? e : 0; };
    c.fillStyle = col(e * 0.5, 0.4, 0.8);
    ys.forEach(function (y) { rich(c, 4, y + 5, [["|0⟩", "i"]], 15, "left"); });
    c.lineWidth = 1.3;
    ys.forEach(function (y) {
      c.strokeStyle = col(0, 0.3, 0.3); seg(c, x0, y, x1, y);
      if (e > 0.02) { c.strokeStyle = col(e, 0, 0.75); seg(c, x0, y, px, y); }
    });
    // H
    var eh = on(0);
    c.fillStyle = light ? "rgba(255,255,255,.6)" : "rgba(13,17,28,.6)";
    c.fillRect(gx[0] - 11, ys[0] - 11, 22, 22);
    c.fillStyle = rgba(hot, 0.16 * eh); c.fillRect(gx[0] - 11, ys[0] - 11, 22, 22);
    c.strokeStyle = col(eh, 0.42, 1); c.lineWidth = 1.4; c.strokeRect(gx[0] - 11, ys[0] - 11, 22, 22);
    c.fillStyle = col(eh, 0.5, 1); c.font = "600 13px " + SERIF; c.textAlign = "center"; c.fillText("H", gx[0], ys[0] + 4.5);
    // CNOTs
    [[1, 0, 1], [2, 1, 2]].forEach(function (g) {
      var x = gx[g[0]], ec = on(g[0]), yc = ys[g[1]], yt = ys[g[2]];
      c.strokeStyle = col(ec, 0.42, 1); c.fillStyle = col(ec, 0.5, 1); c.lineWidth = 1.4;
      seg(c, x, yc, x, yt + 8);
      circle(c, x, yc, 4); c.fill();
      circle(c, x, yt, 8); c.stroke();
      seg(c, x - 8, yt, x + 8, yt);
    });
    // pulse heads
    if (e > 0.02 && p < 1) ys.forEach(function (y) {
      var gr = c.createRadialGradient(px, y, 0, px, y, 9);
      gr.addColorStop(0, rgba(hot, 0.9 * e)); gr.addColorStop(1, rgba(hot, 0));
      c.fillStyle = gr; circle(c, px, y, 9); c.fill();
    });
    // state after the gates passed so far
    var k = e < 0.02 ? 3 : px > gx[2] ? 3 : px > gx[1] ? 2 : px > gx[0] ? 1 : 0;
    var lab = [["|000⟩"], ["(|000⟩ + |100⟩) / √2"], ["(|000⟩ + |110⟩) / √2"], ["(|000⟩ + |111⟩) / √2"]][k][0];
    c.fillStyle = col(e * (k === 3 ? 1 : 0.6), 0.4, 0.95);
    rich(c, 120, 142, [[lab, "r"]], 15, "center");
    c.textAlign = "start";
  } };

  /* proton ------------------------------------------------------------------- */
  var QPOS = [[95, 46], [55, 118], [135, 118]], QF = ["u", "u", "d"], PAIRS = [[0, 1], [1, 2], [2, 0]];
  G.proton = { w: 190, h: 176, draw: function (c, e, t, st) {
    if (!st.col) { st.col = ["r", "g", "b"]; st.last = 0; st.flash = -1; st.ft = 0; }
    if (e > 0.45 && t - st.last > 0.8) {
      var i = Math.floor(Math.random() * 3), pr = PAIRS[i], tmp = st.col[pr[0]];
      st.col[pr[0]] = st.col[pr[1]]; st.col[pr[1]] = tmp; st.flash = i; st.ft = t; st.last = t;
    }
    c.setLineDash([4, 4]); c.lineWidth = 1.2; c.strokeStyle = col(e * 0.4, 0.26, 0.6);
    circle(c, 95, 92, 76); c.stroke(); c.setLineDash([]);
    PAIRS.forEach(function (pr, k) {
      var a = QPOS[pr[0]], b = QPOS[pr[1]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      var fl = k === st.flash ? Math.max(0, 1 - (t - st.ft) / 0.45) : 0;
      c.beginPath();
      for (var s = 0; s <= 64; s++) {
        var d = 17 + (len - 34) * s / 64, off = 4.3 * Math.sin((s / 64) * 7 * 6.2832 - t * 7 * e);
        var x = a[0] + ux * d - uy * off, y = a[1] + uy * d + ux * off;
        if (s) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.lineWidth = 1.3 + fl; c.strokeStyle = col(Math.max(e * 0.55, fl), 0.3, 0.95); c.stroke();
    });
    QPOS.forEach(function (q, i) {
      circle(c, q[0], q[1], 15);
      c.fillStyle = rgba(qc[st.col[i]], 0.95 * e); c.fill();
      c.lineWidth = 1.6; c.strokeStyle = col(e * 0.3, 0.42, 0.7); c.stroke();
      c.fillStyle = "rgba(" + mixc(dot, inkDark, e) + "," + (0.55 + 0.45 * e).toFixed(2) + ")";
      c.font = "italic 600 15px " + SERIF; c.textAlign = "center"; c.fillText(QF[i], q[0], q[1] + 5);
    });
    c.fillStyle = col(e * 0.5, 0, 0.85); c.font = "12px " + SANS;
    if (e > 0.02) c.fillText("uud, Q = +1", 95, 174);
    c.textAlign = "start";
  } };

  /* neural quantum state -------------------------------------------------------- */
  G.nqs = { w: 200, h: 172, draw: function (c, e, t, st) {
    if (!st.sig) { st.sig = [1, -1, 1, 1, -1, 1]; st.last = 0; st.flip = -1; }
    if (e > 0.45 && t - st.last > 0.6) { st.flip = Math.floor(Math.random() * 6); st.sig[st.flip] *= -1; st.last = t; }
    var vy = 148, hy = 92, oy = 30, vx = [], hx = [], i, j;
    for (i = 0; i < 6; i++) vx.push(22 + i * 31.2);
    for (j = 0; j < 4; j++) hx.push(41 + j * 39.3);
    var w1 = e * Math.max(0, Math.sin(t * 4.2)), w2 = e * Math.max(0, Math.sin(t * 4.2 - 1.3));
    c.lineWidth = 1;
    for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) {
      var fresh = i === st.flip && t - st.last < 0.5 ? e : 0;
      c.strokeStyle = col(Math.max(w1, fresh), 0.16, 0.7); seg(c, vx[i], vy - 11, hx[j], hy + 7);
    }
    for (j = 0; j < 4; j++) { c.strokeStyle = col(w2, 0.18, 0.8); seg(c, hx[j], hy - 7, 100, oy + 13); }
    for (j = 0; j < 4; j++) { circle(c, hx[j], hy, 7); c.lineWidth = 1.3; c.strokeStyle = col(e * 0.6, 0.38, 0.9); c.stroke(); }
    // output with a ring for |ψ|
    circle(c, 100, oy, 12); c.strokeStyle = col(e * 0.6, 0.4, 0.95); c.stroke();
    if (e > 0.02) {
      var frac = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.8));
      c.beginPath(); c.arc(100, oy, 16, -Math.PI / 2, -Math.PI / 2 + frac * 6.2832);
      c.lineWidth = 2.6; c.lineCap = "round"; c.strokeStyle = rgba(hot, 0.9 * e); c.stroke();
    }
    c.fillStyle = col(e * 0.7, 0.45, 1);
    rich(c, 100, oy + 5, [["ψ", "i"], ["θ", "isub"]], 15, "center");
    for (i = 0; i < 6; i++) {
      circle(c, vx[i], vy, 10); c.lineWidth = 1.3; c.strokeStyle = col(e * 0.4, 0.34, 0.8); c.stroke();
      var up = st.sig[i] > 0, x = vx[i];
      c.strokeStyle = col(e, 0.45, 1); c.lineWidth = 1.8; c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath();
      if (up) { c.moveTo(x, vy + 6); c.lineTo(x, vy - 5); c.moveTo(x - 3.5, vy - 1.5); c.lineTo(x, vy - 6); c.lineTo(x + 3.5, vy - 1.5); }
      else { c.moveTo(x, vy - 6); c.lineTo(x, vy + 5); c.moveTo(x - 3.5, vy + 1.5); c.lineTo(x, vy + 6); c.lineTo(x + 3.5, vy + 1.5); }
      c.stroke();
    }
  } };

  /* plaquette ------------------------------------------------------------------ */
  G.plaquette = { w: 190, h: 150, draw: function (c, e, t) {
    var xs = [20, 70, 120, 170], ys = [20, 70, 120], i, j;
    c.lineWidth = 1.3; c.strokeStyle = col(e * 0.25, 0.3, 0.55);
    for (j = 0; j < 3; j++) seg(c, xs[0], ys[j], xs[3], ys[j]);
    for (i = 0; i < 4; i++) seg(c, xs[i], ys[0], xs[i], ys[2]);
    c.fillStyle = col(e * 0.4, 0.45, 0.9);
    for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) { circle(c, xs[i], ys[j], 2.6); c.fill(); }
    if (e < 0.02) return;
    var order = [3, 4, 5, 2, 1, 0], k = order[Math.floor(t / 0.9) % 6], pi = k % 3, pj = k < 3 ? 0 : 1;
    var bx = xs[pi], by = ys[pj + 1], ex = xs[pi + 1], ey = ys[pj], g = 6, mx = (bx + ex) / 2, my = (by + ey) / 2, ch = 4.5;
    c.fillStyle = rgba(hot, 0.08 * e); c.fillRect(bx + 3, ey + 3, ex - bx - 6, by - ey - 6);
    c.beginPath();
    c.moveTo(bx + g, by); c.lineTo(ex - g, by); c.moveTo(ex, by - g); c.lineTo(ex, ey + g);
    c.moveTo(ex - g, ey); c.lineTo(bx + g, ey); c.moveTo(bx, ey + g); c.lineTo(bx, by - g);
    // chevrons: counter-clockwise, ν pointing up
    c.moveTo(mx - ch, by - ch); c.lineTo(mx + ch / 2, by); c.lineTo(mx - ch, by + ch);
    c.moveTo(ex - ch, my + ch); c.lineTo(ex, my - ch / 2); c.lineTo(ex + ch, my + ch);
    c.moveTo(mx + ch, ey - ch); c.lineTo(mx - ch / 2, ey); c.lineTo(mx + ch, ey + ch);
    c.moveTo(bx - ch, my - ch); c.lineTo(bx, my + ch / 2); c.lineTo(bx + ch, my - ch);
    c.lineWidth = 2.3; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = rgba(hot, 0.95 * e); c.stroke();
    c.fillStyle = rgba(hot, e);
    rich(c, mx, my + 5, [["U", "i"], ["□", "sub"]], 15, "center");
    c.fillStyle = col(e * 0.5, 0, 0.85);
    rich(c, 95, 145, [["U", "i"], ["□", "sub"], [" = ", "r"], ["U", "i"], ["μ", "isub"], ["U", "i"], ["ν", "isub"], ["U", "i"], ["μ†", "isub"], ["U", "i"], ["ν†", "isub"]], 13, "center");
  } };

  /* formulas ------------------------------------------------------------------- */
  G.formulas = { w: 250, h: 108, draw: function (c, e) {
    c.fillStyle = col(e * 0.85, 0.42, 0.95);
    rich(c, 0, 24, [["S", "i"], ["A", "isub"], [" = −Tr ", "r"], ["ρ", "i"], ["A", "isub"], [" ln ", "r"], ["ρ", "i"], ["A", "isub"]], 17, "left");
    rich(c, 0, 60, [["M", "i"], ["2", "sub"], [" = −ln( ", "r"], ["d", "i"], ["−1", "sup"], [" Σ", "r"], ["P", "isub"], [" ⟨", "r"], ["ψ", "i"], ["|", "r"], ["P", "i"], ["|", "r"], ["ψ", "i"], ["⟩", "r"], ["4", "sup"], [" )", "r"]], 17, "left");
    if (e > 0.02) {
      c.fillStyle = rgba(hot, 0.95 * e);
      rich(c, 0, 96, [["GHZ:  ", "r"], ["S", "i"], ["A", "isub"], [" = ln 2,   ", "r"], ["M", "i"], ["2", "sub"], [" = 0", "r"]], 14, "left");
    }
  } };

  /* placement, pointer proximity, drawing ------------------------------------------ */
  var items = [];
  function measure() {
    var sx = window.scrollX || 0, sy = window.scrollY || 0;
    items.forEach(function (it) {
      var r = it.el.getBoundingClientRect();
      it.vis = r.width > 0;
      it.s = r.width / it.g.w;
      it.x = r.left + sx; it.y = r.top + sy; it.w = r.width; it.h = it.g.h * it.s;
    });
    F.redraw();
  }
  function collect() {
    Array.prototype.forEach.call(document.querySelectorAll(".glyph[data-glyph]"), function (el) {
      var g = G[el.getAttribute("data-glyph")];
      if (g && !el.__glyph) {
        el.__glyph = true;
        el.style.aspectRatio = g.w + " / " + g.h;
        items.push({ el: el, g: g, e: 0, st: {}, tap: 0, greet: 0, seen: false });
      }
    });
  }

  var lastT = 0;
  var layer = {
    draw: function (c, now, sy, W, H) {
      var t = now / 1000, dt = Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
      var ptr = F.pointer, damp = 0;
      items.forEach(function (it) {
        if (!it.vis) return;
        var x = it.x - (window.scrollX || 0), y = it.y - sy;
        // how close the pointer is: 1 inside the drawing, fading to 0 at 90px
        var target = 0;
        if (!F.reduced && ptr.inside) {
          var dx = Math.max(x - ptr.x, 0, ptr.x - (x + it.w)), dy = Math.max(y - ptr.y, 0, ptr.y - (y + it.h));
          target = Math.max(0, 1 - Math.hypot(dx, dy) / 90);
        }
        if (!F.reduced && y < H && y + it.h > 0) target = Math.max(target, Math.min(1, 1.6 * F.rippleAt(x + it.w / 2, y + it.h / 2)));
        if (now < it.tap) target = 1;
        if (now < it.greet) target = Math.max(target, 0.8);
        it.target = target;
        damp = Math.max(damp, Math.min(1, it.e * 1.4));
        it.e += (target - it.e) * (target > it.e ? 0.16 : 0.07);
        if (it.e < 0.004) it.e = 0;
        // GHZ pulse runs while lit, restarts from the left each pass
        if (it.g === G.ghz) { if (it.e > 0.05) it.st.p = ((it.st.p || 0) + dt / 1.9) % 1.35; else it.st.p = 0; }
        if (y > H || y + it.h < 0) return;
        c.save();
        c.translate(x, y); c.scale(it.s, it.s);
        c.textBaseline = "alphabetic";
        it.g.draw(c, it.e, t, it.st);
        c.restore();
      });
      ptr.damp = damp;
    },
    active: function () {
      var now = performance.now();
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.vis && (it.e > 0.004 || it.target > 0 || now < it.tap || now < it.greet)) return true;
      }
      return false;
    }
  };

  readColors();
  collect();
  F.addLayer(layer);
  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); }).observe(document.body);
  document.addEventListener("themechange", function () { readColors(); F.redraw(); });
  window.addEventListener("pointermove", function () { if (layer.active()) F.wake(); }, { passive: true });
  // a tap (or click) on a drawing lights it for a few seconds: phones have no hover
  window.addEventListener("pointerdown", function (ev) {
    if (F.reduced) return;
    var sx = window.scrollX || 0, sy = window.scrollY || 0, hit = false;
    items.forEach(function (it) {
      if (!it.vis) return;
      var x = ev.clientX + sx, y = ev.clientY + sy;
      if (x > it.x - 12 && x < it.x + it.w + 12 && y > it.y - 12 && y < it.y + it.h + 12) { it.tap = performance.now() + 3200; hit = true; }
    });
    if (hit) F.wake();
  }, { passive: true });
  // the first time each drawing scrolls into view it lights up once, so people see it reacts
  if (!F.reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        items.forEach(function (it) {
          if (it.el === en.target && !it.seen) {
            it.seen = true;
            var k = items.indexOf(it);   // cascade outward from the tensor
            setTimeout(function () { it.greet = performance.now() + 1000; F.wake(); }, 650 + k * 170);
          }
        });
        io.unobserve(en.target);
      });
    }, { threshold: 0.6, rootMargin: "0px 0px -10% 0px" });
    items.forEach(function (it) { io.observe(it.el); });
  }
  window.Glyphs = { refresh: function () { collect(); measure(); } };
})();
