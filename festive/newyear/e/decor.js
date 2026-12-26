/* New Year · E · "Light painting": a long-exposure photograph of someone writing 2027 in the dark with a sparkler.
   The hero writes the year once (stroke by stroke, sparks bounded in time), then it stays lit. The seam, the header
   and the greeting reuse the same hand: loops of painted light and a sparkler. Plain script, no build. */
(function () {
  "use strict";

  var P = "ny-e-";

  function seeded(seed) {
    var s = seed;
    return function () {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  }

  function el(tag, cls, parent, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  /* ── "2027" as four single strokes, as a hand would write it. Each digit is ~100 wide, 170 tall. ───── */
  var DIGITS = [
    { x: 0, d: "M14 54C14 10 90 0 90 48C90 86 36 122 10 162L100 162" },
    { x: 118, d: "M54 6C16 6 7 52 7 86C7 126 21 166 54 166C86 166 99 126 99 86C99 48 86 6 58 6L66 7" },
    { x: 236, d: "M14 54C14 10 90 0 90 48C90 86 36 122 10 162L100 162" },
    { x: 354, d: "M8 14L98 14C78 48 54 102 40 166" },
  ];
  var VIEWBOX = "-18 -18 490 206";

  function signSvg(cls, opts) {
    var heads = opts && opts.heads;
    var uid = P + "g" + Math.random().toString(36).slice(2, 7);
    var groups = DIGITS.map(function (g, i) {
      var delay = (opts && opts.delay != null ? opts.delay : 0) + i * (opts && opts.gap || 0.95);
      var dur = opts && opts.dur || 0.8;
      var styleAttr = opts && opts.css ? ' style="--dl:' + delay.toFixed(2) + "s;--du:" + dur + 's"' : "";
      var head = "";
      if (heads) {
        head = '<circle class="' + P + 'sparkhead" r="3.4" fill="#FFF8E1" opacity="0">' +
          '<animateMotion dur="' + dur + 's" begin="' + delay.toFixed(2) + 's" fill="freeze" path="' + g.d + '"/>' +
          '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.06;.92;1" dur="' + dur + 's" begin="' + delay.toFixed(2) + 's" fill="freeze"/></circle>';
      }
      return '<g transform="translate(' + g.x + ' 0)"' + styleAttr + ">" +
        '<path class="' + P + 'halo ' + P + 'st" pathLength="1" d="' + g.d + '"/>' +
        '<path class="' + P + 'glow ' + P + 'st" pathLength="1" d="' + g.d + '"/>' +
        '<path class="' + P + 'core ' + P + 'st" pathLength="1" d="' + g.d + '"/>' + head + "</g>";
    }).join("");
    return '<svg class="' + cls + '" viewBox="' + VIEWBOX + '" focusable="false" aria-hidden="true">' +
      "<defs>" +
      '<filter id="' + uid + 'b" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="' + uid + 's" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>' +
      "</defs>" +
      '<g class="' + P + 'sign" style="--fb:url(#' + uid + "b);--fs:url(#" + uid + 's)">' + groups + "</g></svg>";
  }

  /* ── Hero: the sparkler writes 2027 once. A canvas bounded to the sign's box throws sparks only while the
        hand is moving, then the loop ends and the canvas is cleared. ─────────────────────────────────── */
  function writeYear(sign, svg, ctx) {
    var groups = [].slice.call(svg.querySelectorAll("g[transform]"));
    var strokes = groups.map(function (g) {
      var paths = [].slice.call(g.querySelectorAll("path"));
      return { g: g, paths: paths, d: paths[0], x: parseFloat(g.getAttribute("transform").replace(/[^0-9.]/g, "")) || 0 };
    });
    var lens = strokes.map(function (s) { return s.d.getTotalLength(); });
    var canvas = el("canvas", P + "sparks", sign);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    var c = canvas.getContext("2d");
    c.scale(dpr, dpr);
    var head = el("i", P + "head", sign);
    var DELAY = 0.9;
    var GAP = 1.5;
    var DUR = [1.15, 1.45, 1.15, 1.2];
    var TOTAL = DELAY + GAP * 3 + DUR[3];
    var sparks = [];
    var rnd = seeded(77);
    var t0 = performance.now();
    var last = t0;
    var raf = 0;
    var ease = function (p) { return 0.5 - 0.5 * Math.cos(Math.PI * p); };

    // Hidden until the hand reaches them
    strokes.forEach(function (s, i) {
      s.paths.forEach(function (p) {
        p.style.strokeDasharray = "1";
        p.style.strokeDashoffset = "1.03";
        p.style.animation = "none";
      });
      s.len = lens[i];
    });

    function point(i, p) {
      var s = strokes[i];
      var pt = s.d.getPointAtLength(s.len * p);
      var m = svg.getScreenCTM();
      var r = canvas.getBoundingClientRect();
      var sp = svg.createSVGPoint();
      sp.x = pt.x + s.x;
      sp.y = pt.y;
      var o = sp.matrixTransform(m);
      return { x: o.x - r.left, y: o.y - r.top };
    }

    function frame(now) {
      var t = (now - t0) / 1000;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var drawing = -1;
      var at = null;
      strokes.forEach(function (s, i) {
        var start = DELAY + i * GAP;
        var p = Math.max(0, Math.min(1, (t - start) / DUR[i]));
        var e = ease(p);
        s.paths.forEach(function (path) { path.style.strokeDashoffset = String((1 - e) * 1.03); });
        if (p > 0 && p < 1) { drawing = i; at = point(i, e); }
      });
      c.clearRect(0, 0, canvas.width, canvas.height);
      if (at) {
        head.style.opacity = "1";
        head.style.transform = "translate(" + at.x.toFixed(1) + "px," + at.y.toFixed(1) + "px)";
        for (var k = 0; k < 5; k++) {
          var a = rnd() * Math.PI * 2;
          var sp = 30 + rnd() * 110;
          sparks.push({ x: at.x, y: at.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 24, life: 0.45 + rnd() * 0.8, age: 0, r: 0.7 + rnd() * 1.5, hue: rnd() });
        }
      } else {
        head.style.opacity = "0";
      }
      c.globalCompositeOperation = "lighter";
      sparks = sparks.filter(function (s) {
        s.age += dt;
        if (s.age >= s.life) return false;
        s.vy += 150 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        var f = 1 - s.age / s.life;
        c.globalAlpha = f * f;
        c.fillStyle = s.hue < 0.5 ? "#FFD27A" : s.hue < 0.85 ? "#FFF1C9" : "#9CC4FF";
        c.beginPath();
        c.arc(s.x, s.y, s.r * (0.6 + f), 0, 6.283);
        c.fill();
        return true;
      });
      c.globalAlpha = 1;
      if (t < TOTAL + 1.4 || sparks.length) {
        raf = requestAnimationFrame(frame);
      } else {
        // Done for good: nothing keeps running
        strokes.forEach(function (s) { s.paths.forEach(function (p) { p.style.strokeDashoffset = "0"; }); });
        canvas.remove();
        head.remove();
        sign.classList.add(P + "lit");
      }
    }
    raf = requestAnimationFrame(frame);
    return function stop() { cancelAnimationFrame(raf); };
  }

  /* ── Loops of painted light. A line that now and then throws a small loop, as a hand does when the
        sparkler swings. Sized to its box; redrawn on resize. ────────────────────────────────────────── */
  function loopTrail(box, o) {
    var last = "";
    function draw() {
      var w = Math.round(box.clientWidth);
      var h = Math.round(box.clientHeight);
      var key = w + "x" + h;
      if (key === last) return;
      last = key;
      if (!w || !h) { box.innerHTML = ""; return; }
      var rnd = seeded(o.seed);
      var H = o.dir === "h";
      var len = H ? w : h;
      var dp = o.depth;
      var mid = H ? o.base : w / 2;
      var pos = 0;
      var side = 1;
      // (along, across) → (x, y)
      function q(a, b) { return (H ? a : b).toFixed(1) + " " + (H ? b : a).toFixed(1); }
      var d = "M" + q(0, mid);
      if (o.wave) {
        // A calm trail: one long, slow S-curve of light, no loops
        var amp = o.depth;
        var wl = o.wavelength;
        d = "";
        for (var t = 0; t <= len + 8; t += 6) {
          d += (t === 0 ? "M" : "L") + q(Math.min(len, t), mid + amp * Math.sin((t / wl) * Math.PI * 2));
        }
        box.innerHTML = '<svg width="' + w + '" height="' + h + '" focusable="false" aria-hidden="true">' +
          '<path class="' + P + 'trail-glow" pathLength="1" d="' + d + '"/><path class="' + P + 'trail-core" pathLength="1" d="' + d + '"/></svg>';
        return;
      }
      for (;;) {
        var to = pos + o.step * (0.7 + rnd() * 0.6);
        var loopW = dp * 2.1;
        if (to + loopW > len - 4) { d += "L" + q(len, mid); break; }
        var sd = H ? 1 : side;
        d += "L" + q(to, mid) +
          "C" + q(to + dp * 1.4, mid) + " " + q(to + dp * 1.5, mid + sd * dp) + " " + q(to + dp * 0.7, mid + sd * dp) +
          "C" + q(to - dp * 0.2, mid + sd * dp) + " " + q(to + dp * 0.5, mid - sd * dp * 0.4) + " " + q(to + loopW, mid);
        pos = to + loopW;
        side = -side;
      }
      box.innerHTML = '<svg width="' + w + '" height="' + h + '" focusable="false" aria-hidden="true">' +
        '<path class="' + P + 'trail-glow" pathLength="1" d="' + d + '"/><path class="' + P + 'trail-core" pathLength="1" d="' + d + '"/></svg>';
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }

  /* ── Long-exposure streaks over the hero: three arcs that sweep through the frame once the year is written ── */
  var STREAKS =
    '<svg class="' + P + 'streaks" viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false" aria-hidden="true">' +
    '<path class="' + P + 'sk ' + P + 'sk-blue" pathLength="1" d="M340 45C520 8 780 8 920 90S1010 250 1020 400"/>' +
    '<path class="' + P + 'sk ' + P + 'sk-gold" pathLength="1" d="M330 60C540 25 790 25 930 120S1012 290 1020 450"/>' +
    '<path class="' + P + 'sk ' + P + 'sk-champ" pathLength="1" d="M350 74C560 42 800 42 940 150S1014 330 1020 510"/></svg>';

  var SPARKLER =
    '<svg class="' + P + 'spark" viewBox="-16 -16 32 32" width="32" height="32" focusable="false" aria-hidden="true">' +
    "<defs>" +
    '<radialGradient id="ny-e-hg"><stop offset="0" stop-color="#FFF4D0" stop-opacity=".95"/><stop offset=".4" stop-color="#F2C46B" stop-opacity=".35"/><stop offset="1" stop-color="#F2C46B" stop-opacity="0"/></radialGradient>' +
    "</defs>" +
    '<path d="M-11 12L-1 2" stroke="#6B5430" stroke-width="2" stroke-linecap="round"/>' +
    '<circle class="' + P + 'sglow" cx="2" cy="-1" r="13" fill="url(#ny-e-hg)"/>' +
    '<g class="' + P + 'rays" stroke="#E9A92B" stroke-width="1.4" stroke-linecap="round">' +
    '<path d="M2 -1L2 -12M2 -1L10.5 -9.5M2 -1L13 -1M2 -1L10.5 7.5M2 -1L-6.5 -9.5M2 -1L-7 -1"/>' +
    '<path stroke-width="1" opacity=".7" d="M2 -1L6.5 -11M2 -1L12.5 -5M2 -1L12 3.5M2 -1L-3 -11"/></g>' +
    '<circle cx="2" cy="-1" r="2.2" fill="#FFF8E1" stroke="#C98A1A" stroke-width=".6"/></svg>';

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* Which copy: the days before New Year's Eve, New Year's Eve itself (31 Dec), and from 1 January */
  function phaseOf(date) {
    var m = date.getMonth();
    var d = date.getDate();
    return m === 0 ? "new" : m === 11 && d === 31 ? "eve" : "ahead";
  }

  function copyFor(phase, name) {
    var n = escapeHtml(name);
    if (phase === "new") {
      return { title: "Happy New Year, " + n + "!", body: "2027 starts now. May it bring more customers and a little less to chase." };
    }
    if (phase === "eve") {
      return { title: "Happy New Year's Eve, " + n + "!", body: "Thank you for the year you built. Midnight is almost here." };
    }
    return { title: "Here's to 2027, " + n + "!", body: "Thank you for everything you built with your customers this year. The next page is yours." };
  }

  window.FestiveDecor = {
    notes:
      "<h3>New Year · E · Light painting</h3>" +
      "<p>The lead idea, played straight but made specific to this product: the page is a long-exposure photograph, and one stroke of light writes the year, once. Everything else is the same hand: loops of painted light on the seam and the header edge, a sparkler in the header. No confetti or countdown clutter, so the product stays calm. Colours: midnight <code>#060B1F</code>, gold <code>#F2C46B</code>, champagne <code>#FFF1C9</code>, white-hot <code>#FFF8E1</code>, and brand blue <code>#167FFF</code> as a single cool streak.</p>" +
      "<ul>" +
      "<li><b>Public · sparkler writes 2027</b> (SVG + a canvas bounded to the numerals' box and to ~7s, <b>L</b>): four single-stroke digits are drawn by <code>stroke-dashoffset</code> in a ~7s sequence while a white-hot head follows the path and a canvas throws gold sparks only while the hand moves. When the last digit is lit the loop and canvas are removed; the numerals then only breathe (CSS, 6s). The numerals sit top-left under the logo, clear of the heads in all four photos at 1100px and up; below 1100px the hero is too narrow for a clear spot, so they're hidden. Dark midnight wash keeps the tagline legible. Reduced motion: the numerals appear already lit, no canvas, no head. Dark mode: unchanged (the photo is always under the wash). Needs real glyph strokes for the live year; in React the strokes come from one handwriting font run through a build step.</li>" +
      "<li><b>Public · light streaks</b> (SVG, <b>S</b>): gold, champagne and one brand-blue arc sweep along the very top of the frame and down the right edge to the seam after the year is written (clear of the faces), then stay as long-exposure trails. Reduced motion: static.</li>" +
      "<li><b>Public · sparkler cursor</b> (reuses <code>SparklerCursor</code> from <code>shared/fireworks.js</code>, <b>S</b>): public pages only, fine pointer only, so the visitor can paint with light too. Loaded only when the hero is shown (≥900px, not on phones). Not used in the logged-in app. Skipped under reduced motion.</li>" +
      "<li><b>Public · seam light trail</b> (SVG, <b>S</b>): a calm gold trail, one slow S-curve of light (±7px, ≤14px into the form panel) that draws itself in once. Under 900px it becomes a short flourish across the top of the form. Gold on white and on the dark panel both hold, thanks to a darker core.</li>" +
      "<li><b>Header · sparkler</b> (SVG + CSS, <b>S</b>): a small sparkler whose rays flicker and rotate a few degrees. Light: dark-gold rays on the white header. Dark: a gold halo. Reduced motion: still.</li>" +
      "<li><b>Header · painted edge</b> (SVG, <b>S</b>): the same loop-and-line hand along the header's bottom edge (≤14px), drawn in once. Tablet and up only. Reduced motion: already drawn.</li>" +
      "<li><b>Greeting</b> (reuses the Diwali card layout, SVG numerals with SMIL spark heads, <b>M</b>): a midnight card with a gold hairline; the year is written in light on the right, with the same head following each stroke (once, ~4s, nothing loops). Copy follows <code>ctx.date</code>: before 31 Dec \"Here's to 2027\", 31 Dec \"Happy New Year's Eve\" with a live countdown to local midnight (one 1s timer that stops at midnight or when dismissed; the ticking pill is <code>aria-hidden</code>, so the live region doesn't announce every second), from 1 Jan \"Happy New Year\". Always dark, so it reads the same in dark mode. Reduced motion: numerals drawn, no head, countdown still counts (it is content, not motion).</li>" +
      "</ul>" +
      "<p><b>Mockup vs React:</b> Dismiss lasts for the page view here; in React it persists for the season. Check the copy with <code>?date=2026-12-28</code>, <code>2026-12-31</code> and <code>2027-01-01</code>.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      /* ── Public ── */
      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "hero" + still, hero);
          el("div", P + "wash", scene);
          el("div", P + "streak-wrap", scene, STREAKS);
          var sign = el("div", P + "signbox", scene);
          var svg;
          sign.innerHTML = signSvg(P + "sign-svg");
          svg = sign.querySelector("svg");
          if (!ctx.reducedMotion && !ctx.isMobile && sign.offsetWidth > 0) {
            // The hero only exists from 900px up (and the numerals only from 1100px, below that there is no clear sky): otherwise nothing is animated, no canvas is made and fireworks.js is never loaded.
            // Wait a frame so the layout (and the SVG's screen matrix) is settled
            requestAnimationFrame(function () { writeYear(sign, svg, ctx); });
            var s = document.createElement("script");
            s.src = "../shared/fireworks.js";
            s.onload = function () {
              if (window.DiwaliBase) window.DiwaliBase.start({ fireworks: false, sparkler: ctx.page === "login" });
            };
            document.head.appendChild(s);
          } else {
            sign.classList.add(P + "lit");
          }
        }
        var seam = el("div", P + "seam" + still, slots.public);
        loopTrail(seam, { dir: "v", depth: 7, wave: true, wavelength: 230, seed: 6 });
        var top = slots.public.querySelector('[data-area="mobile-top"]');
        if (top) {
          var strip = el("div", P + "strip" + still, top);
          loopTrail(strip, { dir: "h", depth: 6, base: 5, step: 90, seed: 14 });
        }
      }

      /* ── Header ── */
      if (slots.headerLantern) {
        var hang = el("span", P + "hang" + still, slots.headerLantern, SPARKLER);
        hang.setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) {
        var hl = el("div", P + "hl" + still, slots.headerLights);
        loopTrail(hl, { dir: "h", depth: 6, base: 3, step: 130, seed: 9 });
      }

      /* ── Greeting ── */
      if (slots.greeting) {
        var phase = phaseOf(ctx.date);
        var copy = copyFor(phase, ctx.name);
        var card = el("div", P + "greeting" + still, slots.greeting);
        card.setAttribute("role", "status");
        el("span", P + "g-icon", card, SPARKLER.replace(/ny-e-hg/g, "ny-e-hg2")).setAttribute("aria-hidden", "true");
        var text = el("p", P + "g-text", card, "<b>" + copy.title + "</b> <span>" + copy.body + "</span>");
        var tick = null;
        if (phase === "eve") {
          text.appendChild(document.createTextNode(" "));
          var pill = el("span", P + "count", text, "Midnight in <time>--:--:--</time>");
          pill.setAttribute("aria-hidden", "true");
          var timeEl = pill.querySelector("time");
          // ctx.date has the pretend day and the real time of day; keep counting from there
          var offset = ctx.date.getTime() - Date.now();
          var target = new Date(ctx.date.getFullYear() + 1, 0, 1).getTime();
          var update = function () {
            var left = Math.max(0, Math.floor((target - (Date.now() + offset)) / 1000));
            timeEl.textContent = pad(Math.floor(left / 3600)) + ":" + pad(Math.floor((left % 3600) / 60)) + ":" + pad(left % 60);
            if (left <= 0 || !card.isConnected) clearInterval(tick);
          };
          update();
          tick = setInterval(update, 1000);
        }
        var year = el("span", P + "g-year", card, signSvg(P + "g-sign", { heads: !ctx.reducedMotion, css: true, delay: 0.4, gap: 0.95, dur: 0.8 }));
        year.setAttribute("aria-hidden", "true");
        var close = el("button", P + "g-close", card, CLOSE_SVG);
        close.type = "button";
        close.setAttribute("aria-label", "Dismiss");
        close.addEventListener("click", function () {
          if (tick) clearInterval(tick);
          card.classList.add(P + "leaving");
          setTimeout(function () { card.remove(); }, ctx.reducedMotion ? 0 : 220);
        });
      }
    },
  };
})();
