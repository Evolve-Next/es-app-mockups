/* New Year · A · "Midnight gold": a midnight wash and starfield over the hero with gold and champagne fireworks
   (peony, willow and glitter shells) bounded to the photo, festoon lights on the seam and under the header, a gold
   starburst in the header, and a midnight greeting whose copy follows the date (with a live countdown on 31 Dec). */
(function () {
  "use strict";

  var P = "ny-a-";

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

  /* ── Festoon lights: StringLights with a round "globe" bulb in gold, champagne and brand blue ───────── */
  var LIGHT_COLORS = ["#FFD36B", "#F6E7C1", "#FFB547", "#F6E7C1", "#5AA9FF"];

  function stringLights(box, o) {
    var uid = P + Math.random().toString(36).slice(2, 7);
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
      var swags = Math.max(1, Math.round(len / o.spacing));
      var step = len / swags;
      var d = "";
      var bulbs = "";
      var n = 0;
      for (var i = 0; i < swags; i++) {
        var droop = o.sag * 2 * (0.85 + rnd() * 0.3);
        var p0 = H ? [i * step, 0] : [w, i * step];
        var p1 = H ? [(i + 1) * step, 0] : [w, (i + 1) * step];
        var c = H ? [i * step + step / 2, droop] : [w - droop, i * step + step / 2];
        d += (i === 0 ? "M" + p0[0] + " " + p0[1] + " " : "") + "Q" + c[0].toFixed(1) + " " + c[1].toFixed(1) + " " + p1[0].toFixed(1) + " " + p1[1].toFixed(1) + " ";
        for (var j = 0; j < o.perSwag; j++) {
          var t = (j + 0.5) / o.perSwag;
          var x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0];
          var y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1];
          var ci = n % LIGHT_COLORS.length;
          var col = LIGHT_COLORS[ci];
          bulbs += '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + o.scale + ')" style="--tw:' +
            (2.2 + rnd() * 2.6).toFixed(2) + "s;--td:" + (-rnd() * 5).toFixed(2) + 's">' +
            '<circle class="' + P + 'halo" cy="7.5" r="13" fill="url(#' + uid + "h" + ci + ')"/>' +
            '<path d="M0 0V2.4" stroke="#6b5a3a" stroke-width="1"/>' +
            '<rect x="-1.7" y="1.8" width="3.4" height="2.4" rx=".6" fill="#3a3326"/>' +
            '<circle class="' + P + 'glass" cy="7.6" r="4" fill="' + col + '" stroke="rgba(120,90,30,.35)" stroke-width=".4"/>' +
            '<circle cx="-1.3" cy="6.3" r="1.1" fill="#fff" opacity=".8"/></g>';
          n++;
        }
      }
      var defs = LIGHT_COLORS.map(function (col, k) {
        return '<radialGradient id="' + uid + "h" + k + '"><stop offset="0" stop-color="' + col + '" stop-opacity=".95"/><stop offset=".32" stop-color="' + col +
          '" stop-opacity=".42"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></radialGradient>';
      }).join("");
      box.innerHTML = '<svg width="' + w + '" height="' + h + '" focusable="false" aria-hidden="true"><defs>' + defs + "</defs>" +
        '<path class="' + P + 'wire" d="' + d + '"/>' + bulbs + "</svg>";
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }

  /* ── Gilded fireworks: the shared Fireworks engine re-tuned for New Year (gold / champagne, willow shells
        with long drooping trails, glitter crackle). Bounded in area (getArea) and optionally in time
        (launchFor → stops launching, finishes the last sparks, removes its canvas, calls onDone). ──────── */
  var GOLD = [255, 204, 92];
  var CHAMPAGNE = [247, 231, 193];
  var WHITE_GOLD = [255, 244, 214];
  var AMBER = [255, 170, 64];
  var BLUE = [90, 169, 255];

  function rand(a, b) { return Math.random() * (b - a) + a; }

  function gildedFireworks(o) {
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = P + "fw";
    document.body.appendChild(canvas);
    var g = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = 0, Hh = 0;
    function resize() {
      W = window.innerWidth; Hh = window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hh * dpr);
      canvas.style.width = W + "px"; canvas.style.height = Hh + "px";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    var GRAV = 0.04;
    var blend = o.blend || "lighter";
    var gap = o.gap || [700, 1700];
    var started = performance.now();
    var rockets = [], sparks = [];
    var nextLaunch = started + (o.firstAt || 350);
    var raf = 0, sleep = 0, last = started, done = false;

    function launch() {
      var a = o.getArea();
      if (!a) return;
      var h = a.bottom - a.top;
      if (h < 80 || a.right - a.left < 80) return;
      var x = rand(a.left + (a.right - a.left) * 0.14, a.right - (a.right - a.left) * 0.14);
      var ty = rand(a.top + h * (o.topMin || 0.1), a.top + h * (o.topMax || 0.42));
      var roll = Math.random();
      rockets.push({
        x: x, y: a.bottom + 10, vx: rand(-0.5, 0.5), vy: -Math.sqrt(2 * GRAV * 1.6 * (a.bottom - ty)), ty: ty,
        kind: roll < 0.4 ? "willow" : roll < 0.8 ? "peony" : roll < 0.92 ? "ring" : "crossette",
      });
    }

    function explode(r) {
      var willow = r.kind === "willow";
      var count = willow ? 70 : r.kind === "ring" ? 54 : 80;
      var power = willow ? rand(2.6, 3.4) : rand(3.2, 4.8);
      var col = willow ? CHAMPAGNE : r.kind === "ring" ? WHITE_GOLD : Math.random() < 0.6 ? GOLD : AMBER;
      var accent = r.kind === "crossette" || (r.kind === "ring" && Math.random() < 0.5) ? BLUE : null;
      for (var i = 0; i < count && sparks.length < 900; i++) {
        var ang = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
        var sp = r.kind === "ring" ? power : power * Math.sqrt(Math.random());
        sparks.push({
          x: r.x, y: r.y, px: r.x, py: r.y,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          life: 1, decay: willow ? rand(0.0065, 0.0095) : rand(0.011, 0.019),
          drag: willow ? 0.955 : 0.975, size: willow ? rand(1.1, 1.7) : rand(1.2, 2.1),
          color: accent && i % 3 === 0 ? accent : col,
          glitter: willow || Math.random() < 0.3,
        });
      }
    }

    function frame(now) {
      raf = 0;
      var step = Math.min((now - last) / 16.67, 3);
      last = now;
      var launching = !o.launchFor || now - started < o.launchFor;
      if (launching && now >= nextLaunch) {
        launch();
        if (Math.random() < 0.25) launch();
        nextLaunch = now + rand(gap[0], gap[1]);
      }
      // A slower fade than Diwali's: willow trails hang in the air a moment longer
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "rgba(0,0,0," + Math.min(0.2 * step, 1) + ")";
      g.fillRect(0, 0, W, Hh);
      g.globalCompositeOperation = blend;
      g.lineCap = "round";
      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i];
        var px = r.x, py = r.y;
        r.vy += GRAV * step; r.x += r.vx * step; r.y += r.vy * step;
        g.strokeStyle = "rgba(255,226,160,.85)";
        g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(px, py); g.lineTo(r.x, r.y); g.stroke();
        if (r.vy >= -0.4 || r.y <= r.ty) { explode(r); rockets.splice(i, 1); }
      }
      for (var k = 0; k < sparks.length; k++) {
        var s = sparks[k];
        s.px = s.x; s.py = s.y;
        var drag = Math.pow(s.drag, step);
        s.vx *= drag; s.vy = s.vy * drag + GRAV * step * (s.drag < 0.97 ? 0.55 : 1);
        s.x += s.vx * step; s.y += s.vy * step;
        s.life -= s.decay * step;
        var alpha = Math.max(s.life, 0);
        // Glitter: the tail end of a shell crackles
        if (s.glitter && s.life < 0.45) alpha *= Math.random() < 0.45 ? 0.15 : 1;
        g.strokeStyle = "rgba(" + s.color[0] + "," + s.color[1] + "," + s.color[2] + "," + alpha + ")";
        g.lineWidth = s.size;
        g.beginPath(); g.moveTo(s.px, s.py); g.lineTo(s.x, s.y); g.stroke();
      }
      sparks = sparks.filter(function (s) { return s.life > 0 && s.y < Hh + 20; });

      if (rockets.length || sparks.length) raf = requestAnimationFrame(frame);
      else if (!launching) finish();
      else {
        g.clearRect(0, 0, W, Hh);
        sleep = setTimeout(start, Math.max(nextLaunch - performance.now(), 0));
      }
    }
    function start() {
      clearTimeout(sleep); sleep = 0;
      if (raf || done) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() { cancelAnimationFrame(raf); clearTimeout(sleep); raf = 0; sleep = 0; }
    function onVis() { if (document.hidden) stop(); else start(); }
    function finish() {
      done = true;
      stop();
      canvas.remove();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
      if (o.onDone) o.onDone();
    }
    document.addEventListener("visibilitychange", onVis);
    if (!document.hidden) start();
    return { stop: finish };
  }

  /* ── Starburst motif: rays with dot tips, used in the header and the greeting ── */
  function burstSvg(cls, rays, r, opts) {
    var p = "";
    var dots = "";
    for (var i = 0; i < rays; i++) {
      var a = (i / rays) * Math.PI * 2;
      var long = i % 2 === 0;
      var r0 = r * (long ? 0.3 : 0.38), r1 = r * (long ? 0.86 : 0.62);
      var x0 = Math.cos(a) * r0, y0 = Math.sin(a) * r0, x1 = Math.cos(a) * r1, y1 = Math.sin(a) * r1;
      p += "M" + x0.toFixed(2) + " " + y0.toFixed(2) + "L" + x1.toFixed(2) + " " + y1.toFixed(2);
      dots += '<circle cx="' + (Math.cos(a) * r1 * (long ? 1.12 : 1.16)).toFixed(2) + '" cy="' + (Math.sin(a) * r1 * (long ? 1.12 : 1.16)).toFixed(2) +
        '" r="' + (long ? r * 0.06 : r * 0.045).toFixed(2) + '"/>';
    }
    var sparkle = "M0 " + (-r * 0.2) + "Q0 0 " + r * 0.2 + " 0Q0 0 0 " + r * 0.2 + "Q0 0 " + (-r * 0.2) + " 0Q0 0 0 " + (-r * 0.2) + "Z";
    return '<svg class="' + cls + '" viewBox="' + -r + " " + -r + " " + 2 * r + " " + 2 * r + '" aria-hidden="true" focusable="false">' +
      '<g class="' + P + 'rays"><path pathLength="1" d="' + p + '" fill="none" stroke="currentColor" stroke-width="' + (opts && opts.stroke || r * 0.07) +
      '" stroke-linecap="round"/><g class="' + P + 'tips" fill="currentColor">' + dots + "</g></g>" +
      '<path class="' + P + 'core" d="' + sparkle + '" fill="currentColor"/></svg>';
  }

  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  /* ── Copy by date: 27–30 Dec look ahead, 31 Dec is the Eve (with a countdown), 1 Jan is the day ── */
  function copyFor(date, name) {
    var m = date.getMonth(), d = date.getDate(), y = date.getFullYear();
    var who = escapeHtml(name);
    if (m === 0 && d === 1) {
      return { mode: "day", title: "Happy New Year, " + who + "!", line: "May " + y + " bring you more customers, more orders and a few more quiet Sundays." };
    }
    if (m === 11 && d === 31) {
      return { mode: "eve", next: y + 1, title: "It's New Year's Eve, " + who + "!", line: "Log off a little early tonight. Your customers will still be here next year." };
    }
    var next = m === 11 ? y + 1 : y;
    return { mode: "ahead", title: "Here's to " + next + ", " + who + "!", line: "Thank you for a year of conversations that kept your customers close. Let's make the next one even bigger." };
  }

  window.FestiveDecor = {
    notes:
      "<h3>New Year · A · Midnight gold</h3>" +
      "<p>Countdown-to-midnight glamour without the confetti: the hero turns to night and gold shells bloom over it, a festoon of globe lights strings the seam, and the greeting knows what day it is. Colours: gold <code>#FFCC5C</code>, champagne <code>#F7E7C1</code>, amber <code>#FFAA40</code>, midnight navy <code>#0A1230 → #1E3F8F</code>, brand blue <code>#5AA9FF</code> as the one cool accent.</p>" +
      "<ul>" +
      "<li><b>Public · midnight sky</b> (CSS-only, <b>S</b>): a navy wash that deepens the top of the photo, and ~40 static stars (a handful twinkle). Reduced motion: stars stay, no twinkle.</li>" +
      "<li><b>Public · gold fireworks</b> (reused <code>Fireworks</code> with a New Year palette and two new shell types, <b>M</b>): peony and ring shells in gold, champagne <i>willow</i> shells whose trails droop and hang, glitter crackle at the end, a rare brand-blue crossette. Canvas, launches and bursts only inside the photo; sleeps between shells and on hidden tabs. Reduced motion: not started.</li>" +
      "<li><b>Public · sparkler cursor</b> (reused <code>SparklerCursor</code> as is, <b>S</b>): its gold sparks already fit New Year. Login only, fine pointer only, never in the app. Reduced motion: off.</li>" +
      "<li><b>Public · festoon lights</b> (reused <code>StringLights</code> + a new round <code>globe</code> bulb, <b>S</b>): gold, champagne, amber and one brand-blue globe in five. Under 900px the wire crosses the top of the form instead. Reduced motion: no twinkle.</li>" +
      "<li><b>Header · gold starburst</b> (SVG + CSS, <b>S</b>): a 12-ray burst with dot tips that blooms every ~6s and settles. Deeper gold on the light header for contrast, bright gold with a glow on dark. Reduced motion: static burst.</li>" +
      "<li><b>Header · festoon lights</b> (reused <code>StringLights</code>, <b>S</b>): same palette, ≤14px deep, ≥820px only.</li>" +
      "<li><b>Greeting</b> (Diwali card layout + starburst + reused <code>Fireworks</code> one-shot, <b>M</b>): midnight-navy card with a gold hairline. Copy follows <code>ctx.date</code>: 27–30 Dec “Here's to 2027”, 31 Dec New Year's Eve with a live <b>countdown to local midnight</b> (switches to “Happy New Year” and fires a burst when it hits zero), 1 Jan “Happy New Year”. A 2.4s gold burst plays over the top of the dashboard (blend <code>source-over</code> on light, <code>lighter</code> on dark), then its canvas is removed. Reduced motion: no burst, no entrance, burst motif shown drawn; the countdown still ticks (it is content, not motion) and is <code>aria-hidden</code> so screen readers aren't spammed.</li>" +
      "</ul>" +
      "<p><b>Mockup vs React:</b> the burst plays on every load and Dismiss lasts only for the page view, so reviewers always see them. In React the burst is once per session and dismiss persists for the season (like Diwali). Try <code>?date=2026-12-28</code>, <code>2026-12-31</code>, <code>2027-01-01</code>.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      /* ── Public ── */
      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "hero" + still, hero);
          el("div", P + "wash", scene);
          var sky = el("div", P + "stars", scene);
          var rnd = seeded(11);
          for (var i = 0; i < 42; i++) {
            var star = el("i", rnd() < 0.18 ? P + "star " + P + "tw" : P + "star", sky);
            star.style.left = (rnd() * 100).toFixed(2) + "%";
            star.style.top = (Math.pow(rnd(), 1.6) * 48).toFixed(2) + "%";
            var sz = 1 + rnd() * 1.8;
            star.style.width = star.style.height = sz.toFixed(1) + "px";
            star.style.opacity = (0.35 + rnd() * 0.55).toFixed(2);
            star.style.animationDelay = (-rnd() * 4).toFixed(2) + "s";
          }
        }
        var seam = el("div", P + "lights " + P + "seam" + still, slots.public);
        stringLights(seam, { dir: "v", spacing: 92, sag: 14, perSwag: 2, scale: 1.45, seed: 4 });
        var top = el("div", P + "lights " + P + "on-light " + P + "mobile" + still, slots.public);
        stringLights(top, { dir: "h", spacing: 58, sag: 8, perSwag: 2, scale: 1.1, seed: 6 });

        // Under 900px the photo is hidden, so there is nothing to launch over
        if (!ctx.reducedMotion && hero && !ctx.isMobile) {
          gildedFireworks({
            getArea: function () {
              if (!hero.offsetWidth) return null;
              var r = hero.getBoundingClientRect();
              return { left: r.left, right: r.right, top: Math.max(r.top, 0), bottom: Math.min(r.bottom, window.innerHeight) };
            },
            blend: "lighter",
            gap: [800, 1900],
          });
          // Cursor sparkler: reused as is from the shared Diwali port (login only, fine pointer only; it checks)
          var s = document.createElement("script");
          s.src = "../shared/fireworks.js";
          s.onload = function () {
            if (window.DiwaliBase) window.DiwaliBase.start({ fireworks: false, sparkler: true });
          };
          document.head.appendChild(s);
        }
      }

      /* ── Header ── */
      if (slots.headerLantern) {
        var mark = el("span", P + "mark" + still, slots.headerLantern, burstSvg(P + "mark-svg", 12, 12));
        mark.setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) {
        var hl = el("div", P + "lights " + P + "on-light " + P + "header" + still, slots.headerLights);
        stringLights(hl, { dir: "h", spacing: 46, sag: 6, perSwag: 2, scale: 0.7, seed: 9 });
      }

      /* ── Greeting ── */
      if (slots.greeting) {
        var copy = copyFor(ctx.date, ctx.name);
        var card = el("div", P + "greeting" + still, slots.greeting);
        card.setAttribute("role", "status");
        el("span", P + "g-icon", card, burstSvg(P + "g-icon-svg", 12, 12));
        var text = el("p", P + "g-text", card, "<b>" + copy.title + "</b> " + copy.line);
        var count = null;
        if (copy.mode === "eve") count = el("span", P + "g-count", card);
        el("span", P + "g-motif", card, burstSvg(P + "g-motif-svg", 24, 30, { stroke: 0.9 }));
        var close = el("button", P + "g-close", card, CLOSE_SVG);
        close.type = "button";
        close.setAttribute("aria-label", "Dismiss");

        var burst = null;
        var timer = 0;
        var fire = function () {
          if (ctx.reducedMotion) return;
          if (burst) burst.stop();
          burst = gildedFireworks({
            getArea: function () {
              var r = card.getBoundingClientRect();
              return { top: 0, left: r.left, right: r.right, bottom: r.bottom + 290 };
            },
            blend: ctx.theme === "dark" ? "lighter" : "source-over",
            gap: [180, 360],
            firstAt: 500,
            topMin: 0.06,
            topMax: 0.5,
            launchFor: 2400,
            onDone: function () { burst = null; },
          });
        };

        // 31 Dec: count down to the user's local midnight, then turn into "Happy New Year"
        if (count) {
          var midnight = new Date(copy.next, 0, 1, 0, 0, 0).getTime();
          var offset = ctx.date.getTime() - Date.now();
          var pad = function (v) { return (v < 10 ? "0" : "") + v; };
          var tick = function () {
            var left = Math.max(0, midnight - (Date.now() + offset));
            var sec = Math.floor(left / 1000);
            count.innerHTML = '<b>' + pad(Math.floor(sec / 3600)) + ":" + pad(Math.floor((sec % 3600) / 60)) + ":" + pad(sec % 60) +
              "</b> to midnight";
            if (!left) {
              clearInterval(timer);
              count.remove();
              var nyCopy = copyFor(new Date(copy.next, 0, 1), ctx.name);
              text.innerHTML = "<b>" + nyCopy.title + "</b> " + nyCopy.line;
              fire();
            }
          };
          count.setAttribute("aria-hidden", "true");
          tick();
          timer = setInterval(tick, 1000);
        }

        close.addEventListener("click", function () {
          clearInterval(timer);
          if (burst) burst.stop();
          card.classList.add(P + "leaving");
          setTimeout(function () { card.remove(); }, ctx.reducedMotion ? 0 : 220);
        });

        fire();
      }
    },
  };
})();
