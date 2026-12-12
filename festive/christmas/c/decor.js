/* Christmas · Variant C · Paper-Cut Winter Village */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, cls) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function seeded(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /* ── Shared StringLights builder (reuses Diwali's StringLights geometry in a winter palette) ── */
  var XMAS_BULBS = ["#FFF3CF", "#F4C45A", "#FFF3CF", "#D63646", "#2E7D68"];

  function mountStringLights(container, opts) {
    var wrap = el("div", "xmas-c-lights " + (opts.onLight ? "xmas-c-lights--on-light " : "") + (opts.className || ""));
    wrap.setAttribute("aria-hidden", "true");
    wrap.style.width = "100%";
    wrap.style.height = "100%";
    container.appendChild(wrap);

    function draw() {
      var w = Math.round(wrap.clientWidth);
      var h = Math.round(wrap.clientHeight);
      wrap.innerHTML = "";
      if (!w || !h) return;

      var dir = opts.direction;
      var len = dir === "h" ? w : h;
      var swags = Math.max(1, Math.round(len / opts.spacing));
      var step = len / swags;
      var rand = seeded(opts.seed);

      var svg = svgEl("svg", { width: w, height: h, focusable: "false" });
      var defs = svgEl("defs");
      XMAS_BULBS.forEach(function (c, idx) {
        var rg = svgEl("radialGradient", { id: opts.uid + "-h" + idx });
        rg.appendChild(svgEl("stop", { offset: "0", "stop-color": c, "stop-opacity": "0.95" }));
        rg.appendChild(svgEl("stop", { offset: "0.38", "stop-color": c, "stop-opacity": "0.35" }));
        rg.appendChild(svgEl("stop", { offset: "1", "stop-color": c, "stop-opacity": "0" }));
        defs.appendChild(rg);
      });
      svg.appendChild(defs);

      var d = "";
      var bulbs = [];
      for (var i = 0; i < swags; i++) {
        var droop = opts.sag * 2 * (0.85 + rand() * 0.3);
        var p0 = dir === "h" ? [i * step, 0] : [w, i * step];
        var p1 = dir === "h" ? [(i + 1) * step, 0] : [w, (i + 1) * step];
        var c = dir === "h" ? [i * step + step / 2, droop] : [w - droop, i * step + step / 2];
        d += (i === 0 ? "M" + p0[0] + " " + p0[1] + " " : "") + "Q" + c[0].toFixed(1) + " " + c[1].toFixed(1) + " " + p1[0].toFixed(1) + " " + p1[1].toFixed(1) + " ";

        for (var j = 0; j < opts.perSwag; j++) {
          var t = (j + 0.5) / opts.perSwag;
          var x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0];
          var y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1];
          bulbs.push({
            x: x,
            y: y,
            color: bulbs.length % XMAS_BULBS.length,
            tilt: (rand() - 0.5) * (dir === "h" ? 20 : 26) + (dir === "v" ? 12 : 0),
            tw: (2.8 + rand() * 2.4).toFixed(2) + "s",
            td: (-rand() * 5).toFixed(2) + "s",
          });
        }
      }

      svg.appendChild(svgEl("path", { class: "xmas-c-wire", d: d }));

      bulbs.forEach(function (b) {
        var g = svgEl("g", {
          transform: "translate(" + b.x.toFixed(1) + " " + b.y.toFixed(1) + ") rotate(" + b.tilt.toFixed(1) + ") scale(" + opts.bulbScale + ")",
        });
        g.style.setProperty("--tw", b.tw);
        g.style.setProperty("--td", b.td);
        g.appendChild(svgEl("circle", { class: "xmas-c-bulb-halo", cy: "8", r: "11", fill: "url(#" + opts.uid + "-h" + b.color + ")" }));
        g.appendChild(svgEl("rect", { x: "-1.6", y: "-0.4", width: "3.2", height: "3.4", rx: "0.9", fill: "#1b3a32" }));
        g.appendChild(
          svgEl("path", {
            class: "xmas-c-bulb",
            d: "M0 2.8 C3.1 3.5 3.6 8.2 0 12.2 C-3.6 8.2 -3.1 3.5 0 2.8Z",
            fill: XMAS_BULBS[b.color],
            stroke: "rgba(18, 61, 53, 0.25)",
            "stroke-width": "0.5",
          })
        );
        g.appendChild(svgEl("ellipse", { cx: "-0.9", cy: "6.4", rx: "0.75", ry: "1.6", fill: "#ffffff", opacity: "0.7" }));
        svg.appendChild(g);
      });

      wrap.appendChild(svg);
    }

    draw();
    if (typeof ResizeObserver === "function") {
      var lastW = -1;
      var lastH = -1;
      var ro = new ResizeObserver(function (entries) {
        var r = entries[0].contentRect;
        var nw = Math.round(r.width);
        var nh = Math.round(r.height);
        if (nw !== lastW || nh !== lastH) {
          lastW = nw;
          lastH = nh;
          draw();
        }
      });
      ro.observe(wrap);
    }
  }

  /* ── Paper-cut Winter Village SVG (expansive bottom promenade + taller right cluster, clear of tagline) ── */
  function buildHeroVillage() {
    var wrap = el("div", "xmas-c-village-wrap");
    var svg = svgEl("svg", {
      class: "xmas-c-village-svg",
      viewBox: "0 0 960 240",
      preserveAspectRatio: "xMidYMax slice",
      focusable: "false",
    });

    var defs = svgEl("defs");
    var ridgeFar = svgEl("linearGradient", { id: "xmas-c-ridge-far", x1: "0", y1: "0", x2: "0", y2: "1" });
    ridgeFar.appendChild(svgEl("stop", { offset: "0", "stop-color": "#1a3c58", "stop-opacity": "0.86" }));
    ridgeFar.appendChild(svgEl("stop", { offset: "1", "stop-color": "#0e2438", "stop-opacity": "0.96" }));
    defs.appendChild(ridgeFar);

    var ridgeMid = svgEl("linearGradient", { id: "xmas-c-ridge-mid", x1: "0", y1: "0", x2: "0", y2: "1" });
    ridgeMid.appendChild(svgEl("stop", { offset: "0", "stop-color": "#143d39" }));
    ridgeMid.appendChild(svgEl("stop", { offset: "1", "stop-color": "#0b2422" }));
    defs.appendChild(ridgeMid);

    var chaletWall = svgEl("linearGradient", { id: "xmas-c-chalet", x1: "0", y1: "0", x2: "0", y2: "1" });
    chaletWall.appendChild(svgEl("stop", { offset: "0", "stop-color": "#1f3246" }));
    chaletWall.appendChild(svgEl("stop", { offset: "1", "stop-color": "#132231" }));
    defs.appendChild(chaletWall);

    var snowDrift = svgEl("linearGradient", { id: "xmas-c-drift", x1: "0", y1: "0", x2: "0", y2: "1" });
    snowDrift.appendChild(svgEl("stop", { offset: "0", "stop-color": "#f1f6fb" }));
    snowDrift.appendChild(svgEl("stop", { offset: "1", "stop-color": "#d5e4f2" }));
    defs.appendChild(snowDrift);
    svg.appendChild(defs);

    /* Layer 1: Full-width alpine skyline (high peaks on far left & right, gentle valley beneath tagline) */
    svg.appendChild(
      svgEl("path", {
        d: "M0 158 Q48 134 104 182 Q240 202 380 194 T680 186 Q760 150 835 122 Q905 144 960 132 L960 240 L0 240 Z",
        fill: "url(#xmas-c-ridge-far)",
      })
    );
    svg.appendChild(
      svgEl("path", {
        d: "M0 158 Q48 134 104 182 Q240 202 380 194 T680 186 Q760 150 835 122 Q905 144 960 132",
        fill: "none",
        stroke: "rgba(226, 239, 250, 0.25)",
        "stroke-width": "1.2",
      })
    );

    /* Layer 2: Mid pine forest ridge running full width */
    svg.appendChild(
      svgEl("path", {
        d: "M0 190 Q160 206 340 200 T680 196 Q810 176 960 186 L960 240 L0 240 Z",
        fill: "url(#xmas-c-ridge-mid)",
      })
    );

    /* Helper: paper-cut pine tree */
    function addPine(x, y, scale, color) {
      var g = svgEl("g", { transform: "translate(" + x + " " + y + ") scale(" + scale + ")" });
      g.appendChild(svgEl("polygon", { points: "0,-58 -22,-18 22,-18", fill: color }));
      g.appendChild(svgEl("polygon", { points: "0,-42 -26,0 26,0", fill: color }));
      g.appendChild(svgEl("polygon", { points: "0,-24 -30,18 30,18", fill: color }));
      g.appendChild(svgEl("polygon", { points: "0,-58 -9,-41 0,-44 9,-41", fill: "#e8f1fa", opacity: "0.9" }));
      svg.appendChild(g);
    }

    /* Helper: paper-cut chalet with warm glowing hearth windows */
    function addChalet(x, y, w, h, roofColor, delay, hasSpire) {
      var g = svgEl("g", { transform: "translate(" + x + " " + y + ")" });
      var wallTop = -h;
      var peak = wallTop - w * 0.42;
      g.appendChild(svgEl("rect", { x: 0, y: wallTop, width: w, height: h, fill: "url(#xmas-c-chalet)" }));
      g.appendChild(svgEl("polygon", { points: "0," + wallTop + " " + w / 2 + "," + peak + " " + w + "," + wallTop, fill: "url(#xmas-c-chalet)" }));
      g.appendChild(
        svgEl("polyline", {
          points: "-4," + (wallTop + 2) + " " + w / 2 + "," + (peak - 2) + " " + (w + 4) + "," + (wallTop + 2),
          fill: "none",
          stroke: roofColor,
          "stroke-width": "4.2",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
      );
      g.appendChild(
        svgEl("polyline", {
          points: "-4," + (wallTop - 1) + " " + w / 2 + "," + (peak - 5) + " " + (w + 4) + "," + (wallTop - 1),
          fill: "none",
          stroke: "#edf4fb",
          "stroke-width": "2.2",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
      );
      if (hasSpire) {
        g.appendChild(svgEl("rect", { x: w * 0.72, y: peak - 10, width: 6, height: 14, fill: "#8f1d2a" }));
        g.appendChild(svgEl("ellipse", { cx: w * 0.72 + 3, cy: peak - 14, rx: 2.8, ry: 1.8, fill: "rgba(241,246,251,0.42)" }));
      }
      var winW = Math.max(5, Math.round(w * 0.18));
      var winH = Math.max(6, Math.round(h * 0.3));
      var win1 = svgEl("rect", {
        class: "xmas-c-win",
        x: Math.round(w * 0.2),
        y: Math.round(wallTop + h * 0.34),
        width: winW,
        height: winH,
        rx: "1.2",
        fill: "#ffd275",
      });
      win1.style.setProperty("--wd", delay + "s");
      var win2 = svgEl("rect", {
        class: "xmas-c-win",
        x: Math.round(w * 0.6),
        y: Math.round(wallTop + h * 0.34),
        width: winW,
        height: winH,
        rx: "1.2",
        fill: "#ffca58",
      });
      win2.style.setProperty("--wd", (delay + 0.9) + "s");
      g.appendChild(win1);
      g.appendChild(win2);
      if (h >= 34) {
        var attic = svgEl("circle", {
          class: "xmas-c-win",
          cx: w / 2,
          cy: wallTop - w * 0.14,
          r: Math.max(2.6, w * 0.08),
          fill: "#ffe4a0",
        });
        attic.style.setProperty("--wd", (delay + 0.4) + "s");
        g.appendChild(attic);
      }
      svg.appendChild(g);
    }

    /* Far-left woodland + gable peeking left of tagline (left < 76px) */
    addPine(20, 212, 0.85, "#10342f");
    addChalet(34, 224, 34, 24, "#9e1d2b", 0.3, false);

    /* Continuous low-profile cottage promenade along bottom edge (strictly below tagline y >= 198) */
    addPine(106, 222, 0.44, "#143d37");
    addChalet(132, 228, 34, 18, "#b62636", 0.7, true);
    addPine(184, 224, 0.4, "#10342f");
    addChalet(208, 228, 40, 17, "#9e1d2b", 1.2, false);
    addPine(272, 222, 0.45, "#15423b");
    addChalet(302, 229, 36, 18, "#8c1d2b", 0.4, true);
    addPine(366, 224, 0.42, "#10342f");
    addChalet(394, 228, 42, 18, "#b62636", 1.5, false);
    addPine(458, 222, 0.44, "#16463f");
    addChalet(486, 229, 36, 19, "#9e1d2b", 0.9, true);
    addPine(546, 222, 0.46, "#10342f");
    addChalet(576, 228, 38, 20, "#b62636", 0.2, false);
    addPine(642, 221, 0.52, "#15423b");

    /* Taller right-hand village cluster (clear of bottom-left tagline) */
    addPine(692, 214, 0.78, "#16463f");
    addPine(726, 208, 0.96, "#10342f");
    addChalet(742, 226, 52, 46, "#9e1d2b", 0.4, true);
    addPine(804, 210, 0.82, "#15423b");
    addChalet(818, 228, 62, 56, "#b62636", 1.1, false);
    addPine(882, 206, 1.06, "#10342f");
    addChalet(896, 226, 52, 46, "#9e1d2b", 0.6, true);
    addPine(948, 212, 0.84, "#16463f");

    /* Small foreground pines anchoring the snow bank */
    addPine(798, 228, 0.5, "#0b2522");
    addPine(886, 229, 0.56, "#0d2b27");

    /* Layer 3: Crisp full-width bottom snow-drift bank */
    svg.appendChild(
      svgEl("path", {
        d: "M0 228 Q120 221 240 227 T480 223 T720 222 Q840 217 960 224 L960 240 L0 240 Z",
        fill: "url(#xmas-c-drift)",
      })
    );

    wrap.appendChild(svg);
    return wrap;
  }

  /* ── Public Login Slot ─────────────────────────────────────────────────── */
  function mountPublic(slot, ctx) {
    var hero = slot.querySelector('[data-area="hero"]');
    var mobileTop = slot.querySelector('[data-area="mobile-top"]');

    if (hero) {
      var heroWrap = el("div", "xmas-c-hero");
      heroWrap.setAttribute("aria-hidden", "true");
      heroWrap.appendChild(el("div", "xmas-c-sky"));

      /* Subtle winter sky stars in upper-right band (clear of top-left logo) */
      var stars = el("div", "xmas-c-stars");
      var starSeed = seeded(42);
      for (var i = 0; i < 18; i++) {
        var dot = el("span", "xmas-c-star-dot");
        dot.style.setProperty("--st-x", (28 + starSeed() * 68).toFixed(1) + "%");
        dot.style.setProperty("--st-y", (6 + starSeed() * 44).toFixed(1) + "%");
        dot.style.setProperty("--st-s", (1.6 + starSeed() * 1.8).toFixed(1) + "px");
        dot.style.setProperty("--st-d", (3.2 + starSeed() * 3.4).toFixed(2) + "s");
        dot.style.setProperty("--st-delay", (-starSeed() * 4).toFixed(2) + "s");
        stars.appendChild(dot);
      }
      heroWrap.appendChild(stars);

      /* Snowfall (CSS transform + opacity only; hidden by CSS when reduced motion) */
      if (!ctx.reducedMotion) {
        var snow = el("div", "xmas-c-snow");
        var rand = seeded(1225);
        for (var j = 0; j < 22; j++) {
          var flake = el("i", "xmas-c-flake");
          var plane = j % 3;
          var size = plane === 0 ? 2.6 + rand() * 1.6 : plane === 1 ? 4.2 + rand() * 1.8 : 6.0 + rand() * 2.2;
          flake.style.setProperty("--fl-x", (2 + rand() * 96).toFixed(1) + "%");
          flake.style.setProperty("--fl-s", size.toFixed(1) + "px");
          flake.style.setProperty("--fl-d", (10 + (2 - plane) * 3.5 + rand() * 4).toFixed(2) + "s");
          flake.style.setProperty("--fl-delay", (-rand() * 18).toFixed(2) + "s");
          flake.style.setProperty("--fl-dx", ((rand() - 0.35) * 44).toFixed(1) + "px");
          flake.style.setProperty("--fl-o", (plane === 0 ? 0.45 : plane === 1 ? 0.65 : 0.82).toFixed(2));
          snow.appendChild(flake);
        }
        heroWrap.appendChild(snow);
      }

      heroWrap.appendChild(buildHeroVillage());
      hero.appendChild(heroWrap);
    }

    /* Seam warm fairy garland on desktop */
    var seam = el("div", "xmas-c-seam");
    seam.setAttribute("aria-hidden", "true");
    slot.appendChild(seam);
    mountStringLights(seam, {
      uid: "xmas-c-seam",
      direction: "v",
      spacing: 84,
      sag: 14,
      perSwag: 1,
      bulbScale: 1.42,
      seed: 12,
      onLight: false,
    });

    /* Mobile top garland (< 900px) */
    if (mobileTop) {
      var mob = el("div", "xmas-c-mobile-top");
      mob.setAttribute("aria-hidden", "true");
      mobileTop.appendChild(mob);
      mountStringLights(mob, {
        uid: "xmas-c-mob",
        direction: "h",
        spacing: 64,
        sag: 7,
        perSwag: 2,
        bulbScale: 1.1,
        seed: 25,
        onLight: true,
      });
    }
  }

  /* ── Header Ornament Slot (Nordic Paper-Cut 8-Point Star) ──────────────── */
  function mountHeaderLantern(slot) {
    var wrap = el("span", "xmas-c-header-ornament");
    wrap.setAttribute("aria-hidden", "true");
    var pend = el("span", "xmas-c-ornament-pendulum");
    pend.appendChild(el("span", "xmas-c-ornament-ribbon"));

    var svg = svgEl("svg", { class: "xmas-c-ornament-svg", viewBox: "0 0 40 44", focusable: "false" });
    var defs = svgEl("defs");
    var gold = svgEl("linearGradient", { id: "xmas-c-star-gold", x1: "0", y1: "0", x2: "1", y2: "1" });
    gold.appendChild(svgEl("stop", { offset: "0", "stop-color": "#FFF6D8" }));
    gold.appendChild(svgEl("stop", { offset: "0.5", "stop-color": "#F2C04E" }));
    gold.appendChild(svgEl("stop", { offset: "1", "stop-color": "#C98D1E" }));
    defs.appendChild(gold);
    svg.appendChild(defs);

    /* Gold suspension ring */
    svg.appendChild(svgEl("circle", { cx: "20", cy: "4.5", r: "2.4", fill: "none", stroke: "#D49B2A", "stroke-width": "1.5" }));
    /* Secondary diagonal star points (pine-green faceted paper) */
    svg.appendChild(
      svgEl("polygon", {
        points: "20,9 23.5,18.5 33,13 27.5,22.5 33,32 23.5,26.5 20,36 16.5,26.5 7,32 12.5,22.5 7,13 16.5,18.5",
        fill: "#174E42",
        stroke: "#0E332B",
        "stroke-width": "0.8",
        "stroke-linejoin": "round",
      })
    );
    /* Primary cardinal 4-point paper-cut star (ivory & gold facets) */
    svg.appendChild(
      svgEl("polygon", {
        points: "20,6.5 24,18.5 36,22.5 24,26.5 20,38.5 16,26.5 4,22.5 16,18.5",
        fill: "url(#xmas-c-star-gold)",
        stroke: "#9E6D14",
        "stroke-width": "0.9",
        "stroke-linejoin": "round",
      })
    );
    /* Paper fold shadow halves for origami relief */
    svg.appendChild(svgEl("polygon", { points: "20,22.5 20,6.5 24,18.5", fill: "#FFFDF5", opacity: "0.6" }));
    svg.appendChild(svgEl("polygon", { points: "20,22.5 36,22.5 24,26.5", fill: "#9E6D14", opacity: "0.22" }));
    svg.appendChild(svgEl("polygon", { points: "20,22.5 20,38.5 16,26.5", fill: "#9E6D14", opacity: "0.22" }));
    svg.appendChild(svgEl("polygon", { points: "20,22.5 4,22.5 16,18.5", fill: "#FFFDF5", opacity: "0.5" }));
    /* Cranberry center jewel */
    svg.appendChild(svgEl("circle", { cx: "20", cy: "22.5", r: "3.2", fill: "#B92334", stroke: "#FFF6D8", "stroke-width": "0.9" }));

    pend.appendChild(svg);
    wrap.appendChild(pend);
    slot.appendChild(wrap);
  }

  /* ── Header Bottom Lights Slot ─────────────────────────────────────────── */
  function mountHeaderLights(slot) {
    var box = el("div", "xmas-c-header-lights");
    slot.appendChild(box);
    mountStringLights(box, {
      uid: "xmas-c-hdr",
      direction: "h",
      spacing: 76,
      sag: 6.5,
      perSwag: 2,
      bulbScale: 0.96,
      seed: 31,
      onLight: true,
    });
  }

  /* ── Dashboard Greeting Slot ───────────────────────────────────────────── */
  function mountGreeting(slot, ctx) {
    var card = el("div", "xmas-c-greeting");
    card.setAttribute("role", "status");

    /* Left emblem: paper-cut snowy pine & lantern cottage */
    var emblem = svgEl("svg", { class: "xmas-c-greeting-emblem", viewBox: "0 0 32 32", "aria-hidden": "true", focusable: "false" });
    emblem.appendChild(svgEl("polygon", { points: "10,6 3,19 17,19", fill: "#287360" }));
    emblem.appendChild(svgEl("polygon", { points: "10,13 2,27 18,27", fill: "#1B5546" }));
    emblem.appendChild(svgEl("polygon", { points: "10,6 7,12 10,11 13,12", fill: "#F1F6FB" }));
    emblem.appendChild(svgEl("rect", { x: "14", y: "16", width: "14", height: "11", rx: "1", fill: "#FFF8EB" }));
    emblem.appendChild(svgEl("polygon", { points: "12.5,16.5 21,9.5 29.5,16.5", fill: "#B92334" }));
    emblem.appendChild(svgEl("polyline", { points: "12.5,16 21,9 29.5,16", fill: "none", stroke: "#F1F6FB", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round" }));
    emblem.appendChild(svgEl("rect", { class: "xmas-c-win", x: "18.5", y: "19", width: "5", height: "5.5", rx: "1", fill: "#FFBE3D" }));
    card.appendChild(emblem);

    /* Copy */
    var p = el("p", "xmas-c-greeting-text");
    var b = el("b");
    b.textContent = "Merry Christmas, " + ctx.name + "!";
    p.appendChild(b);
    p.appendChild(document.createTextNode(" Wishing you and your team a joyful season and a well-earned breather."));
    card.appendChild(p);

    /* Right skyline motif: paper-cut village inside the banner */
    var skyline = svgEl("svg", {
      class: "xmas-c-greeting-skyline",
      viewBox: "0 0 240 60",
      preserveAspectRatio: "xMaxYMax slice",
      "aria-hidden": "true",
      focusable: "false",
    });
    skyline.appendChild(svgEl("path", { d: "M0 54 Q45 40 90 48 T180 42 Q215 36 240 44 L240 60 L0 60 Z", fill: "rgba(255,255,255,0.08)" }));
    /* Trees */
    [
      [44, 54, 0.55],
      [112, 54, 0.72],
      [182, 54, 0.62],
      [212, 54, 0.8],
    ].forEach(function (t) {
      var g = svgEl("g", { transform: "translate(" + t[0] + " " + t[1] + ") scale(" + t[2] + ")" });
      g.appendChild(svgEl("polygon", { points: "0,-36 -13,-12 13,-12", fill: "#286e5e" }));
      g.appendChild(svgEl("polygon", { points: "0,-22 -16,0 16,0", fill: "#1f5a4d" }));
      g.appendChild(svgEl("polygon", { points: "0,-36 -5,-27 0,-29 5,-27", fill: "#edf4fb", opacity: "0.75" }));
      skyline.appendChild(g);
    });
    /* Chalets */
    [
      [64, 54, 30, 22],
      [130, 54, 36, 26],
    ].forEach(function (c) {
      var x = c[0], y = c[1], w = c[2], h = c[3];
      var g = svgEl("g", { transform: "translate(" + x + " " + y + ")" });
      g.appendChild(svgEl("rect", { x: 0, y: -h, width: w, height: h, fill: "#122b36" }));
      g.appendChild(svgEl("polygon", { points: "0," + -h + " " + w / 2 + "," + (-h - w * 0.4) + " " + w + "," + -h, fill: "#122b36" }));
      g.appendChild(svgEl("polyline", { points: "-2," + (-h + 1) + " " + w / 2 + "," + (-h - w * 0.4 - 1) + " " + (w + 2) + "," + (-h + 1), fill: "none", stroke: "#d5e4f2", "stroke-width": "1.6", "stroke-linecap": "round" }));
      g.appendChild(svgEl("rect", { class: "xmas-c-win", x: w * 0.24, y: -h * 0.62, width: 5, height: 6, rx: "0.8", fill: "#ffd275" }));
      g.appendChild(svgEl("rect", { class: "xmas-c-win", x: w * 0.58, y: -h * 0.62, width: 5, height: 6, rx: "0.8", fill: "#ffd275" }));
      skyline.appendChild(g);
    });
    skyline.appendChild(svgEl("path", { d: "M0 57 Q70 51 140 56 T240 53 L240 60 L0 60 Z", fill: "rgba(241,246,251,0.22)" }));
    card.appendChild(skyline);

    /* Close button */
    var close = el("button", "xmas-c-greeting-close");
    close.type = "button";
    close.setAttribute("aria-label", "Dismiss Christmas greeting");
    var xSvg = svgEl("svg", { viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "aria-hidden": "true" });
    xSvg.appendChild(svgEl("path", { d: "M5 5l10 10M15 5L5 15" }));
    close.appendChild(xSvg);
    close.addEventListener("click", function () {
      if (ctx.reducedMotion) {
        card.remove();
        return;
      }
      card.classList.add("xmas-c-leaving");
      window.setTimeout(function () {
        card.remove();
      }, 200);
    });
    card.appendChild(close);

    slot.appendChild(card);
  }

  window.FestiveDecor = {
    notes:
      "<h3>Christmas · C · Paper-Cut Winter Village</h3>" +
      "<p>Warm, secular paper-cut winter diorama across all four slots.</p>" +
      "<ul>" +
      "<li><b>public</b> (SVG + CSS, <b>M</b>): Layered paper-cut alpine ridges, pine forest, and glowing chalets anchored along the hero bottom edge (kept low on the left so the white tagline remains crisp), plus CSS-only snowfall and a warm fairy-light wire down the seam (<code>StringLights</code> reuse). Mobile &lt;900px shows a top fairy wire clear of the logo.</li>" +
      "<li><b>headerLantern</b> (SVG + CSS, <b>S</b>): Swinging faceted 8-point Nordic paper-cut star on a crimson ribbon.</li>" +
      "<li><b>headerLights</b> (reused <code>StringLights</code> SVG + CSS, <b>S</b>): Warm-ivory, gold, cranberry, and pine-green micro-lights along the header bottom edge (&ge;820px).</li>" +
      "<li><b>greeting</b> (SVG + CSS, <b>S</b>): Evergreen &amp; gold-foil greeting banner with snowy chalet emblem, paper-cut village skyline, and accessible dismiss button.</li>" +
      "</ul>" +
      "<p><b>Dark mode &amp; reduced motion:</b> Dark mode shifts light-surface wire/halo blend modes to <code>screen</code> and adds a subtle star glow. Under <code>prefers-reduced-motion</code> / <code>?motion=reduce</code>, snowfall hides and all twinkle, sway, hearth, and banner animations pause statically.</p>" +
      "<p><b>Colours:</b> Deep pine (<code>#123D35</code>, <code>#164E3F</code>), cranberry red (<code>#9E1D2B</code>, <code>#D63646</code>), candlelit gold (<code>#FFD275</code>, <code>#F4C45A</code>), snow ivory (<code>#F1F6FB</code>), alpine twilight (<code>#0E2438</code>).</p>",

    mount: function (slots, ctx) {
      if (slots.public) mountPublic(slots.public, ctx);
      if (slots.headerLantern) mountHeaderLantern(slots.headerLantern);
      if (slots.headerLights) mountHeaderLights(slots.headerLights);
      if (slots.greeting) mountGreeting(slots.greeting, ctx);
    },
  };
})();
