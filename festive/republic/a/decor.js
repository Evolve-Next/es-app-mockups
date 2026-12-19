/* Republic Day · A · "Fly-past": three jets cross the hero once, drawing saffron, white and green smoke that then
   settles into a still trail; braided smoke strands run down the seam and under the header; a quiet, light greeting.
   Tricolour as abstract colour only: no flag, no State Emblem, no Ashoka Chakra. */
(function () {
  "use strict";

  var P = "rd-a-";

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

  function strandClass(k) {
    return P + "strand " + P + (k === 0 ? "saffron" : k === 1 ? "white" : "green");
  }

  // Seen from below: a small swept-wing trainer jet pointing along +x
  var JET =
    '<svg viewBox="-14 -8 28 16" width="28" height="16" aria-hidden="true" focusable="false"><path d="M12 0 7 -1 1 -1.5 -3.5 -6.8 -6.6 -6.8 -3.6 -1.6 -9 -1.3 -11.6 -4.4 -13.2 -4.4 -12 0 -13.2 4.4 -11.6 4.4 -9 1.3 -3.6 1.6 -6.6 6.8 -3.5 6.8 1 1.5 7 1Z" fill="#E8ECF2" stroke="rgba(20,28,48,.55)" stroke-width=".6" stroke-linejoin="round"/>' +
    '<path d="M8.5 0 4.5 -.6 4.5 .6Z" fill="#5d6b82"/></svg>';

  /* ── Fly-past over the hero. Built at the hero's pixel size so the jets (CSS offset-path) and their trails
        (stroke-dash with the same duration and easing) stay in step. Plays once; a resize redraws the settled
        trail without replaying. ───────────────────────────────────────────────────────────────────────── */
  function flyPast(hero, ctx) {
    var wrap = el("div", P + "hero" + (ctx.reducedMotion ? " " + P + "still" : ""), hero);
    el("div", P + "wash", wrap);
    var played = ctx.reducedMotion;
    var last = "";

    function build() {
      var w = Math.round(wrap.clientWidth);
      var h = Math.round(wrap.clientHeight);
      if (!w || !h || w + "x" + h === last) return;
      last = w + "x" + h;
      Array.prototype.slice.call(wrap.querySelectorAll("." + P + "sky, ." + P + "jet")).forEach(function (n) { n.remove(); });

      // The vic climbs together from low left, then splits: saffron (top of the formation) breaks right and green
      // breaks left, so the trails cross and fan out. They never settle into three parallel bands in flag order.
      // Clear of the tagline (bottom ~150px) and the logo (top left); every exit is through the top edge.
      var sx = -60, sy = Math.min(h * 0.7, h - 190);
      var len = Math.hypot(w * 0.76 - sx, -70 - sy);
      var nx = (sy + 70) / len, ny = (w * 0.76 - sx) / len; // normal pointing down-right: the lower trails
      var sep = Math.max(14, Math.min(20, w / 55));
      var split = [
        { c2: [w * 0.74, h * 0.46], ex: w * 0.95 }, // saffron
        { c2: [w * 0.6, h * 0.36], ex: w * 0.76 }, // white
        { c2: [w * 0.42, h * 0.3], ex: w * 0.52 }, // green
      ];
      var paths = [0, 1, 2].map(function (k) {
        var o = (k - 1) * sep;
        var f = function (x, y, off) { return (x + nx * off).toFixed(1) + " " + (y + ny * off).toFixed(1); };
        return "M" + f(sx, sy, o) + "C" + f(w * 0.34, sy - h * 0.03, o) + " " + split[k].c2[0].toFixed(1) + " " + split[k].c2[1].toFixed(1) +
          " " + split[k].ex.toFixed(1) + " -70";
      });

      var uid = P + Math.random().toString(36).slice(2, 7);
      var svg = '<svg class="' + P + 'sky" width="' + w + '" height="' + h + '" aria-hidden="true" focusable="false"><defs>' +
        '<linearGradient id="' + uid + 'g" gradientUnits="userSpaceOnUse" x1="-20" y1="0" x2="' + Math.round(w * 0.16) + '" y2="0">' +
        '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>' +
        '<mask id="' + uid + 'm" maskUnits="userSpaceOnUse" x="0" y="0" width="' + w + '" height="' + h + '"><rect width="' + w + '" height="' + h + '" fill="url(#' + uid + 'g)"/></mask>' +
        '<filter id="' + uid + 'b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>' +
        '<filter id="' + uid + 's" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.8"/></filter>' +
        '</defs><g mask="url(#' + uid + 'm)">' +
        paths.map(function (d, k) {
          return '<path class="' + strandClass(k) + " " + P + 'plume" pathLength="1" d="' + d + '" filter="url(#' + uid + 'b)" style="--k:' + k + '"/>';
        }).join("") +
        paths.map(function (d, k) {
          return '<path class="' + strandClass(k) + " " + P + 'core" pathLength="1" d="' + d + '" filter="url(#' + uid + 's)" style="--k:' + k + '"/>';
        }).join("") +
        "</g></svg>";
      wrap.insertAdjacentHTML("beforeend", svg);
      if (played) {
        wrap.classList.add(P + "played");
        return;
      }
      paths.forEach(function (d, k) {
        var jet = el("div", P + "jet", wrap, JET);
        jet.style.offsetPath = "path('" + d + "')";
        jet.style.setProperty("--lag", k === 1 ? "0s" : ".16s");
      });
      played = true;
    }

    build();
    if (window.ResizeObserver) new ResizeObserver(build).observe(wrap);
  }

  /* ── Braided smoke: three thin strands that cross over each other, fading at both ends. Horizontal along
        a box (header, mobile top) or vertical (seam). Drawn in once, then still. ─────────────────────── */
  function braid(box, o) {
    var last = "";
    function draw() {
      var w = Math.round(box.clientWidth);
      var h = Math.round(box.clientHeight);
      if (!w || !h || w + "x" + h === last) return;
      last = w + "x" + h;
      var V = o.dir === "v";
      var len = V ? h : w;
      var mid = (V ? w : h) / 2;
      var waves = Math.max(1, Math.round(len / o.wavelength));
      var lambda = len / waves;
      var uid = P + Math.random().toString(36).slice(2, 7);
      var d = [0, 1, 2].map(function (k) {
        var pts = [];
        for (var t = 0; t <= len; t += 6) {
          var off = o.amp * Math.sin((t / lambda) * Math.PI * 2 + (k * Math.PI * 2) / 3);
          pts.push(V ? (mid + off).toFixed(1) + " " + t : t + " " + (mid + off).toFixed(1));
        }
        return "M" + pts.join("L");
      });
      var gx2 = V ? 0 : 1, gy2 = V ? 1 : 0;
      box.innerHTML = '<svg width="' + w + '" height="' + h + '" aria-hidden="true" focusable="false"><defs>' +
        '<linearGradient id="' + uid + 'g" x1="0" y1="0" x2="' + gx2 + '" y2="' + gy2 + '">' +
        '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="' + o.fade + '" stop-color="#fff"/>' +
        '<stop offset="' + (1 - o.fade) + '" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<mask id="' + uid + 'm" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#' + uid + 'g)"/></mask></defs>' +
        '<g mask="url(#' + uid + 'm)">' +
        d.map(function (p, k) {
          return '<path class="' + strandClass(k) + " " + P + 'thread" pathLength="1" d="' + p + '" style="--k:' + k + ";stroke-width:" + o.width + '"/>';
        }).join("") +
        "</g></svg>";
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
  }

  // Header and greeting mark: three rising trails and the jet that drew them
  var MARK =
    '<svg viewBox="0 0 28 28" aria-hidden="true" focusable="false">' +
    '<path class="' + P + 'mk ' + P + 'saffron" pathLength="1" d="M2 21.5C9 21 15 16 20.2 7.2"/>' +
    '<path class="' + P + 'mk ' + P + 'white" pathLength="1" d="M3 24.6C10.6 24 17 18.6 22.6 9"/>' +
    '<path class="' + P + 'mk ' + P + 'green" pathLength="1" d="M4.4 27.4C12.2 26.8 19 21 24.8 10.8"/>' +
    '<g class="' + P + 'mk-jet" transform="translate(23 5.6) rotate(-58) scale(.5)"><path d="M12 0 7 -1 1 -1.5 -3.5 -6.8 -6.6 -6.8 -3.6 -1.6 -9 -1.3 -11.6 -4.4 -13.2 -4.4 -12 0 -13.2 4.4 -11.6 4.4 -9 1.3 -3.6 1.6 -6.6 6.8 -3.5 6.8 1 1.5 7 1Z"/></g>' +
    "</svg>";

  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  window.FestiveDecor = {
    notes:
      "<h3>Republic Day · A · Fly-past</h3>" +
      "<p>The one Republic Day image everyone shares: the fly-past over Kartavya Path, reduced to three trails of coloured smoke. It plays once, then the sky holds the trail. Dignified and quiet on the dashboards. The tricolour appears only as abstract smoke colour, never as a flag, emblem or Chakra, and the strands <i>braid</i> (they cross over each other) so they never stack into flag stripes. Colours: saffron <code>#FF9933</code>, white (silver <code>#C3CAD6</code> on light surfaces so it stays visible), India green <code>#138808</code>; navy <code>#000080</code> only for the greeting's title accent in light mode.</p>" +
      "<ul>" +
      "<li><b>Public · fly-past</b> (SVG + CSS, <b>M</b>): three small jets in a vic follow one climbing curve via CSS <code>offset-path</code>, each drawing its trail with <code>stroke-dashoffset</code> on the same duration and easing, so smoke leaves exactly where the jet is. The vic climbs together, then splits: saffron breaks right and green breaks left, so the trails cross and fan out (no parallel bands in flag order). Starts after 0.2s, 4.6s, once; then the cores melt into a wide, faint plume that stays that stays for the visit. Path is built at the photo's pixel size, clear of the logo and tagline; a resize redraws the settled trail without replaying. A light top shade gives white smoke contrast. Bounded in time; no canvas, no JS loop. In React it plays once per session. Reduced motion: no jets, the settled trail is drawn statically. No cursor effect: a sparkler would cheapen the moment.</li>" +
      "<li><b>Public · seam smoke</b> (SVG, <b>S</b>): three braided strands down the photo's edge where the form panel starts, fading at top and bottom, drawn in once. Under 900px, the same braid crosses the top of the form. Reduced motion: drawn statically.</li>" +
      "<li><b>Header · fly-past mark</b> (SVG, <b>S</b>): three rising trails and a tiny jet in place of the lantern; trails draw in once on load, then nothing moves. Dark mode: the white trail becomes true white. Reduced motion: static.</li>" +
      "<li><b>Header · smoke braid</b> (SVG, <b>S</b>): a thin braid along the header's bottom edge, fading out toward both ends, ≥820px only, ≤12px deep.</li>" +
      "<li><b>Greeting</b> (Diwali card layout, product tokens instead of a festival gradient, <b>S</b>): a calm surface card with the fly-past mark, the title, one line of copy, and three soft trails sweeping up on the right edge, drawn in once. No fireworks: this is a day of respect, not a party. Light and dark come straight from the tokens. Reduced motion: static.</li>" +
      "</ul>" +
      "<p><b>Rules:</b> India only (gate on the business's country in <code>FestiveLayer</code>), 24–26 Jan. No National Flag, no Lion Capital, no Chakra. <b>Mockup vs React:</b> Dismiss lasts only for the page view here; in React it persists for the year.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) flyPast(hero, ctx);
        var seam = el("div", P + "braid " + P + "seam" + still, slots.public);
        braid(seam, { dir: "v", wavelength: 220, amp: 4, width: 2.4, fade: 0.12 });
        var top = el("div", P + "braid " + P + "on-light " + P + "mobile" + still, slots.public);
        braid(top, { dir: "h", wavelength: 150, amp: 3.2, width: 2, fade: 0.1 });
      }

      if (slots.headerLantern) {
        var mark = el("span", P + "mark " + P + "on-light" + still, slots.headerLantern, MARK);
        mark.setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) {
        var hl = el("div", P + "braid " + P + "on-light " + P + "header" + still, slots.headerLights);
        braid(hl, { dir: "h", wavelength: 180, amp: 2.6, width: 1.6, fade: 0.18 });
      }

      if (slots.greeting) {
        var card = el("div", P + "greeting " + P + "on-light" + still, slots.greeting);
        card.setAttribute("role", "status");
        el("span", P + "g-icon", card, MARK);
        el("p", P + "g-text", card,
          "<b>Happy Republic Day, " + escapeHtml(ctx.name) + "!</b> Here's to the Constitution we live by, and to everyone building India's businesses, one customer at a time.");
        el("span", P + "g-motif", card,
          '<svg viewBox="0 0 240 72" preserveAspectRatio="xMaxYMid meet" aria-hidden="true" focusable="false">' +
          '<path class="' + P + 'gm ' + P + 'saffron" pathLength="1" d="M-10 70C70 68 150 50 236 -6"/>' +
          '<path class="' + P + 'gm ' + P + 'white" pathLength="1" d="M0 82C82 80 166 60 250 4"/>' +
          '<path class="' + P + 'gm ' + P + 'green" pathLength="1" d="M10 94C94 92 182 70 264 14"/></svg>');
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
