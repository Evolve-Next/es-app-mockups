/* Republic Day · F · The lit avenue. Kartavya Path at dusk: two rows of warm lamps receding between dark
   trees, standing on the bottom edge of the hero, with a lamp in the header and a quiet light line under it.
   No memorial, no flag, no State Emblem, no Ashoka Chakra, no numerals, no parade or crowd: only place,
   architecture and light, treated respectfully. SVG + CSS, no canvas, no cursor effect, and every animation
   stops under reduced motion. Overlays are pointer-events:none. */
(function () {
  "use strict";

  var P = "xfr-";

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

  /* ── Kartavya Path at dusk: two rows of lamps receding to a warm horizon, bottom-anchored ─────────── */
  function avenueSvg() {
    var W = 340, H = 470, hz = 210, vpx = 172;
    var leftBase = 6, rightBase = 334, leftTop = vpx - 44, rightTop = vpx + 44;
    var lamps = "";
    var glow = "";
    var ts = [0.95, 0.86, 0.76, 0.65, 0.53, 0.40, 0.27, 0.13];

    for (var i = 0; i < ts.length; i++) {
      var t = ts[i];
      var y = hz + (H - hz) * (1 - t);
      var sc = Math.pow(1 - t, 1.15);
      var h = 11 + 104 * sc;
      var lx = leftBase + (leftTop - leftBase) * t;
      var rx = rightBase + (rightTop - rightBase) * t;
      var r = 1.3 + 5.2 * sc;
      var g = 8 + 18 * sc;

      [lx, rx].forEach(function (x) {
        lamps +=
          '<g>' +
          '<path d="M' + x.toFixed(1) + " " + y.toFixed(1) + "V" + (y - h).toFixed(1) + '" stroke="#242a48" stroke-width="' + (0.7 + 2.1 * sc).toFixed(2) + '"/>' +
          '<path d="M' + (x - 2.2 * sc).toFixed(1) + " " + (y - h * 0.12).toFixed(1) + "h" + (4.4 * sc).toFixed(1) +
          '" stroke="#242a48" stroke-width="' + (0.8 + 1.6 * sc).toFixed(2) + '" stroke-linecap="round"/>' +
          '<path d="M' + (x - 3.4 * sc).toFixed(1) + " " + (y - h + 3 * sc).toFixed(1) + "h" + (6.8 * sc).toFixed(1) +
          '" stroke="#2e355a" stroke-width="' + (0.6 + 1.1 * sc).toFixed(2) + '" stroke-linecap="round"/>' +
          '<circle cx="' + x.toFixed(1) + '" cy="' + (y - h - 1.6 * sc).toFixed(1) + '" r="' + (3.2 * sc + 1.1).toFixed(2) + '" fill="url(#xfr-lampglow)"/>' +
          '<circle cx="' + x.toFixed(1) + '" cy="' + (y - h - 1.6 * sc).toFixed(1) + '" r="' + r.toFixed(2) + '" fill="#fff2cf"/>' +
          '</g>';

        if (t > 0.2) {
          glow += '<ellipse cx="' + x.toFixed(1) + '" cy="' + (y - h - 1.6 * sc).toFixed(1) + '" rx="' + g.toFixed(1) +
            '" ry="' + (g * 0.78).toFixed(1) + '" fill="url(#xfr-lampglow)"/>';
        }
        if (t > 0.15) {
          glow += '<rect x="' + (x - 1.4 * sc).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (2.8 * sc).toFixed(1) +
            '" height="' + (30 + 58 * sc).toFixed(1) + '" fill="url(#xfr-spill)" opacity="' + (0.16 + 0.2 * sc).toFixed(2) + '"/>';
        }
      });
    }

    /* tree masses along both outer edges, soft and irregular */
    var trees = "";
    var seed = 11;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var k = 0; k < 16; k++) {
      var tt = k / 15;
      var ty = 470 - tt * 210;
      var tr = 22 + 44 * (1 - tt) + rnd() * 14;
      var lxx = 4 + rnd() * 40 - 30 * tt;
      var rxx = 336 - rnd() * 40 + 30 * tt;
      trees += '<ellipse cx="' + lxx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" rx="' + tr.toFixed(1) + '" ry="' + (tr * 0.74).toFixed(1) + '" fill="' + (k % 3 ? "#0b2117" : "#0e2a1c") + '" opacity="' + (0.72 + rnd() * 0.22).toFixed(2) + '"/>';
      trees += '<ellipse cx="' + rxx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" rx="' + tr.toFixed(1) + '" ry="' + (tr * 0.74).toFixed(1) + '" fill="' + (k % 3 ? "#0b2117" : "#0e2a1c") + '" opacity="' + (0.72 + rnd() * 0.22).toFixed(2) + '"/>';
    }

    return '' +
      '<svg viewBox="0 0 ' + W + " " + H + '" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<radialGradient id="xfr-horizon" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#ffca7a" stop-opacity=".38"/><stop offset=".55" stop-color="#ffb45f" stop-opacity=".12"/>' +
      '<stop offset="1" stop-color="#ffb45f" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="xfr-path" x1="0" y1="1" x2="0" y2="0">' +
      '<stop offset="0" stop-color="#1d1730"/><stop offset=".6" stop-color="#211b36"/><stop offset="1" stop-color="#4a342f"/>' +
      '</linearGradient>' +
      '<radialGradient id="xfr-lampglow" cx=".5" cy=".46" r=".55">' +
      '<stop offset="0" stop-color="#fff6da"/><stop offset=".42" stop-color="#ffd98c" stop-opacity=".82"/>' +
      '<stop offset="1" stop-color="#e9a94a" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="xfr-spill" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ffd98c" stop-opacity=".5"/><stop offset=".35" stop-color="#ffca7a" stop-opacity=".16"/>' +
      '<stop offset="1" stop-color="#ffca7a" stop-opacity="0"/>' +
      '</linearGradient>' +
      '</defs>' +
      /* the warm horizon the avenue runs toward */
      '<ellipse cx="' + vpx + '" cy="' + (hz + 8) + '" rx="164" ry="52" fill="url(#xfr-horizon)"/>' +
      /* the avenue itself, lighter as it nears the lamps */
      '<path d="M' + leftBase + " " + H + "L" + leftTop + " " + hz + "H" + rightTop + "L" + rightBase + " " + H + 'Z" fill="url(#xfr-path)"/>' +
      '<path d="M' + (vpx - 3) + " " + hz + "L" + (vpx - 2) + " " + H + 'M' + (vpx + 3) + " " + hz + "L" + (vpx + 2) + " " + H +
      '" stroke="#c9a78a" stroke-width=".7" opacity=".12"/>' +
      /* light spilling down the path */
      glow +
      /* far trees first, then the lamp rows, then the near trees */
      trees +
      lamps +
      /* a scattering of warm windows in the trees, not stars */
      '<g fill="#ffd98c" opacity=".5">' +
      '<circle cx="44" cy="300" r="1.1"/><circle cx="294" cy="326" r="1"/><circle cx="70" cy="362" r="1.2"/>' +
      '<circle cx="272" cy="394" r="1.1"/><circle cx="28" cy="404" r=".9"/>' +
      '</g>' +
      /* foreground base: pavement, planted edge and the last warm reflection */
      '<rect x="0" y="452" width="' + W + '" height="18" fill="#0c0f1e"/>' +
      '<path d="M0 452H340" stroke="#3a3450" stroke-width="1" opacity=".5"/>' +
      '<ellipse cx="' + vpx + '" cy="466" rx="120" ry="14" fill="#ffca7a" opacity=".08"/>' +
      '</svg>';
  }

  /* ── Header · a Kartavya Path lamp post ──────────────────────────────────────────────────────────── */
  function lampSvg(id) {
    return '' +
      '<svg viewBox="0 0 24 46" aria-hidden="true" focusable="false">' +
      '<defs><radialGradient id="' + id + '" cx=".5" cy=".42" r=".55">' +
      '<stop offset="0" stop-color="#fff6da"/><stop offset=".6" stop-color="#ffd98c"/><stop offset="1" stop-color="#e9a94a"/>' +
      '</radialGradient></defs>' +
      '<circle cx="12" cy="12" r="11" fill="#ffd98c" opacity=".1" class="' + P + 'lamp-glow"/>' +
      '<path d="M12 19v21" stroke="#a98a4e" stroke-width="1.6"/>' +
      '<path d="M7.5 19h9M8 41h8" stroke="#a98a4e" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M8 19l4-6 4 6Z" fill="#c9a227"/>' +
      '<circle cx="12" cy="12" r="4.6" fill="url(#' + id + ')"/>' +
      '<circle cx="12" cy="12" r="4.6" fill="none" stroke="#7a5a20" stroke-width=".6" opacity=".8"/>' +
      '<path d="M12 7.4V4" stroke="#c9a227" stroke-width="1" stroke-linecap="round"/>' +
      '<circle cx="12" cy="3.4" r="1.1" fill="#e8dcc2"/>' +
      '</svg>';
  }

  /* ── Greeting icon · a lamp-lit path in outline, no monument ────────────────────────────────────── */
  function avenueIcon() {
    return '' +
      '<svg viewBox="0 0 120 96" aria-hidden="true" focusable="false">' +
      '<g fill="none" stroke="currentColor" stroke-linecap="round">' +
      '<path d="M30 88 52 40h16l22 48" stroke-width="1.3"/>' +
      '<path d="M60 40v48" stroke-width=".9" opacity=".55" stroke-dasharray="3 6"/>' +
      '<path d="M22 88V62M98 88V62" stroke-width="1.4"/>' +
      '<path d="M18 88h8M94 88h8" stroke-width="1.2"/>' +
      '<path d="M18 62l4-7 4 7M94 62l4-7 4 7" stroke-width="1.2"/>' +
      
      '</g>' +
      '<circle cx="22" cy="53" r="4" fill="#ffd98c" opacity=".5"/>' +
      '<circle cx="98" cy="53" r="4" fill="#ffd98c" opacity=".5"/>' +
      '<ellipse cx="60" cy="86" rx="30" ry="5" fill="#ffca7a" opacity=".16"/>' +
      '</svg>';
  }

  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  window.FestiveDecor = {
    notes:
      "<h3>Republic Day · F · The lit avenue</h3>" +
      "<p>Kartavya Path at dusk: two rows of warm lamps receding between dark trees to a lit horizon, standing on the bottom edge of the hero. The scene is about a place people walk, not a memorial, so there is no India Gate, no Amar Jawan Jyoti, no flag, no State Emblem, no Ashoka Chakra, no numerals, and no parade or crowd.</p>" +
      "<p>Colours: dusk navy <code>#070C1E</code> / <code>#101A3C</code>, lamp amber <code>#FFD98C</code> / <code>#FFCA7A</code>, brass <code>#C9A227</code>, deep green foliage <code>#0B2117</code>. The festival colours appear only as warm lamplight and night foliage — never as saffron/white/green bands, and never as three aligned lights.</p>" +
      "<ul>" +
      "<li><b>Public · the avenue</b> (one inline SVG, <b>L</b> for the art, cheap to run: no filters, no canvas): a 340×470 drawing, bottom-anchored on the right of the hero, with eight lamp pairs, a warm horizon, tree masses and lamp spill on the path. It is drawn to read as distance without a monument, and the base sits on the hero's bottom edge so it never floats. <code>aria-hidden</code>, <code>pointer-events:none</code>. Dark mode: unchanged (it is a lit object on the photo). Reduced motion: the glow holds still.</li>" +
      "<li><b>Public · dusk falloff</b> (CSS gradients, <b>S</b>): a low navy wash across the photo's foot and a brass seam thread at the panel edge, so the form panel reads as the evening beside the avenue. Dark mode: the wash deepens into the dark panel and the seam keeps a lit edge. Under 900px the seam is hidden and a 28px dusk strip with the small avenue icon sits above the form.</li>" +
      "<li><b>Header lamp</b> (SVG, <b>S</b>): a Kartavya Path lamp post with a warm globe, breathing slowly. It replaces the Diwali lantern, suits the avenue, and reads on both header themes. Reduced motion: steady.</li>" +
      "<li><b>Header light line</b> (CSS, <b>S</b>): a hairline horizon with one wide amber glow and one faint green glow, set unevenly at 32% and 74% and breathing out of phase. It is lamplight in foliage, not a flag and not a three-light row; ≥820px only. Dark mode: the amber brightens against the dark header and softens on white. Reduced motion: steady at low opacity.</li>" +
      "<li><b>Greeting</b> (Diwali card layout, new avenue motif, <b>M</b>): a single-line row on the app's surface token with a brass hairline, the lamp-lit path icon, a serif title and the copy “Happy Republic Day, {name}!” — “Here's to the people who keep the country moving.” One entrance, no confetti. Close is a real 44px target with an aria-label and a visible focus ring.</li>" +
      "</ul>" +
      "<p><b>Mockup vs React:</b> dismissal lasts for the page view so the card stays reviewable; in React it would persist for the season in localStorage, as Diwali does. The serif title is a system serif (Iowan Old Style / Palatino / Georgia), so no font ships. In production the avenue would be one static SVG asset, not repeated across pages.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      /* Public */
      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "scene" + still, hero);
          el("div", P + "dusk", scene);
          var avenue = el("div", P + "avenue" + still, scene, avenueSvg());
          avenue.setAttribute("aria-hidden", "true");
        }
        var seam = el("div", P + "seam", slots.public);
        seam.setAttribute("aria-hidden", "true");
        var top = slots.public.querySelector('[data-area="mobile-top"]');
        if (top) {
          var band = el("div", P + "band", top);
          band.setAttribute("aria-hidden", "true");
          el("span", P + "band-arch", band, avenueIcon());
        }
      }

      /* Header */
      if (slots.headerLantern) {
        var lamp = el("span", P + "lamp" + still, slots.headerLantern, lampSvg("xfr-lb"));
        lamp.setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) {
        var haze = el("div", P + "haze" + still, slots.headerLights);
        haze.setAttribute("aria-hidden", "true");
        el("span", P + "mote " + P + "mote-amber", haze);
        el("span", P + "mote " + P + "mote-green", haze);
      }

      /* Greeting */
      if (slots.greeting) {
        var card = el("div", P + "greeting" + still, slots.greeting);
        card.setAttribute("role", "status");
        el("span", P + "g-icon", card, avenueIcon());
        el("p", P + "g-text", card,
          "<b>Happy Republic Day, " + escapeHtml(ctx.name) + "!</b> Here's to the people who keep the " +
          "country moving.");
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
