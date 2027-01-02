/* Christmas · D · "Holiday post": the season as things sent by hand. A postmarked stamp on the hero photo, baker's
   twine and a gift tag down the seam, cards pegged on a line under the header, and a greeting that arrives as a
   sealed letter. No snow, baubles or lights. Plain script, no build. */
(function () {
  "use strict";

  var P = "xmas-d-";
  var RED = "#C8172C";
  var PINE = "#1F6B4A";
  var CREAM = "#F6EFE2";
  var INK = "#3B2A1A";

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

  var SVG_OPEN = ' focusable="false" aria-hidden="true"';

  /* Baker's twine: a soft shadow, a cream cord, and red dashes on top of it */
  function twine(d, w) {
    return '<path d="' + d + '" fill="none" stroke="rgba(40,22,8,.32)" stroke-width="' + (w + 1.4) + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + CREAM + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + RED + '" stroke-width="' + w + '" stroke-dasharray="' + (w * 1.1).toFixed(1) + " " + (w * 1.1).toFixed(1) + '"/>';
  }

  /* An evergreen in engraved line work: tiers of chevrons on a trunk */
  function tree(cx, top, h, w, tiers) {
    var d = "M" + cx + " " + top + "V" + (top + h);
    for (var i = 0; i < tiers; i++) {
      var t = (i + 1) / tiers;
      var y = top + h * 0.12 + (h * 0.7 * i) / tiers;
      var half = (w / 2) * (0.3 + 0.7 * t);
      d += "M" + (cx - half).toFixed(1) + " " + (y + half * 0.62).toFixed(1) + "L" + cx + " " + y.toFixed(1) + "L" + (cx + half).toFixed(1) + " " + (y + half * 0.62).toFixed(1);
    }
    return d;
  }

  /* A pine sprig along +x: a bowed stem with paired needles */
  function sprig(len, n) {
    var d = "M0 0Q" + (len / 2) + " " + (-len * 0.14).toFixed(1) + " " + len + " 0";
    for (var i = 1; i <= n; i++) {
      var t = i / (n + 1.4);
      var x = 2 * (1 - t) * t * (len / 2) + t * t * len;
      var y = 2 * (1 - t) * t * (-len * 0.14);
      var nl = len * 0.24 * (1 - t * 0.45);
      d += "M" + x.toFixed(1) + " " + y.toFixed(1) + "l" + (nl * 0.72).toFixed(1) + " " + (-nl * 0.7).toFixed(1) +
        "M" + x.toFixed(1) + " " + y.toFixed(1) + "l" + (nl * 0.72).toFixed(1) + " " + (nl * 0.7).toFixed(1);
    }
    return d;
  }

  /* The kraft gift tag, 72×122 in its own coordinates, hole at (36,14) */
  function tagBody(uid, withText) {
    return '<path d="M15 0H57L72 15V117a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5V15Z" fill="url(#' + uid + 'k)"/>' +
      '<path d="M15 0H57L72 15V117a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5V15Z" fill="none" stroke="rgba(90,58,24,.35)" stroke-width=".8"/>' +
      '<rect x="6.500" y="26" width="59" height="89.500" rx="2.500" fill="none" stroke="rgba(90,58,24,.28)" stroke-width=".7" stroke-dasharray="2 2.400"/>' +
      '<circle cx="36" cy="14" r="8.500" fill="' + CREAM + '" stroke="rgba(90,58,24,.3)" stroke-width=".6"/>' +
      '<circle cx="36" cy="14" r="4" fill="#2A1C10" opacity=".78"/>' +
      '<g transform="translate(17 60) rotate(-14)"><path d="' + sprig(40, 6) + '" fill="none" stroke="' + PINE + '" stroke-width="1.500" stroke-linecap="round"/></g>' +
      '<circle cx="18" cy="63" r="2.600" fill="' + RED + '"/><circle cx="22.500" cy="66.500" r="2.100" fill="#A81224"/>' +
      (withText
        ? '<text class="' + P + 'hand" x="36" y="90" text-anchor="middle" font-size="19" fill="' + INK + '">Season’s</text>' +
          '<text class="' + P + 'hand" x="36" y="108" text-anchor="middle" font-size="19" fill="' + INK + '">greetings</text>'
        : "");
  }

  function kraftDefs(uid) {
    return '<linearGradient id="' + uid + 'k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E2C596"/><stop offset=".55" stop-color="#D2AE78"/><stop offset="1" stop-color="#BF965E"/></linearGradient>';
  }

  /* Seam: the bow knotted on the twine with the tag hanging over the photo side */
  function bowAndTag() {
    var uid = P + "s";
    return '<svg class="' + P + 'bow" viewBox="0 0 150 240" width="150" height="240"' + SVG_OPEN + "><defs>" + kraftDefs(uid) + "</defs>" +
      '<g class="' + P + 'swing">' +
      twine("M110 28C92 44 74 60 60 79", 2.2) + twine("M110 28C98 50 78 66 56 81", 2.2) +
      '<g transform="translate(22 66) rotate(9 36 14)" filter="drop-shadow(0 6px 8px rgba(0,0,0,.35))">' + tagBody(uid, true) + "</g>" +
      "</g>" +
      twine("M110 28C94 8 78 13 83 27C86 38 100 35 110 28", 4) +
      twine("M110 28C126 8 142 13 137 27C134 38 120 35 110 28", 4) +
      twine("M110 28C105 42 101 51 95 61", 4) + twine("M110 28C115 42 120 49 126 57", 4) +
      '<ellipse cx="110" cy="28" rx="6.500" ry="5.500" fill="' + CREAM + '" stroke="rgba(40,22,8,.35)" stroke-width=".8"/>' +
      '<path d="M106 25l8 6M105 29l6 4.500M109 23.500l6 4.500" stroke="' + RED + '" stroke-width="2"/>' +
      "</svg>";
  }

  /* Hero: a stamp, cancelled by a postmark. The ink is white over the photo and dark over the stamp paper. */
  function postmark(date) {
    var day = date.getMonth() === 11 ? date.getDate() : 25;
    var year = date.getMonth() === 11 ? date.getFullYear() : date.getFullYear();
    var waves = "";
    for (var i = 0; i < 5; i++) {
      var y = 34 + i * 11;
      waves += "M96 " + y + "c11-7 22 7 33 0s22 7 33 0s22 7 33 0s22 7 33 0s22 7 30 0";
    }
    var mark =
      '<circle cx="56" cy="56" r="45" fill="none" stroke-width="2.200"/><circle cx="56" cy="56" r="30" fill="none" stroke-width="1.200"/>' +
      '<path d="' + waves + '" fill="none" stroke-width="2" stroke-linecap="round"/>' +
      '<text font-size="8.600" font-weight="700" letter-spacing="2.300" stroke="none"><textPath href="#' + P + 'ring" startOffset="0">SEASON’S GREETINGS · EASYSOCIAL ·</textPath></text>' +
      '<text x="56" y="54" text-anchor="middle" font-size="17" font-weight="800" stroke="none" letter-spacing=".5">' + day + " DEC</text>" +
      '<text x="56" y="69" text-anchor="middle" font-size="10.500" font-weight="600" stroke="none" letter-spacing="2.400">' + year + "</text>";
    return '<svg class="' + P + 'post" viewBox="0 0 300 132" width="300" height="132"' + SVG_OPEN + "><defs>" +
      '<path id="' + P + 'ring" d="M56 18.500a37.500 37.500 0 1 1-.01 0"/>' +
      '<mask id="' + P + 'perf"><rect x="196" y="6" width="96" height="118" fill="#fff"/>' +
      '<rect x="196" y="6" width="96" height="118" fill="none" stroke="#000" stroke-width="5.200" stroke-linecap="round" stroke-dasharray="0 8.230"/></mask>' +
      '<clipPath id="' + P + 'on"><rect x="198" y="8" width="92" height="114"/></clipPath>' +
      '<clipPath id="' + P + 'off"><path clip-rule="evenodd" d="M0 0H300V132H0ZM196 6V124H292V6Z"/></clipPath>' +
      '<linearGradient id="' + P + 'paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBF5E8"/><stop offset="1" stop-color="#EDE2CB"/></linearGradient>' +
      "</defs>" +
      '<g class="' + P + 'stamp" filter="drop-shadow(0 5px 10px rgba(0,0,0,.4))">' +
      '<rect x="196" y="6" width="96" height="118" fill="url(#' + P + 'paper)" mask="url(#' + P + 'perf)"/>' +
      '<rect x="206.500" y="16.500" width="75" height="97" fill="#F3E9D2" stroke="' + PINE + '" stroke-width="1"/>' +
      '<rect x="209.500" y="19.500" width="69" height="91" fill="none" stroke="' + PINE + '" stroke-width=".5" opacity=".7"/>' +
      '<path d="' + tree(244, 36, 52, 44, 5) + '" fill="none" stroke="' + PINE + '" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M228 88.500h32" stroke="' + PINE + '" stroke-width="1" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="244" cy="32.500" r="2.400" fill="#D9A93A"/>' +
      '<text x="214" y="32" font-size="12" font-weight="800" fill="' + RED + '">25</text>' +
      '<text x="244" y="103" text-anchor="middle" font-size="5.600" font-weight="700" letter-spacing="1.500" fill="' + PINE + '">SEASON’S GREETINGS</text>' +
      "</g>" +
      '<g class="' + P + 'ink">' +
      '<g clip-path="url(#' + P + 'off)" fill="#fff" stroke="#fff" opacity=".9">' + mark + "</g>" +
      '<g clip-path="url(#' + P + 'on)" fill="#2B2420" stroke="#2B2420" opacity=".62">' + mark + "</g>" +
      "</g></svg>";
  }

  /* Header: a small tag on a thread of twine */
  function headerTag() {
    var uid = P + "h";
    return '<svg class="' + P + 'htag" viewBox="0 0 30 50" width="30" height="50"' + SVG_OPEN + "><defs>" + kraftDefs(uid) + "</defs>" +
      twine("M15 0V19", 1.5) +
      '<g transform="translate(5 16)">' +
      '<path d="M5 0H15L20 5V28a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V5Z" fill="url(#' + uid + 'k)" stroke="rgba(90,58,24,.4)" stroke-width=".6"/>' +
      '<circle cx="10" cy="5.200" r="2.700" fill="' + CREAM + '"/><circle cx="10" cy="5.200" r="1.300" fill="#2A1C10" opacity=".75"/>' +
      '<path d="' + tree(10, 11, 13.500, 12, 3) + '" fill="none" stroke="' + PINE + '" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="10" cy="10.600" r="1.150" fill="' + RED + '"/>' +
      "</g></svg>";
  }

  /* Header: Christmas cards pegged on a line of twine. Redrawn only when the header's width changes. */
  var CARDS = [
    function () { return '<rect x="-7" y="0" width="14" height="10" rx="1" fill="#FBF5E8" stroke="rgba(90,58,24,.45)" stroke-width=".6"/><path d="M-7 .500L0 5.600L7 .500" fill="none" stroke="' + RED + '" stroke-width=".9"/>'; },
    function () { return '<rect x="-5.500" y="0" width="11" height="12" rx="1" fill="' + RED + '"/><path d="M-3 3.500h6M-3 6h6" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".9"/>'; },
    function () { return '<rect x="-6.500" y="0" width="13" height="10" rx="1" fill="#D2AE78" stroke="rgba(90,58,24,.45)" stroke-width=".5"/><path d="' + tree(0, 1.800, 6.800, 7, 2) + '" fill="none" stroke="' + PINE + '" stroke-width=".9" stroke-linecap="round"/>'; },
    function () { return '<rect x="-5.500" y="0" width="11" height="12" rx="1" fill="' + PINE + '"/><circle cx="0" cy="5.500" r="2" fill="none" stroke="#E9C66B" stroke-width=".9"/>'; },
  ];

  function cardLine(box) {
    var last = 0;
    function draw() {
      var w = Math.round(box.clientWidth);
      if (w === last) return;
      last = w;
      if (!w) { box.innerHTML = ""; return; }
      var rnd = seeded(11);
      var spans = Math.max(2, Math.round(w / 190));
      var step = w / spans;
      var d = "M0 1";
      var items = "";
      for (var i = 0; i < spans; i++) {
        var sag = 3.2 + rnd() * 1.6;
        var x0 = i * step;
        d += "Q" + (x0 + step / 2).toFixed(1) + " " + (1 + sag * 2).toFixed(1) + " " + (x0 + step).toFixed(1) + " 1";
        var count = i % 2 ? 1 : 2;
        for (var j = 0; j < count; j++) {
          var t = count === 1 ? 0.5 : j ? 0.66 : 0.3;
          var x = x0 + step * t;
          var y = 1 + 2 * (1 - t) * t * sag * 2;
          var tilt = (rnd() - 0.5) * 14;
          items += '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ')"><g class="' + P + 'peg" style="--tilt:' + tilt.toFixed(1) + "deg;--d:" + (rnd() * 0.5).toFixed(2) + 's">' +
            '<g transform="translate(0 2.500)">' + CARDS[Math.floor(rnd() * CARDS.length)]() + "</g>" +
            '<rect x="-1.100" y="-1.800" width="2.200" height="6" rx=".6" fill="#B98A4E" stroke="rgba(60,36,12,.5)" stroke-width=".4"/>' +
            "</g></g>";
        }
      }
      box.innerHTML = '<svg width="' + w + '" height="24"' + SVG_OPEN + ">" + twine(d, 1.7) + items + "</svg>";
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }

  /* Greeting: a wax seal with an uneven edge */
  function waxSeal() {
    var rnd = seeded(5);
    var pts = [];
    for (var i = 0; i < 22; i++) {
      var a = (i / 22) * Math.PI * 2;
      var r = 19 + rnd() * 2.6;
      pts.push((22 + Math.cos(a) * r).toFixed(1) + " " + (22 + Math.sin(a) * r).toFixed(1));
    }
    var d = "M" + pts[0];
    for (var k = 1; k <= pts.length; k++) {
      var a2 = ((k - 0.5) / 22) * Math.PI * 2;
      d += "Q" + (22 + Math.cos(a2) * 22.6).toFixed(1) + " " + (22 + Math.sin(a2) * 22.6).toFixed(1) + " " + pts[k % pts.length];
    }
    return '<svg viewBox="0 0 44 44" width="44" height="44"' + SVG_OPEN + "><defs>" +
      '<radialGradient id="' + P + 'wax" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#E8505C"/><stop offset=".5" stop-color="#BE1529"/><stop offset="1" stop-color="#7C0A18"/></radialGradient></defs>' +
      '<path d="' + d + 'Z" fill="url(#' + P + 'wax)"/>' +
      '<circle cx="22" cy="22" r="14.500" fill="none" stroke="rgba(70,0,10,.45)" stroke-width="1.400"/>' +
      '<circle cx="22" cy="22.600" r="14.500" fill="none" stroke="rgba(255,190,190,.4)" stroke-width=".7"/>' +
      '<path d="' + tree(22, 12.500, 19, 15, 3) + '" fill="none" stroke="rgba(70,0,10,.6)" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + tree(22, 13.100, 19, 15, 3) + '" fill="none" stroke="rgba(255,200,200,.5)" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>";
  }

  /* Greeting: a small stamp with cancellation waves running into it */
  function miniStamp() {
    var waves = "";
    for (var i = 0; i < 4; i++) waves += "M2 " + (17 + i * 8) + "c8-5 16 5 24 0s16 5 24 0s16 5 24 0s16 5 22 0";
    return '<svg viewBox="0 0 128 58" width="128" height="58"' + SVG_OPEN + "><defs>" +
      '<mask id="' + P + 'mperf"><rect x="82" y="3" width="42" height="52" fill="#fff"/><rect x="82" y="3" width="42" height="52" fill="none" stroke="#000" stroke-width="3.200" stroke-linecap="round" stroke-dasharray="0 5.220"/></mask></defs>' +
      '<rect x="82" y="3" width="42" height="52" fill="#F6EEDC" mask="url(#' + P + 'mperf)"/>' +
      '<rect x="87.500" y="8.500" width="31" height="41" fill="none" stroke="' + PINE + '" stroke-width=".8"/>' +
      '<path d="' + tree(103, 15, 26, 20, 4) + '" fill="none" stroke="' + PINE + '" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="103" cy="13.500" r="1.500" fill="#D9A93A"/>' +
      '<path class="' + P + 'g-waves" d="' + waves + '" fill="none" stroke-width="1.500" stroke-linecap="round"/>' +
      "</svg>";
  }

  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  window.FestiveDecor = {
    notes:
      "<h3>Christmas · D · Holiday post</h3>" +
      "<p>The other three variants decorate with weather and ornaments (snow, baubles, a village). This one treats the season as something you <i>send</i>: EasySocial is a messaging product, and December is when small businesses post cards and parcels to their customers. So the app gets a stamp, a postmark, twine and a gift tag. Secular, no snow, no lights, nothing falling over the UI.</p>" +
      "<p>Colours: stamp red <code>#C8172C</code>, pine <code>#1F6B4A</code>, kraft <code>#D2AE78</code>, cream paper <code>#F6EFE2</code>, gold <code>#D9A93A</code>. Card chrome uses <code>--bg-surface</code>, <code>--text-primary</code>, <code>--border-main</code>.</p>" +
      "<ul>" +
      "<li><b>Public · stamp and postmark</b> (one inline SVG, <b>M</b>): a perforated stamp with an engraved evergreen, cancelled by a round postmark that carries the real date (<code>ctx.date</code>). The ink is white over the photo and dark over the stamp paper (two clipped copies of one group). It is stamped in once on load (0.5s), then still. Reduced motion: already in place.</li>" +
      "<li><b>Public · twine, bow and gift tag</b> (CSS gradient for the cord + one SVG, <b>M</b>): red-and-white baker's twine runs down the seam in place of Diwali's string lights; a bow is knotted on it and a kraft tag hangs over the photo side; it swings once on load and comes to rest. The bow straddles the panel's border but stays clear of the form (the panel has 50px padding). Under 900px the twine runs across the top of the form with a small tag at the right. Reduced motion: still.</li>" +
      "<li><b>Header · gift tag</b> (SVG in place of <code>Lantern</code>, <b>S</b>): a small kraft tag on a thread of twine; it swings once on load (2.8s) and then hangs still, so nothing on the dashboard keeps moving. Dark mode: unchanged, kraft reads well on the dark header. Reduced motion: still.</li>" +
      "<li><b>Header · card line</b> (SVG, same resize logic as <code>StringLights</code> with cards for bulbs, <b>S–M</b>): twine along the header's bottom edge with tiny cards and envelopes pegged to it, the way cards get hung in a shop. They settle once on load and then hang still; ≤22px deep; ≥820px only. Reduced motion: no settle.</li>" +
      "<li><b>Greeting</b> (Diwali card layout, new SVG motifs, CSS only, <b>S–M</b>): a letter: holiday airmail edge in red and pine, a wax seal that presses in once, a cancelled stamp on the right (hidden under 640px). Surface and text come from theme tokens, so dark mode is the normal dark card with the same seal and stamp. No canvas burst: a letter doesn't need fireworks. About 62px tall on desktop; the close button is a 40px target. Reduced motion: no press-in, no fade.</li>" +
      "</ul>" +
      "<p><b>Fonts:</b> the tag's lettering uses Caveat from Google Fonts for the mockup; in React, outline those two words to SVG paths so no font ships.</p>" +
      "<p><b>Mockup vs React:</b> Dismiss here lasts for the page view so reviewers always see the card. In React it persists for the season in localStorage, as Diwali does.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      /* ── Public ── */
      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "hero" + still, hero);
          el("div", P + "wash", scene);
          el("div", P + "postwrap", scene, postmark(ctx.date));
        }
        el("div", P + "twine " + P + "twine-v", slots.public);
        el("div", P + "knot" + still, slots.public, bowAndTag());
        // Under 900px: twine across the top of the form and a small tag
        el("div", P + "twine " + P + "twine-h", slots.public);
        el("div", P + "mtag" + still, slots.public, headerTag());
      }

      /* ── Header ── */
      if (slots.headerLantern) {
        var hang = el("span", P + "hang" + still, slots.headerLantern, headerTag());
        hang.setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) cardLine(el("div", P + "line" + still, slots.headerLights));

      /* ── Greeting ── */
      if (slots.greeting) {
        var card = el("div", P + "greeting" + still, slots.greeting);
        card.setAttribute("role", "status");
        el("span", P + "g-seal", card, waxSeal());
        el("p", P + "g-text", card,
          "<b>Merry Christmas, " + escapeHtml(ctx.name) + "!</b> Thank you for every message you sent this year. The next few days are yours.");
        el("span", P + "g-stamp", card, miniStamp());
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
