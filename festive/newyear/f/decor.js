/* New Year · F · The turn. Three pleated gold paper fans and a brass clock tag at the top right of the hero,
   paper streamers under the header, one fan in the header, and a greeting whose copy follows the date.
   SVG + CSS only: no canvas, no confetti, no cursor effect, and every animation stops under reduced
   motion. Overlays are pointer-events:none; the only control is the greeting's close button. */
(function () {
  "use strict";

  var P = "xfy-";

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

  /* ── Paper fan, drawn as radial pleats so it reads as folded paper, not a balloon ───────────────── */
  var FAN_COLOURS = ["#f0cf7a", "#e8c46a", "#f7e3a6", "#d9b96e"];
  function fanMarkup(cx, cy, r, blades) {
    blades = blades || 9;
    var wedges = "";
    for (var i = 0; i < blades; i++) {
      var a0 = Math.PI + (i / blades) * Math.PI;
      var a1 = Math.PI + ((i + 1) / blades) * Math.PI;
      var x0 = cx + Math.cos(a0) * r;
      var y0 = cy + Math.sin(a0) * r;
      var x1 = cx + Math.cos(a1) * r;
      var y1 = cy + Math.sin(a1) * r;
      wedges += '<path d="M' + cx + " " + cy + "L" + x0.toFixed(1) + " " + y0.toFixed(1) +
        "A" + r + " " + r + " 0 0 1 " + x1.toFixed(1) + " " + y1.toFixed(1) + 'Z" fill="' +
        FAN_COLOURS[i % FAN_COLOURS.length] + '" opacity="' + (0.92 - (i % 2) * 0.12).toFixed(2) + '"/>';
    }
    return '<g>' + wedges +
      '<path d="M' + (cx - r) + " " + cy + "A" + r + " " + r + " 0 0 1 " + (cx + r) + " " + cy +
      '" fill="none" stroke="#a97c25" stroke-width=".9" opacity=".7"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="2.6" fill="#a97c25"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="1.2" fill="#f7e3a6"/></g>';
  }

  function clockTag(cx, cy, r) {
    return '<g transform="translate(' + cx + " " + cy + ')">' +
      '<circle cy="' + (-r - 5) + '" r="2.8" fill="none" stroke="#c9a227" stroke-width="1"/>' +
      '<path d="M0 ' + (-r - 2) + 'V' + (-r + 2) + '" stroke="#c9a227" stroke-width="1"/>' +
      '<circle r="' + r + '" fill="#f6eedc" stroke="#c9a227" stroke-width="1.4"/>' +
      '<circle r="' + (r - 3) + '" fill="none" stroke="#d9b96e" stroke-width=".6" opacity=".7"/>' +
      '<path d="M0 ' + (-r + 5) + 'V0L' + (r - 7) + " " + (r - 10) + '" fill="none" stroke="#1a2450" stroke-width="1.8" stroke-linecap="round"/>' +
      '<circle r="1.7" fill="#1a2450"/>' +
      '</g>';
  }

  /* ── Hero · gold paper fans, a clock tag and paper streamers ─────────────────────────────────────── */
  function dropSvg() {
    return '' +
      '<svg viewBox="0 0 240 430" aria-hidden="true" focusable="false">' +
      '<ellipse cx="128" cy="132" rx="116" ry="118" fill="#e8c46a" opacity=".08"/>' +
      /* streamers from the top edge, kept to four clean curls */
      '<g fill="none" stroke-linecap="round">' +
      '<path class="' + P + 'curl" d="M84 0C74 28 94 48 82 78s-14 44-2 70" stroke="#e8c46a" stroke-width="1.2" opacity=".62"/>' +
      '<path class="' + P + 'curl ' + P + 'curl2" d="M216 0c8 28-10 46 0 74s12 40 2 64" stroke="#e38a7e" stroke-width="1" opacity=".48"/>' +
      '<path class="' + P + 'curl ' + P + 'curl3" d="M46 0c-7 18 9 30 0 50" stroke="#7c8fc9" stroke-width=".9" opacity=".4"/>' +
      '</g>' +
      /* strings and the three fans */
      '<g fill="none" stroke="#d9b96e" stroke-linecap="round" opacity=".6">' +
      '<path d="M128 0v52"/><path d="M54 0v155"/><path d="M204 0v158"/>' +
      '</g>' +
      '<g transform="rotate(-4 128 124)"><g class="' + P + 'b ' + P + 'b1">' + fanMarkup(128, 124, 70, 9) + '</g></g>' +
      '<g transform="rotate(-16 54 198)"><g class="' + P + 'b ' + P + 'b2">' + fanMarkup(54, 198, 42, 7) + '</g></g>' +
      '<g transform="rotate(13 204 202)"><g class="' + P + 'b ' + P + 'b3">' + fanMarkup(204, 202, 39, 7) + '</g></g>' +
      /* the clock tag waits under the centre fan */
      '<path d="M128 194v20" stroke="#d9b96e" stroke-width=".9" opacity=".7"/>' +
      clockTag(128, 238, 24) +
      /* a few flecks, not confetti */
      '<g fill="#fff4d4">' +
      '<path d="M182 66l1.5 3.2 3.2 1.5-3.2 1.5-1.5 3.2-1.5-3.2-3.2-1.5 3.2-1.5Z" opacity=".65"/>' +
      '<circle cx="28" cy="104" r="1.3" opacity=".4"/>' +
      '<circle cx="214" cy="286" r="1" opacity=".35"/>' +
      '</g>' +
      '</svg>';
  }

  /* ── Header · one fan with a small clock tag ────────────────────────────────────────────────────── */
  function fanTagSvg() {
    return '' +
      '<svg viewBox="0 0 26 52" aria-hidden="true" focusable="false">' +
      '<g class="' + P + 'b ' + P + 'hdr-b">' +
      '<path d="M13 0v10" stroke="#d9b96e" stroke-width=".8" opacity=".7"/>' +
      fanMarkup(13, 22, 11, 7) +
      '<path d="M13 33v5" stroke="#d9b96e" stroke-width=".8" opacity=".7"/>' +
      clockTag(13, 45, 6) +
      '</g>' +
      '</svg>';
  }

  /* ── Greeting icon · a fan in outline ───────────────────────────────────────────────────────────── */
  function fanIconSvg() {
    return '' +
      '<svg viewBox="0 0 48 40" aria-hidden="true" focusable="false">' +
      '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.2">' +
      '<path d="M4 34A20 20 0 0 1 44 34Z"/>' +
      '<path d="M24 34V14M24 34 10 20M24 34 38 20M24 34 17 16M24 34 31 16" stroke-width=".9" opacity=".7"/>' +
      '<circle cx="24" cy="34" r="2" fill="currentColor" stroke="none"/>' +
      '<path d="M24 4v6" stroke-width="1" opacity=".7"/>' +
      '<circle cx="24" cy="6" r="2.2" stroke-width="1"/>' +
      '</g>' +
      '</svg>';
  }

  /* ── Header streamers, redrawn only when the width changes ───────────────────────────────────────── */
  /* Two paper streamers draped in even swags (gold over blush), pinned at the same points, with a tiny
     gold fan rosette on every other pin. Regular spacing and one depth, so the edge reads as tidy décor. */
  function streamers(box) {
    var last = "";
    function draw() {
      var w = Math.round(box.clientWidth);
      if (!w) { box.innerHTML = ""; return; }
      if (w === last) return;
      last = w;
      var spans = Math.max(3, Math.round(w / 132));
      var step = w / spans;
      var gold = "M0 1";
      var blush = "M0 1";
      var pins = "";
      for (var i = 0; i < spans; i++) {
        var x0 = i * step;
        var x1 = x0 + step;
        var mid = (x0 + x1) / 2;
        gold += "Q" + mid.toFixed(1) + " 17 " + x1.toFixed(1) + " 1";
        blush += "Q" + mid.toFixed(1) + " 12 " + x1.toFixed(1) + " 1";
        if (i > 0) {
          pins += i % 2 === 0
            ? '<g transform="translate(' + x0.toFixed(1) + ' 1)">' + fanMarkup(0, 6, 6, 5) + "</g>"
            : '<circle cx="' + x0.toFixed(1) + '" cy="2" r="1.6" fill="#c9a23f"/>';
        }
      }
      box.innerHTML = '<svg width="' + w + '" height="20" viewBox="0 0 ' + w + ' 20" aria-hidden="true" focusable="false">' +
        '<path d="' + blush + '" fill="none" stroke="#e38a7e" stroke-width="2" stroke-linecap="round" opacity=".55"/>' +
        '<path d="' + gold + '" fill="none" stroke="#d9b45a" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 3.2" opacity=".95"/>' +
        '<path d="' + gold + '" fill="none" stroke="#e8c46a" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>' +
        pins + "</svg>";
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }

  /* ── Greeting copy follows the date ──────────────────────────────────────────────────────────────── */
  function greetingCopy(ctx) {
    var d = ctx.date || new Date();
    var month = d.getMonth();
    var day = d.getDate();
    if (month === 11) {
      if (day === 31) {
        return {
          title: "New Year's Eve, " + ctx.name + "!",
          line: "Close the laptop early tonight. The orders will keep, and the year can end without you.",
        };
      }
      return {
        title: "Nearly new year, " + ctx.name + "!",
        line: "A few quiet days to close the books, thank your best customers, and put your feet up.",
      };
    }
    if (month === 0) {
      if (day === 1) {
        return {
          title: "Happy New Year, " + ctx.name + "!",
          line: "A clean page, a full order book, and a little more rest than last year.",
        };
      }
      return {
        title: "Still new year, " + ctx.name + "!",
        line: "A slow week is a good week: restock, thank the regulars, and pick one goal worth keeping.",
      };
    }
    return {
      title: "A good year, " + ctx.name + "!",
      line: "A steady season, a full order book, and enough quiet to enjoy both.",
    };
  }

  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  window.FestiveDecor = {
    notes:
      "<h3>New Year · F · The turn</h3>" +
      "<p>No balloons and no countdown: three gold paper fans and a small clock tag hang at the top right of the photo, with a few paper streamers falling past them, one fan in the header and a tidy row of streamers under it. It reads as the first morning of the year — folded paper, brass and clean lines — rather than a birthday party.</p>" +
      "<p>Colours: midnight <code>#101A3F</code> / <code>#222F63</code>, gold <code>#E8C46A</code>, blush <code>#E38A7E</code>, cream <code>#F6EEDC</code>, with a muted blue ribbon <code>#7C8FC9</code>. The greeting card uses the app's surface and text tokens, tinted with 6–8% gold.</p>" +
      "<ul>" +
      "<li><b>Public · fans and clock</b> (one inline SVG, <b>L</b> for the art, cheap to run: no filters, no canvas): three pleated gold paper fans (radius 70/42/39) and a 24px brass clock tag, 240×430, anchored to the top right of the photo. It floats ±5px and each fan sways ±1.4°. <code>aria-hidden</code>, <code>pointer-events:none</code>. Dark mode: unchanged (it is a lit object on the photo). Reduced motion: no float, no sway.</li>" +
      "<li><b>Public · seam thread</b> (CSS gradient, <b>S</b>): a single gold thread on the panel edge, brightest at a third and two thirds, so the panel reads as the wall the fans hang beside. Dark mode: the gold thread reads on either panel. Under 900px it is hidden, and a 28px midnight strip with a small fan sits above the form instead.</li>" +
      "<li><b>Header fan</b> (SVG, <b>S</b>): one small gold fan with a clock tag below it, bobbing ±3px. It replaces the Diwali lantern without copying it, and reads on both header themes. Reduced motion: still.</li>" +
      "<li><b>Header streamers</b> (SVG drawn from the header's width via <code>ResizeObserver</code>, same approach as <code>StringLights</code>, <b>M</b>): four flat paper curls in gold, blush and blue with tiny gathered beads, 24px deep, ≥820px only. They stay close to the header edge so they never cross the title. Dark mode: the gold carries the dark header and the blue carries the light one. Reduced motion: already static.</li>" +
      "<li><b>Greeting</b> (Diwali card layout, new fan motif and date-aware copy, <b>M</b>): a single-line row on the app's surface token with a 6–8% gold tint, a fan icon, a serif title and the copy beside it. Copy switches on <code>ctx.date</code> — 31 Dec: “New Year's Eve, {name}!”; other December dates: “Nearly new year, {name}!”; 1 Jan: “Happy New Year, {name}!”; later in January: “Still new year, {name}!”; any other month: “A good year, {name}!”. One entrance, no confetti. Close is a real 44px target with an aria-label and a visible focus ring.</li>" +
      "</ul>" +
      "<p><b>Mockup vs React:</b> dismissal lasts for the page view so the card stays reviewable; in React it would persist for the season in localStorage, as Diwali does. The serif title is a system serif (Iowan Old Style / Palatino / Georgia), so no font ships.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      /* Public */
      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "scene" + still, hero);
          el("div", P + "wash", scene);
          var drop = el("div", P + "drop", scene, dropSvg());
          drop.setAttribute("aria-hidden", "true");
        }
        var seam = el("div", P + "seam", slots.public);
        seam.setAttribute("aria-hidden", "true");
        var top = slots.public.querySelector('[data-area="mobile-top"]');
        if (top) {
          var band = el("div", P + "band", top);
          band.setAttribute("aria-hidden", "true");
          el("span", P + "band-trio", band, fanIconSvg());
        }
      }

      /* Header */
      if (slots.headerLantern) {
        var hang = el("span", P + "hang" + still, slots.headerLantern, fanTagSvg());
        hang.setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) {
        var strip = el("div", P + "streamers", slots.headerLights);
        strip.setAttribute("aria-hidden", "true");
        streamers(strip);
      }

      /* Greeting */
      if (slots.greeting) {
        var copy = greetingCopy(ctx);
        var card = el("div", P + "greeting" + still, slots.greeting);
        card.setAttribute("role", "status");
        el("span", P + "g-icon", card, fanIconSvg());
        el("p", P + "g-text", card,
          "<b>" + escapeHtml(copy.title) + "</b> " + escapeHtml(copy.line));
        var close = el("button", P + "g-close", card, CLOSE_SVG);
        close.type = "button";
        close.setAttribute("aria-label", "Dismiss");
        close.addEventListener("click", function () {
          card.classList.add(P + "leaving");
          setTimeout(function () { card.remove(); }, ctx.reducedMotion ? 0 : 200);
        });
      }
    },
  };
})();
