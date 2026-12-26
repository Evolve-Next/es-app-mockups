/* Republic Day · D · "We, the People": the Constitution was written out by hand, so the decoration is handwriting.
   The Preamble's opening words appear on the hero as if just written, a gold nib rests at the end of a single pen
   stroke that runs saffron to white to green, and fine ruled lines mark the seam and the header.
   No flag, no emblem, no chakra; the tricolour appears only as the colour of ink. Plain script, no build. */
(function () {
  "use strict";

  var P = "rd-d-";
  var SAFFRON = "#FF9933";
  var GREEN = "#138808";
  var n = 0;

  function el(tag, cls, parent, html) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html) node.innerHTML = html;
    if (parent) parent.appendChild(node);
    return node;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  var SVG_OPEN = ' focusable="false" aria-hidden="true"';

  /* A fountain-pen nib, 40×64, tip at (20,62) */
  function nibDefs(uid) {
    return '<linearGradient id="' + uid + 'g" x1="0" x2="1"><stop offset="0" stop-color="#8A6418"/><stop offset=".3" stop-color="#F3D27A"/><stop offset=".52" stop-color="#FFF1C2"/><stop offset=".72" stop-color="#D9A93A"/><stop offset="1" stop-color="#7A5712"/></linearGradient>' +
      '<linearGradient id="' + uid + 'c" x1="0" x2="1"><stop offset="0" stop-color="#1A1D2B"/><stop offset=".45" stop-color="#4A4F66"/><stop offset="1" stop-color="#14161F"/></linearGradient>';
  }

  function nibShape(uid) {
    return '<path d="M9 0H31V9H9Z" fill="url(#' + uid + 'c)"/>' +
      '<path d="M10 9H30C33 20 35 30 31 40C28 48 23 55 20 62C17 55 12 48 9 40C5 30 7 20 10 9Z" fill="url(#' + uid + 'g)" stroke="rgba(90,60,10,.55)" stroke-width=".7"/>' +
      '<path d="M12 12C10 22 9 31 12 39M28 12C30 22 31 31 28 39" fill="none" stroke="rgba(110,76,14,.45)" stroke-width=".7"/>' +
      '<path d="M20 62V29" stroke="#3A2A08" stroke-width="1" stroke-linecap="round"/>' +
      '<circle cx="20" cy="27" r="2.500" fill="#2A1E06"/>';
  }

  function inkDefs(uid, len) {
    return '<linearGradient id="' + uid + 'i" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + len + '" y2="0">' +
      '<stop offset="0" stop-color="' + SAFFRON + '"/><stop offset=".3" stop-color="' + SAFFRON + '"/>' +
      '<stop offset=".44" stop-color="#fff"/><stop offset=".56" stop-color="#fff"/>' +
      '<stop offset=".7" stop-color="' + GREEN + '"/><stop offset="1" stop-color="' + GREEN + '"/></linearGradient>';
  }

  /* One pen stroke: a soft outline so the white stretch reads on white surfaces, then the ink */
  function stroke(uid, d, w) {
    return '<path class="' + P + 'under" pathLength="1" d="' + d + '" fill="none" stroke-width="' + (w + 1.4) + '" stroke-linecap="round"/>' +
      '<path class="' + P + 'ink" pathLength="1" d="' + d + '" fill="none" stroke="url(#' + uid + 'i)" stroke-width="' + w + '" stroke-linecap="round"/>';
  }

  /* The long flourish under the words, with the nib resting where the stroke ends */
  function flourish(withNib) {
    var uid = P + "u" + n++;
    var d = "M4 15C54 3 104 25 172 13S286 3 338 12";
    return '<svg class="' + P + 'flourish" viewBox="0 0 380 28"' + SVG_OPEN + "><defs>" + inkDefs(uid, 340) + nibDefs(uid) + "</defs>" +
      stroke(uid, d, 3.4) +
      (withNib ? '<g class="' + P + 'nib" transform="translate(338 12) rotate(38) scale(.62) translate(-20 -62)">' + nibShape(uid) + "</g>" : "") +
      "</svg>";
  }

  /* Header mark: the nib finishing a short stroke */
  function headerNib() {
    var uid = P + "u" + n++;
    return '<svg class="' + P + 'hnib" viewBox="0 0 50 40" width="50" height="40"' + SVG_OPEN + "><defs>" + inkDefs(uid, 30) + nibDefs(uid) + "</defs>" +
      '<g transform="translate(2 0)">' + stroke(uid, "M2 31C9 26 16 37 28 30", 2.6) + "</g>" +
      '<g class="' + P + 'nib" transform="translate(30 30) rotate(38) scale(.5) translate(-20 -62)">' + nibShape(uid) + "</g></svg>";
  }

  /* Header edge: a ruled hairline with one short stroke of ink at its centre */
  function edgeStroke() {
    var uid = P + "u" + n++;
    return '<svg class="' + P + 'edge-ink" viewBox="0 0 280 14" width="280" height="14"' + SVG_OPEN + "><defs>" + inkDefs(uid, 280) + "</defs>" +
      stroke(uid, "M4 5C44 -1 86 12 140 6S232 1 276 7", 2.4) + "</svg>";
  }

  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  window.FestiveDecor = {
    notes:
      "<h3>Republic Day · D · We, the People</h3>" +
      "<p>A, B and C draw the tricolour as smoke, ribbons and marigolds. This one starts from what the day actually marks: on 26 January 1950 the Constitution came into force, and the original was written out by hand. So the decoration is handwriting: the Preamble's opening words, a fountain-pen nib, and one stroke of ink. It is the quietest of the four, which suits a day that is dignified rather than festive.</p>" +
      "<p><b>Flag Code check:</b> no flag, no flag shape, no bunting, no State Emblem, no chakra. The tricolour appears only as ink in a single pen stroke that runs saffron → white → green along its length (never as three stacked bands). Navy is not used at all.</p>" +
      "<p>Colours: saffron <code>#FF9933</code>, white, India green <code>#138808</code>, nib gold <code>#D9A93A</code> / <code>#F3D27A</code>. Card chrome uses theme tokens.</p>" +
      "<ul>" +
      "<li><b>Public · the written words</b> (text + clip-path reveal, one SVG stroke, <b>M</b>): “We, / the People” on two lines in a calligraphic italic, tucked into the top-right corner of the hero where none of the four photos has a face (shown from 1400px wide; below that the hero is too narrow and only the ruled margin shows). Each line is revealed left to right once as if being written; the ink stroke then draws itself underneath (1.2s) and the gold nib comes to rest at its end. A soft dark wash sits behind so the words read on all four hero photos. Reduced motion: words, stroke and nib are simply there.</li>" +
      "<li><b>Public · ruled margin</b> (CSS gradients, <b>S</b>): a gold double rule down the seam, like the ruled margin of a manuscript page, with the inner line tinted saffron → white → green through its middle. Under 900px the same rule runs across the top of the form. Static.</li>" +
      "<li><b>Header · nib</b> (SVG in place of <code>Lantern</code>, <b>S</b>): the nib finishing a short stroke of tricolour ink. The nib is there from first paint; its stroke draws once in 0.5s. Nothing swings or loops. Dark mode: unchanged (gold on dark).</li>" +
      "<li><b>Header · ruled line</b> (CSS + one SVG stroke, <b>S</b>): a gold hairline along the header's bottom edge with a single ink stroke at its centre, drawn once. ≥820px only, 14px deep. In light mode the white stretch of the stroke gets a faint outline so it does not vanish on white.</li>" +
      "<li><b>Greeting</b> (Diwali card layout, new SVG motifs, CSS only, <b>S</b>): the nib in a gold roundel, the copy, and the words with their stroke on the right (hidden under 900px). On 24–25 Jan the title reads “Republic Day greetings”, on the 26th “Happy Republic Day”. One sentence of copy, about 58px tall on desktop, 40px close target. No fireworks burst: the brief asks for dignified, not a party. Reduced motion: no draw-in, no fade.</li>" +
      "</ul>" +
      "<p><b>Fonts:</b> the words use Cormorant Garamond italic from Google Fonts in the mockup; in React, outline the three words to SVG paths (then they can also be stroked in properly, <b>+S</b>).</p>" +
      "<p><b>Mockup vs React:</b> Dismiss lasts for the page view here; in React it persists for the three days, and the writing plays once per session.</p>",

    mount: function (slots, ctx) {
      var still = ctx.reducedMotion ? " " + P + "still" : "";

      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "hero" + still, hero);
          el("div", P + "wash", scene);
          el("div", P + "page", scene,
            '<span class="' + P + 'over">26 January 1950</span>' +
            '<span class="' + P + "script " + P + 'l1">We,</span>' +
            '<span class="' + P + "script " + P + 'l2">the People</span>' + flourish(true));
        }
        el("div", P + "rule " + P + "rule-v", slots.public);
        el("div", P + "rule " + P + "rule-h", slots.public);
      }

      if (slots.headerLantern) {
        el("span", P + "hang" + still, slots.headerLantern, headerNib()).setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) el("div", P + "edge" + still, slots.headerLights, edgeStroke());

      if (slots.greeting) {
        var onTheDay = ctx.date.getMonth() === 0 && ctx.date.getDate() === 26;
        var name = escapeHtml(ctx.name);
        var uid = P + "u" + n++;
        var card = el("div", P + "greeting" + still, slots.greeting);
        card.setAttribute("role", "status");
        el("span", P + "g-nib", card,
          '<svg viewBox="0 0 40 64" width="20" height="32"' + SVG_OPEN + "><defs>" + nibDefs(uid) + "</defs>" + nibShape(uid) + "</svg>");
        el("p", P + "g-text", card,
          "<b>" + (onTheDay ? "Happy Republic Day, " + name + "!" : "Republic Day greetings, " + name + "!") + "</b> " +
          "Here’s to the people the Constitution begins with, and to the business you’re building.");
        el("span", P + "g-script", card, '<span class="' + P + 'script">We, the People</span>' + flourish(false))
          .setAttribute("aria-hidden", "true");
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
