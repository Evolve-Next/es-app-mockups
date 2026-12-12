/* Christmas · E · "Northern lights": a winter-night sky instead of a decorated room. Slow aurora curtains and
   starlight over the hero, a constellation drawn in the shape of a tree, a thread of stars along the seam, one
   star in the header and a hairline of aurora under it. Plain script, no build. */
(function () {
  "use strict";

  var P = "xmas-e-";
  var uidN = 0;

  // Same seed, same sky on every load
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

  function vars(node, map) {
    for (var k in map) node.style.setProperty("--" + k, map[k]);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  var GOLD = "#F3C85C";
  var MINT = "#7DE8B5";
  var RED = "#E5565F";
  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  /* A four-point star with concave sides, as one path */
  function sparklePath(r) {
    return "M0 " + -r + "Q0 0 " + r + " 0Q0 0 0 " + r + "Q0 0 " + -r + " 0Q0 0 0 " + -r + "Z";
  }

  function sparkleSvg(r, fill, stroke, cls) {
    var box = r + 1;
    return '<svg class="' + cls + '" viewBox="' + -box + " " + -box + " " + box * 2 + " " + box * 2 + '" width="' + box * 2 +
      '" height="' + box * 2 + '" focusable="false" aria-hidden="true"><path d="' + sparklePath(r) + '" fill="' + fill + '"' +
      (stroke ? ' stroke="' + stroke + '" stroke-width=".6" stroke-linejoin="round"' : "") + "/></svg>";
  }

  /* ── Aurora: three curtains. Each is a soft band whose bright lower edge is wavy, with rays rising from it.
        Blurred once in SVG; only the whole layer's transform and opacity animate (compositor only). ───────── */
  function curtain(seed, c1, c2, base, amp, rayMax) {
    var rnd = seeded(seed);
    var uid = P + "c" + ++uidN;
    var W = 800;
    var H = 300;
    var ph1 = rnd() * 6.28;
    var ph2 = rnd() * 6.28;
    function edge(x) {
      return base + Math.sin(x / 130 + ph1) * amp + Math.sin(x / 57 + ph2) * amp * 0.35;
    }
    var d = "M0 0";
    var x;
    for (x = 0; x <= W; x += 20) d += "L" + x + " " + edge(x).toFixed(1);
    d += "L" + W + " 0Z";
    var rays = "";
    for (x = 6; x < W; x += 9 + rnd() * 6) {
      var y = edge(x);
      var len = 40 + rnd() * rayMax;
      var env = Math.sin((x / W) * Math.PI);
      rays += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + (y + 4).toFixed(1) + '" y2="' + (y - len * (0.5 + env)).toFixed(1) +
        '" stroke-opacity="' + (0.22 + rnd() * 0.3 * env).toFixed(2) + '"/>';
    }
    return '<svg class="' + P + 'curtain" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" focusable="false" aria-hidden="true">' +
      "<defs>" +
      '<linearGradient id="' + uid + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '" stop-opacity="0"/><stop offset=".7" stop-color="' + c1 +
      '" stop-opacity=".14"/><stop offset="1" stop-color="' + c2 + '" stop-opacity=".32"/></linearGradient>' +
      '<linearGradient id="' + uid + 'r" gradientUnits="userSpaceOnUse" x1="0" y1="' + (base + amp + 10) + '" x2="0" y2="0"><stop offset="0" stop-color="' + c2 +
      '" stop-opacity=".9"/><stop offset=".6" stop-color="' + c1 + '" stop-opacity=".35"/><stop offset="1" stop-color="' + c1 + '" stop-opacity="0"/></linearGradient>' +
      '<filter id="' + uid + 'b" x="-15%" y="-40%" width="130%" height="190%"><feGaussianBlur stdDeviation="13 10"/></filter>' +
      "</defs>" +
      '<g filter="url(#' + uid + 'b)"><path d="' + d + '" fill="url(#' + uid + 'f)"/>' +
      '<g stroke="url(#' + uid + 'r)" stroke-width="9" stroke-linecap="round">' + rays + "</g></g></svg>";
  }

  function aurora(parent) {
    var wrap = el("div", P + "aurora", parent);
    var a = el("div", P + "layer " + P + "l1", wrap, curtain(11, "#38D69C", "#B4FFDC", 150, 24, 100));
    var b = el("div", P + "layer " + P + "l2", wrap, curtain(23, "#27B59A", "#7DF2E0", 172, 20, 80));
    var c = el("div", P + "layer " + P + "l3", wrap, curtain(37, "#B13A55", "#F0707C", 190, 10, 30));
    return [a, b, c];
  }

  /* ── Stars: small twinkling points and a few four-point sparkles in the upper part of the sky ───── */
  function stars(parent, count, seed, maxTop) {
    var rnd = seeded(seed);
    var layer = el("div", P + "stars", parent);
    for (var i = 0; i < count; i++) {
      var s = el("i", P + "star", layer);
      var big = rnd() < 0.14;
      vars(s, {
        x: (rnd() * 100).toFixed(2) + "%",
        y: (Math.pow(rnd(), 1.15) * maxTop).toFixed(2) + "%",
        s: (big ? 3 + rnd() * 1.4 : 1.2 + rnd() * 1.4).toFixed(1) + "px",
        o: (0.55 + rnd() * 0.45).toFixed(2),
        t: (2.6 + rnd() * 3.6).toFixed(1) + "s",
        d: (-rnd() * 6).toFixed(1) + "s",
      });
    }
    for (var j = 0; j < 9; j++) {
      var r = 5 + rnd() * 4;
      var sp = el("span", P + "sparkle", layer, sparkleSvg(r, "#FFF6DC", "", ""));
      vars(sp, {
        x: (4 + rnd() * 92).toFixed(1) + "%",
        y: (rnd() * maxTop).toFixed(1) + "%",
        t: (3.4 + rnd() * 3).toFixed(1) + "s",
        d: (-rnd() * 6).toFixed(1) + "s",
      });
    }
    return layer;
  }

  /* ── Constellation tree: a fir drawn as a star chart. Gold lines draw in once; nodes are stars (a few red,
        a few gold, the rest white) and the top star is the brightest. ──────────────────────────────── */
  var TREE_OUTLINE = "M100 10L136 84L118 84L156 148L130 148L178 216L112 216L112 242L88 242L88 216L22 216L70 148L44 148L82 84L64 84Z";
  var TREE_SPINE = "M100 10V216";
  var TREE_NODES = [
    [136, 84, RED, 2.6], [156, 148, GOLD, 2.6], [178, 216, "#fff", 2.6], [112, 242, "#fff", 2], [88, 242, "#fff", 2],
    [22, 216, GOLD, 2.6], [70, 148, RED, 2.6], [44, 148, "#fff", 2], [82, 84, GOLD, 2.6], [64, 84, "#fff", 2],
    [118, 84, "#fff", 1.8], [130, 148, "#fff", 1.8], [100, 84, "#fff", 1.6], [100, 148, RED, 1.9], [100, 216, "#fff", 1.6],
  ];

  function tree(cls, o) {
    var uid = P + "t" + ++uidN;
    var nodes = TREE_NODES.map(function (n, i) {
      return '<g class="' + P + 'node" style="--td:' + (-((i * 0.83) % 5)).toFixed(2) + "s;--tt:" + (3 + (i % 4) * 0.7).toFixed(1) + 's" transform="translate(' + n[0] + " " + n[1] + ')">' +
        '<circle r="' + (n[3] * 3.4).toFixed(1) + '" fill="url(#' + uid + 'h)" opacity=".5"/>' +
        '<circle r="' + n[3] + '" fill="' + n[2] + '"/></g>';
    }).join("");
    return '<svg class="' + cls + '" viewBox="0 0 200 256" focusable="false" aria-hidden="true">' +
      '<defs><radialGradient id="' + uid + 'h"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<g class="' + P + 'lines" fill="none" stroke="' + (o && o.line ? o.line : GOLD) + '" stroke-linejoin="round" stroke-linecap="round">' +
      '<path class="' + P + "draw " + P + 'draw1" pathLength="1" d="' + TREE_OUTLINE + '"/>' +
      '<path class="' + P + "draw " + P + 'draw2" pathLength="1" d="' + TREE_SPINE + '"/></g>' +
      nodes +
      '<g class="' + P + 'top" transform="translate(100 10)"><circle r="22" fill="url(#' + uid + 'h)" opacity=".55"/>' +
      '<path d="' + sparklePath(15) + '" fill="#FFF3CF"/><path d="' + sparklePath(9) + '" fill="#FFF3CF" transform="rotate(45)"/><circle r="2.4" fill="#fff"/></g></svg>';
  }

  /* ── Seam: a thread of stars. Redrawn only when the box resizes; the twinkle is CSS. ───────────── */
  function starThread(box, o) {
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
      var n = Math.max(2, Math.round(len / o.spacing));
      var step = len / n;
      var mid = H ? 7 : w / 2;
      var line = H ? "M0 " + mid + "L" + w + " " + mid : "M" + mid + " 0L" + mid + " " + h;
      var items = "";
      var uid = P + "s" + ++uidN;
      for (var i = 0; i < n; i++) {
        var pos = (i + 0.5) * step + (rnd() - 0.5) * step * 0.3;
        var kind = rnd();
        var colour = kind < 0.46 ? GOLD : kind < 0.72 ? "#FFF3D0" : kind < 0.88 ? MINT : RED;
        var r = (o.big ? 7.5 : 4.5) + rnd() * (o.big ? 4.5 : 2.5);
        var drop = H ? 6 + (i % 3) * 5 : (rnd() < 0.5 ? -1 : 1) * (3 + rnd() * 4);
        var tw = "--td:" + (-rnd() * 5).toFixed(2) + "s;--tt:" + (2.8 + rnd() * 2.6).toFixed(2) + "s";
        var cx = H ? pos : mid + drop;
        var cy = H ? mid + drop + r : pos;
        if (H) items += '<path d="M' + pos.toFixed(1) + " " + mid + "L" + pos.toFixed(1) + " " + (mid + drop).toFixed(1) + '" class="' + P + 'drop"/>';
        items += '<g class="' + P + 'tw" style="' + tw + '" transform="translate(' + cx.toFixed(1) + " " + cy.toFixed(1) + ')">' +
          '<path d="' + sparklePath(r) + '" fill="' + colour + '" stroke="#9A6F1E" stroke-opacity=".55" stroke-width=".6" stroke-linejoin="round"/></g>';
        // A bead between stars
        var bp = pos + step / 2;
        if (bp < len) items += '<circle class="' + P + 'bead" cx="' + (H ? bp.toFixed(1) : mid) + '" cy="' + (H ? mid : bp.toFixed(1)) + '" r="1.3"/>';
      }
      box.innerHTML = '<svg width="' + w + '" height="' + h + '" focusable="false" aria-hidden="true" data-u="' + uid + '">' +
        '<path class="' + P + 'thread" d="' + line + '"/>' + items + "</svg>";
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }

  /* ── Header: an aurora hairline with a few stars hanging under it ──────────────────────────────── */
  function headerSky(box, still) {
    el("div", P + "hl-glow", box, '<i></i>');
    el("div", P + "hl-line", box, "<i></i>");
    var rnd = seeded(41);
    var row = el("div", P + "hl-stars", box);
    for (var i = 0; i < 11; i++) {
      var x = 3 + i * 9 + rnd() * 5;
      var s = el("span", P + "hl-star", row, sparkleSvg(3 + rnd() * 1.6, i % 4 === 0 ? RED : i % 3 === 0 ? MINT : GOLD, "", ""));
      vars(s, { x: x.toFixed(1) + "%", y: (4 + rnd() * 6).toFixed(1) + "px", t: (2.6 + rnd() * 3).toFixed(1) + "s", d: (-rnd() * 5).toFixed(1) + "s" });
    }
    if (still) box.classList.add(P + "still");
  }

  var HSTAR =
    '<svg class="' + P + 'hstar" viewBox="-17 -17 34 34" width="34" height="34" focusable="false" aria-hidden="true">' +
    "<defs>" +
    '<radialGradient id="xmas-e-hg"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset=".35" stop-color="#F3C85C" stop-opacity=".35"/><stop offset="1" stop-color="#F3C85C" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="xmas-e-hf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#E5A82E"/></linearGradient>' +
    "</defs>" +
    '<circle class="' + P + 'hglow" r="16" fill="url(#xmas-e-hg)"/>' +
    '<g class="' + P + 'hmain"><path d="' + sparklePath(11.5) + '" fill="url(#xmas-e-hf)" stroke="#A6741A" stroke-width=".8" stroke-linejoin="round"/>' +
    '<path d="' + sparklePath(6.4) + '" transform="rotate(45)" fill="#FFF3CF" stroke="#A6741A" stroke-width=".5" stroke-linejoin="round"/><circle r="1.5" fill="#fff"/></g>' +
    '<g class="' + P + 'hsat"><circle class="' + P + 'hs1" cx="11" cy="-9.5" r="1.4" fill="#E5A82E"/><circle class="' + P + 'hs2" cx="-12.5" cy="8" r="1.1" fill="#4BC794"/></g></svg>';

  window.FestiveDecor = {
    notes:
      "<h3>Christmas · E · Northern lights</h3>" +
      "<p>The lead idea (aurora and starlight) taken literally and then pulled toward the product: instead of decorating a room, the screen looks up at a winter sky. Secular, no religious imagery, nothing cluttered near inputs. Colours: night navy <code>#0A1B2E</code>, pine <code>#174A37</code>, aurora mint <code>#7DE8B5</code> with a rose edge <code>#E5565F</code>, gold <code>#F3C85C</code>, snow white. The seam, header star and hairline reuse the same three accents, so the set reads as one sky.</p>" +
      "<ul>" +
      "<li><b>Public · aurora + starlight</b> (SVG + CSS, <b>M</b>): three soft, heavily blurred curtains (mint, teal, a faint rose fringe) kept high in the sky, at about half strength, built as SVG paths with rays and blurred once, then only <code>transform</code> and <code>opacity</code> animate over 20–34s (compositor only, <code>mix-blend-mode: screen</code> on the photo). 70 CSS-twinkling stars and a few four-point sparkles, a cold navy wash at the top so the lights read, and one shooting star that crosses every 18s. Reduced motion: curtains hold still, stars stay lit, no shooting star. Dark mode: unchanged, it sits on the photo.</li>" +
      "<li><b>Public · constellation tree</b> (inline SVG, <b>S</b>): a fir drawn as a star chart in the hero's upper right: gold lines draw in once (4s, <code>pathLength</code>), 15 star nodes twinkle (a few red, a few gold), the top star is the brightest. It replaces the usual tree-with-baubles clip-art and is not a recognisable emblem of any one tradition. Reduced motion: fully drawn, no twinkle.</li>" +
      "<li><b>Public · seam star thread</b> (new, small cousin of <code>StringLights</code>, <b>S</b>): a gold thread with beads and 4-point stars on both sides of the seam (≤14px into the form panel), a dark outline on each star so it reads on white and on the dark panel. Under 900px it becomes a short garland of stars hanging from the top of the form. Reduced motion: no twinkle.</li>" +
      "<li><b>Header · star</b> (SVG + CSS, <b>S</b>): a gold eight-point star with two satellite stars, a slow breathing glow and a glint. Light: dark gold outline so it holds on the white header. Dark: a soft halo. Reduced motion: still.</li>" +
      "<li><b>Header · aurora hairline</b> (CSS, <b>S</b>): a 2px mint-to-gold line on the header's bottom edge, a soft glow beneath that drifts slowly, and 11 tiny stars hanging ≤12px. Tablet and up only (the slot is hidden below 820px). Reduced motion: no drift or twinkle.</li>" +
      "<li><b>Greeting</b> (reuses the Diwali card layout, new SVG tree + aurora wisp, <b>M</b>): a night-sky card (navy to pine) with a gold hairline, the constellation tree as the motif and a drifting aurora wisp behind the text. No fireworks, no flurry, so nothing needs a canvas. Always dark, so it reads the same in dark mode. Reduced motion: tree fully drawn, wisp still.</li>" +
      "</ul>" +
      "<p><b>Mockup vs React:</b> Dismiss here lasts for the page view; in React it persists in localStorage for the season, as Diwali does. No cursor effect: the sky is the motion.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      /* ── Public ── */
      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "hero" + still, hero);
          el("div", P + "wash", scene);
          aurora(scene);
          stars(scene, 70, 5, 58);
          if (!ctx.reducedMotion) el("i", P + "shoot", scene);
          var t = el("div", P + "tree", scene, tree(P + "tree-svg"));
          t.setAttribute("aria-hidden", "true");
        }
        var seam = el("div", P + "seam" + still, slots.public);
        starThread(seam, { dir: "v", spacing: 74, seed: 8, big: true });
        var top = slots.public.querySelector('[data-area="mobile-top"]');
        if (top) {
          var garland = el("div", P + "garland" + still, top);
          starThread(garland, { dir: "h", spacing: 46, seed: 12, big: false });
        }
      }

      /* ── Header ── */
      if (slots.headerLantern) {
        var hang = el("span", P + "hang" + still, slots.headerLantern, HSTAR);
        hang.setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) {
        var hl = el("div", P + "hl" + still, slots.headerLights);
        headerSky(hl, false);
      }

      /* ── Greeting ── */
      if (slots.greeting) {
        var card = el("div", P + "greeting" + still, slots.greeting);
        card.setAttribute("role", "status");
        el("div", P + "g-sky", card, '<div class="' + P + 'g-wisp">' + curtain(53, "#2FBF8F", "#8DF2C0", 150, 18, 70) + "</div>");
        var g = el("span", P + "g-icon", card, tree(P + "g-tree"));
        g.setAttribute("aria-hidden", "true");
        el("p", P + "g-text", card,
          "<b>Merry Christmas, " + escapeHtml(ctx.name) + "!</b> " +
          "<span>Thank you for a year of great customer conversations. May the break be restful and the new year bright.</span>");
        var m = el("span", P + "g-motif", card, tree(P + "g-tree-big"));
        m.setAttribute("aria-hidden", "true");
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
