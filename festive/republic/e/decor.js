/* Republic Day · E · "Kolam at dawn": the lead idea (tricolour rangoli and kolam) kept dignified. A kolam is a
   lattice of looping lines drawn around a grid of dots, so the whole set is built from one move: a ring around a dot.
   Saffron and green rings alternate on a checkerboard, white is the dots. No flag, no emblem, no chakra, and the three
   colours never appear as stacked stripes. Plain script, no build. */
(function () {
  "use strict";

  var P = "rep-e-";
  var SAFFRON = "#FF9933";
  var GREEN = "#138808";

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

  /* ── The kolam lattice: a ring of radius d/√2 around every dot of a square grid. Neighbouring rings cross
        at the centre of each grid cell, which is where the small white diamonds go. Rings are saffron and green
        on a checkerboard. The patch is drawn from its corner outwards, once. ──────────────────────────── */
  function lattice(n, d, opts) {
    var r = d / Math.SQRT2;
    var pad = d * 0.5;
    var size = (n - 1) * d + pad * 2;
    var rings = "";
    var dots = "";
    var diamonds = "";
    var i, j;
    for (j = 0; j < n; j++) {
      for (i = 0; i < n; i++) {
        var cx = pad + i * d;
        var cy = pad + j * d;
        // distance from the top-right corner decides when it is drawn
        var k = (n - 1 - i) + j;
        var delay = (opts.delay + k * 0.13).toFixed(2);
        var colour = (i + j) % 2 === 0 ? SAFFRON : GREEN;
        rings += '<circle class="' + P + 'ring" style="--dl:' + delay + 's" pathLength="1" cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(2) +
          '" stroke="' + colour + '"/>';
        dots += '<circle class="' + P + 'dot" style="--dl:' + (parseFloat(delay) + 0.35).toFixed(2) + 's" cx="' + cx + '" cy="' + cy + '" r="' + opts.dotR + '"/>';
        if (i < n - 1 && j < n - 1) {
          var mx = cx + d / 2;
          var my = cy + d / 2;
          diamonds += '<path class="' + P + 'dot ' + P + 'dia" style="--dl:' + (parseFloat(delay) + 0.5).toFixed(2) + 's" d="M' + mx + " " + (my - opts.diaR) +
            "L" + (mx + opts.diaR) + " " + my + "L" + mx + " " + (my + opts.diaR) + "L" + (mx - opts.diaR) + " " + my + 'Z"/>';
        }
      }
    }
    return '<svg class="' + opts.cls + '" viewBox="0 0 ' + size + " " + size + '" focusable="false" aria-hidden="true">' +
      '<g class="' + P + 'rings">' + rings + "</g>" + diamonds + dots + "</svg>";
  }

  /* ── A border motif: a quatrefoil of four small rings with a white dot at its heart. Saffron and green
        alternate along the line; a small navy dot sits between them. ───────────────────────────────── */
  function border(box, o) {
    var last = "";
    function draw() {
      var w = Math.round(box.clientWidth);
      var h = Math.round(box.clientHeight);
      var key = w + "x" + h;
      if (key === last) return;
      last = key;
      if (!w || !h) { box.innerHTML = ""; return; }
      var H = o.dir === "h";
      var len = H ? w : h;
      var n = Math.max(2, Math.floor(len / o.pitch));
      var step = len / n;
      var mid = H ? o.base : w / 2;
      var r = o.r;
      var c = r * 0.74;
      var items = "";
      var line = H ? "M0 " + mid + "L" + w + " " + mid : "M" + mid + " 0L" + mid + " " + h;
      for (var i = 0; i < n; i++) {
        var p = (i + 0.5) * step;
        var x = H ? p : mid;
        var y = H ? mid : p;
        var col = i % 2 === 0 ? SAFFRON : GREEN;
        var ring = [[c, 0], [-c, 0], [0, c], [0, -c]].map(function (v) {
          return '<circle cx="' + (x + v[0]).toFixed(1) + '" cy="' + (y + v[1]).toFixed(1) + '" r="' + r + '" stroke="' + col + '"/>';
        }).join("");
        var bx = H ? p + step / 2 : mid;
        var by = H ? mid : p + step / 2;
        items += '<g class="' + P + 'm" style="--i:' + i + '">' + ring +
          '<circle class="' + P + 'wdot" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.3"/></g>' +
          (i < n - 1 ? '<circle class="' + P + 'ndot" cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="1.2"/>' : "");
      }
      box.innerHTML = '<svg width="' + w + '" height="' + h + '" focusable="false" aria-hidden="true">' +
        '<path class="' + P + 'line" d="' + line + '"/>' + items + "</svg>";
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }

  /* ── Header rosette: a quatrefoil of saffron rings, four green rings on the diagonals, a white heart (no navy) ── */
  function rosette(cls) {
    var rs = [[5.4, 0], [-5.4, 0], [0, 5.4], [0, -5.4]].map(function (v) {
      return '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="7.6" stroke="' + SAFFRON + '"/>';
    }).join("");
    var gs = [[7.8, 7.8], [-7.8, 7.8], [7.8, -7.8], [-7.8, -7.8]].map(function (v) {
      return '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="3.4" stroke="' + GREEN + '"/>';
    }).join("");
    return '<svg class="' + cls + '" viewBox="-17 -17 34 34" width="34" height="34" focusable="false" aria-hidden="true">' +
      '<g class="' + P + 'ros" fill="none" stroke-width="1.5">' + rs + gs + "</g>" +
      '<circle class="' + P + 'wdot" r="2.6"/></svg>';
  }

  window.FestiveDecor = {
    notes:
      "<h3>Republic Day · E · Kolam at dawn</h3>" +
      "<p>The lead idea (tricolour rangoli and kolam) kept quiet and dignified. A kolam is a lattice of loops drawn around a grid of dots, so every piece below is built from one move: a ring around a dot. It is made by hand each morning in front of Indian homes, which gives it the right register for a respectful day, and it is a pattern, not an emblem. Colours: saffron <code>#FF9933</code> rings, white dots, India green <code>#138808</code> rings, navy <code>#000080</code> for tiny accents only.</p>" +
      "<p><b>Flag Code and emblem check.</b> No flag, no bunting, no ribbon in saffron-white-green order, no Ashoka Chakra and nothing wheel- or roundel-like (no concentric rings of the three colours), no State Emblem. Saffron and green alternate as a checkerboard of rings, so the three colours are never stacked as stripes or concentric rings; white only ever appears as dots, and there is no navy centre anywhere (navy is only the tiny dots between border motifs). Nothing moves except a one-off draw-in.</p>" +
      "<ul>" +
      "<li><b>Public · dawn + kolam corner</b> (inline SVG with a CSS draw-in, <b>M</b>): a 10×10 lattice of rings (100 circles, 100 dots, 81 cell-centre diamonds) in the hero's top-right corner, drawn outward from the corner over ~4s and then still. It fades out toward the centre with a radial mask so the photo and the tagline stay clean. A warm saffron dawn glow behind it and a deep-indigo wash for legibility. Reduced motion: drawn, no animation. Dark mode: unchanged (the photo is under the wash). No fireworks and no cursor effect, on purpose.</li>" +
      "<li><b>Public · seam border</b> (SVG, new small cousin of <code>StringLights</code>, <b>S</b>): a vertical row of quatrefoil motifs, saffron and green alternating, white hearts, small navy dots between; ≤12px into the form panel. White parts get a thin navy hairline on the light panel so they don't vanish, and none on the dark panel. Under 900px it becomes a short border across the top of the form. Reduced motion: drawn, still.</li>" +
      "<li><b>Header · rosette</b> (SVG, <b>S</b>): a small quatrefoil with four green accents and a white heart, in the lantern slot. Static after a 0.6s fade-in. Same behaviour in dark mode (the white heart loses its hairline).</li>" +
      "<li><b>Header · kolam edge</b> (SVG, <b>S</b>): the same motif repeated along the header's bottom edge, motifs pop in left to right once (≈1.5s). ≤16px, tablet and up. Reduced motion: still.</li>" +
      "<li><b>Greeting</b> (reuses the Diwali card layout, SVG kolam patch, <b>M</b>): a calm surface card in the product's own tokens (no dark hero card), a saffron whisper at the right, the rosette on the left and a small 4×4 kolam patch on the right whose rings alternate saffron and green around grey dots, drawn once. It is the same motif as the hero lattice, deliberately: an earlier eight-petal rangoli with saffron, white and green rings around a navy centre read as a tricolour rosette (and as an air-force roundel), so it was replaced; there are no concentric colour rings and no navy centre anywhere. Copy: the Constitution and serving your community, not preachy. Reduced motion: drawn, still. Light and dark through the tokens.</li>" +
      "</ul>" +
      "<p><b>Mockup vs React:</b> Dismiss lasts for the page view here; in React it persists for the season, as Diwali does.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      /* ── Public ── */
      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "hero" + still, hero);
          el("div", P + "wash", scene);
          var patch = el("div", P + "patch", scene, lattice(10, 62, { cls: P + "lattice", delay: 0.4, dotR: 2.4, diaR: 2.6 }));
          patch.setAttribute("aria-hidden", "true");
        }
        var seam = el("div", P + "seam" + still, slots.public);
        border(seam, { dir: "v", pitch: 46, r: 5.8 });
        var top = slots.public.querySelector('[data-area="mobile-top"]');
        if (top) {
          var strip = el("div", P + "strip" + still, top);
          border(strip, { dir: "h", pitch: 44, r: 5.2, base: 11 });
        }
      }

      /* ── Header ── */
      if (slots.headerLantern) {
        var hang = el("span", P + "hang" + still, slots.headerLantern, rosette(P + "rosette"));
        hang.setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) {
        var hl = el("div", P + "hl" + still, slots.headerLights);
        border(hl, { dir: "h", pitch: 40, r: 4.4, base: 8 });
      }

      /* ── Greeting ── */
      if (slots.greeting) {
        var card = el("div", P + "greeting" + still, slots.greeting);
        card.setAttribute("role", "status");
        el("span", P + "g-icon", card, rosette(P + "g-rosette")).setAttribute("aria-hidden", "true");
        el("p", P + "g-text", card,
          "<b>Happy Republic Day, " + escapeHtml(ctx.name) + "!</b> " +
          "<span>The Constitution gave us the freedom to build something of our own. Thank you for serving your community.</span>");
        el("span", P + "g-motif", card, lattice(4, 22, { cls: P + "g-lattice", delay: 0.3, dotR: 1.5, diaR: 1.5 })).setAttribute("aria-hidden", "true");
        var close = el("button", P + "g-close", card, CLOSE_SVG);
        close.type = "button";
        close.setAttribute("aria-label", "Dismiss");
        close.addEventListener("click", function () {
          card.classList.add(P + "leaving");
          setTimeout(function () { card.remove(); }, ctx.reducedMotion ? 0 : 220);
        });
      }
    },
  };
})();
