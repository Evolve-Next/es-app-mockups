/* Christmas · A · "First snow": snowfall over the hero, warm fairy lights down the seam and under the header,
   a glass bauble in the header and a pine-green greeting with a short snow flurry. Plain script, no build. */
(function () {
  "use strict";

  var P = "xmas-a-";

  // Same seed, same flakes and bulbs on every load (StringLights does the same in React)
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

  /* ── Fairy lights: a port of StringLights with a "fairy" bulb (tiny warm bead + wide halo) mixed with a few
        coloured glass drops. Redrawn only when the box resizes; all motion is CSS. ───────────────────── */
  var WARM = "#FFE9B8";
  var LIGHT_COLORS = [WARM, "#E5343F", WARM, "#FFC54D", WARM, "#3FB97A"];

  function bulbSvg(color, uid, idx) {
    var halo = '<circle class="' + P + 'halo" cy="7" r="14" fill="url(#' + uid + "h" + idx + ')"/>';
    if (color === WARM) {
      // Fairy bead: a thread-thin cap and a bright pearl
      return halo +
        '<rect x="-1" y="0" width="2" height="2.6" rx=".6" fill="#5a4632"/>' +
        '<circle class="' + P + 'glass" cy="6.4" r="3.8" fill="' + color + '" stroke="rgba(150,110,40,.35)" stroke-width=".4"/>' +
        '<circle cx="-1" cy="5.2" r=".9" fill="#fff" opacity=".9"/>';
    }
    return halo +
      '<rect x="-1.9" y="-.5" width="3.8" height="4" rx="1" fill="#3d332b"/>' +
      '<path class="' + P + 'glass" d="M0 3.2 C3.6 4 4.3 9.5 0 14.5 C-4.3 9.5 -3.6 4 0 3.2Z" fill="' + color +
      '" stroke="rgba(60,20,20,.25)" stroke-width=".5"/>' +
      '<ellipse cx="-1.1" cy="7.2" rx=".9" ry="2" fill="#fff" opacity=".7"/>';
  }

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
          var tilt = (rnd() - 0.5) * (H ? 24 : 30) + (H ? 0 : 12);
          // Only every third bulb twinkles (its glass, not its halo): ~1 animation per 3 bulbs
          bulbs += '<g' + (n % 3 === 0 ? ' class="' + P + 'tw"' : "") + ' transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + tilt.toFixed(1) + ") scale(" + o.scale +
            ')" style="--tw:' + (2.4 + rnd() * 2.8).toFixed(2) + "s;--td:" + (-rnd() * 5).toFixed(2) + 's">' +
            bulbSvg(LIGHT_COLORS[ci], uid, ci) + "</g>";
          n++;
        }
      }
      var defs = LIGHT_COLORS.map(function (col, k) {
        var warm = col === WARM;
        return '<radialGradient id="' + uid + "h" + k + '"><stop offset="0" stop-color="' + col + '" stop-opacity="' + (warm ? 1 : 0.9) +
          '"/><stop offset=".3" stop-color="' + col + '" stop-opacity="' + (warm ? 0.5 : 0.4) + '"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></radialGradient>';
      }).join("");
      box.innerHTML = '<svg width="' + w + '" height="' + h + '" focusable="false" aria-hidden="true"><defs>' + defs + "</defs>" +
        '<path class="' + P + 'wire" d="' + d + '"/><path class="' + P + 'wire" d="' + d + '" transform="translate(.6 .6)" opacity=".45"/>' +
        bulbs + "</svg>";
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }

  /* ── Snow: CSS-only flakes in three depths. Each flake falls the height of its layer (container units) and
        sways on an inner element. Reduced motion freezes them where they are, so the scene still reads as snow. ── */
  function snow(parent, count, seed, cls) {
    var layer = el("div", P + "snow " + (cls || ""), parent);
    var rnd = seeded(seed);
    for (var i = 0; i < count; i++) {
      var r = rnd();
      var depth = r < 0.12 ? "near" : r < 0.55 ? "mid" : "far";
      var size = depth === "near" ? 12 + rnd() * 10 : depth === "mid" ? 3.6 + rnd() * 2.8 : 2 + rnd() * 1.8;
      var dur = depth === "near" ? 9 + rnd() * 4 : depth === "mid" ? 13 + rnd() * 5 : 18 + rnd() * 8;
      var flake = el("i", P + "flake " + P + depth, layer);
      vars(flake, {
        x: (rnd() * 100).toFixed(2) + "%",
        // Big near-lens flakes stay out of the lower band where the tagline sits (they fade out by 70% height)
        y: (rnd() * (depth === "near" ? 50 : 96)).toFixed(2) + "%",
        s: size.toFixed(1) + "px",
        dur: dur.toFixed(1) + "s",
        delay: (-rnd() * dur).toFixed(1) + "s",
        dx: ((rnd() - 0.5) * 70).toFixed(0) + "px",
        sw: (2.6 + rnd() * 2.4).toFixed(1) + "s",
        o: (depth === "near" ? 0.4 + rnd() * 0.2 : depth === "mid" ? 0.85 + rnd() * 0.15 : 0.6 + rnd() * 0.3).toFixed(2),
      });
      el("b", "", flake);
    }
    return layer;
  }

  /* ── A six-armed crystal, drawn as one path so it can be stroked in with pathLength ── */
  function crystalPath(r) {
    var d = "";
    for (var a = 0; a < 6; a++) {
      var ang = (a * Math.PI) / 3 - Math.PI / 2;
      var cos = Math.cos(ang), sin = Math.sin(ang);
      var pt = function (along, side) {
        return (along * cos - side * sin).toFixed(2) + " " + (along * sin + side * cos).toFixed(2);
      };
      d += "M0 0L" + pt(r, 0);
      d += "M" + pt(r * 0.42, 0) + "L" + pt(r * 0.62, r * 0.2) + "M" + pt(r * 0.42, 0) + "L" + pt(r * 0.62, -r * 0.2);
      d += "M" + pt(r * 0.68, 0) + "L" + pt(r * 0.84, r * 0.14) + "M" + pt(r * 0.68, 0) + "L" + pt(r * 0.84, -r * 0.14);
    }
    return d;
  }

  var BAUBLE =
    '<svg class="' + P + 'bauble" viewBox="0 0 26 46" width="26" height="46" focusable="false" aria-hidden="true">' +
    "<defs>" +
    '<radialGradient id="xmas-a-bg" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#FF7A7F"/><stop offset=".42" stop-color="#C8172C"/><stop offset="1" stop-color="#5E0814"/></radialGradient>' +
    '<linearGradient id="xmas-a-cap" x1="0" x2="1"><stop offset="0" stop-color="#9C7424"/><stop offset=".45" stop-color="#F3D27A"/><stop offset="1" stop-color="#8A6418"/></linearGradient>' +
    "</defs>" +
    '<path class="' + P + 'thread" d="M13 0V21"/>' +
    '<circle cx="13" cy="21.8" r="1.5" fill="none" stroke="#C9A24B" stroke-width=".9"/>' +
    '<rect x="10.2" y="23" width="5.6" height="3.6" rx=".9" fill="url(#xmas-a-cap)"/>' +
    '<circle cx="13" cy="35.4" r="9.4" fill="url(#xmas-a-bg)"/>' +
    '<path d="M3.9 33.4Q13 37.6 22.1 33.4" fill="none" stroke="#E9C66B" stroke-width=".8" opacity=".9"/>' +
    '<path d="M4.6 37.8Q13 41.4 21.4 37.8" fill="none" stroke="#E9C66B" stroke-width=".5" opacity=".6"/>' +
    '<g fill="#F6DD95"><circle cx="8" cy="35.2" r=".6"/><circle cx="13" cy="36.1" r=".7"/><circle cx="18" cy="35.2" r=".6"/></g>' +
    '<ellipse cx="9.4" cy="31.2" rx="2.4" ry="1.3" fill="#fff" opacity=".55" transform="rotate(-32 9.4 31.2)"/>' +
    '<circle class="' + P + 'glint" cx="17.6" cy="39.4" r=".9" fill="#fff"/>' +
    "</svg>";

  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  window.FestiveDecor = {
    notes:
      "<h3>Christmas · A · First snow</h3>" +
      "<p>A quiet winter evening rather than a party: soft snow over the photo, warm fairy lights where the photo meets the form, one glass bauble in the header. Secular, no religious imagery. Colours: deep red <code>#C8172C</code>, pine <code>#174A37</code>, gold <code>#E9C66B</code>, warm white <code>#FFE9B8</code>, snow white.</p>" +
      "<ul>" +
      "<li><b>Public · snowfall</b> (CSS-only, <b>S</b>): ~84 seeded flakes in three depths (far specks, mid flakes, a few big soft bokeh flakes near the lens), each a <code>div</code> with CSS vars; the big near-lens flakes fade out by 70% of the height so they never cross the tagline; falling via <code>translate</code> in container units so they span any hero height. A cool dusk wash and a warm glow where the lights hang. Reduced motion: flakes freeze in place, so it still reads as a snowy scene. Dark mode: unchanged (it sits on the photo). No cursor effect: the snow is the motion, a cursor trail would compete with it.</li>" +
      "<li><b>Public · seam fairy lights</b> (reused <code>StringLights</code> + a new <code>fairy</code> bulb, <b>S</b>): mostly tiny warm-white pearls with every other bulb a red, gold or pine glass drop. Under 900px the same wire runs across the top of the form (<code>onLight</code>). Only every third bulb twinkles (glass only, halos static), so a full-width wire costs ~1 CSS animation per 3 bulbs. Reduced motion: no twinkle, bulbs stay lit.</li>" +
      "<li><b>Header · glass bauble</b> (SVG, <b>S</b>): hangs on a gold thread from the top of the header and sways ±3°, with a glint that catches every few seconds. Dark mode: a faint red glow so it doesn't sink into the dark header. Reduced motion: still.</li>" +
      "<li><b>Header · fairy lights</b> (reused <code>StringLights</code>, <b>S</b>): the same warm palette, pinned every 60px along the header's bottom edge, ≤14px deep, ≥820px only.</li>" +
      "<li><b>Greeting</b> (reuses the Diwali card layout, new SVG crystal + CSS flurry, <b>M</b>): pine-green velvet card with a gold foil hairline, a crystal motif, a large crystal drawn in on the right, and a two-pass snow flurry inside the card the first time it shows (stops on its own, no canvas). Already dark, so it reads the same in dark mode (shadow dropped). Reduced motion: no entrance, no flurry, crystal shown fully drawn.</li>" +
      "</ul>" +
      "<p><b>Mockup vs React:</b> here the flurry plays on every load and Dismiss lasts only for the page view, so reviewers always see it. In React, dismiss persists in localStorage for the season and the flurry plays once per session, as Diwali does.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      /* ── Public ── */
      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "hero" + still, hero);
          el("div", P + "wash", scene);
          snow(scene, 84, 7);
        }
        var seam = el("div", P + "lights " + P + "seam" + still, slots.public);
        stringLights(seam, { dir: "v", spacing: 84, sag: 14, perSwag: 2, scale: 1.6, seed: 3 });
        var top = el("div", P + "lights " + P + "on-light " + P + "mobile" + still, slots.public);
        stringLights(top, { dir: "h", spacing: 56, sag: 8, perSwag: 3, scale: 1.05, seed: 5 });
      }

      /* ── Header ── */
      if (slots.headerLantern) {
        var hang = el("span", P + "hang" + still, slots.headerLantern, BAUBLE);
        hang.setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) {
        var hl = el("div", P + "lights " + P + "on-light " + P + "header" + still, slots.headerLights);
        stringLights(hl, { dir: "h", spacing: 60, sag: 6, perSwag: 3, scale: 0.72, seed: 9 });
      }

      /* ── Greeting ── */
      if (slots.greeting) {
        var card = el("div", P + "greeting" + still, slots.greeting);
        card.setAttribute("role", "status");
        // Two passes of snow inside the card, then the layer is removed: nothing keeps running
        if (!ctx.reducedMotion) {
          var flurry = snow(card, 18, 21, P + "flurry");
          setTimeout(function () { flurry.remove(); }, 20000);
        }
        el("span", P + "g-icon", card,
          '<svg viewBox="-12 -12 24 24" width="26" height="26" aria-hidden="true" focusable="false"><path d="' + crystalPath(10.5) +
          '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle r="1.6" fill="currentColor"/></svg>');
        el("p", P + "g-text", card,
          "<b>Merry Christmas, " + escapeHtml(ctx.name) + "!</b> Wishing you a cosy season, happy customers and a calm end to a busy year.");
        el("span", P + "g-motif", card,
          '<svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><path pathLength="1" d="' + crystalPath(11) + '"/></svg>');
        el("span", P + "g-motif " + P + "g-motif2", card,
          '<svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><path pathLength="1" d="' + crystalPath(11) + '"/></svg>');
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
