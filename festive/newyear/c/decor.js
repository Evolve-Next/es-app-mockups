/* New Year · Variant C · Midnight Clock & Countdown */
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

  /* Resolve date state:
     - "eve" (Dec 31)
     - "newyear" (Jan 1..Jan 5)
     - "ahead" (Dec 27..Dec 30 or fallback) */
  function resolvePhase(d) {
    var m = d.getMonth(); // 0 = Jan, 11 = Dec
    var day = d.getDate();
    var yr = d.getFullYear();
    if (m === 11 && day === 31) {
      return { phase: "eve", targetYear: yr + 1, daysLeft: 0 };
    }
    if (m === 0) {
      return { phase: "newyear", targetYear: yr, daysLeft: 0 };
    }
    var targetYear = m === 11 ? yr + 1 : yr + 1;
    var nyMidnight = new Date(targetYear, 0, 1, 0, 0, 0);
    var localDayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0);
    var daysLeft = Math.max(1, Math.round((nyMidnight - localDayStart) / 86400000));
    return { phase: "ahead", targetYear: targetYear, daysLeft: daysLeft };
  }

  /* ── Champagne & Celestial-Blue String Lights (reused StringLights pattern) ── */
  var NY_COLORS = ["#FFF5D6", "#F3D27A", "#38BDF8", "#F3D27A", "#FFFFFF"];

  function mountStarGarland(container, opts) {
    var wrap = el("div", "ny-c-lights " + (opts.onLight ? "ny-c-lights--on-light " : "") + (opts.className || ""));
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
      NY_COLORS.forEach(function (c, idx) {
        var rg = svgEl("radialGradient", { id: opts.uid + "-h" + idx });
        rg.appendChild(svgEl("stop", { offset: "0", "stop-color": c, "stop-opacity": "0.95" }));
        rg.appendChild(svgEl("stop", { offset: "0.4", "stop-color": c, "stop-opacity": "0.35" }));
        rg.appendChild(svgEl("stop", { offset: "1", "stop-color": c, "stop-opacity": "0" }));
        defs.appendChild(rg);
      });
      svg.appendChild(defs);

      var d = "";
      var items = [];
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
          items.push({
            x: x,
            y: y,
            color: items.length % NY_COLORS.length,
            isStar: items.length % 3 === 1,
            tilt: (rand() - 0.5) * (dir === "h" ? 18 : 22) + (dir === "v" ? 10 : 0),
            tw: (2.6 + rand() * 2.4).toFixed(2) + "s",
            td: (-rand() * 4.5).toFixed(2) + "s",
          });
        }
      }

      svg.appendChild(svgEl("path", { class: "ny-c-wire", d: d }));

      items.forEach(function (b) {
        var g = svgEl("g", {
          transform: "translate(" + b.x.toFixed(1) + " " + b.y.toFixed(1) + ") rotate(" + b.tilt.toFixed(1) + ") scale(" + opts.bulbScale + ")",
        });
        g.style.setProperty("--tw", b.tw);
        g.style.setProperty("--td", b.td);
        g.appendChild(svgEl("circle", { class: "ny-c-bulb-halo", cy: "7", r: "10.5", fill: "url(#" + opts.uid + "-h" + b.color + ")" }));
        g.appendChild(svgEl("line", { x1: "0", y1: "0", x2: "0", y2: "4", stroke: "#B59347", "stroke-width": "0.9" }));
        if (b.isStar) {
          g.appendChild(
            svgEl("polygon", {
              class: "ny-c-star-bulb",
              points: "0,3.2 1.6,6.8 5.2,8.4 1.6,10 0,13.6 -1.6,10 -5.2,8.4 -1.6,6.8",
              fill: NY_COLORS[b.color],
              stroke: "rgba(19, 35, 66, 0.25)",
              "stroke-width": "0.45",
            })
          );
        } else {
          g.appendChild(
            svgEl("circle", {
              class: "ny-c-star-bulb",
              cx: "0",
              cy: "7.8",
              r: "3.4",
              fill: NY_COLORS[b.color],
              stroke: "rgba(19, 35, 66, 0.22)",
              "stroke-width": "0.45",
            })
          );
          g.appendChild(svgEl("circle", { cx: "-0.9", cy: "6.7", r: "0.9", fill: "#ffffff", opacity: "0.75" }));
        }
        svg.appendChild(g);
      });

      wrap.appendChild(svg);
    }

    draw();
    if (typeof ResizeObserver === "function") {
      var lw = -1, lh = -1;
      var ro = new ResizeObserver(function (entries) {
        var r = entries[0].contentRect;
        var nw = Math.round(r.width), nh = Math.round(r.height);
        if (nw !== lw || nh !== lh) { lw = nw; lh = nh; draw(); }
      });
      ro.observe(wrap);
    }
  }

  /* ── Hero Architectural Skeleton Clock Dial ────────────────────────────── */
  function buildHeroDial(phaseInfo) {
    var wrap = el("div", "ny-c-dial-wrap");
    var svg = svgEl("svg", { class: "ny-c-dial-svg", viewBox: "0 0 400 400", focusable: "false" });

    var defs = svgEl("defs");
    var brass = svgEl("linearGradient", { id: "ny-c-brass", x1: "0", y1: "0", x2: "1", y2: "1" });
    brass.appendChild(svgEl("stop", { offset: "0", "stop-color": "#FFF2C8" }));
    brass.appendChild(svgEl("stop", { offset: "0.5", "stop-color": "#E6BE60" }));
    brass.appendChild(svgEl("stop", { offset: "1", "stop-color": "#A67C24" }));
    defs.appendChild(brass);

    var halo = svgEl("radialGradient", { id: "ny-c-dial-halo", cx: "50%", cy: "50%", r: "50%" });
    halo.appendChild(svgEl("stop", { offset: "0", "stop-color": "#0B1528", "stop-opacity": "0.42" }));
    halo.appendChild(svgEl("stop", { offset: "0.72", "stop-color": "#0B1528", "stop-opacity": "0.18" }));
    halo.appendChild(svgEl("stop", { offset: "1", "stop-color": "#0B1528", "stop-opacity": "0" }));
    defs.appendChild(halo);
    svg.appendChild(defs);

    /* Subtle dark backing disc so thin gold ticks stay crisp over any hero photo */
    svg.appendChild(svgEl("circle", { cx: "200", cy: "200", r: "184", fill: "url(#ny-c-dial-halo)" }));

    /* Outer astrolabe & bezel rings */
    svg.appendChild(svgEl("circle", { cx: "200", cy: "200", r: "168", fill: "none", stroke: "url(#ny-c-brass)", "stroke-width": "1.6", opacity: "0.78" }));
    svg.appendChild(svgEl("circle", { cx: "200", cy: "200", r: "158", fill: "none", stroke: "rgba(243, 210, 122, 0.36)", "stroke-width": "0.8" }));

    var orbit = svgEl("g", { class: "ny-c-orbit-ring" });
    orbit.appendChild(
      svgEl("circle", {
        cx: "200",
        cy: "200",
        r: "176",
        fill: "none",
        stroke: "rgba(76, 201, 247, 0.45)",
        "stroke-width": "1",
        "stroke-dasharray": "6 14 2 14",
      })
    );
    svg.appendChild(orbit);

    /* 60 minute ticks & 12 major hour markers */
    for (var i = 0; i < 60; i++) {
      var a = (i * 6 - 90) * (Math.PI / 180);
      var major = i % 5 === 0;
      var r1 = major ? 138 : 148;
      var r2 = 155;
      svg.appendChild(
        svgEl("line", {
          x1: (200 + Math.cos(a) * r1).toFixed(1),
          y1: (200 + Math.sin(a) * r1).toFixed(1),
          x2: (200 + Math.cos(a) * r2).toFixed(1),
          y2: (200 + Math.sin(a) * r2).toFixed(1),
          stroke: major ? "#F7DF9C" : "rgba(255, 245, 214, 0.42)",
          "stroke-width": major ? "2.2" : "0.9",
          "stroke-linecap": "round",
        })
      );
    }

    /* 12 o'clock celestial diamond */
    svg.appendChild(svgEl("polygon", { points: "200,48 205,58 200,66 195,58", fill: "#4CC9F7" }));

    /* Inner skeleton ring + sub-dial year engraving */
    svg.appendChild(svgEl("circle", { cx: "200", cy: "200", r: "96", fill: "none", stroke: "rgba(243, 210, 122, 0.3)", "stroke-width": "1" }));
    svg.appendChild(svgEl("circle", { cx: "200", cy: "260", r: "34", fill: "rgba(11, 21, 40, 0.45)", stroke: "rgba(243, 210, 122, 0.42)", "stroke-width": "1" }));
    var yrText = svgEl("text", {
      x: "200",
      y: "265",
      "text-anchor": "middle",
      fill: "#F7DF9C",
      "font-size": "14",
      "font-weight": "700",
      "letter-spacing": "2",
      "font-family": "Roboto, system-ui, sans-serif",
    });
    yrText.textContent = String(phaseInfo.targetYear);
    svg.appendChild(yrText);

    /* Hour & minute hands poised according to phase */
    var minDeg = phaseInfo.phase === "newyear" ? 0 : phaseInfo.phase === "eve" ? -12 : -24;
    var hrDeg = phaseInfo.phase === "newyear" ? 0 : phaseInfo.phase === "eve" ? -1 : -3;

    svg.appendChild(
      svgEl("line", {
        x1: "200",
        y1: "200",
        x2: "200",
        y2: "126",
        stroke: "url(#ny-c-brass)",
        "stroke-width": "4.2",
        "stroke-linecap": "round",
        transform: "rotate(" + hrDeg + " 200 200)",
      })
    );
    svg.appendChild(
      svgEl("line", {
        x1: "200",
        y1: "200",
        x2: "200",
        y2: "86",
        stroke: "#FFF6D8",
        "stroke-width": "2.6",
        "stroke-linecap": "round",
        transform: "rotate(" + minDeg + " 200 200)",
      })
    );
    svg.appendChild(
      svgEl("line", {
        class: "ny-c-second-hand",
        x1: "200",
        y1: "224",
        x2: "200",
        y2: "74",
        stroke: "#4CC9F7",
        "stroke-width": "1.2",
        "stroke-linecap": "round",
      })
    );
    svg.appendChild(svgEl("circle", { cx: "200", cy: "200", r: "6", fill: "#F3D27A", stroke: "#0B1528", "stroke-width": "1.5" }));

    wrap.appendChild(svg);
    return wrap;
  }

  /* ── Public Login Slot ─────────────────────────────────────────────────── */
  function mountPublic(slot, ctx, phaseInfo) {
    var hero = slot.querySelector('[data-area="hero"]');
    var mobileTop = slot.querySelector('[data-area="mobile-top"]');

    if (hero) {
      var heroWrap = el("div", "ny-c-hero");
      heroWrap.setAttribute("aria-hidden", "true");
      heroWrap.appendChild(el("div", "ny-c-wash"));
      heroWrap.appendChild(buildHeroDial(phaseInfo));

      if (!ctx.reducedMotion) {
        var starlight = el("div", "ny-c-starlight");
        var rand = seeded(2027);
        for (var i = 0; i < 10; i++) {
          var s = el("i", "ny-c-speck");
          s.style.setProperty("--bx", (30 + rand() * 64).toFixed(1) + "%");
          s.style.setProperty("--by", (6 + rand() * 44).toFixed(1) + "%");
          s.style.setProperty("--bs", (2.0 + rand() * 2.2).toFixed(1) + "px");
          s.style.setProperty("--bd", (3.6 + rand() * 3.4).toFixed(2) + "s");
          s.style.setProperty("--bdelay", (-rand() * 5).toFixed(2) + "s");
          s.style.setProperty("--bo", (0.24 + rand() * 0.24).toFixed(2));
          starlight.appendChild(s);
        }
        heroWrap.appendChild(starlight);
      }

      hero.appendChild(heroWrap);
    }

    var seam = el("div", "ny-c-seam");
    seam.setAttribute("aria-hidden", "true");
    slot.appendChild(seam);
    mountStarGarland(seam, {
      uid: "ny-c-seam",
      direction: "v",
      spacing: 88,
      sag: 11,
      perSwag: 1,
      bulbScale: 1.25,
      seed: 2027,
      onLight: false,
    });

    if (mobileTop) {
      var mob = el("div", "ny-c-mobile-top");
      mob.setAttribute("aria-hidden", "true");
      mobileTop.appendChild(mob);
      mountStarGarland(mob, {
        uid: "ny-c-mob",
        direction: "h",
        spacing: 62,
        sag: 7,
        perSwag: 2,
        bulbScale: 1.08,
        seed: 77,
        onLight: true,
      });
    }
  }

  /* ── Header Ornament Slot (Swinging Brass Chronometer) ─────────────────── */
  function mountHeaderLantern(slot, phaseInfo) {
    var wrap = el("span", "ny-c-header-watch");
    wrap.setAttribute("aria-hidden", "true");
    var pend = el("span", "ny-c-watch-pendulum");
    pend.appendChild(el("span", "ny-c-watch-chain"));

    var svg = svgEl("svg", { class: "ny-c-watch-svg", viewBox: "0 0 36 42", focusable: "false" });
    var defs = svgEl("defs");
    var rim = svgEl("linearGradient", { id: "ny-c-watch-rim", x1: "0", y1: "0", x2: "1", y2: "1" });
    rim.appendChild(svgEl("stop", { offset: "0", "stop-color": "#FFF0BF" }));
    rim.appendChild(svgEl("stop", { offset: "0.5", "stop-color": "#DCAC44" }));
    rim.appendChild(svgEl("stop", { offset: "1", "stop-color": "#9B711C" }));
    defs.appendChild(rim);
    svg.appendChild(defs);

    /* Winding crown & ring */
    svg.appendChild(svgEl("circle", { cx: "18", cy: "4.5", r: "3", fill: "none", stroke: "#C99A3B", "stroke-width": "1.6" }));
    svg.appendChild(svgEl("rect", { x: "15.5", y: "7", width: "5", height: "3.5", rx: "1", fill: "url(#ny-c-watch-rim)" }));
    /* Watch case + midnight face */
    svg.appendChild(svgEl("circle", { cx: "18", cy: "24", r: "14", fill: "url(#ny-c-watch-rim)" }));
    svg.appendChild(svgEl("circle", { cx: "18", cy: "24", r: "11", fill: "#0F1D38", stroke: "#FFF2C8", "stroke-width": "0.6" }));
    /* Cardinal ticks */
    svg.appendChild(svgEl("circle", { cx: "18", cy: "15.2", r: "1", fill: "#4CC9F7" }));
    svg.appendChild(svgEl("circle", { cx: "26.8", cy: "24", r: "0.8", fill: "#F3D27A" }));
    svg.appendChild(svgEl("circle", { cx: "18", cy: "32.8", r: "0.8", fill: "#F3D27A" }));
    svg.appendChild(svgEl("circle", { cx: "9.2", cy: "24", r: "0.8", fill: "#F3D27A" }));
    /* Hands */
    var minRot = phaseInfo.phase === "newyear" ? 0 : -18;
    svg.appendChild(svgEl("line", { x1: "18", y1: "24", x2: "18", y2: "18.5", stroke: "#F3D27A", "stroke-width": "1.6", "stroke-linecap": "round" }));
    svg.appendChild(svgEl("line", { x1: "18", y1: "24", x2: "18", y2: "15.8", stroke: "#FFF6D8", "stroke-width": "1.2", "stroke-linecap": "round", transform: "rotate(" + minRot + " 18 24)" }));
    svg.appendChild(svgEl("circle", { cx: "18", cy: "24", r: "1.4", fill: "#4CC9F7" }));

    pend.appendChild(svg);
    wrap.appendChild(pend);
    slot.appendChild(wrap);
  }

  /* ── Header Bottom Lights Slot ─────────────────────────────────────────── */
  function mountHeaderLights(slot) {
    var box = el("div", "ny-c-header-lights");
    slot.appendChild(box);
    mountStarGarland(box, {
      uid: "ny-c-hdr",
      direction: "h",
      spacing: 78,
      sag: 6.5,
      perSwag: 2,
      bulbScale: 0.92,
      seed: 27,
      onLight: true,
    });
  }

  /* ── Dashboard Greeting Slot (Date-aware + Live NYE Countdown) ─────────── */
  function formatCountdown(targetMs) {
    var diff = Math.max(0, Math.floor(targetMs / 1000));
    var h = Math.floor(diff / 3600);
    var m = Math.floor((diff % 3600) / 60);
    var s = diff % 60;
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    return pad(h) + ":" + pad(m) + ":" + pad(s);
  }

  function mountGreeting(slot, ctx, phaseInfo) {
    var card = el("div", "ny-c-greeting");
    card.setAttribute("role", "status");

    /* Left mini clock SVG */
    var clock = svgEl("svg", { class: "ny-c-greeting-clock", viewBox: "0 0 32 32", "aria-hidden": "true", focusable: "false" });
    clock.appendChild(svgEl("circle", { cx: "16", cy: "16", r: "13", fill: "#132342", stroke: "#F3D27A", "stroke-width": "1.6" }));
    clock.appendChild(svgEl("circle", { cx: "16", cy: "5.8", r: "1.1", fill: "#4CC9F7" }));
    var minAngle = phaseInfo.phase === "newyear" ? 0 : phaseInfo.phase === "eve" ? -14 : -28;
    clock.appendChild(svgEl("line", { x1: "16", y1: "16", x2: "16", y2: "10", stroke: "#F3D27A", "stroke-width": "1.8", "stroke-linecap": "round" }));
    clock.appendChild(svgEl("line", { x1: "16", y1: "16", x2: "16", y2: "7.5", stroke: "#FFF6D8", "stroke-width": "1.4", "stroke-linecap": "round", transform: "rotate(" + minAngle + " 16 16)" }));
    clock.appendChild(svgEl("line", { class: "ny-c-greeting-sec", x1: "16", y1: "18", x2: "16", y2: "7", stroke: "#4CC9F7", "stroke-width": "0.9", "stroke-linecap": "round" }));
    clock.appendChild(svgEl("circle", { cx: "16", cy: "16", r: "1.6", fill: "#F3D27A" }));
    card.appendChild(clock);

    /* Date-aware copy */
    var copyWrap = el("div", "ny-c-greeting-copy");
    var p = el("p", "ny-c-greeting-text");
    var b = el("b");
    var line = "";
    if (phaseInfo.phase === "newyear") {
      b.textContent = "Happy New Year, " + ctx.name + "!";
      line = " Wishing your business bold momentum, happy customers, and a stellar " + phaseInfo.targetYear + ".";
    } else if (phaseInfo.phase === "eve") {
      b.textContent = "Counting down to " + phaseInfo.targetYear + ", " + ctx.name + "!";
      line = " Final hours of " + (phaseInfo.targetYear - 1) + " — thank you for building with EasySocial.";
    } else {
      b.textContent = "Here’s to " + phaseInfo.targetYear + ", " + ctx.name + "!";
      line = " Wrapping up " + (phaseInfo.targetYear - 1) + " strong — wishing your business its brightest year ahead.";
    }
    p.appendChild(b);
    p.appendChild(document.createTextNode(line));
    copyWrap.appendChild(p);

    /* Countdown / Year badge: aria-hidden on live 1s ticks so role="status" never re-announces every second */
    var pill = el("span", "ny-c-countdown");
    if (phaseInfo.phase === "eve") {
      pill.setAttribute("role", "timer");
      pill.setAttribute("aria-live", "off");
      pill.setAttribute("aria-hidden", "true");
    }
    var dot = el("span", "ny-c-countdown-dot");
    dot.setAttribute("aria-hidden", "true");
    pill.appendChild(dot);
    var pillText = el("span");
    pill.appendChild(pillText);
    copyWrap.appendChild(pill);

    var timerId = 0;
    if (phaseInfo.phase === "eve") {
      var midnight = new Date(ctx.date.getFullYear(), ctx.date.getMonth(), ctx.date.getDate() + 1, 0, 0, 0);
      var baseDiff = midnight.getTime() - ctx.date.getTime();
      var startNow = Date.now();
      var updateTick = function () {
        var now = new Date();
        var rem = Math.max(0, baseDiff - (Date.now() - startNow));
        if (rem <= 0 || (now.getMonth() === 0 && now.getDate() === 1 && ctx.date.getMonth() === 0)) {
          pillText.textContent = "Welcome " + phaseInfo.targetYear;
          if (timerId) {
            clearInterval(timerId);
            timerId = 0;
          }
          return;
        }
        pillText.textContent = formatCountdown(rem) + " to " + phaseInfo.targetYear;
      };
      if (ctx.reducedMotion) {
        var minsLeft = Math.max(1, Math.ceil(baseDiff / 60000));
        var hh = Math.floor(minsLeft / 60);
        var mm = minsLeft % 60;
        pillText.textContent = hh + "h " + (mm < 10 ? "0" + mm : mm) + "m to " + phaseInfo.targetYear;
      } else {
        updateTick();
        if (baseDiff > 0) {
          timerId = window.setInterval(updateTick, 1000);
        }
      }
    } else if (phaseInfo.phase === "newyear") {
      pillText.textContent = "Welcome " + phaseInfo.targetYear;
    } else {
      pillText.textContent = phaseInfo.daysLeft + (phaseInfo.daysLeft === 1 ? " day to " : " days to ") + phaseInfo.targetYear;
    }

    card.appendChild(copyWrap);

    /* Right watermark dial SVG */
    var motif = svgEl("svg", { class: "ny-c-greeting-motif", viewBox: "0 0 190 120", "aria-hidden": "true", focusable: "false" });
    motif.appendChild(svgEl("circle", { cx: "130", cy: "60", r: "52", fill: "none", stroke: "#F3D27A", "stroke-width": "1" }));
    motif.appendChild(svgEl("circle", { cx: "130", cy: "60", r: "42", fill: "none", stroke: "#4CC9F7", "stroke-width": "0.8", "stroke-dasharray": "4 6" }));
    motif.appendChild(svgEl("line", { x1: "130", y1: "60", x2: "130", y2: "22", stroke: "#FFF6D8", "stroke-width": "1.6", "stroke-linecap": "round" }));
    motif.appendChild(svgEl("line", { x1: "130", y1: "60", x2: "152", y2: "42", stroke: "#F3D27A", "stroke-width": "1.6", "stroke-linecap": "round" }));
    var yrMark = svgEl("text", {
      x: "42",
      y: "72",
      fill: "#F3D27A",
      "font-size": "28",
      "font-weight": "800",
      "letter-spacing": "1.5",
      "font-family": "Roboto, system-ui, sans-serif",
      opacity: "0.75",
    });
    yrMark.textContent = String(phaseInfo.targetYear);
    motif.appendChild(yrMark);
    card.appendChild(motif);

    /* Dismiss button */
    var close = el("button", "ny-c-greeting-close");
    close.type = "button";
    close.setAttribute("aria-label", "Dismiss New Year greeting");
    var xSvg = svgEl("svg", { viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "aria-hidden": "true" });
    xSvg.appendChild(svgEl("path", { d: "M5 5l10 10M15 5L5 15" }));
    close.appendChild(xSvg);
    close.addEventListener("click", function () {
      if (timerId) {
        clearInterval(timerId);
        timerId = 0;
      }
      if (ctx.reducedMotion) {
        card.remove();
        return;
      }
      card.classList.add("ny-c-leaving");
      window.setTimeout(function () {
        card.remove();
      }, 200);
    });
    card.appendChild(close);

    slot.appendChild(card);
  }

  window.FestiveDecor = {
    notes:
      "<h3>New Year · C · Midnight Clock &amp; Countdown</h3>" +
      "<p>Horology-inspired midnight navy and champagne gold motif with date-aware copy and a live New Year’s Eve countdown.</p>" +
      "<ul>" +
      "<li><b>public</b> (SVG + CSS, <b>M</b>): Translucent skeleton astrolabe clock watermark tucked into the top-right corner of the hero (clear of faces, logo, and tagline), gentle starlight specks, and a brass star-bead wire down the seam (<code>StringLights</code> reuse). Mobile &lt;900px shows the top star-bead wire.</li>" +
      "<li><b>headerLantern</b> (SVG + CSS, <b>S</b>): Swinging brass pocket-watch chronometer with a midnight-navy dial before the workspace switcher.</li>" +
      "<li><b>headerLights</b> (reused <code>StringLights</code> SVG + CSS, <b>S</b>): Champagne-gold and EasySocial-cyan star-bead garland along the header bottom (&ge;820px).</li>" +
      "<li><b>greeting</b> (SVG + CSS + 1s timer on Dec 31, <b>M</b>): Date-aware banner switching copy for Dec 27–30 (<i>Here’s to 2027</i> + days remaining), Dec 31 (live <code>HH:MM:SS</code> countdown with <code>aria-hidden=\"true\"</code> / <code>aria-live=\"off\"</code> that stops at midnight), and Jan 1 (<i>Happy New Year</i> + 12:00 dial).</li>" +
      "</ul>" +
      "<p><b>Dark mode &amp; reduced motion:</b> Dark mode transitions the light-UI garland halos to <code>screen</code> blend and illuminates the pocket-watch bezel. Under <code>prefers-reduced-motion</code> and <code>[data-motion=\"reduce\"]</code>, starlight specks hide, orbit/sweep/sway animations pause, and the Dec 31 countdown renders a static minute snapshot without a ticking interval.</p>" +
      "<p><b>Colours:</b> Midnight navy (<code>#0B1528</code>, <code>#122240</code>), champagne gold (<code>#F3D27A</code>, <code>#C99A3B</code>), warm ivory (<code>#FFF6D8</code>), EasySocial cyan accent (<code>#4CC9F7</code>, <code>#38BDF8</code>).</p>",

    mount: function (slots, ctx) {
      var phaseInfo = resolvePhase(ctx.date);
      if (slots.public) mountPublic(slots.public, ctx, phaseInfo);
      if (slots.headerLantern) mountHeaderLantern(slots.headerLantern, phaseInfo);
      if (slots.headerLights) mountHeaderLights(slots.headerLights);
      if (slots.greeting) mountGreeting(slots.greeting, ctx, phaseInfo);
    },
  };
})();
