/* Republic Day · Variant C · Marigold Garland */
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

  /* Sculpted marigold (genda phool) bloom SVG group */
  function createMarigold(x, y, scale, tone, delay) {
    var g = svgEl("g", {
      class: "rep-c-bloom",
      transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + scale + ")",
    });
    g.style.setProperty("--bd", delay + "s");

    var outerColor = tone === "gold" ? "#E59819" : "#D96200";
    var midColor = tone === "gold" ? "#FFC42E" : "#FF9933";
    var innerColor = tone === "gold" ? "#FFE47A" : "#FFB838";

    /* Soft shadow halo for relief */
    g.appendChild(svgEl("circle", { cx: "0", cy: "0.8", r: "8.2", fill: "rgba(90, 32, 0, 0.22)" }));

    /* Outer 10 scalloped petals */
    for (var i = 0; i < 10; i++) {
      var a = (i * 36) * (Math.PI / 180);
      g.appendChild(
        svgEl("circle", {
          cx: (Math.cos(a) * 4.4).toFixed(2),
          cy: (Math.sin(a) * 4.4).toFixed(2),
          r: "3.4",
          fill: outerColor,
        })
      );
    }
    /* Mid 8 brighter petals rotated 18deg */
    for (var j = 0; j < 8; j++) {
      var b = (j * 45 + 18) * (Math.PI / 180);
      g.appendChild(
        svgEl("circle", {
          cx: (Math.cos(b) * 2.8).toFixed(2),
          cy: (Math.sin(b) * 2.8).toFixed(2),
          r: "2.7",
          fill: midColor,
        })
      );
    }
    /* Center tuft */
    g.appendChild(svgEl("circle", { cx: "0", cy: "0", r: "2.7", fill: innerColor }));
    g.appendChild(svgEl("circle", { cx: "0", cy: "0", r: "1.1", fill: "#9E3E00" }));
    return g;
  }

  /* Fresh mango-leaf pair */
  function createLeafPair(x, y, angle, scale) {
    var g = svgEl("g", {
      transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + angle.toFixed(1) + ") scale(" + scale + ")",
    });
    g.appendChild(
      svgEl("path", {
        d: "M0,0 C-4,-4 -9,-2 -11,4 C-6,5 -2,3 0,0 Z",
        fill: "#138808",
        stroke: "#0D6105",
        "stroke-width": "0.5",
      })
    );
    g.appendChild(
      svgEl("path", {
        d: "M0,0 C4,-4 9,-2 11,4 C6,5 2,3 0,0 Z",
        fill: "#1E9614",
        stroke: "#0D6105",
        "stroke-width": "0.5",
      })
    );
    return g;
  }

  /* White mogra (jasmine) spacer bud */
  function createJasmine(x, y, scale) {
    var g = svgEl("g", { transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + scale + ")" });
    g.appendChild(svgEl("circle", { cx: "0", cy: "0", r: "2.8", fill: "#FFFDF7", stroke: "#D9E2EC", "stroke-width": "0.6" }));
    g.appendChild(svgEl("circle", { cx: "-0.7", cy: "-0.7", r: "0.9", fill: "#FFFFFF" }));
    return g;
  }

  /* ── Dynamic Toran Builder (vertical seam or horizontal header/mobile) ── */
  function mountToran(container, opts) {
    var wrap = el("div", "rep-c-toran " + (opts.className || ""));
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
      if (opts.gradientStroke) {
        var defs = svgEl("defs");
        var grad = svgEl("linearGradient", { id: opts.uid + "-tri", x1: "0%", y1: "0%", x2: "100%", y2: "0%" });
        grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#FF9933" }));
        grad.appendChild(svgEl("stop", { offset: "35%", "stop-color": "#FF9933" }));
        grad.appendChild(svgEl("stop", { offset: "50%", "stop-color": "#CBD5E1" }));
        grad.appendChild(svgEl("stop", { offset: "65%", "stop-color": "#138808" }));
        grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#138808" }));
        defs.appendChild(grad);
        svg.appendChild(defs);
      }

      var d = "";
      var anchorX = w - 12;
      var points = [];

      for (var i = 0; i < swags; i++) {
        var droop = opts.sag * 2 * (0.88 + rand() * 0.24);
        var p0 = dir === "h" ? [i * step, 0] : [anchorX, i * step];
        var p1 = dir === "h" ? [(i + 1) * step, 0] : [anchorX, (i + 1) * step];
        var c = dir === "h" ? [i * step + step / 2, droop] : [anchorX - droop, i * step + step / 2];
        d += (i === 0 ? "M" + p0[0] + " " + p0[1] + " " : "") + "Q" + c[0].toFixed(1) + " " + c[1].toFixed(1) + " " + p1[0].toFixed(1) + " " + p1[1].toFixed(1) + " ";

        var count = opts.perSwag;
        for (var j = 0; j < count; j++) {
          var t = (j + 0.5) / count;
          var x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0];
          var y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1];
          points.push({ x: x, y: y, idx: points.length, isPeak: false });
        }
        if (i > 0) {
          points.push({ x: p0[0], y: p0[1] + (dir === "h" ? 5 : 0), idx: points.length, isPeak: true });
        }
      }

      var cordAttrs = { class: "rep-c-cord", d: d };
      if (opts.gradientStroke) cordAttrs.stroke = "url(#" + opts.uid + "-tri)";
      svg.appendChild(svgEl("path", cordAttrs));

      points.forEach(function (pt, idx) {
        if (opts.mode === "header") {
          if (pt.isPeak) {
            svg.appendChild(createLeafPair(pt.x, pt.y - 2, 180, 0.62));
            svg.appendChild(createMarigold(pt.x, pt.y + 3, 0.54, idx % 2 === 0 ? "saffron" : "gold", (idx * 0.4).toFixed(1)));
          } else {
            svg.appendChild(createJasmine(pt.x, pt.y, 0.68));
          }
        } else if (opts.mode === "mobile") {
          if (pt.isPeak) {
            svg.appendChild(createLeafPair(pt.x, pt.y - 1, 180, 0.68));
          }
          if (idx % 3 === 1) {
            svg.appendChild(createJasmine(pt.x, pt.y + 3, 0.85));
          } else {
            svg.appendChild(createMarigold(pt.x, pt.y + 4, 0.66, idx % 2 === 0 ? "saffron" : "gold", (idx * 0.35).toFixed(1)));
          }
        } else {
          /* Full seam garland */
          if (idx % 4 === 0) {
            svg.appendChild(createLeafPair(pt.x - 4, pt.y, -90, 0.92));
          }
          if (idx % 4 === 2) {
            svg.appendChild(createJasmine(pt.x, pt.y, 1.05));
          } else {
            svg.appendChild(createMarigold(pt.x, pt.y, 0.94, idx % 2 === 0 ? "saffron" : "gold", (idx * 0.3).toFixed(1)));
          }
        }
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

  /* ── Public Login Slot ─────────────────────────────────────────────────── */
  function mountPublic(slot, ctx) {
    var hero = slot.querySelector('[data-area="hero"]');
    var mobileTop = slot.querySelector('[data-area="mobile-top"]');

    if (hero) {
      var heroWrap = el("div", "rep-c-hero");
      heroWrap.setAttribute("aria-hidden", "true");
      heroWrap.appendChild(el("div", "rep-c-dawn"));

      if (!ctx.reducedMotion) {
        var motes = el("div", "rep-c-motes");
        var rand = seeded(1950);
        for (var i = 0; i < 14; i++) {
          var m = el("i", "rep-c-mote");
          m.style.setProperty("--mx", (20 + rand() * 76).toFixed(1) + "%");
          m.style.setProperty("--my0", (10 + rand() * 34).toFixed(1) + "%");
          m.style.setProperty("--ms", (2.8 + rand() * 3.4).toFixed(1) + "px");
          m.style.setProperty("--md", (11 + rand() * 7).toFixed(2) + "s");
          m.style.setProperty("--mdelay", (-rand() * 14).toFixed(2) + "s");
          m.style.setProperty("--mdx", ((rand() - 0.35) * 30).toFixed(1) + "px");
          m.style.setProperty("--mo", (0.28 + rand() * 0.28).toFixed(2));
          motes.appendChild(m);
        }
        heroWrap.appendChild(motes);
      }

      hero.appendChild(heroWrap);
    }

    var seam = el("div", "rep-c-seam");
    seam.setAttribute("aria-hidden", "true");
    slot.appendChild(seam);
    mountToran(seam, {
      uid: "rep-c-seam",
      direction: "v",
      spacing: 78,
      sag: 11,
      perSwag: 3,
      seed: 26,
      mode: "seam",
      gradientStroke: false,
    });

    if (mobileTop) {
      var mob = el("div", "rep-c-mobile-top");
      mob.setAttribute("aria-hidden", "true");
      mobileTop.appendChild(mob);
      mountToran(mob, {
        uid: "rep-c-mob",
        direction: "h",
        spacing: 72,
        sag: 6,
        perSwag: 2,
        seed: 1950,
        mode: "mobile",
        gradientStroke: false,
      });
    }
  }

  /* ── Header Ornament Slot (Single Hanging Marigold) ────────────────────── */
  function mountHeaderLantern(slot) {
    var wrap = el("span", "rep-c-header-tassel");
    wrap.setAttribute("aria-hidden", "true");
    var pend = el("span", "rep-c-tassel-pendulum");
    pend.appendChild(el("span", "rep-c-tassel-thread"));

    var svg = svgEl("svg", { class: "rep-c-tassel-svg", viewBox: "0 0 28 28", focusable: "false" });
    svg.appendChild(createLeafPair(14, 12, 180, 0.88));
    svg.appendChild(createMarigold(14, 14, 1.12, "saffron", 0));

    pend.appendChild(svg);
    wrap.appendChild(pend);
    slot.appendChild(wrap);
  }

  /* ── Header Bottom Mini-Toran (>= 820px) ───────────────────────────────── */
  function mountHeaderLights(slot) {
    var box = el("div", "rep-c-header-toran");
    slot.appendChild(box);
    mountToran(box, {
      uid: "rep-c-hdr",
      direction: "h",
      spacing: 96,
      sag: 5.5,
      perSwag: 1,
      seed: 1950,
      mode: "header",
      className: "rep-c-toran--header",
      gradientStroke: true,
    });
  }

  /* ── Dashboard Greeting Slot ───────────────────────────────────────────── */
  function mountGreeting(slot, ctx) {
    var card = el("div", "rep-c-greeting");
    card.setAttribute("role", "status");

    /* Left emblem: marigold blossom with mango leaves */
    var emblem = svgEl("svg", { class: "rep-c-greeting-emblem", viewBox: "0 0 32 32", "aria-hidden": "true", focusable: "false" });
    emblem.appendChild(createLeafPair(16, 17, 155, 1.05));
    emblem.appendChild(createMarigold(16, 16, 1.35, "saffron", 0));
    card.appendChild(emblem);

    /* Respectful SMB-focused copy */
    var p = el("p", "rep-c-greeting-text");
    var b = el("b");
    b.textContent = "Happy Republic Day, " + ctx.name + "!";
    p.appendChild(b);
    p.appendChild(document.createTextNode(" Celebrating our Constitution and the small businesses powering India forward."));
    card.appendChild(p);

    /* Right motif: delicate scalloped marigold toran + abstract dawn curves */
    var motif = svgEl("svg", {
      class: "rep-c-greeting-motif",
      viewBox: "0 0 220 64",
      preserveAspectRatio: "xMaxYMid slice",
      "aria-hidden": "true",
      focusable: "false",
    });
    motif.appendChild(svgEl("path", { d: "M18,0 Q70,34 122,0 Q172,34 220,0", fill: "none", stroke: "#C9853E", "stroke-width": "1.2", opacity: "0.7" }));
    motif.appendChild(svgEl("path", { d: "M42,64 A88,88 0 0 1 220,26", fill: "none", stroke: "#D99A2E", "stroke-width": "1.3", opacity: "0.35" }));
    motif.appendChild(svgEl("path", { d: "M78,64 A66,66 0 0 1 220,44", fill: "none", stroke: "#FF9933", "stroke-width": "1.3", opacity: "0.28" }));
    motif.appendChild(createLeafPair(70, 17, 180, 0.72));
    motif.appendChild(createMarigold(70, 17, 0.82, "gold", 0.2));
    motif.appendChild(createJasmine(122, 5, 0.85));
    motif.appendChild(createLeafPair(172, 17, 180, 0.72));
    motif.appendChild(createMarigold(172, 17, 0.82, "saffron", 0.6));
    card.appendChild(motif);

    /* Close button */
    var close = el("button", "rep-c-greeting-close");
    close.type = "button";
    close.setAttribute("aria-label", "Dismiss Republic Day greeting");
    var xSvg = svgEl("svg", { viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "aria-hidden": "true" });
    xSvg.appendChild(svgEl("path", { d: "M5 5l10 10M15 5L5 15" }));
    close.appendChild(xSvg);
    close.addEventListener("click", function () {
      if (ctx.reducedMotion) {
        card.remove();
        return;
      }
      card.classList.add("rep-c-leaving");
      window.setTimeout(function () {
        card.remove();
      }, 200);
    });
    card.appendChild(close);

    slot.appendChild(card);
  }

  window.FestiveDecor = {
    notes:
      "<h3>Republic Day · C · Marigold Garland</h3>" +
      "<p>Dignified, India-only marigold (<i>genda phool</i>) and mango-leaf toran paired with warm dawn light—strictly no National Flag, State Emblem, or standalone Chakra.</p>" +
      "<ul>" +
      "<li><b>public</b> (SVG + CSS, <b>M</b>): Vertical marigold, jasmine (<i>mogra</i>), and mango-leaf garland down the hero seam, a single warm golden-saffron dawn glow + gentle light motes over the photo, and a slim horizontal marigold toran on mobile (&lt;900px).</li>" +
      "<li><b>headerLantern</b> (SVG + CSS, <b>S</b>): Single swinging marigold blossom with mango leaves before the workspace switcher.</li>" +
      "<li><b>headerLights</b> (SVG + CSS, <b>S</b>): Abstract tricolour silk-thread swag along the header bottom (&ge;820px) punctuated with miniature marigold buds and mango leaves.</li>" +
      "<li><b>greeting</b> (SVG + CSS, <b>S</b>): Theme-aware card (<code>var(--bg-surface)</code>) with a warm marigold-brass top hairline, marigold emblem, scalloped toran motif, and accessible dismiss button.</li>" +
      "</ul>" +
      "<p><b>Dark mode &amp; reduced motion:</b> The greeting banner derives its surface from <code>--bg-surface</code> and switches the bold heading highlight from burnt saffron (<code>#C25100</code>) in light mode to warm amber (<code>#FFB35C</code>) in dark mode for strong contrast. Under <code>prefers-reduced-motion</code> and <code>[data-motion=\"reduce\"]</code>, motes hide and sway/shimmer animations stop.</p>" +
      "<p><b>Colours:</b> Saffron marigold (<code>#FF9933</code>, <code>#D96200</code>), turmeric gold (<code>#FFC42E</code>), India green mango leaf (<code>#138808</code>), jasmine ivory (<code>#FFFDF7</code>), brass (<code>#D9A434</code>).</p>",

    mount: function (slots, ctx) {
      if (slots.public) mountPublic(slots.public, ctx);
      if (slots.headerLantern) mountHeaderLantern(slots.headerLantern);
      if (slots.headerLights) mountHeaderLights(slots.headerLights);
      if (slots.greeting) mountGreeting(slots.greeting, ctx);
    },
  };
})();
