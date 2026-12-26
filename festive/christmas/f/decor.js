/* Christmas · F · "The lit window": one quiet illustrated scene instead of scattered ornaments — an arched
   window at dusk with a small tree, a candle and a mug of cocoa, dried oranges and fir in the header, and a
   warm paper greeting. No canvas, no cursor effect; every motion is CSS and stops under reduced motion. */
(function () {
  "use strict";

  var P = "xf-";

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

  /* ── The window. One inline SVG so the whole scene scales with the hero and paints once. ───────────── */
  function windowSvg() {
    return '' +
      '<svg viewBox="0 0 320 512" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<linearGradient id="xf-glass" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#2b190d"/><stop offset=".44" stop-color="#5c3519"/>' +
      '<stop offset=".78" stop-color="#8b4d22"/><stop offset="1" stop-color="#bf7838"/>' +
      '</linearGradient>' +
      '<linearGradient id="xf-wall" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#2a1a10"/><stop offset="1" stop-color="#0f0a07"/>' +
      '</linearGradient>' +
      '<radialGradient id="xf-core" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#ffd79a" stop-opacity=".9"/>' +
      '<stop offset=".5" stop-color="#f0a75a" stop-opacity=".3"/>' +
      '<stop offset="1" stop-color="#f0a75a" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="xf-halo" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#ffcf86" stop-opacity=".55"/>' +
      '<stop offset=".45" stop-color="#ffb45f" stop-opacity=".18"/>' +
      '<stop offset="1" stop-color="#ffb45f" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="xf-brass" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#8a6a2c"/><stop offset=".42" stop-color="#f0d08a"/>' +
      '<stop offset=".68" stop-color="#c59b46"/><stop offset="1" stop-color="#7a5a20"/>' +
      '</linearGradient>' +
      '<linearGradient id="xf-wood" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#3a2819"/><stop offset="1" stop-color="#140e09"/>' +
      '</linearGradient>' +
      '</defs>' +
      /* outer frame */
      '<path d="M4 512V186C4 88 74 22 160 22S316 88 316 186V512Z" fill="#14261d"/>' +
      '<path d="M9 512V186C9 92 77 28 160 28S311 92 311 186V512" fill="none" stroke="#2f4b3a" stroke-width="1"/>' +
      /* glass */
      '<path d="M22 512V192C22 103 84 44 160 44S298 103 298 192V512Z" fill="url(#xf-glass)"/>' +
      '<path d="M22 512V192C22 103 84 44 160 44S298 103 298 192V512Z" fill="url(#xf-core)" opacity=".55"/>' +
      /* back wall and floor */
      '<path d="M24 208H296V510H24Z" fill="url(#xf-wall)" opacity=".92"/>' +
      '<rect x="24" y="438" width="272" height="5" fill="#090604" opacity=".6"/>' +
      /* soft light behind the objects */
      '<ellipse cx="236" cy="354" rx="98" ry="112" fill="url(#xf-halo)"/>' +
      '<ellipse cx="152" cy="430" rx="150" ry="52" fill="#ffb96b" opacity=".1"/>' +
      /* tree */
      '<g>' +
      '<rect x="72.5" y="408" width="7" height="28" rx="1" fill="#2b1b10"/>' +
      '<path d="M76 250 104 322H48Z" fill="#1b3b2b"/>' +
      '<path d="M76 292 116 378H36Z" fill="#173324"/>' +
      '<path d="M76 342 126 430H26Z" fill="#122a1e"/>' +
      '<path d="M76 250 104 322H48Z" fill="none" stroke="#2e5a43" stroke-width=".6" opacity=".5"/>' +
      '<path d="M76 292 116 378H36Z" fill="none" stroke="#2e5a43" stroke-width=".6" opacity=".45"/>' +
      '<path d="M76 342 126 430H26Z" fill="none" stroke="#2e5a43" stroke-width=".6" opacity=".4"/>' +
      '<g fill="#ffd79a">' +
      '<circle cx="76" cy="272" r="1.9"/><circle cx="62" cy="310" r="1.7"/>' +
      '<circle cx="91" cy="314" r="1.8"/><circle cx="50" cy="358" r="1.6"/>' +
      '<circle cx="76" cy="348" r="2"/><circle cx="104" cy="362" r="1.7"/>' +
      '<circle cx="64" cy="396" r="1.8"/><circle cx="92" cy="398" r="1.9"/>' +
      '<circle cx="112" cy="412" r="1.5"/>' +
      '</g>' +
      '<g fill="#ffe9bc" opacity=".55"><circle cx="76" cy="272" r="4.6"/><circle cx="76" cy="348" r="5"/>' +
      '<circle cx="92" cy="398" r="4.4"/></g>' +
      '<path d="M76 230l3.4 7.6L87 241l-7.6 3.4L76 252l-3.4-7.6L65 241l7.6-3.4Z" fill="#f1d28a"/>' +
      '<circle cx="76" cy="240" r="9" fill="#ffd79a" opacity=".13"/>' +
      '</g>' +
      /* mug of cocoa */
      '<g>' +
      '<ellipse cx="160" cy="432" rx="21" ry="4" fill="#080503" opacity=".45"/>' +
      '<path d="M143 401h34v18c0 8-7.6 14-17 14s-17-6-17-14Z" fill="#e6dac3"/>' +
      '<path d="M143 404v13c0 8 7.6 14 17 14 4 0 7.6-1 10.4-2.8-3.6-1.8-6-5.4-6-9.6V404Z" fill="#cdbfa4" opacity=".55"/>' +
      '<path d="M177 406c8.4 0 8.4 15 0 15" fill="none" stroke="#e6dac3" stroke-width="3.4"/>' +
      '<path d="M177 406c8.4 0 8.4 15 0 15" fill="none" stroke="#c9a86f" stroke-width=".7" opacity=".7"/>' +
      '<ellipse cx="160" cy="401" rx="17" ry="5" fill="#f2e8d4"/>' +
      '<ellipse cx="160" cy="402" rx="13.6" ry="3.6" fill="#4a2a17"/>' +
      '<ellipse cx="160" cy="401.6" rx="13.6" ry="3.1" fill="#643a20"/>' +
      '<path d="M150 400.8c3-1 6-1.4 10-1.4" stroke="#8a5a36" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>' +
      '<path class="' + P + 'steam" d="M154 392c-4-7 4-10 0-17" fill="none" stroke="#ffe9c4" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>' +
      '<path class="' + P + 'steam ' + P + 'steam2" d="M167 391c4-8-4-11 0-19" fill="none" stroke="#ffe9c4" stroke-width="1.3" stroke-linecap="round" opacity=".4"/>' +
      '</g>' +
      /* candle */
      '<g>' +
      '<ellipse cx="236" cy="437" rx="22" ry="4.4" fill="#080503" opacity=".5"/>' +
      '<ellipse cx="236" cy="434" rx="21" ry="3.8" fill="url(#xf-brass)"/>' +
      '<path d="M225 424h22l-2 8h-18Z" fill="url(#xf-brass)"/>' +
      '<ellipse cx="236" cy="424" rx="11" ry="2.6" fill="#d9b96e"/>' +
      '<rect x="228.4" y="374" width="15.2" height="51" rx="2.4" fill="#efe2c8"/>' +
      '<rect x="228.4" y="374" width="5" height="51" rx="2" fill="#fff6e2" opacity=".7"/>' +
      '<rect x="235.4" y="414" width="1.2" height="7" fill="#6b5335" opacity=".6"/>' +
      '<path class="' + P + 'flame" d="M236 352c7.4 9 4.8 17.6 0 21.4-4.8-3.8-7.4-12.4 0-21.4Z" fill="#ffc873"/>' +
      '<path class="' + P + 'flame-core" d="M236 360c3.4 5 2.2 9.6 0 11.8-2.2-2.2-3.4-6.8 0-11.8Z" fill="#fff4cf"/>' +
      '<ellipse cx="236" cy="370" rx="46" ry="52" fill="url(#xf-halo)"/>' +
      '</g>' +
      /* frost ferns at the glass corners */
      '<g fill="none" stroke="#eaf4f2" stroke-linecap="round" opacity=".42">' +
      '<path d="M27 500c17-17 23-37 21-57M48 443c-8-2-14-7-17-14M48 443c7-4 11-10 12-18M37 470c-8-1-14-5-18-11M55 456c4-6 5-12 4-19" stroke-width=".8"/>' +
      '<path d="M294 240c-13-10-18-24-17-38M277 202c7 0 12-3 16-8M283 218c6-2 10-6 12-12" stroke-width=".7"/>' +
      '<path d="M34 300c8-5 12-12 12-21M294 486c-12-14-17-28-16-42" stroke-width=".6" opacity=".7"/>' +
      '</g>' +
      /* glass reflections */
      '<path d="M45 470 128 208h17L62 470Z" fill="#fff" opacity=".045"/>' +
      '<path d="M86 470 158 236h8L94 470Z" fill="#fff" opacity=".03"/>' +
      /* fanlight muntins + transom */
      '<path d="M22 206H298" stroke="#14261d" stroke-width="9"/>' +
      '<path d="M25 206H295" stroke="#3a5a47" stroke-width=".7" opacity=".6"/>' +
      '<path d="M160 206V44M160 206 60 110M160 206l100-96" fill="none" stroke="#14261d" stroke-width="7"/>' +
      '<path d="M160 206V44M160 206 60 110M160 206l100-96" fill="none" stroke="#3a5a47" stroke-width=".6" opacity=".5"/>' +
      '<circle cx="160" cy="206" r="5" fill="#14261d"/>' +
      '<circle cx="160" cy="206" r="2" fill="#c9a227" opacity=".7"/>' +
      /* hanging brass star in the fanlight */
      '<path d="M160 52V92" stroke="#c9a227" stroke-width=".8" opacity=".7"/>' +
      '<path d="M160 92l2.8 6.4L169 101l-6.2 2.6L160 110l-2.8-6.4L151 101l6.2-2.6Z" fill="url(#xf-brass)"/>' +
      /* sill and snow outside */
      '<rect x="0" y="482" width="320" height="9" fill="#2b1d13"/>' +
      '<rect x="0" y="490" width="320" height="22" fill="url(#xf-wood)"/>' +
      '<path d="M0 486c17-5 29 3 45 0s23-7 41-4 25 8 42 5 23-8 41-5 25 7 40 4 26-2 36 1v9H0Z" fill="#f4f0e6" opacity=".94"/>' +
      '<path d="M0 486c17-5 29 3 45 0s23-7 41-4 25 8 42 5 23-8 41-5 25 7 40 4 26-2 36 1" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6"/>' +
      '<path d="M34 490l3.4 12 3.6-12ZM126 490l2.6 9 2.8-9ZM263 490l3 11 3-11Z" fill="#dbe9ec" opacity=".55"/>' +
      '<path d="M0 500h320" stroke="#0b0705" stroke-width="1" opacity=".5"/>' +
      /* inner brass bead, drawn last so it sits on the frame */
      '<path d="M16 512V188C16 96 82 36 160 36S304 96 304 188V512" fill="none" stroke="#a98a4e" stroke-width="1" opacity=".55"/>' +
      '</svg>';
  }

  /* ── Dried orange, star anise and fir, tied with twine: the header motif ─────────────────────────── */
  function bundleSvg() {
    var needles = '';
    for (var i = 0; i < 7; i++) {
      var a = -58 + i * 17;
      var rad = (a * Math.PI) / 180;
      var x = 17 + Math.sin(rad) * 26;
      var y = 26 + Math.cos(rad) * 26;
      needles += '<path d="M17 25L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" stroke="#2f5b43" stroke-width="1.2" stroke-linecap="round"/>';
      needles += '<path d="M' + (17 + Math.sin(rad) * 10).toFixed(1) + ' ' + (25 + Math.cos(rad) * 10).toFixed(1) +
        'l' + (Math.cos(rad) * 3).toFixed(1) + ' ' + (-Math.sin(rad) * 3).toFixed(1) +
        'M' + (17 + Math.sin(rad) * 17).toFixed(1) + ' ' + (25 + Math.cos(rad) * 17).toFixed(1) +
        'l' + (-Math.cos(rad) * 3).toFixed(1) + ' ' + (Math.sin(rad) * 3).toFixed(1) + '" stroke="#3a6b50" stroke-width=".7" stroke-linecap="round"/>';
    }
    return '' +
      '<svg viewBox="0 0 36 66" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<radialGradient id="xf-orange" cx=".38" cy=".34" r=".75">' +
      '<stop offset="0" stop-color="#ffc46b"/><stop offset=".55" stop-color="#e08a32"/><stop offset="1" stop-color="#a3521c"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<path d="M18 0V11" stroke="#8a6a2c" stroke-width="1"/>' +
      '<circle cx="18" cy="13" r="3" fill="none" stroke="#a98a4e" stroke-width="1"/>' +
      needles +
      '<rect x="13" y="28" width="8" height="16" rx="2" transform="rotate(-12 17 36)" fill="#5a3218"/>' +
      '<rect x="15" y="30" width="7" height="14" rx="2" transform="rotate(9 19 37)" fill="#7a4522"/>' +
      '<circle cx="17" cy="48" r="10.4" fill="url(#xf-orange)"/>' +
      '<circle cx="17" cy="48" r="8.6" fill="#f3a94f"/>' +
      '<g stroke="#b86423" stroke-width=".55" opacity=".75">' +
      '<path d="M17 39.6V56.4M8.9 43.7l16.2 8.6M25.1 43.7 8.9 52.3"/>' +
      '</g>' +
      '<circle cx="17" cy="48" r="1.6" fill="#fbe0b0"/>' +
      '<path d="M27 32l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6Z" fill="#3a2a1a" stroke="#6b4a2a" stroke-width=".5"/>' +
      '<circle cx="17" cy="24" r="2" fill="#a8323a"/>' +
      '<path d="M13 23c4-2 8 2 8 2" stroke="#7a242a" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>' +
      '</svg>';
  }

  /* ── Evergreen swag under the header, with dried orange slices. Redrawn only when its width changes. ── */
  function seeded(seed) {
    var s = seed;
    return function () {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  }

  function garland(box) {
    var last = "";
    var GREENS = ["#2c5a42", "#356d51", "#3f7d5d", "#264e3a"];
    function draw() {
      var w = Math.round(box.clientWidth);
      if (!w) { box.innerHTML = ""; return; }
      if (w === last) return;
      last = w;
      var rnd = seeded(23);
      var spans = Math.max(2, Math.round(w / 148));
      var step = w / spans;
      var rope = "";
      var leaves = "";
      var fruit = "";
      for (var i = 0; i < spans; i++) {
        var x0 = i * step;
        var sag = 5.4 + rnd() * 2.4;
        rope += (i === 0 ? "M0 4" : "") + "Q" + (x0 + step / 2).toFixed(1) + " " + (4 + sag * 2).toFixed(1) + " " + (x0 + step).toFixed(1) + " 4";
        var n = Math.max(7, Math.round(step / 19));
        for (var j = 0; j < n; j++) {
          var t = (j + 0.5) / n;
          var x = x0 + step * t;
          var y = 4 + 2 * (1 - t) * t * sag * 2;
          var side = j % 2 ? 1 : -1;
          var rot = -32 + rnd() * 64 + (side < 0 ? 180 : 0);
          var rx = 4.4 + rnd() * 1.8;
          var ry = 1.9 + rnd() * 0.7;
          leaves += '<ellipse cx="' + (x + side * 1.6).toFixed(1) + '" cy="' + (y + side * 1.1).toFixed(1) +
            '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" transform="rotate(' + rot.toFixed(0) + " " +
            x.toFixed(1) + " " + y.toFixed(1) + ')" fill="' + GREENS[(i + j) % GREENS.length] + '" opacity="' + (0.82 + rnd() * 0.16).toFixed(2) + '"/>';
        }
        if (i % 2 === 1 || spans === 2) {
          var fx = x0 + step * (0.36 + rnd() * 0.28);
          var fy = 4 + sag * 0.7;
          fruit += '<g transform="translate(' + fx.toFixed(1) + " " + (fy + 4).toFixed(1) + ')">' +
            '<path d="M0 0v4" stroke="#b8964e" stroke-width=".7"/>' +
            '<circle cy="10" r="6.2" fill="#d98a35" stroke="#f0b45f" stroke-width=".7"/>' +
            '<circle cy="10" r="4.8" fill="#f3a94f"/>' +
            '<g stroke="#b86423" stroke-width=".45" opacity=".75"><path d="M0 5.2v9.6M-4.6 7.6l9.2 4.8M4.6 7.6l-9.2 4.8"/></g>' +
            '<circle cy="10" r="1" fill="#fbe0b0"/></g>';
        } else {
          fruit += '<circle cx="' + (x0 + step * 0.5).toFixed(1) + '" cy="' + (4 + sag).toFixed(1) + '" r="1.7" fill="#e3c06a" opacity=".95"/>';
        }
      }
      box.innerHTML = '<svg width="' + w + '" height="26" viewBox="0 0 ' + w + ' 26" aria-hidden="true" focusable="false">' +
        '<path d="' + rope + '" fill="none" stroke="#244b37" stroke-width="7.5" stroke-linecap="round"/>' +
        '<path d="' + rope + '" fill="none" stroke="#356d51" stroke-width="3.2" stroke-linecap="round" opacity=".9"/>' +
        leaves + fruit + "</svg>";
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }

  function miniWindowSvg(glowId) {
    return '' +
      '<svg viewBox="0 0 40 50" aria-hidden="true" focusable="false">' +
      '<defs><radialGradient id="' + glowId + '" cx=".5" cy=".55" r=".55">' +
      '<stop offset="0" stop-color="#ffcf86"/><stop offset="1" stop-color="#c2712f" stop-opacity=".1"/>' +
      '</radialGradient></defs>' +
      '<path d="M2 50V17C2 8.2 10 2 20 2s18 6.2 18 15v33Z" fill="#13251b"/>' +
      '<path d="M6 50V18c0-6.6 6.2-12 14-12s14 5.4 14 12v32Z" fill="url(#' + glowId + ')"/>' +
      '<path d="M20 18v32M6 32h28" stroke="#13251b" stroke-width="2.4"/>' +
      '<path d="M20 6v26M20 32 9 20M20 32l11-12" fill="none" stroke="#13251b" stroke-width="1.7"/>' +
      '<rect x="18" y="35" width="4" height="11" rx="1" fill="#efe2c8"/>' +
      '<path class="' + P + 'g-flame" d="M20 29.5c3 4 2 7 0 8.2-2-1.2-3-4.2 0-8.2Z" fill="#ffd27a"/>' +
      '<path d="M12 48h16" stroke="#a98a4e" stroke-width="1" opacity=".7"/>' +
      '</svg>';
  }

  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  window.FestiveDecor = {
    notes:
      "<h3>Christmas · F · The lit window</h3>" +
      "<p>One idea instead of a scatter of ornaments: the app keeps the lights on. A single arched window at dusk holds a small tree, a brass candle and a mug of cocoa, with frost in the corner of the glass and snow on the outside sill; the header carries what would sit on the sill — dried orange, star anise and fir. It is the warm, secular, small-business version of the season, and it is deliberately the opposite of the snowfall / wreath / village / postal variants.</p>" +
      "<p>Colours: pine <code>#14261D</code>, <code>#1B3B2B</code>, brass <code>#C9A227</code>, <code>#F0D08A</code>, ember <code>#FFB45F</code>, cocoa <code>#4A2A17</code>, cream <code>#F7EFDF</code>, snow white. Greeting text uses the app's text tokens where possible; the card is paper in light mode and deep cocoa in dark.</p>" +
      "<ul>" +
      "<li><b>Public · lit window</b> (one inline SVG, <b>L</b> for the art, cheap to run: no animated filters, no canvas): a 320×512 drawing scaled by CSS to a smaller, top-right pane, set slightly translucent so it reads as reflected room light over the photo rather than a cut-out pasted on the people in it. A warm radial bloom sits on the photo behind it. Tabs order is unaffected, it is <code>aria-hidden</code> and <code>pointer-events:none</code>. Dark mode: unchanged (it is a lit object on a photo). Reduced motion: the flame and steam hold still.</li>" +
      "<li><b>Public · seam light</b> (CSS gradient, <b>S</b>): a warm leak down the panel edge, brightest at the window, so the panel reads as the wall the window is set into. Dark mode: the same warm gradient works on either panel. Under 900px the seam is hidden, and a 28px pine-and-snow sill strip above the form carries a single lit window; no photo is shown there, so the decoration condenses instead of disappearing.</li>" +
      "<li><b>Header lantern</b> (SVG, <b>M</b>): a dried-orange / star-anise / fir / cinnamon bundle on brass and twine, swaying ±2.5°. It replaces the lantern without copying it, and reads on both the light and dark header. Reduced motion: still.</li>" +
      "<li><b>Header lights</b> (SVG drawn from the header's width, same resize logic as <code>StringLights</code>, <b>M</b>): a soft evergreen garland — a rope of leaves with a few dried orange slices — so it reads as greenery rather than wire. ≤26px deep, ≥820px only. Dark mode: the fir and copper are lifted in brightness with a faint warm halo. Reduced motion: already static.</li>" +
      "<li><b>Greeting</b> (Diwali card layout, lit-window icon, <b>M</b>): a single-line row on the app's surface token with a 8% ember tint, a brass hairline, a small lit window icon, a serif title and the copy beside it. One gentle entrance, no burst, no canvas. The close button is a real 44px target, has an aria-label and a visible focus ring.</li>" +
      "</ul>" +
      "<p><b>Mockup vs React:</b> Dismiss here lasts for the page view so the card is always reviewable; in React it would persist for the season in localStorage, as Diwali does. The serif title is a system serif (Iowan Old Style / Palatino / Georgia), so no font ships.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      /* ── Public ── */
      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "scene" + still, hero);
          el("div", P + "wash", scene);
          el("div", P + "bloom", scene);
          var frame = el("div", P + "frame" + still, scene, windowSvg());
          frame.setAttribute("aria-hidden", "true");
        }
        var seam = el("div", P + "seam" + still, slots.public);
        seam.setAttribute("aria-hidden", "true");
        var top = slots.public.querySelector('[data-area="mobile-top"]');
        if (top) {
          var band = el("div", P + "band" + still, top);
          band.setAttribute("aria-hidden", "true");
          el("span", P + "band-window", band, miniWindowSvg("xf-bc"));
        }
      }

      /* ── Header ── */
      if (slots.headerLantern) {
        var hang = el("span", P + "hang" + still, slots.headerLantern, bundleSvg());
        hang.setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) {
        var gl = el("div", P + "garland" + still, slots.headerLights);
        gl.setAttribute("aria-hidden", "true");
        garland(gl);
      }

      /* ── Greeting ── */
      if (slots.greeting) {
        var card = el("div", P + "greeting" + still, slots.greeting);
        card.setAttribute("role", "status");
        el("span", P + "g-icon", card, miniWindowSvg("xf-gw"));
        el("p", P + "g-text", card,
          "<b>Merry Christmas, " + escapeHtml(ctx.name) + "!</b> A warm room, a full order book, and a little quiet.");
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
